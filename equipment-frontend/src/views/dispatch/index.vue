<template>
  <div class="dispatch-management">
    <!-- 顶部导航栏 -->
    <div class="navbar">
      <div class="navbar-left">
        <div class="logo">
          <el-icon size="24"><Opportunity /></el-icon>
          <span class="logo-text">施工设备管理系统</span>
        </div>
      </div>
      <div class="navbar-right">
        <div class="user-info">
          <el-icon><User /></el-icon>
          <span class="username">{{ currentUser.username }}</span>
          <span class="user-role">{{ currentUser.role === 'admin' ? '管理员' : '操作员' }}</span>
        </div>
        <el-button 
          text 
          @click="handleLogout"
          class="logout-btn"
        >
          <el-icon><SwitchButton /></el-icon>
          退出登录
        </el-button>
      </div>
    </div>

    <!-- 页面内容 -->
    <div class="page-content">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">设备调度管理</h1>
          <p class="page-description">设备调度、位置监控、工作时长统计</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" size="large" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            新建调度任务
          </el-button>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-cards">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pending }}</div>
              <div class="stat-label">待开始</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon progress">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.inProgress }}</div>
              <div class="stat-label">进行中</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon completed">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.completed }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><DataLine /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总任务数</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 主要内容区域 -->
      <div class="main-content">
        <!-- 左侧：调度任务列表 -->
        <div class="left-panel">
          <el-card class="schedule-list-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">调度任务列表</span>
                <el-button text @click="refreshSchedules">
                  <el-icon><Refresh /></el-icon>
                  刷新
                </el-button>
              </div>
            </template>

            <el-table 
              :data="schedules" 
              v-loading="loading"
              style="width: 100%"
              :default-sort="{ prop: 'createdAt', order: 'descending' }"
            >
              <el-table-column prop="equipment.name" label="设备名称" width="120">
                <template #default="{ row }">
                  <div class="equipment-info">
                    <div class="equipment-name">{{ row.equipment.name }}</div>
                    <div class="equipment-model">{{ row.equipment.model }}</div>
                  </div>
                </template>
              </el-table-column>

              <el-table-column prop="operator.profile.fullName" label="操作员" width="100" />

              <el-table-column prop="planStart" label="计划时间" width="180">
                <template #default="{ row }">
                  <div class="time-info">
                    <div>开始: {{ formatDateTime(row.planStart) }}</div>
                    <div v-if="row.planEnd">结束: {{ formatDateTime(row.planEnd) }}</div>
                  </div>
                </template>
              </el-table-column>

              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="getStatusType(row.status)"
                    size="small"
                  >
                    {{ getStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>

              <el-table-column prop="createdAt" label="创建时间" width="160">
                <template #default="{ row }">
                  {{ formatDate(row.createdAt) }}
                </template>
              </el-table-column>

              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="viewSchedule(row)">
                    查看
                  </el-button>
                  <el-button link type="danger" size="small" @click="deleteSchedule(row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>

        <!-- 右侧：设备位置和工作时长 -->
        <div class="right-panel">
          <!-- 设备位置卡片 -->
          <el-card class="location-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">设备实时位置</span>
              </div>
            </template>
            <div class="location-content">
              <div v-if="currentLocation" class="location-info">
                <div class="location-item">
                  <label>设备：</label>
                  <span>{{ currentLocation.equipment.name }}</span>
                </div>
                <div class="location-item">
                  <label>坐标：</label>
                  <span>{{ currentLocation.latitude }}, {{ currentLocation.longitude }}</span>
                </div>
                <div class="location-item">
                  <label>地址：</label>
                  <span>{{ currentLocation.address || '未知' }}</span>
                </div>
                <div class="location-item">
                  <label>更新时间：</label>
                  <span>{{ formatDateTime(currentLocation.createdAt) }}</span>
                </div>
              </div>
              <div v-else class="no-data">
                <el-empty description="暂无位置数据" />
              </div>
            </div>
          </el-card>

          <!-- 工作时长统计卡片 -->
          <el-card class="working-hours-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">工作时长统计</span>
              </div>
            </template>
            <div class="working-hours-content">
              <div v-if="workingHours" class="hours-stats">
                <div class="stat-item">
                  <div class="stat-value">{{ workingHours.totalHours }}h</div>
                  <div class="stat-label">总工作时长</div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ workingHours.daysCount }}天</div>
                  <div class="stat-label">工作天数</div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ workingHours.averageHours }}h/天</div>
                  <div class="stat-label">日均时长</div>
                </div>
              </div>
              <div v-else class="no-data">
                <el-empty description="暂无统计数据" />
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 创建调度任务对话框 -->
      <el-dialog v-model="showCreateDialog" title="新建调度任务" width="600px">
        <el-form :model="createForm" label-width="100px">
          <el-form-item label="选择设备">
            <el-select v-model="createForm.equipmentId" placeholder="请选择设备" style="width: 100%">
              <el-option
                v-for="equipment in equipmentList"
                :key="equipment.id"
                :label="`${equipment.name} (${equipment.model})`"
                :value="equipment.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="选择操作员">
            <el-select v-model="createForm.operatorId" placeholder="请选择操作员" style="width: 100%">
              <el-option
                v-for="operator in operatorList"
                :key="operator.id"
                :label="`${operator.profile.fullName} - ${operator.profile.position}`"
                :value="operator.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="计划时间">
            <div class="time-range">
              <el-date-picker
                v-model="createForm.planStart"
                type="datetime"
                placeholder="开始时间"
                style="width: 100%; margin-bottom: 8px;"
              />
              <el-date-picker
                v-model="createForm.planEnd"
                type="datetime"
                placeholder="结束时间"
                style="width: 100%;"
              />
            </div>
          </el-form-item>

          <el-form-item label="任务地点">
            <el-input v-model="createForm.location" placeholder="请输入任务地点" />
          </el-form-item>

          <el-form-item label="任务描述">
            <el-input v-model="createForm.description" type="textarea" :rows="3" placeholder="请输入任务描述" />
          </el-form-item>
        </el-form>

        <template #footer>
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="createSchedule">创建任务</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Refresh, 
  Clock, 
  Loading, 
  CircleCheck, 
  DataLine,
  User,
  SwitchButton,
  Opportunity
} from '@element-plus/icons-vue'

export default {
  name: 'DispatchManagement',
  components: {
    Plus, Refresh, Clock, Loading, CircleCheck, DataLine,
    User, SwitchButton, Opportunity
  },
  setup() {
    const router = useRouter()
    const schedules = ref([])
    const loading = ref(false)
    const showCreateDialog = ref(false)
    const currentLocation = ref(null)
    const workingHours = ref(null)
    const equipmentList = ref([])
    const operatorList = ref([
      {
        id: 1,
        profile: {
          fullName: '张三',
          position: '高级操作员'
        }
      },
      {
        id: 2,
        profile: {
          fullName: '李四',
          position: '操作员'
        }
      },
      {
        id: 3,
        profile: {
          fullName: '王五',
          position: '操作员'
        }
      }
    ])

    const createForm = ref({
      equipmentId: '',
      operatorId: '',
      planStart: '',
      planEnd: '',
      location: '',
      description: ''
    })

    // 当前用户信息
    const currentUser = reactive({
      username: '',
      role: ''
    })

    // 统计计算
    const stats = computed(() => {
      const pending = schedules.value.filter(s => s.status === 'pending').length
      const inProgress = schedules.value.filter(s => s.status === 'in_progress').length
      const completed = schedules.value.filter(s => s.status === 'completed').length
      
      return {
        pending,
        inProgress,
        completed,
        total: schedules.value.length
      }
    })

    // 生命周期
    onMounted(() => {
      loadUserInfo()
      loadSchedules()
      loadEquipmentLocation()
      loadWorkingHours()
      loadEquipmentList()
    })

    // 加载用户信息
    const loadUserInfo = () => {
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const user = JSON.parse(userData)
          currentUser.username = user.username
          currentUser.role = user.role
        }
      } catch (error) {
        console.error('加载用户信息失败:', error)
      }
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
        
        // 清除本地存储
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        
        ElMessage.success('退出登录成功')
        
        // 跳转到登录页
        router.push('/login')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('退出登录失败')
        }
      }
    }

    // 其他方法保持不变...
    const loadSchedules = async () => {
      loading.value = true
      try {
        const response = await fetch('http://localhost:3000/api/dispatch/schedules')
        const data = await response.json()
        if (data.success) {
          schedules.value = data.data
        }
      } catch (error) {
        ElMessage.error('加载调度任务失败')
      } finally {
        loading.value = false
      }
    }

    const loadEquipmentList = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/equipment')
        const data = await response.json()
        if (data.success) {
          equipmentList.value = data.data
        }
      } catch (error) {
        console.error('加载设备列表失败:', error)
      }
    }

    const loadEquipmentLocation = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/dispatch/equipment/1/location')
        const data = await response.json()
        if (data.success && data.data) {
          currentLocation.value = data.data
        }
      } catch (error) {
        console.error('加载设备位置失败:', error)
      }
    }

    const loadWorkingHours = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/dispatch/equipment/1/working-hours')
        const data = await response.json()
        if (data.success) {
          workingHours.value = data.data
        }
      } catch (error) {
        console.error('加载工作时长失败:', error)
      }
    }

    const refreshSchedules = () => {
      loadSchedules()
      loadEquipmentLocation()
      loadWorkingHours()
    }

    const viewSchedule = (schedule) => {
      ElMessage.info(`查看调度任务: ${schedule.id}`)
    }

    const deleteSchedule = async (schedule) => {
      try {
        await ElMessageBox.confirm(
          `确定要删除调度任务 "${schedule.equipment.name}" 吗？`,
          '删除确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        
        const response = await fetch(`http://localhost:3000/api/dispatch/schedules/${schedule.id}`, {
          method: 'DELETE'
        })
        const data = await response.json()
        if (data.success) {
          ElMessage.success('删除成功')
          loadSchedules()
        } else {
          ElMessage.error(data.message)
        }
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除失败')
        }
      }
    }

    const createSchedule = async () => {
      if (!createForm.value.equipmentId || !createForm.value.operatorId) {
        ElMessage.error('请选择设备和操作员')
        return
      }

      try {
        const submitData = {
          equipmentId: parseInt(createForm.value.equipmentId),
          operatorId: parseInt(createForm.value.operatorId),
          planStart: createForm.value.planStart ? new Date(createForm.value.planStart).toISOString() : new Date().toISOString(),
          planEnd: createForm.value.planEnd ? new Date(createForm.value.planEnd).toISOString() : null,
          location: createForm.value.location || '未指定地点',
          description: createForm.value.description || '无描述'
        }

        const response = await fetch('http://localhost:3000/api/dispatch/schedules', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(submitData)
        })

        const data = await response.json()
        
        if (data.success) {
          ElMessage.success('调度任务创建成功')
          showCreateDialog.value = false
          resetCreateForm()
          loadSchedules()
        } else {
          ElMessage.error(data.message || '创建失败')
        }
      } catch (error) {
        console.error('创建调度任务失败:', error)
        ElMessage.error('创建调度任务失败')
      }
    }

    const resetCreateForm = () => {
      createForm.value = {
        equipmentId: '',
        operatorId: '',
        planStart: '',
        planEnd: '',
        location: '',
        description: ''
      }
    }

    // 工具函数
    const getStatusType = (status) => {
      const types = {
        pending: 'warning',
        in_progress: 'primary',
        completed: 'success',
        cancelled: 'info'
      }
      return types[status] || 'info'
    }

    const getStatusText = (status) => {
      const texts = {
        pending: '待开始',
        in_progress: '进行中',
        completed: '已完成',
        cancelled: '已取消'
      }
      return texts[status] || status
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('zh-CN')
    }

    const formatDateTime = (dateString) => {
      return new Date(dateString).toLocaleString('zh-CN')
    }

    return {
      schedules,
      loading,
      showCreateDialog,
      currentLocation,
      workingHours,
      equipmentList,
      operatorList,
      createForm,
      currentUser,
      stats,
      refreshSchedules,
      viewSchedule,
      deleteSchedule,
      createSchedule,
      handleLogout,
      getStatusType,
      getStatusText,
      formatDate,
      formatDateTime
    }
  }
}
</script>

<style scoped>
/* 导航栏样式 */
.navbar {
  height: 64px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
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
  gap: 20px;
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

/* 页面内容 */
.page-content {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
}

/* 其他样式保持不变... */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-left .page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.header-left .page-description {
  font-size: 14px;
  color: #909399;
  margin: 0;

}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 8px;
  border: none;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 8px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 24px;
  color: white;
}

.stat-icon.pending { background: #e6a23c; }
.stat-icon.progress { background: #409eff; }
.stat-icon.completed { background: #67c23a; }
.stat-icon.total { background: #909399; }

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.main-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.schedule-list-card,
.location-card,
.working-hours-card {
  border-radius: 8px;
  border: none;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.equipment-info .equipment-name {
  font-weight: 500;
  color: #303133;
}

.equipment-info .equipment-model {
  font-size: 12px;
  color: #909399;
}

.time-info {
  font-size: 12px;
  line-height: 1.4;
}

.location-content,
.working-hours-content {
  padding: 8px 0;
}

.location-item {
  display: flex;
  margin-bottom: 12px;
  font-size: 14px;
}

.location-item label {
  color: #909399;
  min-width: 80px;
}

.location-item span {
  color: #303133;
  flex: 1;
}

.hours-stats {
  display: flex;
  justify-content: space-around;
  text-align: center;
}

.stat-item .stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-item .stat-label {
  font-size: 12px;
  color: #909399;
  margin: 0;
}

.no-data {
  text-align: center;
  padding: 20px 0;
}

.time-range {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .navbar {
    padding: 0 16px;
  }
  
  .logo-text {
    font-size: 16px;
  }
}
</style>
