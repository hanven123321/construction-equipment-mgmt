#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 配件仓库管理完整版"
echo "🎯 功能模块: 维保台账管理 + 配件仓库管理"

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
echo "👤 测试流程:"
echo "   1. 使用admin/admin123登录"
echo "   2. 进入维保管理系统"
echo "   3. 测试维保台账管理功能"
echo "   4. 测试配件仓库管理功能"
echo ""
echo "💡 特色功能:"
echo "   - 配件库存预警"
echo "   - 快速入库/出库"
echo "   - 实时库存统计"
