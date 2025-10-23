<template>
  <div class="maintenance-management">
    <!-- 顶部导航栏 -->
    <div class="navbar">
      <div class="navbar-left">
        <div class="logo">
          <el-icon size="24"><Opportunity /></el-icon>
          <span class="logo-text">设备管理系统 - 维保管理系统</span>
        </div>
      </div>
      <div class="navbar-right">
        <div class="user-info">
          <el-icon><User /></el-icon>
          <span class="username">{{ currentUser.name }}</span>
          <span class="user-role">管理员</span>
        </div>
        <el-button text @click="$router.push('/admin')" class="nav-btn">
          <el-icon><HomeFilled /></el-icon>
          返回主页
        </el-button>
        <el-button text @click="handleLogout" class="logout-btn">
          <el-icon><SwitchButton /></el-icon>
          退出登录
        </el-button>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="maintenance-content">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">维保管理系统</h1>
          <p class="page-description">维保台账、到期提醒、配件管理、库存预警</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="showQuickActions = true" class="quick-action-btn">
            <el-icon><Plus /></el-icon>
            快速操作
          </el-button>
        </div>
      </div>

      <!-- 功能模块卡片 -->
      <div class="module-cards">
        <!-- 维保台账 -->
        <div class="module-card maintenance-ledger-card" @click="navigateToMaintenanceLedger">
          <div class="card-icon">
            <el-icon size="48"><Notebook /></el-icon>
          </div>
          <div class="card-content">
            <h3>维保台账管理</h3>
            <p>建立自有设备维保台账，记录维护保养历史</p>
            <div class="card-stats">
              <div class="stat">
                <span class="stat-number">{{ stats.maintenanceTotal }}</span>
                <span class="stat-label">维保记录</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{ stats.pendingMaintenance }}</span>
                <span class="stat-label">待维保</span>
              </div>
            </div>
          </div>
          <div class="card-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <!-- 维保到期提醒 -->
        <div class="module-card maintenance-alert-card" @click="navigateToMaintenanceAlerts">
          <div class="card-icon">
            <el-icon size="48"><Bell /></el-icon>
          </div>
          <div class="card-content">
            <h3>维保到期提醒</h3>
            <p>根据维保记录设置提醒，避免设备超期维护</p>
            <div class="card-stats">
              <div class="stat">
                <span class="stat-number">{{ stats.overdueMaintenance }}</span>
                <span class="stat-label">已过期</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{ stats.upcomingMaintenance }}</span>
                <span class="stat-label">即将到期</span>
              </div>
            </div>
          </div>
          <div class="card-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <!-- 配件采购申请 -->
        <div class="module-card parts-purchase-card" @click="navigateToPartsPurchase">
          <div class="card-icon">
            <el-icon size="48"><ShoppingCart /></el-icon>
          </div>
          <div class="card-content">
            <h3>配件采购申请</h3>
            <p>配件采购申请、审批流程、供应商管理</p>
            <div class="card-stats">
              <div class="stat">
                <span class="stat-number">{{ stats.pendingPurchase }}</span>
                <span class="stat-label">待审批</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{ stats.urgentPurchase }}</span>
                <span class="stat-label">加急申请</span>
              </div>
            </div>
          </div>
          <div class="card-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <!-- 配件仓库管理 -->
        <div class="module-card parts-warehouse-card" @click="navigateToPartsWarehouse">
          <div class="card-icon">
            <el-icon size="48"><Box /></el-icon>
          </div>
          <div class="card-content">
            <h3>配件仓库管理</h3>
            <p>配件入库、出库管理、库存预警、消耗统计</p>
            <div class="card-stats">
              <div class="stat">
                <span class="stat-number">{{ stats.totalParts }}</span>
                <span class="stat-label">配件种类</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{ stats.lowStockParts }}</span>
                <span class="stat-label">库存预警</span>
              </div>
            </div>
          </div>
          <div class="card-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <!-- 维保报表系统 -->
        <div class="module-card reports-card" @click="navigateToReports">
          <div class="card-icon">
            <el-icon size="48"><DataAnalysis /></el-icon>
          </div>
          <div class="card-content">
            <h3>维保报表系统</h3>
            <p>统计报表、数据分析、图表展示、数据导出</p>
            <div class="card-stats">
              <div class="stat">
                <span class="stat-number">2</span>
                <span class="stat-label">报表类型</span>
              </div>
              <div class="stat">
                <span class="stat-number">5</span>
                <span class="stat-label">图表数量</span>
              </div>
            </div>
          </div>
          <div class="card-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </div>

      <!-- 维保到期提醒列表 -->
      <el-card class="alert-list-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">
              <el-icon><Warning /></el-icon>
              维保到期提醒
            </span>
            <el-button link type="primary" @click="viewAllAlerts">查看全部</el-button>
          </div>
        </template>
        <div class="alert-list">
          <div v-for="alert in maintenanceAlerts" :key="alert.id" class="alert-item" :class="getAlertClass(alert.level)">
            <div class="alert-icon">
              <el-icon v-if="alert.level === 'high'"><WarningFilled /></el-icon>
              <el-icon v-else-if="alert.level === 'medium'"><Warning /></el-icon>
              <el-icon v-else><InfoFilled /></el-icon>
            </div>
            <div class="alert-content">
              <div class="alert-title">{{ alert.equipmentName }}</div>
              <div class="alert-desc">{{ alert.maintenanceType }} - {{ alert.dueDate }}</div>
              <div class="alert-time">剩余 {{ alert.remainingDays }} 天</div>
            </div>
            <div class="alert-action">
              <el-button size="small" @click.stop="handleMaintenance(alert)">处理</el-button>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 快速操作菜单 -->
      <el-drawer
        v-model="showQuickActions"
        title="快速操作"
        direction="btt"
        size="40%"
      >
        <div class="quick-actions">
          <el-button type="primary" class="quick-action-btn" @click="handleQuickMaintenance">
            <el-icon><Tools /></el-icon>
            新增维保记录
          </el-button>
          <el-button type="success" class="quick-action-btn" @click="handleQuickPurchase">
            <el-icon><ShoppingCart /></el-icon>
            配件采购申请
          </el-button>
          <el-button type="warning" class="quick-action-btn" @click="handleQuickInbound">
            <el-icon><Box /></el-icon>
            配件入库登记
          </el-button>
          <el-button type="info" class="quick-action-btn" @click="handleQuickReport">
            <el-icon><Document /></el-icon>
            维保报表生成
          </el-button>
        </div>
      </el-drawer>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Opportunity,
  User,
  SwitchButton,
  HomeFilled,
  Plus,
  Notebook,
  Bell,
  ShoppingCart,
  Box,
  Warning,
  WarningFilled,
  InfoFilled,
  ArrowRight,
  Tools,
  Document,
  DataAnalysis
} from '@element-plus/icons-vue'

export default {
  name: 'MaintenanceManagement',
  components: {
    Opportunity,
    User,
    SwitchButton,
    HomeFilled,
    Plus,
    Notebook,
    Bell,
    ShoppingCart,
    Box,
    Warning,
    WarningFilled,
    InfoFilled,
    ArrowRight,
    Tools,
    Document,
    DataAnalysis
  },
  setup() {
    const router = useRouter()
    
    const currentUser = reactive({
      name: '',
      role: ''
    })

    const showQuickActions = ref(false)

    // 统计数据
    const stats = reactive({
      maintenanceTotal: 156,
      pendingMaintenance: 8,
      overdueMaintenance: 3,
      upcomingMaintenance: 12,
      pendingPurchase: 5,
      urgentPurchase: 2,
      totalParts: 89,
      lowStockParts: 7
    })

    // 维保到期提醒数据
    const maintenanceAlerts = ref([
      {
        id: 1,
        equipmentName: '卡特彼勒挖掘机-001',
        maintenanceType: '定期保养',
        dueDate: '2024-01-15',
        remainingDays: 5,
        level: 'high'
      },
      {
        id: 2,
        equipmentName: '徐工起重机-005',
        maintenanceType: '设备年检',
        dueDate: '2024-01-20',
        remainingDays: 10,
        level: 'high'
      },
      {
        id: 3,
        equipmentName: '山推推土机-003',
        maintenanceType: '润滑油更换',
        dueDate: '2024-01-25',
        remainingDays: 15,
        level: 'medium'
      },
      {
        id: 4,
        equipmentName: '装载机-008',
        maintenanceType: '滤清器更换',
        dueDate: '2024-02-01',
        remainingDays: 22,
        level: 'low'
      }
    ])

    // 生命周期
    onMounted(() => {
      loadUserInfo()
    })

    // 加载用户信息
    const loadUserInfo = () => {
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const user = JSON.parse(userData)
          currentUser.name = user.name
          currentUser.role = user.role
        }
      } catch (error) {
        console.error('加载用户信息失败:', error)
      }
    }

    // 获取提醒样式类
    const getAlertClass = (level) => {
      const classMap = {
        high: 'alert-high',
        medium: 'alert-medium',
        low: 'alert-low'
      }
      return classMap[level] || 'alert-low'
    }

    // 导航方法
    const navigateToMaintenanceLedger = () => {
      router.push('/maintenance/ledger')
    }

    const navigateToMaintenanceAlerts = () => {
      router.push('/maintenance/alerts')
    }

    const navigateToPartsPurchase = () => {
      router.push('/maintenance/purchase')
    }

    const navigateToPartsWarehouse = () => {
      router.push('/maintenance/parts-warehouse')
    }

    const navigateToReports = () => {
      router.push('/maintenance/reports')
    }

    const viewAllAlerts = () => {
      router.push('/maintenance/alerts')
    }

    // 处理维保
    const handleMaintenance = (alert) => {
      router.push('/maintenance/ledger')
    }

    // 快速操作方法
    const handleQuickMaintenance = () => {
      showQuickActions.value = false
      router.push('/maintenance/ledger')
    }

    const handleQuickPurchase = () => {
      showQuickActions.value = false
      router.push('/maintenance/purchase')
    }

    const handleQuickInbound = () => {
      showQuickActions.value = false
      router.push('/maintenance/parts-warehouse')
    }

    const handleQuickReport = () => {
      showQuickActions.value = false
      router.push('/maintenance/reports')
    }

    // 退出登录
    const handleLogout = async () => {
      try {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        ElMessage.success('退出登录成功')
        router.push('/login')
      } catch (error) {
        ElMessage.error('退出登录失败')
      }
    }

    return {
      currentUser,
      showQuickActions,
      stats,
      maintenanceAlerts,
      getAlertClass,
      navigateToMaintenanceLedger,
      navigateToMaintenanceAlerts,
      navigateToPartsPurchase,
      navigateToPartsWarehouse,
      navigateToReports,
      viewAllAlerts,
      handleMaintenance,
      handleQuickMaintenance,
      handleQuickPurchase,
      handleQuickInbound,
      handleQuickReport,
      handleLogout
    }
  }
}
</script>

<style scoped>
.maintenance-management {
  min-height: 100vh;
  background: #f5f7fa;
}

/* 导航栏样式 */
.navbar {
  height: 64px;
  background: linear-gradient(135deg, #0c1e3e 0%, #1a3a6d 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.navbar-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.1);
  padding: 8px 16px;
  border-radius: 8px;
  backdrop-filter: blur(10px);
}

.username {
  font-weight: 500;
}

.user-role {
  font-size: 12px;
  opacity: 0.8;
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 12px;
}

.nav-btn,
.logout-btn {
  color: white !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
}

.nav-btn:hover,
.logout-btn:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}

/* 主要内容区域 */
.maintenance-content {
  padding: 24px;
  min-height: calc(100vh - 64px);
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
  font-size: 28px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 16px;
  color: #8c8c8c;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.quick-action-btn {
  height: 40px;
  font-weight: 500;
}

/* 功能模块卡片 */
.module-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.module-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 20px;
}

.module-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.maintenance-ledger-card:hover {
  border-color: #1890ff;
  background: linear-gradient(135deg, #f0f8ff, #e6f7ff);
}

.maintenance-alert-card:hover {
  border-color: #fa8c16;
  background: linear-gradient(135deg, #fff7e6, #fff2e8);
}

.parts-purchase-card:hover {
  border-color: #52c41a;
  background: linear-gradient(135deg, #f6ffed, #f0fff3);
}

.parts-warehouse-card:hover {
  border-color: #722ed1;
  background: linear-gradient(135deg, #f9f0ff, #efdbff);
}

.reports-card:hover {
  border-color: #fa541c;
  background: linear-gradient(135deg, #fff2e8, #fff7e6);
}

.card-icon {
  flex-shrink: 0;
}

.maintenance-ledger-card .card-icon {
  color: #1890ff;
}

.maintenance-alert-card .card-icon {
  color: #fa8c16;
}

.parts-purchase-card .card-icon {
  color: #52c41a;
}

.parts-warehouse-card .card-icon {
  color: #722ed1;
}

.reports-card .card-icon {
  color: #fa541c;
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
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #8c8c8c;
  line-height: 1.5;
}

.card-stats {
  display: flex;
  gap: 20px;
}

.stat {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: #262626;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #8c8c8c;
}

.card-arrow {
  color: #bfbfbf;
  transition: all 0.3s ease;
}

.module-card:hover .card-arrow {
  color: #1890ff;
  transform: translateX(4px);
}

/* 提醒列表 */
.alert-list-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.alert-list {
  padding: 20px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.alert-item:last-child {
  margin-bottom: 0;
}

.alert-item:hover {
  background: #fafafa;
}

.alert-high {
  border-left: 4px solid #ff4d4f;
  background: linear-gradient(135deg, #fff2f0, #fff2f0);
}

.alert-medium {
  border-left: 4px solid #fa8c16;
  background: linear-gradient(135deg, #fff7e6, #fff7e6);
}

.alert-low {
  border-left: 4px solid #52c41a;
  background: linear-gradient(135deg, #f6ffed, #f6ffed);
}

.alert-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-high .alert-icon {
  background: #ff4d4f;
  color: white;
}

.alert-medium .alert-icon {
  background: #fa8c16;
  color: white;
}

.alert-low .alert-icon {
  background: #52c41a;
  color: white;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 4px;
}

.alert-desc {
  font-size: 12px;
  color: #8c8c8c;
  margin-bottom: 4px;
}

.alert-time {
  font-size: 12px;
  color: #8c8c8c;
}

.alert-action {
  flex-shrink: 0;
}

/* 快速操作菜单 */
.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 20px;
}

.quick-action-btn {
  height: 80px;
  font-size: 16px;
  font-weight: 500;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .module-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .quick-actions {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .maintenance-content {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .module-cards {
    grid-template-columns: 1fr;
  }
  
  .module-card {
    padding: 20px;
  }
  
  .card-stats {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
