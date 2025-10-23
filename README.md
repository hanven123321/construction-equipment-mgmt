# 🏗️ 施工设备管理系统

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Vue](https://img.shields.io/badge/Vue-3.3-green.svg)
![Node](https://img.shields.io/badge/Node-18+-green.svg)

一个功能完整的施工设备维保管理系统，包含6大核心模块，为企业提供全方位的设备管理解决方案。

## ✨ 特性

### 🎯 核心功能
- ✅ **维保台账管理** - 完整的设备维保记录管理
- ✅ **配件仓库管理** - 库存和出入库完整系统
- ✅ **维保到期提醒** - 智能预警和提醒功能  
- ✅ **配件采购申请** - 采购流程和审批系统
- ✅ **快速操作面板** - 一键快捷操作功能
- ✅ **维保报表系统** - 统计分析和数据导出

### 🛠 技术栈
**前端技术**
- Vue 3 + Composition API
- Element Plus UI 组件库
- Vite 构建工具
- 响应式设计

**后端技术**  
- Node.js + Express
- RESTful API 设计
- 内存数据模拟
- 模块化架构

## 🚀 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装和运行

\`\`\`bash
# 克隆项目
git clone https://github.com/hanven123321/construction-equipment-mgmt.git
cd construction-equipment-mgmt

# 安装后端依赖
cd equipment-backend
npm install

# 安装前端依赖  
cd ../equipment-frontend
npm install

# 启动开发环境
# 终端1: 启动后端
cd equipment-backend && npm run dev

# 终端2: 启动前端
cd equipment-frontend && npm run dev
\`\`\`

**访问地址**: http://localhost:5173  
**测试账户**: admin / admin123

## 📁 项目结构

\`\`\`
construction-equipment-mgmt/
├── equipment-frontend/     # Vue 3 前端
├── equipment-backend/      # Node.js 后端  
├── docs/                   # 项目文档
├── backups/               # 项目备份
├── LICENSE               # MIT 许可证
└── README.md            # 项目说明
\`\`\`

## 🔧 开发指南

### 前端开发
\`\`\`bash
cd equipment-frontend
npm run dev        # 开发服务器
npm run build      # 生产构建
npm run preview    # 预览生产构建
\`\`\`

### 后端开发  
\`\`\`bash
cd equipment-backend
npm run dev        # 开发服务器
\`\`\`

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件
