#!/bin/bash
echo "🚀 快速启动施工设备管理系统"
echo "📅 备份时间: $(date)"
echo "📁 项目版本: 采购审批集成完整版"
echo "🎯 功能模块: 4.5/6 模块完成"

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
echo "📋 测试采购审批集成功能:"
echo "   1. 登录管理员账户进入控制台"
echo "   2. 查看右下角'采购审批待办'卡片"
echo "   3. 点击'审批'按钮打开审批对话框"
echo "   4. 查看申请详情和物品清单"
echo "   5. 测试通过和拒绝审批功能"
echo "   6. 验证审批后列表自动更新"
echo ""
echo "💡 集成亮点:"
echo "   - 管理员控制台直接审批"
echo "   - 实时待办状态显示"
echo "   - 完整的审批流程"
echo "   - 优化的用户体验"
