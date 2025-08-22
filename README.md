# 在线相册平台 - 依赖版本安装说明

## 📋 项目概述

这是一个基于 React + Express.js 的前后端分离在线相册平台，支持用户注册登录、照片上传管理、自动水印添加等功能。

## 🛠️ 技术栈

- **前端**: React 18 + React Router + Tailwind CSS
- **后端**: Express.js + SQLite + JWT
- **构建工具**: Webpack 5 + Babel
- **图片处理**: Canvas + Multer

## 📦 依赖版本说明

### 生产依赖 (dependencies)

| 包名 | 版本 | 用途 |
|------|------|------|
| react | ^18.2.0 | React 核心库 |
| react-dom | ^18.2.0 | React DOM 渲染 |
| react-router-dom | ^6.8.0 | 前端路由管理 |
| axios | ^1.6.0 | HTTP 请求客户端 |
| express | ^4.18.2 | Node.js Web 框架 |
| cors | ^2.8.5 | 跨域资源共享中间件 |
| bcryptjs | ^2.4.3 | 密码加密库 |
| jsonwebtoken | ^9.0.2 | JWT token 生成验证 |
| multer | ^1.4.5-lts.1 | 文件上传中间件 |
| sqlite3 | ^5.1.6 | SQLite 数据库驱动 |
| canvas | ^2.11.2 | 图片处理和水印添加 |
| uuid | ^9.0.1 | 唯一标识符生成 |
| mime-types | ^2.1.35 | MIME 类型检测 |

### 开发依赖 (devDependencies)

| 包名 | 版本 | 用途 |
|------|------|------|
| @babel/core | ^7.23.5 | Babel 核心编译器 |
| @babel/preset-env | ^7.23.5 | Babel 环境预设 |
| @babel/preset-react | ^7.23.5 | Babel React 预设 |
| autoprefixer | ^10.4.16 | CSS 自动前缀 |
| babel-loader | ^9.1.3 | Webpack Babel 加载器 |
| css-loader | ^6.8.1 | CSS 文件加载器 |
| html-webpack-plugin | ^5.5.3 | HTML 模板插件 |
| postcss | ^8.4.31 | CSS 后处理器 |
| postcss-loader | ^7.3.3 | PostCSS 加载器 |
| style-loader | ^3.3.3 | 样式注入加载器 |
| tailwindcss | ^3.3.5 | 原子化 CSS 框架 |
| webpack | ^5.89.0 | 模块打包工具 |
| webpack-cli | ^5.1.4 | Webpack 命令行工具 |
| webpack-dev-server | ^4.15.1 | 开发服务器 |
| concurrently | ^8.2.2 | 并发运行多个命令 |
| nodemon | ^3.0.2 | Node.js 自动重启工具 |

## 🚀 安装步骤

### 1. 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 anpm

### 2. 克隆项目

```bash
git clone <项目地址>
cd photo-album-platform
```

### 3. 安装依赖

使用 anpm（推荐，速度更快）：
```bash
anpm install
```

或使用 npm：
```bash
npm install
```

### 4. 创建必要目录

项目会自动创建以下目录：
- `server/uploads/` - 照片存储目录
- `server/uploads/thumbnails/` - 缩略图存储目录

## 🔧 开发环境配置

### 1. 启动开发服务器

```bash
# 同时启动前端和后端开发服务器
npm run dev

# 或分别启动
npm run dev:client  # 前端开发服务器 (端口 3000)
npm run dev:server  # 后端开发服务器 (端口 3001)
```

### 2. 构建生产版本

```bash
npm run build
```

### 3. 启动生产服务器

```bash
npm run start:server
```

## 📝 重要版本说明

### 关键版本限制

1. **webpack-dev-server**: 必须使用 4.x 版本，不支持 5.x
2. **React**: 使用 18.x 版本，支持最新特性
3. **Node.js**: 建议使用 16+ 版本
4. **SQLite3**: 使用 5.1.6 版本，确保稳定性

### 兼容性说明

- **Canvas**: 需要系统支持 Cairo 图形库
- **SQLite3**: 包含原生二进制文件，安装时可能需要编译
- **bcryptjs**: 纯 JavaScript 实现，无需原生依赖

## 🐛 常见安装问题

### 1. Canvas 安装失败

**问题**: Canvas 依赖系统图形库
**解决方案**:
```bash
# Ubuntu/Debian
sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev

# macOS
brew install pkg-config cairo pango libpng jpeg giflib librsvg

# Windows
# 使用 windows-build-tools
npm install --global windows-build-tools
```

### 2. SQLite3 编译问题

**问题**: 原生模块编译失败
**解决方案**:
```bash
# 重新编译
npm rebuild sqlite3

# 或使用预编译版本
npm install sqlite3 --build-from-source
```

### 3. 权限问题

**问题**: 文件上传目录权限不足
**解决方案**:
```bash
# 确保上传目录有写权限
chmod 755 server/uploads
chmod 755 server/uploads/thumbnails
```

## 🔒 安全配置

### 环境变量

创建 `.env` 文件（可选）：
```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=3001
NODE_ENV=development
```

### 生产环境建议

1. 更改默认 JWT 密钥
2. 配置 HTTPS
3. 设置文件上传大小限制
4. 配置 CORS 白名单
5. 启用日志记录

## 📊 项目结构

```
photo-album-platform/
├── src/                    # 前端源码
│   ├── components/         # React 组件
│   ├── contexts/          # React Context
│   ├── utils/             # 工具函数
│   └── styles/            # 样式文件
├── server/                # 后端源码
│   ├── routes/            # API 路由
│   ├── middleware/        # 中间件
│   └── uploads/           # 文件存储
├── webpack.config.js      # Webpack 配置
├── tailwind.config.js     # Tailwind 配置
└── package.json           # 依赖配置
```

## 🎯 功能特性

- ✅ 用户注册登录系统
- ✅ JWT 身份认证
- ✅ 照片上传管理
- ✅ 自动缩略图生成
- ✅ 照片搜索功能
- ✅ 下载时自动添加水印
- ✅ 响应式设计
- ✅ 拖拽上传支持

## 📞 技术支持

如遇到安装或使用问题，请检查：
1. Node.js 版本是否符合要求
2. 系统是否安装必要的编译工具
3. 网络连接是否正常
4. 磁盘空间是否充足

---

**注意**: 首次安装可能需要较长时间，特别是 Canvas 和 SQLite3 等包含原生代码的依赖。建议使用 anpm 以获得更好的下载速度。
