#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 快速操作面板完整版"
echo "🎯 功能模块: 5/6 模块完成"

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
echo "⚡ 测试快速操作面板功能:"
echo "   1. 登录系统进入维保管理"
echo "   2. 点击'快速操作'按钮"
echo "   3. 点击'更多快速操作'进入面板"
echo "   4. 测试所有6个快速操作功能"
echo "   5. 验证跳转和确认对话框"
echo ""
echo "💡 系统特色:"
echo "   - 六大快速操作功能"
echo "   - 精美的卡片设计"
echo "   - 确认对话框保护"
echo "   - 完整的用户反馈"
