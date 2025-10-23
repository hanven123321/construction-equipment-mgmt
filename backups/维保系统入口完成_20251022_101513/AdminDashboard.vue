<template>
  <div class="admin-dashboard">
    <!-- 顶部导航栏 -->
    <div class="navbar">
      <div class="navbar-left">
        <div class="logo">
          <el-icon size="24"><Opportunity /></el-icon>
          <span class="logo-text">设备管理系统 - 管理员控制台</span>
        </div>
      </div>
      <div class="navbar-right">
        <div class="user-info">
          <el-icon><User /></el-icon>
          <span class="username">{{ currentUser.name }}</span>
          <span class="user-role">管理员</span>
        </div>
        <el-button text @click="handleLogout" class="logout-btn">
          <el-icon><SwitchButton /></el-icon>
          退出登录
        </el-button>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="dashboard-content">
      <!-- 顶部五个功能窗口 -->
      <div class="function-windows">
        <!-- 设备调度入口 -->
        <div class="function-window dispatch-window" @click="navigateToDispatch">
          <div class="window-icon">
            <el-icon size="48"><DataBoard /></el-icon>
          </div>
          <div class="window-content">
            <h3>设备调度管理</h3>
            <p>设备调度、任务分配、状态监控</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">12</span>
                <span class="stat-label">运行中</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">3</span>
                <span class="stat-label">待调度</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="primary" size="small">进入系统</el-button>
          </div>
        </div>

        <!-- 设备数据更新 -->
        <div class="function-window data-window" @click="navigateToDataUpdate">
          <div class="window-icon">
            <el-icon size="48"><Refresh /></el-icon>
          </div>
          <div class="window-content">
            <h3>设备数据更新</h3>
            <p>台账同步、数据维护、信息更新</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">{{ equipmentStats.total }}</span>
                <span class="stat-label">总设备</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ equipmentStats.owned }}</span>
                <span class="stat-label">自有设备</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="success" size="small" @click.stop="navigateToEquipmentSync">台账同步</el-button>
          </div>
        </div>

        <!-- 维保系统 -->
        <div class="function-window maintenance-window" @click="navigateToMaintenance">
          <div class="window-icon">
            <el-icon size="48"><Tools /></el-icon>
          </div>
          <div class="window-content">
            <h3>维保系统</h3>
            <p>维保台账、到期提醒、配件管理</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">{{ maintenanceStats.pending }}</span>
                <span class="stat-label">待维保</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ maintenanceStats.overdue }}</span>
                <span class="stat-label">已过期</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="warning" size="small">进入系统</el-button>
          </div>
        </div>

        <!-- 燃油管理 -->
        <div class="function-window fuel-window" @click="navigateToFuel">
          <div class="window-icon">
            <el-icon size="48"><TrendCharts /></el-icon>
          </div>
          <div class="window-content">
            <h3>燃油管理系统</h3>
            <p>燃油消耗、成本统计、油料管理</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">2,856</span>
                <span class="stat-label">今日油耗(L)</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">¥18,240</span>
                <span class="stat-label">油料成本</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="warning" size="small">进入系统</el-button>
          </div>
        </div>

        <!-- 设备实时位置 -->
        <div class="function-window location-window" @click="navigateToLocation">
          <div class="window-icon">
            <el-icon size="48"><Location /></el-icon>
          </div>
          <div class="window-content">
            <h3>设备实时位置</h3>
            <p>GPS定位、轨迹跟踪、地理围栏</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">23</span>
                <span class="stat-label">在线设备</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">2</span>
                <span class="stat-label">异常位置</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="info" size="small">查看地图</el-button>
          </div>
        </div>
      </div>

      <!-- 底部统计图表区域 -->
      <div class="statistics-section">
        <!-- 左侧：设备使用率统计 -->
        <el-card class="stat-card usage-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><DataAnalysis /></el-icon>
                设备当天使用率统计
              </span>
              <el-button link type="primary" @click="viewUsageDetails">查看详情</el-button>
            </div>
          </template>
          <div class="chart-container">
            <div class="usage-chart">
              <div class="chart-bars">
                <div v-for="item in usageData" :key="item.name" class="bar-item">
                  <div class="bar-label">{{ item.name }}</div>
                  <div class="bar-track">
                    <div 
                      class="bar-fill" 
                      :style="{ width: item.percentage + '%' }"
                      :class="getUsageLevel(item.percentage)"
                    ></div>
                  </div>
                  <div class="bar-value">{{ item.percentage }}%</div>
                </div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color high-usage"></div>
                <span>高使用率 (>80%)</span>
              </div>
              <div class="legend-item">
                <div class="legend-color medium-usage"></div>
                <span>中等使用率 (50-80%)</span>
              </div>
              <div class="legend-item">
                <div class="legend-color low-usage"></div>
                <span>低使用率 (<50%)</span>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 右侧：四个报警统计 -->
        <div class="alert-cards">
          <!-- 设备故障率统计 -->
          <el-card class="alert-card fault-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><Warning /></el-icon>
                  设备故障率统计
                </span>
              </div>
            </template>
            <div class="alert-content">
              <div class="fault-chart">
                <div class="fault-circle">
                  <div class="circle-progress" :style="{ background: `conic-gradient(#ff4d4f ${faultRate * 3.6}deg, #f0f0f0 0deg)` }">
                    <div class="circle-inner">
                      <span class="fault-percentage">{{ (faultRate * 100).toFixed(1) }}%</span>
                    </div>
                  </div>
                </div>
                <div class="fault-details">
                  <div class="fault-item">
                    <span class="fault-label">故障设备</span>
                    <span class="fault-value">8台</span>
                  </div>
                  <div class="fault-item">
                    <span class="fault-label">维修中</span>
                    <span class="fault-value">5台</span>
                  </div>
                  <div class="fault-item">
                    <span class="fault-label">待检修</span>
                    <span class="fault-value">3台</span>
                  </div>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 维保到期提醒 -->
          <el-card class="alert-card maintenance-alert-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><Clock /></el-icon>
                  维保到期提醒
                </span>
              </div>
            </template>
            <div class="alert-content">
              <div class="maintenance-alerts">
                <div v-for="alert in maintenanceAlerts" :key="alert.id" class="maintenance-item">
                  <div class="maintenance-info">
                    <span class="equipment-name">{{ alert.equipmentName }}</span>
                    <span class="maintenance-time">{{ alert.type }} - {{ alert.dueDate }}</span>
                  </div>
                  <el-tag :type="getMaintenanceAlertLevel(alert.level)" size="small">
                    {{ getMaintenanceAlertText(alert.level) }}
                  </el-tag>
                </div>
              </div>
              <div class="alert-summary">
                <span>共 {{ maintenanceAlerts.length }} 项维保到期</span>
              </div>
            </div>
          </el-card>

          <!-- 设备停滞报警 -->
          <el-card class="alert-card idle-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><Opportunity /></el-icon>
                  设备停滞报警
                </span>
              </div>
            </template>
            <div class="alert-content">
              <div class="idle-alerts">
                <div v-for="alert in idleAlerts" :key="alert.id" class="idle-item">
                  <div class="idle-info">
                    <span class="equipment-name">{{ alert.equipmentName }}</span>
                    <span class="idle-time">停滞 {{ alert.idleTime }}</span>
                  </div>
                  <el-tag :type="getAlertLevel(alert.level)" size="small">
                    {{ getAlertText(alert.level) }}
                  </el-tag>
                </div>
              </div>
              <div class="alert-summary">
                <span>共 {{ idleAlerts.length }} 台设备停滞</span>
              </div>
            </div>
          </el-card>

          <!-- 设备燃油异常报警 -->
          <el-card class="alert-card fuel-alert-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><WarningFilled /></el-icon>
                  设备燃油异常报警
                </span>
              </div>
            </template>
            <div class="alert-content">
              <div class="fuel-alerts">
                <div v-for="alert in fuelAlerts" :key="alert.id" class="fuel-item">
                  <div class="fuel-info">
                    <span class="equipment-name">{{ alert.equipmentName }}</span>
                    <span class="fuel-metric">{{ alert.metric }}: {{ alert.value }}</span>
                  </div>
                  <el-tag :type="alert.type" size="small">
                    {{ alert.status }}
                  </el-tag>
                </div>
              </div>
              <div class="alert-summary">
                <span>共 {{ fuelAlerts.length }} 项燃油异常</span>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Opportunity,
  User,
  SwitchButton,
  DataBoard,
  Refresh,
  Tools,
  TrendCharts,
  Location,
  DataAnalysis,
  Warning,
  Clock,
  WarningFilled
} from '@element-plus/icons-vue'

export default {
  name: 'AdminDashboard',
  components: {
    Opportunity,
    User,
    SwitchButton,
    DataBoard,
    Refresh,
    Tools,
    TrendCharts,
    Location,
    DataAnalysis,
    Warning,
    Clock,
    WarningFilled
  },
  setup() {
    const router = useRouter()
    
    const currentUser = reactive({
      name: '',
      role: ''
    })

    // 设备统计数据
    const equipmentStats = reactive({
      total: 156,
      owned: 128,
      rented: 28
    })

    // 维保统计数据
    const maintenanceStats = reactive({
      pending: 8,
      overdue: 3
    })

    // 设备使用率数据
    const usageData = ref([
      { name: '挖掘机', percentage: 85 },
      { name: '起重机', percentage: 72 },
      { name: '推土机', percentage: 63 },
      { name: '压路机', percentage: 45 },
      { name: '装载机', percentage: 78 },
      { name: '混凝土泵', percentage: 91 }
    ])

    // 故障率数据
    const faultRate = ref(0.084) // 8.4%

    // 维保到期提醒数据
    const maintenanceAlerts = ref([
      { id: 1, equipmentName: '挖掘机-001', type: '定期保养', dueDate: '2024-01-15', level: 'high' },
      { id: 2, equipmentName: '起重机-005', type: '设备年检', dueDate: '2024-01-20', level: 'high' },
      { id: 3, equipmentName: '推土机-003', type: '润滑油更换', dueDate: '2024-01-25', level: 'medium' },
      { id: 4, equipmentName: '装载机-008', type: '滤清器更换', dueDate: '2024-02-01', level: 'low' }
    ])

    // 停滞报警数据
    const idleAlerts = ref([
      { id: 1, equipmentName: '挖掘机-003', idleTime: '3小时25分', level: 'high' },
      { id: 2, equipmentName: '起重机-007', idleTime: '2小时10分', level: 'medium' },
      { id: 3, equipmentName: '推土机-012', idleTime: '5小时45分', level: 'high' }
    ])

    // 燃油异常报警数据
    const fuelAlerts = ref([
      { id: 1, equipmentName: '挖掘机-008', metric: '油耗异常', value: '45L/h', type: 'danger', status: '严重' },
      { id: 2, equipmentName: '起重机-003', metric: '油位过低', value: '12%', type: 'warning', status: '警告' }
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

    // 获取使用率级别
    const getUsageLevel = (percentage) => {
      if (percentage > 80) return 'high-usage'
      if (percentage > 50) return 'medium-usage'
      return 'low-usage'
    }

    // 获取报警级别
    const getAlertLevel = (level) => {
      const levelMap = {
        high: 'danger',
        medium: 'warning',
        low: 'info'
      }
      return levelMap[level] || 'info'
    }

    // 获取报警文本
    const getAlertText = (level) => {
      const textMap = {
        high: '严重',
        medium: '警告',
        low: '注意'
      }
      return textMap[level] || '注意'
    }

    // 获取维保报警级别
    const getMaintenanceAlertLevel = (level) => {
      const levelMap = {
        high: 'danger',
        medium: 'warning',
        low: 'info'
      }
      return levelMap[level] || 'info'
    }

    // 获取维保报警文本
    const getMaintenanceAlertText = (level) => {
      const textMap = {
        high: '紧急',
        medium: '重要',
        low: '一般'
      }
      return textMap[level] || '一般'
    }

    // 导航方法
    const navigateToDispatch = () => {
      router.push('/dispatch')
    }

    const navigateToDataUpdate = () => {
      router.push('/equipment-management')
    }

    const navigateToMaintenance = () => {
      router.push('/maintenance')
    }

    const navigateToEquipmentSync = () => {
      router.push('/equipment-ledger-sync')
    }

    const navigateToFuel = () => {
      ElMessage.info('燃油管理功能开发中')
    }

    const navigateToLocation = () => {
      ElMessage.info('设备实时位置功能开发中')
    }

    const viewUsageDetails = () => {
      ElMessage.info('设备使用率详情功能开发中')
    }

    // 退出登录
    const handleLogout = async () => {
      try {
        await ElMessageBox.confirm(
          '确定要退出登录吗？',
          '退出确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        ElMessage.success('退出登录成功')
        router.push('/login')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('退出登录失败')
        }
      }
    }

    return {
      currentUser,
      equipmentStats,
      maintenanceStats,
      usageData,
      faultRate,
      maintenanceAlerts,
      idleAlerts,
      fuelAlerts,
      getUsageLevel,
      getAlertLevel,
      getAlertText,
      getMaintenanceAlertLevel,
      getMaintenanceAlertText,
      navigateToDispatch,
      navigateToDataUpdate,
      navigateToMaintenance,
      navigateToEquipmentSync,
      navigateToFuel,
      navigateToLocation,
      viewUsageDetails,
      handleLogout
    }
  }
}
</script>

<style scoped>
.admin-dashboard {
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

.logout-btn {
  color: white !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}

/* 主要内容区域 */
.dashboard-content {
  padding: 24px;
  min-height: calc(100vh - 64px);
}

/* 功能窗口区域 */
.function-windows {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.function-window {
  background: white;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 200px;
}

.function-window:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.dispatch-window:hover {
  border-color: #1890ff;
  background: linear-gradient(135deg, #f0f8ff, #e6f7ff);
}

.data-window:hover {
  border-color: #52c41a;
  background: linear-gradient(135deg, #f6ffed, #f0fff3);
}

.maintenance-window:hover {
  border-color: #fa8c16;
  background: linear-gradient(135deg, #fff7e6, #fff2e8);
}

.fuel-window:hover {
  border-color: #722ed1;
  background: linear-gradient(135deg, #f9f0ff, #efdbff);
}

.location-window:hover {
  border-color: #13c2c2;
  background: linear-gradient(135deg, #e6fffb, #b5f5ec);
}

.window-icon {
  text-align: center;
  margin-bottom: 16px;
}

.dispatch-window .window-icon {
  color: #1890ff;
}

.data-window .window-icon {
  color: #52c41a;
}

.maintenance-window .window-icon {
  color: #fa8c16;
}

.fuel-window .window-icon {
  color: #722ed1;
}

.location-window .window-icon {
  color: #13c2c2;
}

.window-content h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #262626;
}

.window-content p {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #8c8c8c;
  line-height: 1.5;
}

.window-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.stat-item {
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

.window-action {
  text-align: center;
}

/* 统计区域 */
.statistics-section {
  display: grid;
  grid-template-columns: 1fr 500px;
  gap: 20px;
}

.stat-card, .alert-card {
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border: none;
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

/* 使用率图表 */
.chart-container {
  padding: 20px;
}

.usage-chart {
  margin-bottom: 20px;
}

.bar-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
}

.bar-label {
  width: 80px;
  font-size: 14px;
  color: #262626;
}

.bar-track {
  flex: 1;
  height: 20px;
  background: #f0f0f0;
  border-radius: 10px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.high-usage {
  background: linear-gradient(90deg, #ff4d4f, #ff7875);
}

.medium-usage {
  background: linear-gradient(90deg, #fa8c16, #ffa940);
}

.low-usage {
  background: linear-gradient(90deg, #52c41a, #73d13d);
}

.bar-value {
  width: 40px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #262626;
}

.chart-legend {
  display: flex;
  justify-content: space-around;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #8c8c8c;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.high-usage {
  background: #ff4d4f;
}

.medium-usage {
  background: #fa8c16;
}

.low-usage {
  background: #52c41a;
}

/* 报警卡片区域 */
.alert-cards {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.alert-content {
  padding: 20px;
}

/* 故障率图表 */
.fault-chart {
  display: flex;
  align-items: center;
  gap: 20px;
}

.fault-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: #f0f0f0;
  position: relative;
}

.circle-progress {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  position: relative;
}

.circle-inner {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fault-percentage {
  font-size: 16px;
  font-weight: 700;
  color: #ff4d4f;
}

.fault-details {
  flex: 1;
}

.fault-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.fault-item:last-child {
  border-bottom: none;
}

.fault-label {
  font-size: 14px;
  color: #8c8c8c;
}

.fault-value {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
}

/* 维保报警 */
.maintenance-alerts {
  margin-bottom: 16px;
}

.maintenance-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.maintenance-item:last-child {
  border-bottom: none;
}

.maintenance-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.equipment-name {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.maintenance-time {
  font-size: 12px;
  color: #8c8c8c;
}

/* 停滞报警 */
.idle-alerts {
  margin-bottom: 16px;
}

.idle-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.idle-item:last-child {
  border-bottom: none;
}

.idle-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* 燃油报警 */
.fuel-alerts {
  margin-bottom: 16px;
}

.fuel-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.fuel-item:last-child {
  border-bottom: none;
}

.fuel-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fuel-metric {
  font-size: 12px;
  color: #8c8c8c;
}

.alert-summary {
  text-align: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  font-size: 12px;
  color: #8c8c8c;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .function-windows {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .statistics-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1200px) {
  .function-windows {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .function-windows {
    grid-template-columns: 1fr;
  }
  
  .dashboard-content {
    padding: 16px;
  }
  
  .function-window {
    padding: 20px;
  }
}
</style>
