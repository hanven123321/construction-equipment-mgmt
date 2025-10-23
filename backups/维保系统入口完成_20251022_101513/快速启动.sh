#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 维保系统入口完整版"
echo "🎯 功能模块: 登录系统 + 管理员仪表板 + 设备清单管理 + 维保系统入口"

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
echo "👤 测试账户:"
echo "   管理员: admin / admin123 (推荐测试)"
echo "   调度员: dispatcher1 / dispatch123" 
echo "   燃油管理: fuel1 / fuel123"
echo ""
echo "📊 测试流程:"
echo "   1. 使用admin登录"
echo "   2. 查看管理员仪表板五个功能窗口"
echo "   3. 点击'维保系统'进入维保管理页面"
echo "   4. 点击'设备数据更新'进入设备清单管理"
echo "   5. 测试设备类型筛选功能"
