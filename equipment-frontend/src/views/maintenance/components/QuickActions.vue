<template>
  <div class="quick-actions">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">快速操作面板</h1>
        <p class="page-description">一键快捷操作，提升工作效率</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.push('/maintenance')">
          <el-icon><ArrowLeft /></el-icon>
          返回维保系统
        </el-button>
      </div>
    </div>

    <!-- 快速操作卡片网格 -->
    <div class="quick-actions-grid">
      <!-- 新增维保记录 -->
      <div class="action-card maintenance-card" @click="handleQuickMaintenance">
        <div class="card-icon">
          <el-icon><Tools /></el-icon>
        </div>
        <div class="card-content">
          <h3>新增维保记录</h3>
          <p>快速记录设备维护保养信息</p>
          <div class="action-stats">
            <span class="stat">今日已完成: 3</span>
          </div>
        </div>
        <div class="card-arrow">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>

      <!-- 快速采购申请 -->
      <div class="action-card purchase-card" @click="handleQuickPurchase">
        <div class="card-icon">
          <el-icon><ShoppingCart /></el-icon>
        </div>
        <div class="card-content">
          <h3>快速采购申请</h3>
          <p>简化流程，快速提交配件采购</p>
          <div class="action-stats">
            <span class="stat">待审批: 2</span>
          </div>
        </div>
        <div class="card-arrow">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>

      <!-- 配件入库登记 -->
      <div class="action-card inbound-card" @click="handleQuickInbound">
        <div class="card-icon">
          <el-icon><Box /></el-icon>
        </div>
        <div class="card-content">
          <h3>配件入库登记</h3>
          <p>快速登记配件入库信息</p>
          <div class="action-stats">
            <span class="stat">本月入库: 15</span>
          </div>
        </div>
        <div class="card-arrow">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>

      <!-- 维保报表生成 -->
      <div class="action-card report-card" @click="handleQuickReport">
        <div class="card-icon">
          <el-icon><Document /></el-icon>
        </div>
        <div class="card-content">
          <h3>维保报表生成</h3>
          <p>一键生成常用维保统计报表</p>
          <div class="action-stats">
            <span class="stat">常用报表: 4种</span>
          </div>
        </div>
        <div class="card-arrow">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>

      <!-- 设备状态检查 -->
      <div class="action-card status-card" @click="handleEquipmentStatus">
        <div class="card-icon">
          <el-icon><Monitor /></el-icon>
        </div>
        <div class="card-content">
          <h3>设备状态检查</h3>
          <p>快速查看设备运行状态和维保情况</p>
          <div class="action-stats">
            <span class="stat">在线设备: 8</span>
          </div>
        </div>
        <div class="card-arrow">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>

      <!-- 库存预警查看 -->
      <div class="action-card alert-card" @click="handleStockAlerts">
        <div class="card-icon">
          <el-icon><Warning /></el-icon>
        </div>
        <div class="card-content">
          <h3>库存预警查看</h3>
          <p>快速查看库存不足的配件信息</p>
          <div class="action-stats">
            <span class="stat">预警配件: 3</span>
          </div>
        </div>
        <div class="card-arrow">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  ArrowRight,
  Tools,
  ShoppingCart,
  Box,
  Document,
  Monitor,
  Warning
} from '@element-plus/icons-vue'

const router = useRouter()

// 处理快速操作
const handleQuickMaintenance = () => {
  ElMessageBox.confirm(
    '是否跳转到维保台账管理页面？',
    '新增维保记录',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    router.push('/maintenance/ledger')
  })
}

const handleQuickPurchase = () => {
  ElMessageBox.confirm(
    '是否跳转到采购申请页面？',
    '快速采购申请',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    router.push('/maintenance/purchase')
  })
}

const handleQuickInbound = () => {
  ElMessageBox.confirm(
    '是否跳转到配件仓库管理页面？',
    '配件入库登记',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    router.push('/maintenance/parts-warehouse')
  })
}

const handleQuickReport = () => {
  ElMessage.success('维保报表生成功能开发中，敬请期待！')
}

const handleEquipmentStatus = () => {
  ElMessageBox.confirm(
    '是否跳转到设备清单管理页面？',
    '设备状态检查',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    router.push('/equipment-management')
  })
}

const handleStockAlerts = () => {
  ElMessageBox.confirm(
    '是否跳转到配件仓库管理页面查看库存预警？',
    '库存预警查看',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    router.push('/maintenance/parts-warehouse')
  })
}
</script>

<style scoped>
.quick-actions {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-left {
  flex: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.action-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  overflow: hidden;
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.action-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(135deg, #1890ff, #096dd9);
}

.maintenance-card::before {
  background: linear-gradient(135deg, #1890ff, #096dd9);
}

.purchase-card::before {
  background: linear-gradient(135deg, #52c41a, #389e0d);
}

.inbound-card::before {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.report-card::before {
  background: linear-gradient(135deg, #722ed1, #531dab);
}

.status-card::before {
  background: linear-gradient(135deg, #13c2c2, #08979c);
}

.alert-card::before {
  background: linear-gradient(135deg, #fa541c, #d4380d);
}

.action-card:hover::before {
  height: 6px;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
  flex-shrink: 0;
}

.maintenance-card .card-icon {
  background: linear-gradient(135deg, #1890ff, #096dd9);
}

.purchase-card .card-icon {
  background: linear-gradient(135deg, #52c41a, #389e0d);
}

.inbound-card .card-icon {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.report-card .card-icon {
  background: linear-gradient(135deg, #722ed1, #531dab);
}

.status-card .card-icon {
  background: linear-gradient(135deg, #13c2c2, #08979c);
}

.alert-card .card-icon {
  background: linear-gradient(135deg, #fa541c, #d4380d);
}

.card-content {
  flex: 1;
}

.card-content h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #262626;
}

.card-content p {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #8c8c8c;
  line-height: 1.5;
}

.action-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat {
  font-size: 12px;
  color: #8c8c8c;
  background: #f5f5f5;
  padding: 4px 8px;
  border-radius: 4px;
}

.card-arrow {
  color: #bfbfbf;
  transition: all 0.3s ease;
}

.action-card:hover .card-arrow {
  color: #1890ff;
  transform: translateX(4px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .action-card {
    padding: 20px;
  }
  
  .card-icon {
    width: 50px;
    height: 50px;
    font-size: 24px;
  }
}
</style>
