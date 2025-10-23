<template>
  <div class="maintenance-alerts">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <div class="back-nav">
          <el-button text @click="$router.push('/maintenance')" class="back-btn">
            <el-icon><ArrowLeft /></el-icon>
            返回维保系统
          </el-button>
        </div>
        <h1 class="page-title">维保到期提醒</h1>
        <p class="page-description">根据维保记录设置提醒，避免设备超期维护</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新提醒
        </el-button>
        <el-button @click="exportAlerts">
          <el-icon><Download /></el-icon>
          导出提醒
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card" @click="filterByStatus('overdue')">
        <div class="stat-content">
          <div class="stat-icon overdue">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.overdue || 0 }}</div>
            <div class="stat-label">已过期</div>
            <div class="stat-desc">超过维保期限</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('urgent')">
        <div class="stat-content">
          <div class="stat-icon urgent">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.urgent || 0 }}</div>
            <div class="stat-label">紧急(3天内)</div>
            <div class="stat-desc">即将到期</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('warning')">
        <div class="stat-content">
          <div class="stat-icon warning">
            <el-icon><InfoFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.warning || 0 }}</div>
            <div class="stat-label">预警(7天内)</div>
            <div class="stat-desc">注意安排</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('normal')">
        <div class="stat-content">
          <div class="stat-icon normal">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.normal || 0 }}</div>
            <div class="stat-label">正常</div>
            <div class="stat-desc">30天内到期</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="设备搜索">
            <el-input
              v-model="searchForm.equipmentName"
              placeholder="设备名称/编号"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="维保类型">
            <el-select
              v-model="searchForm.maintenanceType"
              placeholder="请选择维保类型"
              clearable
            >
              <el-option label="日常保养" value="日常保养" />
              <el-option label="定期维修" value="定期维修" />
              <el-option label="故障维修" value="故障维修" />
              <el-option label="大修" value="大修" />
              <el-option label="年度检验" value="年度检验" />
            </el-select>
          </el-form-item>
          <el-form-item label="提醒级别">
            <el-select
              v-model="searchForm.alertLevel"
              placeholder="请选择提醒级别"
              clearable
            >
              <el-option label="已过期" value="overdue" />
              <el-option label="紧急" value="urgent" />
              <el-option label="预警" value="warning" />
              <el-option label="正常" value="normal" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadAlerts">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 提醒列表 -->
    <el-card>
      <template #header>
        <div class="table-header">
          <span>维保到期提醒列表</span>
          <div class="header-actions">
            <el-button text @click="markAllAsRead" :disabled="selectedAlerts.length === 0">
              <el-icon><Check /></el-icon>
              标记已读
            </el-button>
            <el-button text @click="loadAlerts">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        :data="alertData"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="equipmentName" label="设备名称" width="180">
          <template #default="{ row }">
            <div class="equipment-info">
              <div class="equipment-name">{{ row.equipmentName }}</div>
              <div class="equipment-id">{{ row.equipmentId }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="maintenanceType" label="维保类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getMaintenanceTypeTag(row.maintenanceType)">
              {{ row.maintenanceType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="到期日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.dueDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="remainingDays" label="剩余天数" width="100" align="center">
          <template #default="{ row }">
            <span :class="getRemainingDaysClass(row.remainingDays)">
              {{ row.remainingDays > 0 ? row.remainingDays : '已过期' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="alertLevel" label="提醒级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getAlertLevelTag(row.alertLevel)" effect="dark">
              {{ getAlertLevelText(row.alertLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastMaintenanceDate" label="上次维保" width="120">
          <template #default="{ row }">
            {{ formatDate(row.lastMaintenanceDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="maintenancePerson" label="负责人员" width="120" />
        <el-table-column prop="notes" label="备注信息" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleMaintenance(row)">处理维保</el-button>
            <el-button size="small" type="primary" @click="viewDetails(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadAlerts"
          @current-change="loadAlerts"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="showDetailDialog"
      title="维保提醒详情"
      width="600px"
    >
      <div v-if="currentAlert" class="alert-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="设备信息">
            {{ currentAlert.equipmentName }} ({{ currentAlert.equipmentId }})
          </el-descriptions-item>
          <el-descriptions-item label="维保类型">
            <el-tag :type="getMaintenanceTypeTag(currentAlert.maintenanceType)">
              {{ currentAlert.maintenanceType }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="到期日期">
            {{ formatDate(currentAlert.dueDate) }}
          </el-descriptions-item>
          <el-descriptions-item label="剩余天数">
            <span :class="getRemainingDaysClass(currentAlert.remainingDays)">
              {{ currentAlert.remainingDays > 0 ? currentAlert.remainingDays : '已过期' }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="提醒级别">
            <el-tag :type="getAlertLevelTag(currentAlert.alertLevel)" effect="dark">
              {{ getAlertLevelText(currentAlert.alertLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="负责人员">
            {{ currentAlert.maintenancePerson }}
          </el-descriptions-item>
          <el-descriptions-item label="上次维保" :span="2">
            {{ formatDate(currentAlert.lastMaintenanceDate) }}
          </el-descriptions-item>
          <el-descriptions-item label="备注信息" :span="2">
            {{ currentAlert.notes || '无备注' }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="action-suggestions" style="margin-top: 20px;">
          <h4>处理建议：</h4>
          <div v-if="currentAlert.remainingDays <= 0" class="suggestion overdue">
            <el-icon><Warning /></el-icon>
            <span>设备已超期维护，请立即安排维保！</span>
          </div>
          <div v-else-if="currentAlert.remainingDays <= 3" class="suggestion urgent">
            <el-icon><Clock /></el-icon>
            <span>设备即将到期，建议本周内安排维保</span>
          </div>
          <div v-else-if="currentAlert.remainingDays <= 7" class="suggestion warning">
            <el-icon><InfoFilled /></el-icon>
            <span>设备即将到期，请提前安排维保计划</span>
          </div>
          <div v-else class="suggestion normal">
            <el-icon><CircleCheck /></el-icon>
            <span>设备维保时间充足，可按计划安排</span>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="showDetailDialog = false">关闭</el-button>
        <el-button type="primary" @click="handleMaintenance(currentAlert)">
          立即处理维保
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Refresh,
  Download,
  Warning,
  Clock,
  InfoFilled,
  CircleCheck,
  Check
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const showDetailDialog = ref(false)
const selectedAlerts = ref([])

// 统计数据
const stats = reactive({
  overdue: 0,
  urgent: 0,
  warning: 0,
  normal: 0
})

// 搜索表单
const searchForm = reactive({
  equipmentName: '',
  maintenanceType: '',
  alertLevel: ''
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 提醒数据
const alertData = ref([])
const currentAlert = ref(null)

// 生命周期
onMounted(() => {
  loadAlerts()
  loadStats()
})

// 加载提醒数据
const loadAlerts = async () => {
  loading.value = true
  try {
    // 模拟数据 - 实际项目中这里应该调用API
    const mockAlerts = [
      {
        id: '1',
        equipmentId: 'EQ001',
        equipmentName: '卡特彼勒挖掘机-001',
        maintenanceType: '日常保养',
        dueDate: '2024-01-15',
        remainingDays: -2,
        alertLevel: 'overdue',
        lastMaintenanceDate: '2023-12-15',
        maintenancePerson: '张三',
        notes: '需要更换机油和滤清器'
      },
      {
        id: '2',
        equipmentId: 'EQ002',
        equipmentName: '徐工起重机-005',
        maintenanceType: '定期维修',
        dueDate: '2024-01-18',
        remainingDays: 1,
        alertLevel: 'urgent',
        lastMaintenanceDate: '2023-10-18',
        maintenancePerson: '李四',
        notes: '液压系统检查'
      },
      {
        id: '3',
        equipmentId: 'EQ003',
        equipmentName: '山推推土机-003',
        maintenanceType: '年度检验',
        dueDate: '2024-01-22',
        remainingDays: 5,
        alertLevel: 'warning',
        lastMaintenanceDate: '2023-01-22',
        maintenancePerson: '王五',
        notes: '年度安全检验'
      },
      {
        id: '4',
        equipmentId: 'EQ004',
        equipmentName: '装载机-008',
        maintenanceType: '故障维修',
        dueDate: '2024-02-01',
        remainingDays: 15,
        alertLevel: 'normal',
        lastMaintenanceDate: '2023-12-01',
        maintenancePerson: '赵六',
        notes: '发动机检修'
      }
    ]

    // 应用筛选条件
    let filteredAlerts = mockAlerts.filter(alert => {
      if (searchForm.equipmentName && 
          !alert.equipmentName.toLowerCase().includes(searchForm.equipmentName.toLowerCase()) &&
          !alert.equipmentId.toLowerCase().includes(searchForm.equipmentName.toLowerCase())) {
        return false
      }
      if (searchForm.maintenanceType && alert.maintenanceType !== searchForm.maintenanceType) {
        return false
      }
      if (searchForm.alertLevel && alert.alertLevel !== searchForm.alertLevel) {
        return false
      }
      return true
    })

    // 模拟分页
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize
    const endIndex = startIndex + pagination.pageSize
    alertData.value = filteredAlerts.slice(startIndex, endIndex)
    pagination.total = filteredAlerts.length

  } catch (error) {
    ElMessage.error('加载提醒数据失败')
    console.error('加载提醒数据错误:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    // 模拟统计数据
    stats.overdue = 2
    stats.urgent = 3
    stats.warning = 5
    stats.normal = 8
  } catch (error) {
    console.error('加载统计数据错误:', error)
  }
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    equipmentName: '',
    maintenanceType: '',
    alertLevel: ''
  })
  pagination.currentPage = 1
  loadAlerts()
}

// 根据状态筛选
const filterByStatus = (status) => {
  searchForm.alertLevel = status
  pagination.currentPage = 1
  loadAlerts()
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('zh-CN')
}

// 获取维保类型标签样式
const getMaintenanceTypeTag = (type) => {
  const typeMap = {
    '日常保养': 'primary',
    '定期维修': 'success',
    '故障维修': 'warning',
    '大修': 'danger',
    '年度检验': 'info'
  }
  return typeMap[type] || ''
}

// 获取剩余天数样式类
const getRemainingDaysClass = (days) => {
  if (days <= 0) return 'days-overdue'
  if (days <= 3) return 'days-urgent'
  if (days <= 7) return 'days-warning'
  return 'days-normal'
}

// 获取提醒级别标签样式
const getAlertLevelTag = (level) => {
  const levelMap = {
    'overdue': 'danger',
    'urgent': 'warning',
    'warning': 'info',
    'normal': 'success'
  }
  return levelMap[level] || ''
}

// 获取提醒级别文本
const getAlertLevelText = (level) => {
  const textMap = {
    'overdue': '已过期',
    'urgent': '紧急',
    'warning': '预警',
    'normal': '正常'
  }
  return textMap[level] || ''
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedAlerts.value = selection
}

// 标记已读
const markAllAsRead = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要标记 ${selectedAlerts.value.length} 条提醒为已读吗？`,
      '标记确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    ElMessage.success('标记已读成功')
    selectedAlerts.value = []
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('标记失败')
    }
  }
}

// 处理维保
const handleMaintenance = (alert) => {
  ElMessage.info(`处理设备 ${alert.equipmentName} 的维保`)
  // 实际项目中这里应该跳转到维保台账管理页面
  router.push('/maintenance/ledger')
}

// 查看详情
const viewDetails = (alert) => {
  currentAlert.value = alert
  showDetailDialog.value = true
}

// 刷新提醒
const handleRefresh = () => {
  loadAlerts()
  loadStats()
  ElMessage.success('提醒数据已刷新')
}

// 导出提醒
const exportAlerts = () => {
  ElMessage.info('导出功能开发中')
}
</script>

<style scoped>
.maintenance-alerts {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.header-left {
  flex: 1;
}

.back-nav {
  margin-bottom: 8px;
}

.back-btn {
  color: #1890ff;
  font-weight: 500;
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

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-icon.overdue {
  background: linear-gradient(135deg, #ff4d4f, #cf1322);
}

.stat-icon.urgent {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #faad14, #d48806);
}

.stat-icon.normal {
  background: linear-gradient(135deg, #52c41a, #389e0d);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: 700;
  color: #262626;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 2px;
}

.stat-desc {
  font-size: 12px;
  color: #8c8c8c;
}

.equipment-info {
  line-height: 1.4;
}

.equipment-name {
  font-weight: 500;
  color: #262626;
}

.equipment-id {
  font-size: 12px;
  color: #8c8c8c;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 剩余天数样式 */
.days-overdue {
  color: #ff4d4f;
  font-weight: bold;
}

.days-urgent {
  color: #fa8c16;
  font-weight: bold;
}

.days-warning {
  color: #faad14;
  font-weight: bold;
}

.days-normal {
  color: #52c41a;
  font-weight: bold;
}

/* 处理建议样式 */
.action-suggestions {
  padding: 16px;
  background: #f6ffed;
  border-radius: 6px;
  border: 1px solid #b7eb8f;
}

.suggestion {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 14px;
}

.suggestion.overdue {
  color: #ff4d4f;
}

.suggestion.urgent {
  color: #fa8c16;
}

.suggestion.warning {
  color: #faad14;
}

.suggestion.normal {
  color: #52c41a;
}

/* 响应式设计 */
@media (max-width: 1200px) {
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
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>
