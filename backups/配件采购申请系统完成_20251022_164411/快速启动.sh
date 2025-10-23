#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 配件采购申请系统完整版"
echo "🎯 功能模块: 维保台账 + 配件仓库 + 到期提醒 + 采购申请"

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
echo "🛒 测试配件采购申请功能:"
echo "   1. 点击'配件采购申请'卡片进入系统"
echo "   2. 点击'新建采购申请'创建新申请"
echo "   3. 填写完整的采购申请信息"
echo "   4. 添加多个采购物品并计算金额"
echo "   5. 测试编辑和删除功能"
echo "   6. 查看申请详情和审批历史"
echo ""
echo "💡 系统特色:"
echo "   - 完整的采购申请流程"
echo "   - 动态物品管理"
echo "   - 实时金额计算"
echo "   - 供应商集成管理"
