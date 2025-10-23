#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 维保台账优化完整版"
echo "🎯 功能特性: 数据同步 + 交互优化 + 维修分析"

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
echo "   1. 维保台账页面返回按钮导航"
echo "   2. 点击统计卡片进行智能筛选"
echo "   3. 使用'同步设备数据'功能"
echo "   4. 查看维修率分析模块"
echo "   5. 测试设备选择联动功能"
echo ""
echo "💡 优化亮点:"
echo "   - 设备数据实时同步"
echo "   - 交互式统计卡片"
echo "   - 智能维修率分析"
echo "   - 完整的用户导航"
