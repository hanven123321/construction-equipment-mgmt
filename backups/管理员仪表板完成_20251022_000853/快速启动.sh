#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 管理员仪表板完整版"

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
echo "   管理员: admin / admin123"
echo "   调度员: dispatcher1 / dispatch123" 
echo "   燃油管理: fuel1 / fuel123"
