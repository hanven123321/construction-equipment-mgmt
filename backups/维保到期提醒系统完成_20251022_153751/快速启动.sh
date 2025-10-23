#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 维保到期提醒系统完整版"
echo "🎯 功能模块: 维保台账 + 配件仓库 + 到期提醒"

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
echo "🔔 测试维保到期提醒功能:"
echo "   1. 点击'维保到期提醒'卡片进入系统"
echo "   2. 查看四级提醒分类统计"
echo "   3. 点击统计卡片进行智能筛选"
echo "   4. 查看提醒详情和处理建议"
echo "   5. 测试搜索和筛选功能"
echo ""
echo "💡 系统特色:"
echo "   - 智能提醒分类"
echo "   - 交互式统计卡片"
echo "   - 详细处理建议"
echo "   - 完整的用户界面"
