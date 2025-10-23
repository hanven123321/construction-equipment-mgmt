<template>
  <div class="dispatcher-dashboard">
    <div class="header">
      <h1>调度管理</h1>
      <el-button type="primary" @click="showCreateTaskDialog = true">
        <el-icon><Plus /></el-icon>
        创建调度任务
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalTasks }}</div>
          <div class="stat-label">总任务数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.scheduledTasks }}</div>
          <div class="stat-label">待执行</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.inProgressTasks }}</div>
          <div class="stat-label">进行中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.completedTasks }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </el-card>
    </div>

    <!-- 调度任务列表 -->
    <el-card class="tasks-card">
      <template #header>
        <div class="card-header">
          <span>调度任务列表</span>
          <el-button type="primary" text @click="fetchTasks">刷新</el-button>
        </div>
      </template>
      
      <el-table :data="tasks" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="任务标题" />
        <el-table-column prop="equipment.name" label="设备" />
        <el-table-column label="操作手">
          <template #default="scope">
            {{ scope.row.operator.profile?.name }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="工作地点" />
        <el-table-column label="计划时间">
          <template #default="scope">
            {{ formatDateTime(scope.row.planStart) }} - {{ formatDateTime(scope.row.planEnd) }}
          </template>
        </el-table-column>
        <el-table-column label="状态">
          <template #default="scope">
            <el-tag :type="getTaskStatusType(scope.row.status)">
              {{ getTaskStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button size="small" @click="viewTaskDetail(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 设备位置地图 -->
    <el-card class="map-card">
      <template #header>
        <div class="card-header">
          <span>设备实时位置</span>
        </div>
      </template>
      <div class="map-placeholder">
        <el-empty description="地图功能开发中" />
      </div>
    </el-card>

    <!-- 创建调度任务对话框 -->
    <el-dialog v-model="showCreateTaskDialog" title="创建调度任务" width="600px">
      <el-form :model="newTask" label-width="100px">
        <el-form-item label="任务标题" required>
          <el-input v-model="newTask.title" placeholder="请输入任务标题" />
        </el-form-item>
        <el-form-item label="任务描述">
          <el-input v-model="newTask.description" type="textarea" placeholder="请输入任务描述" />
        </el-form-item>
        <el-form-item label="选择设备" required>
          <el-select v-model="newTask.equipmentId" placeholder="请选择设备" style="width: 100%">
            <el-option
              v-for="equipment in availableEquipment"
              :key="equipment.id"
              :label="equipment.name"
              :value="equipment.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择操作手" required>
          <el-select v-model="newTask.operatorId" placeholder="请选择操作手" style="width: 100%">
            <el-option
              v-for="operator in operators"
              :key="operator.id"
              :label="operator.profile.name"
              :value="operator.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="计划开始" required>
          <el-date-picker
            v-model="newTask.planStart"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="计划结束" required>
          <el-date-picker
            v-model="newTask.planEnd"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="工作地点">
          <el-input v-model="newTask.location" placeholder="请输入工作地点" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateTaskDialog = false">取消</el-button>
        <el-button type="primary" @click="createTask" :loading="creating">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import axios from 'axios'

interface Equipment {
  id: number
  name: string
  status: string
}

interface Operator {
  id: number
  username: string
  profile: {
    name: string
    phone?: string
  }
}

interface DispatchTask {
  id: number
  title: string
  description?: string
  equipment: Equipment
  operator: Operator
  planStart: string
  planEnd: string
  status: string
  location?: string
}

// 响应式数据
const tasks = ref<DispatchTask[]>([])
const availableEquipment = ref<Equipment[]>([])
const operators = ref<Operator[]>([])
const loading = ref(false)
const creating = ref(false)
const showCreateTaskDialog = ref(false)

const stats = ref({
  totalTasks: 0,
  scheduledTasks: 0,
  inProgressTasks: 0,
  completedTasks: 0
})

const newTask = ref({
  title: '',
  description: '',
  equipmentId: null as number | null,
  operatorId: null as number | null,
  planStart: '',
  planEnd: '',
  location: ''
})

// 状态映射
const taskStatusMap = {
  SCHEDULED: { text: '已调度', type: 'primary' },
  IN_PROGRESS: { text: '进行中', type: 'warning' },
  COMPLETED: { text: '已完成', type: 'success' },
  CANCELLED: { text: '已取消', type: 'danger' }
}

// 方法
const getTaskStatusText = (status: string) => {
  return taskStatusMap[status as keyof typeof taskStatusMap]?.text || status
}

const getTaskStatusType = (status: string) => {
  return taskStatusMap[status as keyof typeof taskStatusMap]?.type || 'info'
}

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 获取调度任务
const fetchTasks = async () => {
  try {
    loading.value = true
    const response = await axios.get('http://localhost:3000/api/dispatch/tasks')
    tasks.value = response.data.data
    
    // 更新统计
    stats.value.totalTasks = tasks.value.length
    stats.value.scheduledTasks = tasks.value.filter(t => t.status === 'SCHEDULED').length
    stats.value.inProgressTasks = tasks.value.filter(t => t.status === 'IN_PROGRESS').length
    stats.value.completedTasks = tasks.value.filter(t => t.status === 'COMPLETED').length
  } catch (error) {
    ElMessage.error('获取调度任务失败')
    console.error('获取调度任务错误:', error)
  } finally {
    loading.value = false
  }
}

// 获取可用设备
const fetchAvailableEquipment = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/equipment')
    availableEquipment.value = response.data.data.filter((e: Equipment) => 
      e.status === 'AVAILABLE' || e.status === 'IN_USE'
    )
  } catch (error) {
    console.error('获取设备列表错误:', error)
  }
}

// 获取操作手列表
const fetchOperators = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/operators')
    operators.value = response.data.data
  } catch (error) {
    console.error('获取操作手列表错误:', error)
  }
}

// 创建调度任务
const createTask = async () => {
  if (!newTask.value.title.trim()) {
    ElMessage.warning('请输入任务标题')
    return
  }
  if (!newTask.value.equipmentId) {
    ElMessage.warning('请选择设备')
    return
  }
  if (!newTask.value.operatorId) {
    ElMessage.warning('请选择操作手')
    return
  }
  if (!newTask.value.planStart || !newTask.value.planEnd) {
    ElMessage.warning('请选择计划时间')
    return
  }

  try {
    creating.value = true
    await axios.post('http://localhost:3000/api/dispatch/tasks', {
      ...newTask.value,
      planStart: new Date(newTask.value.planStart).toISOString(),
      planEnd: new Date(newTask.value.planEnd).toISOString()
    })
    
    ElMessage.success('调度任务创建成功')
    showCreateTaskDialog.value = false
    resetNewTask()
    fetchTasks()
    fetchAvailableEquipment() // 刷新设备列表，状态可能已改变
  } catch (error) {
    ElMessage.error('创建调度任务失败')
    console.error('创建调度任务错误:', error)
  } finally {
    creating.value = false
  }
}

// 查看任务详情
const viewTaskDetail = (task: DispatchTask) => {
  ElMessage.info(`查看任务详情: ${task.title}`)
}

// 重置新任务表单
const resetNewTask = () => {
  newTask.value = {
    title: '',
    description: '',
    equipmentId: null,
    operatorId: null,
    planStart: '',
    planEnd: '',
    location: ''
  }
}

// 生命周期
onMounted(() => {
  fetchTasks()
  fetchAvailableEquipment()
  fetchOperators()
})
</script>

<style scoped>
.dispatcher-dashboard {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h1 {
  margin: 0;
  color: #303133;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  padding: 20px;
}

.stat-number {
  font-size: 36px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.tasks-card, .map-card {
  margin-bottom: 30px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.map-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
}
</style>
