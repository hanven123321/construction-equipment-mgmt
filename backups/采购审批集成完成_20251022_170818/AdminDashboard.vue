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

        <!-- 设备数据更新入口 -->
        <div class="function-window data-update-window" @click="navigateToEquipmentManagement">
          <div class="window-icon">
            <el-icon size="48"><Setting /></el-icon>
          </div>
          <div class="window-content">
            <h3>设备数据更新</h3>
            <p>台账同步、数据维护、信息管理</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">156</span>
                <span class="stat-label">总设备</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">8</span>
                <span class="stat-label">待更新</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="primary" size="small">进入系统</el-button>
          </div>
        </div>

        <!-- 维保系统入口 -->
        <div class="function-window maintenance-window" @click="navigateToMaintenance">
          <div class="window-icon">
            <el-icon size="48"><Tools /></el-icon>
          </div>
          <div class="window-content">
            <h3>维保系统</h3>
            <p>维保台账、到期提醒、配件管理</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">23</span>
                <span class="stat-label">待维保</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">5</span>
                <span class="stat-label">已过期</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="primary" size="small">进入系统</el-button>
          </div>
        </div>

        <!-- 燃油管理系统入口 -->
        <div class="function-window fuel-window" @click="navigateToFuel">
          <div class="window-icon">
            <el-icon size="48"><Discount /></el-icon>
          </div>
          <div class="window-content">
            <h3>燃油管理系统</h3>
            <p>燃油消耗、成本统计、异常监控</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">2,850</span>
                <span class="stat-label">今日消耗(L)</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">3</span>
                <span class="stat-label">异常报警</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="primary" size="small">进入系统</el-button>
          </div>
        </div>

        <!-- 设备实时位置入口 -->
        <div class="function-window location-window" @click="navigateToLocation">
          <div class="window-icon">
            <el-icon size="48"><MapLocation /></el-icon>
          </div>
          <div class="window-content">
            <h3>设备实时位置</h3>
            <p>GPS定位、轨迹跟踪、区域监控</p>
            <div class="window-stats">
              <div class="stat-item">
                <span class="stat-number">45</span>
                <span class="stat-label">在线设备</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">2</span>
                <span class="stat-label">离线设备</span>
              </div>
            </div>
          </div>
          <div class="window-action">
            <el-button type="primary" size="small">进入系统</el-button>
          </div>
        </div>
      </div>

      <!-- 底部统计和报警区域 -->
      <div class="stats-alerts-area">
        <!-- 左侧统计区域 -->
        <div class="stats-section">
          <!-- 设备当天使用率统计 -->
          <el-card class="stat-card">
            <template #header>
              <div class="card-header">
                <span>设备当天使用率统计</span>
              </div>
            </template>
            <div class="usage-stats">
              <div class="usage-bar" v-for="stat in usageStats" :key="stat.type">
                <div class="usage-label">{{ stat.type }}</div>
                <div class="usage-progress">
                  <el-progress 
                    :percentage="stat.percentage" 
                    :color="stat.color"
                    :show-text="false"
                  />
                </div>
                <div class="usage-value">{{ stat.percentage }}%</div>
              </div>
            </div>
          </el-card>

          <!-- 设备故障率统计 -->
          <el-card class="stat-card">
            <template #header>
              <div class="card-header">
                <span>设备故障率统计</span>
              </div>
            </template>
            <div class="failure-stats">
              <div class="failure-item" v-for="stat in failureStats" :key="stat.type">
                <div class="failure-type">{{ stat.type }}</div>
                <div class="failure-rate">
                  <el-progress 
                    type="circle" 
                    :percentage="stat.rate" 
                    :color="stat.color"
                    :width="60"
                  />
                </div>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 右侧报警区域 -->
        <div class="alerts-section">
          <!-- 维保到期提醒 -->
          <el-card class="alert-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><Bell /></el-icon> 维保到期提醒</span>
                <el-button link type="primary" @click="navigateToMaintenanceAlerts">查看全部</el-button>
              </div>
            </template>
            <div class="alert-list">
              <div v-for="alert in maintenanceAlerts" :key="alert.id" class="alert-item">
                <div class="alert-icon" :class="getAlertLevelClass(alert.level)">
                  <el-icon><Warning /></el-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">{{ alert.equipment }}</div>
                  <div class="alert-desc">{{ alert.type }} - {{ alert.dueDate }}</div>
                </div>
                <div class="alert-action">
                  <el-button size="small" @click="handleMaintenance(alert)">处理</el-button>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 设备停滞报警 -->
          <el-card class="alert-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><VideoPause /></el-icon> 设备停滞报警</span>
                <el-button link type="primary">查看全部</el-button>
              </div>
            </template>
            <div class="alert-list">
              <div v-for="alert in stagnationAlerts" :key="alert.id" class="alert-item">
                <div class="alert-icon stagnation">
                  <el-icon><Clock /></el-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">{{ alert.equipment }}</div>
                  <div class="alert-desc">停滞 {{ alert.duration }}</div>
                </div>
                <div class="alert-action">
                  <el-button size="small">查看</el-button>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 设备燃油异常报警 -->
          <el-card class="alert-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><Warning /></el-icon> 设备燃油异常报警</span>
                <el-button link type="primary">查看全部</el-button>
              </div>
            </template>
            <div class="alert-list">
              <div v-for="alert in fuelAlerts" :key="alert.id" class="alert-item">
                <div class="alert-icon fuel-alert">
                  <el-icon><Warning /></el-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">{{ alert.equipment }}</div>
                  <div class="alert-desc">{{ alert.issue }}</div>
                </div>
                <div class="alert-action">
                  <el-button size="small">处理</el-button>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 采购审批待办 -->
          <el-card class="alert-card approval-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><DocumentChecked /></el-icon> 采购审批待办</span>
                <el-button link type="primary" @click="navigateToPurchaseApproval">查看全部</el-button>
              </div>
            </template>
            <div class="alert-list">
              <div v-if="approvalTasks.length === 0" class="empty-state">
                <el-icon><CircleCheck /></el-icon>
                <span>暂无待审批申请</span>
              </div>
              <div v-for="task in approvalTasks" :key="task.id" class="alert-item">
                <div class="alert-icon approval">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">{{ task.applicant }} - {{ task.department }}</div>
                  <div class="alert-desc">{{ task.title }}</div>
                  <div class="alert-meta">
                    <span class="amount">￥{{ task.totalAmount }}</span>
                    <span class="priority" :class="task.priority">{{ task.priority }}</span>
                  </div>
                </div>
                <div class="alert-action">
                  <el-button size="small" type="primary" @click="handleApproval(task)">审批</el-button>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>

    <!-- 采购审批对话框 -->
    <el-dialog
      v-model="showApprovalDialog"
      title="采购申请审批"
      width="600px"
    >
      <div v-if="currentApprovalTask" class="approval-dialog">
        <!-- 申请基本信息 -->
        <div class="approval-section">
          <h4>申请信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="申请单号">{{ currentApprovalTask.requestNumber }}</el-descriptions-item>
            <el-descriptions-item label="申请人">{{ currentApprovalTask.applicant }}</el-descriptions-item>
            <el-descriptions-item label="申请部门">{{ currentApprovalTask.department }}</el-descriptions-item>
            <el-descriptions-item label="优先级">
              <el-tag :type="getPriorityTag(currentApprovalTask.priority)">{{ currentApprovalTask.priority }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="期望到货日期">{{ currentApprovalTask.expectedDate }}</el-descriptions-item>
            <el-descriptions-item label="总金额">￥{{ currentApprovalTask.totalAmount }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 采购物品清单 -->
        <div class="approval-section">
          <h4>采购物品清单</h4>
          <el-table :data="currentApprovalTask.items" size="small">
            <el-table-column prop="partName" label="物品名称" width="150" />
            <el-table-column prop="partSpec" label="规格型号" width="120" />
            <el-table-column prop="quantity" label="数量" width="80" align="center" />
            <el-table-column prop="unit" label="单位" width="60" align="center" />
            <el-table-column prop="unitPrice" label="单价" width="100" align="right">
              <template #default="{ row }">￥{{ row.unitPrice }}</template>
            </el-table-column>
            <el-table-column prop="totalPrice" label="金额" width="100" align="right">
              <template #default="{ row }">￥{{ row.totalPrice }}</template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 申请事由 -->
        <div class="approval-section">
          <h4>申请事由</h4>
          <div class="reason-content">{{ currentApprovalTask.reason }}</div>
        </div>

        <!-- 审批操作 -->
        <div class="approval-section">
          <h4>审批意见</h4>
          <el-input
            v-model="approvalComment"
            type="textarea"
            :rows="3"
            placeholder="请输入审批意见"
          />
        </div>
      </div>

      <template #footer>
        <el-button @click="showApprovalDialog = false">取消</el-button>
        <el-button type="danger" @click="rejectApproval">拒绝</el-button>
        <el-button type="primary" @click="approveRequest">通过</el-button>
      </template>
    </el-dialog>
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
  Setting,
  Tools,
  Discount,
  MapLocation,
  Bell,
  Warning,
  VideoPause,
  Clock,
  DocumentChecked,
  Document,
  CircleCheck
} from '@element-plus/icons-vue'

export default {
  name: 'AdminDashboard',
  components: {
    Opportunity,
    User,
    SwitchButton,
    DataBoard,
    Setting,
    Tools,
    Discount,
    MapLocation,
    Bell,
    Warning,
    VideoPause,
    Clock,
    DocumentChecked,
    Document,
    CircleCheck
  },
  setup() {
    const router = useRouter()
    
    const currentUser = reactive({
      name: '',
      role: ''
    })

    const showApprovalDialog = ref(false)
    const currentApprovalTask = ref(null)
    const approvalComment = ref('')

    // 使用率统计数据
    const usageStats = ref([
      { type: '挖掘机', percentage: 85, color: '#1890ff' },
      { type: '起重机', percentage: 72, color: '#52c41a' },
      { type: '推土机', percentage: 68, color: '#fa8c16' },
      { type: '装载机', percentage: 91, color: '#722ed1' }
    ])

    // 故障率统计数据
    const failureStats = ref([
      { type: '本月故障率', rate: 12, color: '#ff4d4f' },
      { type: '年度故障率', rate: 8, color: '#fa8c16' }
    ])

    // 维保到期提醒数据
    const maintenanceAlerts = ref([
      {
        id: 1,
        equipment: '卡特彼勒挖掘机-001',
        type: '定期保养',
        dueDate: '2024-01-15',
        level: 'high'
      },
      {
        id: 2,
        equipment: '徐工起重机-005',
        type: '设备年检',
        dueDate: '2024-01-20',
        level: 'high'
      }
    ])

    // 设备停滞报警数据
    const stagnationAlerts = ref([
      {
        id: 1,
        equipment: '山推推土机-003',
        duration: '3小时'
      },
      {
        id: 2,
        equipment: '装载机-008',
        duration: '2.5小时'
      }
    ])

    // 燃油异常报警数据
    const fuelAlerts = ref([
      {
        id: 1,
        equipment: '挖掘机-012',
        issue: '油耗异常偏高'
      },
      {
        id: 2,
        equipment: '起重机-007',
        issue: '燃油泄漏报警'
      }
    ])

    // 采购审批待办数据
    const approvalTasks = ref([
      {
        id: 1,
        requestNumber: 'PR20240115001',
        applicant: '张三',
        department: '维修部',
        title: '发动机配件采购',
        totalAmount: '15,800.00',
        priority: '紧急',
        expectedDate: '2024-01-20',
        reason: '设备日常维护保养所需配件，包括滤清器、机油等消耗品',
        items: [
          {
            partName: '发动机机油滤清器',
            partSpec: 'CAT-1234',
            quantity: 10,
            unit: '个',
            unitPrice: 85.5,
            totalPrice: 855.0
          },
          {
            partName: '空气滤清器',
            partSpec: 'CAT-5678',
            quantity: 5,
            unit: '个',
            unitPrice: 120.0,
            totalPrice: 600.0
          }
        ]
      },
      {
        id: 2,
        requestNumber: 'PR20240115002',
        applicant: '李四',
        department: '工程部',
        title: '液压系统维修配件',
        totalAmount: '8,500.00',
        priority: '高',
        expectedDate: '2024-01-25',
        reason: '液压系统故障维修所需配件，确保设备正常运行',
        items: [
          {
            partName: '液压油管',
            partSpec: 'HYD-9012',
            quantity: 2,
            unit: '根',
            unitPrice: 650.0,
            totalPrice: 1300.0
          }
        ]
      }
    ])

    // 生命周期
    onMounted(() => {
      loadUserInfo()
      loadApprovalTasks()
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

    // 加载审批任务
    const loadApprovalTasks = async () => {
      try {
        // 这里可以调用API获取真实的审批任务
        // const response = await fetch('/api/purchase/approval-tasks')
        // approvalTasks.value = await response.json()
        console.log('加载审批任务完成')
      } catch (error) {
        console.error('加载审批任务失败:', error)
      }
    }

    // 获取提醒级别样式
    const getAlertLevelClass = (level) => {
      const classMap = {
        high: 'alert-high',
        medium: 'alert-medium',
        low: 'alert-low'
      }
      return classMap[level] || 'alert-low'
    }

    // 获取优先级标签样式
    const getPriorityTag = (priority) => {
      const tagMap = {
        '紧急': 'danger',
        '高': 'warning',
        '中': 'primary',
        '低': 'info'
      }
      return tagMap[priority] || 'info'
    }

    // 导航方法
    const navigateToDispatch = () => {
      router.push('/dispatch')
    }

    const navigateToEquipmentManagement = () => {
      router.push('/equipment-management')
    }

    const navigateToMaintenance = () => {
      router.push('/maintenance')
    }

    const navigateToFuel = () => {
      ElMessage.info('燃油管理系统开发中')
    }

    const navigateToLocation = () => {
      ElMessage.info('设备实时位置系统开发中')
    }

    const navigateToMaintenanceAlerts = () => {
      router.push('/maintenance/alerts')
    }

    const navigateToPurchaseApproval = () => {
      router.push('/maintenance/purchase-management')
    }

    // 处理维保
    const handleMaintenance = (alert) => {
      router.push('/maintenance')
    }

    // 处理审批
    const handleApproval = (task) => {
      currentApprovalTask.value = task
      approvalComment.value = ''
      showApprovalDialog.value = true
    }

    // 通过审批
    const approveRequest = async () => {
      try {
        // 调用API通过审批
        // await fetch(`/api/purchase/requests/${currentApprovalTask.value.id}/approve`, {
        //   method: 'POST',
        //   body: JSON.stringify({ comment: approvalComment.value })
        // })
        
        ElMessage.success('审批通过')
        showApprovalDialog.value = false
        
        // 从列表中移除已审批的任务
        approvalTasks.value = approvalTasks.value.filter(
          task => task.id !== currentApprovalTask.value.id
        )
      } catch (error) {
        ElMessage.error('审批操作失败')
      }
    }

    // 拒绝审批
    const rejectApproval = async () => {
      try {
        await ElMessageBox.confirm('确定要拒绝该采购申请吗？', '拒绝确认', {
          confirmButtonText: '确定拒绝',
          cancelButtonText: '取消',
          type: 'warning'
        })

        // 调用API拒绝审批
        // await fetch(`/api/purchase/requests/${currentApprovalTask.value.id}/reject`, {
        //   method: 'POST',
        //   body: JSON.stringify({ comment: approvalComment.value })
        // })
        
        ElMessage.success('已拒绝该申请')
        showApprovalDialog.value = false
        
        // 从列表中移除已审批的任务
        approvalTasks.value = approvalTasks.value.filter(
          task => task.id !== currentApprovalTask.value.id
        )
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('拒绝操作失败')
        }
      }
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
      usageStats,
      failureStats,
      maintenanceAlerts,
      stagnationAlerts,
      fuelAlerts,
      approvalTasks,
      showApprovalDialog,
      currentApprovalTask,
      approvalComment,
      getAlertLevelClass,
      getPriorityTag,
      navigateToDispatch,
      navigateToEquipmentManagement,
      navigateToMaintenance,
      navigateToFuel,
      navigateToLocation,
      navigateToMaintenanceAlerts,
      navigateToPurchaseApproval,
      handleMaintenance,
      handleApproval,
      approveRequest,
      rejectApproval,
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
  margin-bottom: 24px;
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
}

.function-window:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.dispatch-window:hover {
  border-color: #1890ff;
  background: linear-gradient(135deg, #f0f8ff, #e6f7ff);
}

.data-update-window:hover {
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
  background: linear-gradient(135deg, #e6fffb, #e6f7ff);
}

.window-icon {
  margin-bottom: 16px;
}

.dispatch-window .window-icon {
  color: #1890ff;
}

.data-update-window .window-icon {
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
  margin-top: 16px;
}

/* 统计和报警区域 */
.stats-alerts-area {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

/* 统计卡片样式 */
.stat-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
}

.card-header span {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  display: flex;
  align-items: center;
  gap: 8px;
}

.usage-stats {
  padding: 20px;
}

.usage-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.usage-bar:last-child {
  margin-bottom: 0;
}

.usage-label {
  width: 80px;
  font-size: 14px;
  color: #262626;
}

.usage-progress {
  flex: 1;
}

.usage-value {
  width: 50px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #262626;
}

.failure-stats {
  padding: 20px;
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.failure-item {
  text-align: center;
}

.failure-type {
  font-size: 14px;
  color: #8c8c8c;
  margin-bottom: 8px;
}

/* 报警卡片样式 */
.alert-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
}

.approval-card {
  border-left: 4px solid #1890ff;
}

.alert-list {
  padding: 20px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  transition: all 0.3s ease;
}

.alert-item:hover {
  background: #fafafa;
}

.alert-item:last-child {
  margin-bottom: 0;
}

.alert-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-high {
  background: #ff4d4f;
  color: white;
}

.alert-medium {
  background: #fa8c16;
  color: white;
}

.alert-low {
  background: #52c41a;
  color: white;
}

.stagnation {
  background: #fa8c16;
  color: white;
}

.fuel-alert {
  background: #ff4d4f;
  color: white;
}

.approval {
  background: #1890ff;
  color: white;
}

.alert-content {
  flex: 1;
  min-width: 0;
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

.alert-meta {
  display: flex;
  gap: 8px;
  align-items: center;
}

.amount {
  font-size: 12px;
  font-weight: 600;
  color: #ff4d4f;
}

.priority {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  background: #f5f5f5;
  color: #8c8c8c;
}

.priority.紧急 {
  background: #fff2f0;
  color: #ff4d4f;
}

.priority.高 {
  background: #fff7e6;
  color: #fa8c16;
}

.alert-action {
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 20px;
  color: #8c8c8c;
}

.empty-state .el-icon {
  font-size: 48px;
  color: #52c41a;
}

/* 审批对话框样式 */
.approval-dialog {
  max-height: 60vh;
  overflow-y: auto;
}

.approval-section {
  margin-bottom: 20px;
}

.approval-section h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.reason-content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.5;
  color: #262626;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .function-windows {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .stats-alerts-area {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .dashboard-content {
    padding: 16px;
  }
  
  .function-windows {
    grid-template-columns: 1fr;
  }
  
  .failure-stats {
    flex-direction: column;
    gap: 20px;
  }
  
  .alert-item {
    flex-wrap: wrap;
  }
  
  .alert-action {
    width: 100%;
    margin-top: 8px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
