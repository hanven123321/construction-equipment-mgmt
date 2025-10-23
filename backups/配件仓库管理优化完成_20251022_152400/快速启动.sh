#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 配件仓库管理优化完整版"
echo "🎯 功能模块: 维保台账管理 + 配件仓库管理(优化版)"

# 启动后端服务
echo "启动后端服务..."
cd /Users/macpro/construction-equipment-mgmt/equipment-backend
npm run dev &

# 等待2秒后启动前端
sleep 2
echo "启动前端服务..."
cd /Users/macpro/construction-equipment-mgmt/equipment-frontend
npm run dev

echo "✅ 系统启动完成！"
echo "📍 访问地址: http://localhost:5173"
echo "👤 测试账户: admin / admin123"
echo ""
echo "🔧 测试优化功能:"
echo "   1. 配件仓库管理页面回退按钮"
echo "   2. 统计卡片点击筛选功能"
echo "   3. 操作按钮垂直布局"
echo "   4. 预警标签详细信息查看"
echo ""
echo "💡 特色优化:"
echo "   - 交互式统计卡片"
echo "   - 响应式按钮布局"
echo "   - 直观的导航系统"
echo "   - 完整的用户反馈"
