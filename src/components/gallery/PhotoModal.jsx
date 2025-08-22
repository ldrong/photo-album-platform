import React from 'react';

const PhotoModal = ({ photo, onClose, onDelete }) => {
  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/photos/${photo.id}/download`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `watermarked_${photo.filename}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('下载失败:', error);
      alert('下载失败，请重试');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl max-h-full overflow-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 truncate">
              {photo.filename}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="mb-6">
            <img
              src={`/api/photos/${photo.id}`}
              alt={photo.filename}
              className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <span className="font-medium text-gray-700">文件大小：</span>
              <span className="text-gray-600">{formatFileSize(photo.size)}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">上传时间：</span>
              <span className="text-gray-600">
                {new Date(photo.created_at).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="font-medium text-gray-700">文件类型：</span>
              <span className="text-gray-600">{photo.mimetype}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">尺寸：</span>
              <span className="text-gray-600">{photo.width} × {photo.height}</span>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => onDelete(photo.id)}
              className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              删除照片
            </button>
            <div className="space-x-3">
              <button
                onClick={onClose}
                className="btn-secondary"
              >
                关闭
              </button>
              <button
                onClick={handleDownload}
                className="btn-primary"
              >
                下载（带水印）
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoModal;
