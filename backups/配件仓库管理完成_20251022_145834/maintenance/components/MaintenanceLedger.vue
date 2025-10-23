<template>
  <div class="maintenance-ledger">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-nav">
          <el-button link @click="goBack" class="back-btn">
            <el-icon><ArrowLeft /></el-icon>
            返回维保系统
          </el-button>
        </div>
        <h1 class="page-title">维保台账管理</h1>
        <p class="page-description">建立自有设备维保台账，记录维护保养历史</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showAddDialog = true">
          <el-icon><Plus /></el-icon>
          新增维保记录
        </el-button>
        <el-button @click="exportData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="设备编号">
            <el-input
              v-model="searchForm.equipmentId"
              placeholder="请输入设备编号"
              clearable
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
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
            >
              <el-option label="已完成" value="已完成" />
              <el-option label="待执行" value="待执行" />
              <el-option label="已过期" value="已过期" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadRecords">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon total">
            <el-icon><Notebook /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.total }}</div>
            <div class="stat-label">总维保记录</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon completed">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon pending">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.pending }}</div>
            <div class="stat-label">待执行</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon overdue">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.overdue }}</div>
            <div class="stat-label">已过期</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 维保记录表格 -->
    <el-card>
      <template #header>
        <div class="table-header">
          <span>维保记录列表</span>
          <el-button text @click="loadRecords">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>
      
      <el-table
        :data="tableData"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="equipmentId" label="设备编号" width="120" />
        <el-table-column prop="equipmentName" label="设备名称" width="180" />
        <el-table-column prop="maintenanceType" label="维保类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getMaintenanceTypeTag(row.maintenanceType)">
              {{ row.maintenanceType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="maintenanceDate" label="维保日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.maintenanceDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="nextMaintenanceDate" label="下次维保" width="120">
          <template #default="{ row }">
            {{ formatDate(row.nextMaintenanceDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="maintenancePerson" label="维保人员" width="120" />
        <el-table-column prop="cost" label="费用(元)" width="100">
          <template #default="{ row }">
            {{ row.cost ? row.cost.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="维保内容" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editRecord(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteRecord(row)">删除</el-button>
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
          @size-change="loadRecords"
          @current-change="loadRecords"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editMode ? '编辑维保记录' : '新增维保记录'"
      width="800px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备编号" prop="equipmentId">
              <el-input v-model="formData.equipmentId" placeholder="请输入设备编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称" prop="equipmentName">
              <el-input v-model="formData.equipmentName" placeholder="请输入设备名称" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维保类型" prop="maintenanceType">
              <el-select v-model="formData.maintenanceType" placeholder="请选择维保类型">
                <el-option label="日常保养" value="日常保养" />
                <el-option label="定期维修" value="定期维修" />
                <el-option label="故障维修" value="故障维修" />
                <el-option label="大修" value="大修" />
                <el-option label="年度检验" value="年度检验" />
                <el-option label="预防性维护" value="预防性维护" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维保人员" prop="maintenancePerson">
              <el-input v-model="formData.maintenancePerson" placeholder="请输入维保人员" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维保日期" prop="maintenanceDate">
              <el-date-picker
                v-model="formData.maintenanceDate"
                type="date"
                placeholder="选择维保日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次维保" prop="nextMaintenanceDate">
              <el-date-picker
                v-model="formData.nextMaintenanceDate"
                type="date"
                placeholder="选择下次维保日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维保费用" prop="cost">
              <el-input-number
                v-model="formData.cost"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入维保费用"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="formData.priority" placeholder="请选择优先级">
                <el-option label="低" value="低" />
                <el-option label="中" value="中" />
                <el-option label="高" value="高" />
                <el-option label="紧急" value="紧急" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="维保内容" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入维保内容描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ editMode ? '更新' : '创建' }}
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
  Plus,
  Download,
  Notebook,
  CircleCheck,
  Clock,
  Warning,
  Refresh,
  ArrowLeft
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const showAddDialog = ref(false)
const editMode = ref(false)
const submitting = ref(false)
const formRef = ref()

// 统计数据
const stats = reactive({
  total: 0,
  completed: 0,
  pending: 0,
  overdue: 0
})

// 搜索表单
const searchForm = reactive({
  equipmentId: '',
  maintenanceType: '',
  status: ''
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref([])

// 表单数据
const formData = reactive({
  equipmentId: '',
  equipmentName: '',
  maintenanceType: '',
  maintenanceDate: '',
  nextMaintenanceDate: '',
  maintenancePerson: '',
  cost: 0,
  priority: '中',
  description: ''
})

// 表单验证规则
const formRules = {
  equipmentId: [{ required: true, message: '请输入设备编号', trigger: 'blur' }],
  equipmentName: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  maintenanceType: [{ required: true, message: '请选择维保类型', trigger: 'change' }],
  maintenanceDate: [{ required: true, message: '请选择维保日期', trigger: 'change' }],
  nextMaintenanceDate: [{ required: true, message: '请选择下次维保日期', trigger: 'change' }],
  maintenancePerson: [{ required: true, message: '请输入维保人员', trigger: 'blur' }]
}

// 返回上一级
const goBack = () => {
  router.push('/maintenance')
}

// 生命周期
onMounted(() => {
  loadRecords()
  loadStats()
})

// 加载维保记录
const loadRecords = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      limit: pagination.pageSize,
      ...searchForm
    }
    
    // 移除空值参数
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key]
      }
    })

    const response = await fetch(`/api/maintenance/records?${new URLSearchParams(params)}`)
    const data = await response.json()
    
    if (response.ok) {
      tableData.value = data.records
      pagination.total = data.total
    } else {
      ElMessage.error(data.message || '加载维保记录失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请检查后端服务')
    console.error('加载维保记录错误:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    const response = await fetch('/api/maintenance/stats')
    const data = await response.json()
    
    if (response.ok) {
      Object.assign(stats, data)
    }
  } catch (error) {
    console.error('加载统计数据错误:', error)
  }
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    equipmentId: '',
    maintenanceType: '',
    status: ''
  })
  pagination.currentPage = 1
  loadRecords()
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
    '年度检验': 'info',
    '预防性维护': ''
  }
  return typeMap[type] || ''
}

// 获取状态标签样式
const getStatusTag = (status) => {
  const statusMap = {
    '已完成': 'success',
    '待执行': 'warning',
    '已过期': 'danger'
  }
  return statusMap[status] || ''
}

// 编辑记录
const editRecord = (record) => {
  editMode.value = true
  Object.assign(formData, record)
  // 转换日期格式
  formData.maintenanceDate = formatDate(record.maintenanceDate)
  formData.nextMaintenanceDate = formatDate(record.nextMaintenanceDate)
  showAddDialog.value = true
}

// 删除记录
const deleteRecord = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除设备 ${record.equipmentName} 的维保记录吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await fetch(`/api/maintenance/records/${record._id}`, {
      method: 'DELETE'
    })

    if (response.ok) {
      ElMessage.success('删除成功')
      loadRecords()
      loadStats()
    } else {
      const data = await response.json()
      ElMessage.error(data.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const url = editMode.value 
        ? `/api/maintenance/records/${formData._id}`
        : '/api/maintenance/records'
      
      const method = editMode.value ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        ElMessage.success(editMode.value ? '更新成功' : '创建成功')
        showAddDialog.value = false
        loadRecords()
        loadStats()
        resetForm()
      } else {
        const data = await response.json()
        ElMessage.error(data.message || '操作失败')
      }
    } catch (error) {
      ElMessage.error('网络错误，请检查后端服务')
    } finally {
      submitting.value = false
    }
  })
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(formData, {
    equipmentId: '',
    equipmentName: '',
    maintenanceType: '',
    maintenanceDate: '',
    nextMaintenanceDate: '',
    maintenancePerson: '',
    cost: 0,
    priority: '中',
    description: ''
  })
  editMode.value = false
}

// 导出数据
const exportData = () => {
  ElMessage.info('导出功能开发中')
}

// 监听对话框关闭
const handleDialogClose = () => {
  resetForm()
}
</script>

<style scoped>
.maintenance-ledger {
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

.header-nav {
  margin-bottom: 8px;
}

.back-btn {
  padding: 0;
  height: auto;
  font-size: 14px;
  color: #1890ff;
}

.back-btn:hover {
  color: #40a9ff;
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

.stat-icon.total {
  background: linear-gradient(135deg, #1890ff, #096dd9);
}

.stat-icon.completed {
  background: linear-gradient(135deg, #52c41a, #389e0d);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.stat-icon.overdue {
  background: linear-gradient(135deg, #ff4d4f, #cf1322);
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
  color: #8c8c8c;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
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
