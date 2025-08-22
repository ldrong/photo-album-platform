const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const uploadsDir = path.join(__dirname, '../uploads');
const thumbnailsDir = path.join(uploadsDir, 'thumbnails');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(thumbnailsDir)) {
  fs.mkdirSync(thumbnailsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只能上传图片文件'));
    }
  }
});

const createThumbnail = async (imagePath, thumbnailPath) => {
  try {
    const image = await loadImage(imagePath);
    const canvas = createCanvas(300, 300);
    const ctx = canvas.getContext('2d');

    const size = Math.min(image.width, image.height);
    const x = (image.width - size) / 2;
    const y = (image.height - size) / 2;

    ctx.drawImage(image, x, y, size, size, 0, 0, 300, 300);

    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.8 });
    fs.writeFileSync(thumbnailPath, buffer);

    return { width: image.width, height: image.height };
  } catch (error) {
    console.error('创建缩略图失败:', error);
    return { width: 0, height: 0 };
  }
};

const addWatermark = async (imagePath, outputPath, watermarkText) => {
  try {
    const image = await loadImage(imagePath);
    const canvas = createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(image, 0, 0);

    const fontSize = Math.max(20, Math.min(image.width, image.height) / 20);
    ctx.font = `${fontSize}px Arial`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 2;

    const textMetrics = ctx.measureText(watermarkText);
    const x = image.width - textMetrics.width - 20;
    const y = image.height - 20;

    ctx.strokeText(watermarkText, x, y);
    ctx.fillText(watermarkText, x, y);

    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
    fs.writeFileSync(outputPath, buffer);
  } catch (error) {
    console.error('添加水印失败:', error);
    throw error;
  }
};

router.post('/upload', authenticateToken, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '没有上传文件' });
    }

    const thumbnailPath = path.join(thumbnailsDir, req.file.filename);
    const { width, height } = await createThumbnail(req.file.path, thumbnailPath);

    db.run(
      `INSERT INTO photos (user_id, filename, original_name, mimetype, size, width, height, path, thumbnail_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        req.file.filename,
        req.file.originalname,
        req.file.mimetype,
        req.file.size,
        width,
        height,
        req.file.path,
        thumbnailPath
      ],
      function(err) {
        if (err) {
          console.error('保存照片信息失败:', err);
          return res.status(500).json({ message: '保存照片信息失败' });
        }

        res.json({
          message: '上传成功',
          photo: {
            id: this.lastID,
            filename: req.file.filename,
            original_name: req.file.originalname,
            size: req.file.size,
            width,
            height
          }
        });
      }
    );
  } catch (error) {
    console.error('上传失败:', error);
    res.status(500).json({ message: '上传失败' });
  }
});

router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM photos WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, photos) => {
      if (err) {
        return res.status(500).json({ message: '获取照片列表失败' });
      }
      res.json(photos);
    }
  );
});

router.get('/stats', authenticateToken, (req, res) => {
  db.get(
    'SELECT COUNT(*) as totalPhotos, SUM(size) as totalSize FROM photos WHERE user_id = ?',
    [req.user.id],
    (err, stats) => {
      if (err) {
        return res.status(500).json({ message: '获取统计信息失败' });
      }

      db.all(
        'SELECT * FROM photos WHERE user_id = ? ORDER BY created_at DESC LIMIT 6',
        [req.user.id],
        (err, recentPhotos) => {
          if (err) {
            return res.status(500).json({ message: '获取最近照片失败' });
          }

          res.json({
            totalPhotos: stats.totalPhotos || 0,
            totalSize: stats.totalSize || 0,
            recentPhotos: recentPhotos || []
          });
        }
      );
    }
  );
});

router.get('/:id', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM photos WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, photo) => {
      if (err) {
        return res.status(500).json({ message: '获取照片失败' });
      }

      if (!photo) {
        return res.status(404).json({ message: '照片不存在' });
      }

      if (fs.existsSync(photo.path)) {
        res.sendFile(path.resolve(photo.path));
      } else {
        res.status(404).json({ message: '照片文件不存在' });
      }
    }
  );
});

router.get('/:id/thumbnail', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM photos WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, photo) => {
      if (err) {
        return res.status(500).json({ message: '获取缩略图失败' });
      }

      if (!photo) {
        return res.status(404).json({ message: '照片不存在' });
      }

      if (fs.existsSync(photo.thumbnail_path)) {
        res.sendFile(path.resolve(photo.thumbnail_path));
      } else {
        res.status(404).json({ message: '缩略图不存在' });
      }
    }
  );
});

router.get('/:id/download', authenticateToken, async (req, res) => {
  try {
    db.get(
      'SELECT * FROM photos WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id],
      async (err, photo) => {
        if (err) {
          return res.status(500).json({ message: '获取照片失败' });
        }

        if (!photo) {
          return res.status(404).json({ message: '照片不存在' });
        }

        if (!fs.existsSync(photo.path)) {
          return res.status(404).json({ message: '照片文件不存在' });
        }

        const watermarkText = `© ${req.user.username} - 相册平台`;
        const outputPath = path.join(uploadsDir, `watermarked_${photo.filename}`);

        try {
          await addWatermark(photo.path, outputPath, watermarkText);
          
          res.download(outputPath, `watermarked_${photo.original_name}`, (err) => {
            if (err) {
              console.error('下载失败:', err);
            }
            
            fs.unlink(outputPath, (unlinkErr) => {
              if (unlinkErr) {
                console.error('删除临时文件失败:', unlinkErr);
              }
            });
          });
        } catch (error) {
          console.error('添加水印失败:', error);
          res.status(500).json({ message: '处理照片失败' });
        }
      }
    );
  } catch (error) {
    console.error('下载失败:', error);
    res.status(500).json({ message: '下载失败' });
  }
});

router.delete('/:id', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM photos WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, photo) => {
      if (err) {
        return res.status(500).json({ message: '获取照片失败' });
      }

      if (!photo) {
        return res.status(404).json({ message: '照片不存在' });
      }

      db.run(
        'DELETE FROM photos WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        function(err) {
          if (err) {
            return res.status(500).json({ message: '删除照片失败' });
          }

          if (fs.existsSync(photo.path)) {
            fs.unlinkSync(photo.path);
          }

          if (fs.existsSync(photo.thumbnail_path)) {
            fs.unlinkSync(photo.thumbnail_path);
          }

          res.json({ message: '照片删除成功' });
        }
      );
    }
  );
});

module.exports = router;
