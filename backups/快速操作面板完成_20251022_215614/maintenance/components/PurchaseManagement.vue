<template>
  <div class="purchase-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">配件采购申请</h1>
        <p class="page-description">采购申请、审批流程、供应商管理</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          新建采购申请
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
        <el-button text @click="$router.push('/maintenance')">
          <el-icon><ArrowLeft /></el-icon>
          返回维保系统
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card" @click="filterByStatus('')">
        <div class="stat-content">
          <div class="stat-icon total">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.totalRequests || 0 }}</div>
            <div class="stat-label">总申请数</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('待审批')">
        <div class="stat-content">
          <div class="stat-icon pending">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.pendingApproval || 0 }}</div>
            <div class="stat-label">待审批</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('审批中')">
        <div class="stat-content">
          <div class="stat-icon progress">
            <el-icon><Loading /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.inProgress || 0 }}</div>
            <div class="stat-label">审批中</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('已完成')">
        <div class="stat-content">
          <div class="stat-icon completed">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.completed || 0 }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByStatus('已拒绝')">
        <div class="stat-content">
          <div class="stat-icon rejected">
            <el-icon><CircleClose /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.rejected || 0 }}</div>
            <div class="stat-label">已拒绝</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="filterByPriority('加急')">
        <div class="stat-content">
          <div class="stat-icon urgent">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.urgentRequests || 0 }}</div>
            <div class="stat-label">加急申请</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="申请单号">
            <el-input
              v-model="searchForm.requestNumber"
              placeholder="请输入申请单号"
              clearable
            />
          </el-form-item>
          <el-form-item label="申请人">
            <el-input
              v-model="searchForm.applicant"
              placeholder="请输入申请人"
              clearable
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
            >
              <el-option label="待审批" value="待审批" />
              <el-option label="审批中" value="审批中" />
              <el-option label="已完成" value="已完成" />
              <el-option label="已拒绝" value="已拒绝" />
            </el-select>
          </el-form-item>
          <el-form-item label="优先级">
            <el-select
              v-model="searchForm.priority"
              placeholder="请选择优先级"
              clearable
            >
              <el-option label="普通" value="普通" />
              <el-option label="加急" value="加急" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadRequests">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 采购申请表格 -->
    <el-card>
      <template #header>
        <div class="table-header">
          <span>采购申请列表 {{ currentFilterText }}</span>
          <el-button text @click="loadRequests">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>
      
      <el-table
        :data="tableData"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="requestNumber" label="申请单号" width="140" />
        <el-table-column prop="requestDate" label="申请日期" width="120" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="department" label="部门" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="row.priority === '加急' ? 'danger' : 'info'" effect="plain">
              {{ row.priority }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="总金额" width="120" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.totalAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="supplier" label="供应商" width="150" show-overflow-tooltip />
        <el-table-column prop="expectedDate" label="期望到货" width="120" />
        <el-table-column prop="reason" label="申请事由" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetails(row)">详情</el-button>
            <el-button size="small" type="primary" @click="editRequest(row)" 
                      :disabled="row.status !== '待审批'">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteRequest(row)"
                      :disabled="row.status !== '待审批'">删除</el-button>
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
          @size-change="loadRequests"
          @current-change="loadRequests"
        />
      </div>
    </el-card>

    <!-- 新建/编辑采购申请对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editMode ? '编辑采购申请' : '新建采购申请'"
      width="1000px"
    >
      <el-form
        ref="purchaseFormRef"
        :model="purchaseForm"
        :rules="purchaseFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="申请人" prop="applicant">
              <el-input v-model="purchaseForm.applicant" placeholder="请输入申请人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门" prop="department">
              <el-input v-model="purchaseForm.department" placeholder="请输入部门" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="purchaseForm.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option label="普通" value="普通" />
                <el-option label="加急" value="加急" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="期望到货" prop="expectedDate">
              <el-date-picker
                v-model="purchaseForm.expectedDate"
                type="date"
                placeholder="选择期望到货日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="供应商" prop="supplier">
          <el-select v-model="purchaseForm.supplier" placeholder="请选择供应商" style="width: 100%">
            <el-option 
              v-for="supplier in suppliers" 
              :key="supplier._id" 
              :label="supplier.supplierName" 
              :value="supplier.supplierName" 
            />
          </el-select>
        </el-form-item>

        <el-form-item label="申请事由" prop="reason">
          <el-input
            v-model="purchaseForm.reason"
            type="textarea"
            :rows="2"
            placeholder="请输入申请事由"
          />
        </el-form-item>

        <!-- 采购物品列表 -->
        <el-divider content-position="left">采购物品清单</el-divider>
        <div class="items-container">
          <div v-for="(item, index) in purchaseForm.items" :key="index" class="item-card">
            <div class="item-header">
              <span class="item-title">采购物品 {{ index + 1 }}</span>
              <el-button type="danger" text @click="removeItem(index)" :disabled="purchaseForm.items.length <= 1" size="small">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
            
            <el-row :gutter="16" class="item-form">
              <el-col :span="8">
                <el-form-item label="配件编号" :prop="`items[${index}].partNumber`" 
                             :rules="[{ required: true, message: '请输入配件编号', trigger: 'blur' }]">
                  <el-input v-model="item.partNumber" placeholder="如：PART001" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="配件名称" :prop="`items[${index}].partName`" 
                             :rules="[{ required: true, message: '请输入配件名称', trigger: 'blur' }]">
                  <el-input v-model="item.partName" placeholder="如：发动机机油滤清器" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="规格型号" :prop="`items[${index}].partSpec`" 
                             :rules="[{ required: true, message: '请输入规格型号', trigger: 'blur' }]">
                  <el-input v-model="item.partSpec" placeholder="如：CAT-1234" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="16" class="item-form">
              <el-col :span="6">
                <el-form-item label="数量" :prop="`items[${index}].quantity`" 
                             :rules="[{ required: true, message: '请输入数量', trigger: 'blur' }]">
                  <el-input-number v-model="item.quantity" :min="1" :precision="0" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单位" :prop="`items[${index}].unit`" 
                             :rules="[{ required: true, message: '请输入单位', trigger: 'blur' }]">
                  <el-input v-model="item.unit" placeholder="如：个、件、套" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="单价(元)" :prop="`items[${index}].unitPrice`" 
                             :rules="[{ required: true, message: '请输入单价', trigger: 'blur' }]">
                  <el-input-number v-model="item.unitPrice" :min="0" :precision="2" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="金额">
                  <div class="item-total-amount">
                    {{ formatCurrency(item.quantity * item.unitPrice) }}
                  </div>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="采购原因" :prop="`items[${index}].reason`" 
                         :rules="[{ required: true, message: '请输入采购原因', trigger: 'blur' }]">
              <el-input v-model="item.reason" placeholder="请输入采购原因，如：日常维护消耗品补充" />
            </el-form-item>
          </div>
        </div>

        <div class="items-actions">
          <el-button type="primary" @click="addItem" plain>
            <el-icon><Plus /></el-icon>
            添加采购物品
          </el-button>
        </div>

        <el-divider />
        <div class="total-amount-section">
          <div class="total-amount">
            总金额: <span class="amount">{{ formatCurrency(totalAmount) }}</span>
          </div>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="submitPurchaseForm" :loading="submitting">
          {{ editMode ? '更新' : '提交申请' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="showDetailDialog"
      title="采购申请详情"
      width="800px"
    >
      <div v-if="currentRequest" class="request-details">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="申请单号">{{ currentRequest.requestNumber }}</el-descriptions-item>
          <el-descriptions-item label="申请日期">{{ currentRequest.requestDate }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ currentRequest.applicant }}</el-descriptions-item>
          <el-descriptions-item label="部门">{{ currentRequest.department }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(currentRequest.status)">{{ currentRequest.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="currentRequest.priority === '加急' ? 'danger' : 'info'">{{ currentRequest.priority }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="供应商">{{ currentRequest.supplier }}</el-descriptions-item>
          <el-descriptions-item label="期望到货">{{ currentRequest.expectedDate }}</el-descriptions-item>
          <el-descriptions-item label="总金额" :span="2">
            <span class="amount">{{ formatCurrency(currentRequest.totalAmount) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="申请事由" :span="2">{{ currentRequest.reason }}</el-descriptions-item>
        </el-descriptions>

        <!-- 采购物品 -->
        <el-divider content-position="left">采购物品清单</el-divider>
        <el-table :data="currentRequest.items" style="width: 100%">
          <el-table-column prop="partNumber" label="配件编号" width="120" />
          <el-table-column prop="partName" label="配件名称" width="150" />
          <el-table-column prop="partSpec" label="规格型号" width="120" />
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
          <el-table-column prop="unit" label="单位" width="60" align="center" />
          <el-table-column prop="unitPrice" label="单价" width="100" align="right">
            <template #default="{ row }">{{ formatCurrency(row.unitPrice) }}</template>
          </el-table-column>
          <el-table-column prop="totalPrice" label="金额" width="120" align="right">
            <template #default="{ row }">{{ formatCurrency(row.totalPrice) }}</template>
          </el-table-column>
          <el-table-column prop="reason" label="采购原因" show-overflow-tooltip />
        </el-table>

        <!-- 审批历史 -->
        <el-divider content-position="left">审批历史</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="(history, index) in currentRequest.approvalHistory"
            :key="index"
            :timestamp="history.date"
            :type="getTimelineType(history.status)"
          >
            <p><strong>{{ history.approver }}</strong> ({{ history.role }})</p>
            <p>{{ history.status }} - {{ history.comment }}</p>
          </el-timeline-item>
        </el-timeline>
      </div>

      <template #footer>
        <el-button @click="showDetailDialog = false">关闭</el-button>
        <el-button type="primary" v-if="currentRequest && currentRequest.status === '待审批'" @click="handleApprove(currentRequest)">
          审批
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Download,
  ArrowLeft,
  Document,
  Clock,
  Loading,
  CircleCheck,
  CircleClose,
  Warning,
  Refresh,
  Delete
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const showDetailDialog = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)
const submitting = ref(false)
const currentRequest = ref(null)
const selectedRows = ref([])
const purchaseFormRef = ref()

// 统计数据
const stats = reactive({
  totalRequests: 0,
  pendingApproval: 0,
  inProgress: 0,
  completed: 0,
  rejected: 0,
  urgentRequests: 0,
  totalAmount: 0
})

// 供应商列表
const suppliers = ref([])

// 搜索表单
const searchForm = reactive({
  requestNumber: '',
  applicant: '',
  status: '',
  priority: ''
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref([])

// 采购申请表单
const purchaseForm = reactive({
  applicant: '',
  department: '',
  priority: '普通',
  expectedDate: '',
  supplier: '',
  reason: '',
  items: [
    {
      partNumber: '',
      partName: '',
      partSpec: '',
      quantity: 1,
      unit: '个',
      unitPrice: 0,
      reason: ''
    }
  ]
})

// 表单验证规则
const purchaseFormRules = {
  applicant: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
  department: [{ required: true, message: '请输入部门', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  expectedDate: [{ required: true, message: '请选择期望到货日期', trigger: 'change' }],
  supplier: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  reason: [{ required: true, message: '请输入申请事由', trigger: 'blur' }]
}

// 计算属性
const currentFilterText = computed(() => {
  if (searchForm.status) {
    return `- ${searchForm.status}`
  }
  if (searchForm.priority) {
    return `- ${searchForm.priority}申请`
  }
  return ''
})

const totalAmount = computed(() => {
  return purchaseForm.items.reduce((sum, item) => {
    return sum + (item.quantity * item.unitPrice)
  }, 0)
})

// 生命周期
onMounted(() => {
  loadRequests()
  loadStats()
  loadSuppliers()
})

// 加载采购申请
const loadRequests = async () => {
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

    const response = await fetch(`/api/purchase/requests?${new URLSearchParams(params)}`)
    const data = await response.json()
    
    if (response.ok) {
      tableData.value = data.requests
      pagination.total = data.total
    } else {
      ElMessage.error(data.message || '加载采购申请失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请检查后端服务')
    console.error('加载采购申请错误:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    const response = await fetch('/api/purchase/stats')
    const data = await response.json()
    
    if (response.ok) {
      Object.assign(stats, data)
    }
  } catch (error) {
    console.error('加载统计数据错误:', error)
  }
}

// 加载供应商列表
const loadSuppliers = async () => {
  try {
    const response = await fetch('/api/purchase/suppliers')
    const data = await response.json()
    
    if (response.ok) {
      suppliers.value = data.suppliers
    }
  } catch (error) {
    console.error('加载供应商列表错误:', error)
  }
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    requestNumber: '',
    applicant: '',
    status: '',
    priority: ''
  })
  pagination.currentPage = 1
  loadRequests()
}

// 根据状态筛选
const filterByStatus = (status) => {
  searchForm.status = status
  pagination.currentPage = 1
  loadRequests()
}

// 根据优先级筛选
const filterByPriority = (priority) => {
  searchForm.priority = priority
  pagination.currentPage = 1
  loadRequests()
}

// 获取状态标签样式
const getStatusTag = (status) => {
  const statusMap = {
    '待审批': 'warning',
    '审批中': 'primary',
    '已完成': 'success',
    '已拒绝': 'danger'
  }
  return statusMap[status] || ''
}

// 获取时间线类型
const getTimelineType = (status) => {
  const typeMap = {
    '提交': 'primary',
    '审批通过': 'success',
    '审批中': 'warning',
    '已拒绝': 'danger',
    '采购完成': 'success'
  }
  return typeMap[status] || 'info'
}

// 格式化金额
const formatCurrency = (amount) => {
  return `¥${Number(amount).toFixed(2)}`
}

// 添加采购物品
const addItem = () => {
  purchaseForm.items.push({
    partNumber: '',
    partName: '',
    partSpec: '',
    quantity: 1,
    unit: '个',
    unitPrice: 0,
    reason: ''
  })
}

// 删除采购物品
const removeItem = (index) => {
  if (purchaseForm.items.length > 1) {
    purchaseForm.items.splice(index, 1)
  }
}

// 查看详情
const viewDetails = (request) => {
  currentRequest.value = request
  showDetailDialog.value = true
}

// 编辑申请
const editRequest = (request) => {
  editMode.value = true
  currentRequest.value = request
  
  // 填充表单数据
  Object.assign(purchaseForm, {
    applicant: request.applicant,
    department: request.department,
    priority: request.priority,
    expectedDate: request.expectedDate,
    supplier: request.supplier,
    reason: request.reason,
    items: request.items.map(item => ({ ...item }))
  })
  
  showCreateDialog.value = true
}

// 删除申请
const deleteRequest = async (request) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除采购申请 ${request.requestNumber} 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await fetch(`/api/purchase/requests/${request._id}`, {
      method: 'DELETE'
    })

    if (response.ok) {
      ElMessage.success('删除成功')
      loadRequests()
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

// 提交采购申请表单
const submitPurchaseForm = async () => {
  if (!purchaseFormRef.value) return

  await purchaseFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      // 计算总金额
      const formData = {
        ...purchaseForm,
        totalAmount: totalAmount.value,
        items: purchaseForm.items.map(item => ({
          ...item,
          totalPrice: item.quantity * item.unitPrice
        }))
      }

      const url = editMode.value 
        ? `/api/purchase/requests/${currentRequest.value._id}`
        : '/api/purchase/requests'
      
      const method = editMode.value ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        ElMessage.success(editMode.value ? '更新成功' : '申请提交成功')
        showCreateDialog.value = false
        loadRequests()
        loadStats()
        resetPurchaseForm()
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

// 重置采购表单
const resetPurchaseForm = () => {
  if (purchaseFormRef.value) {
    purchaseFormRef.value.resetFields()
  }
  Object.assign(purchaseForm, {
    applicant: '',
    department: '',
    priority: '普通',
    expectedDate: '',
    supplier: '',
    reason: '',
    items: [
      {
        partNumber: '',
        partName: '',
        partSpec: '',
        quantity: 1,
        unit: '个',
        unitPrice: 0,
        reason: ''
      }
    ]
  })
  editMode.value = false
  currentRequest.value = null
}

// 处理审批
const handleApprove = (request) => {
  ElMessage.info(`审批采购申请: ${request.requestNumber}`)
}

// 处理选择
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 导出数据
const handleExport = () => {
  ElMessage.info('导出功能开发中')
}
</script>

<style scoped>
.purchase-management {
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
  grid-template-columns: repeat(6, 1fr);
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
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #1890ff, #096dd9);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.stat-icon.progress {
  background: linear-gradient(135deg, #722ed1, #531dab);
}

.stat-icon.completed {
  background: linear-gradient(135deg, #52c41a, #389e0d);
}

.stat-icon.rejected {
  background: linear-gradient(135deg, #ff4d4f, #cf1322);
}

.stat-icon.urgent {
  background: linear-gradient(135deg, #fa541c, #d4380d);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 20px;
  font-weight: 700;
  color: #262626;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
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

.request-details {
  max-height: 60vh;
  overflow-y: auto;
}

.amount {
  font-size: 18px;
  font-weight: 600;
  color: #ff4d4f;
}

/* 采购物品列表优化样式 */
.items-container {
  max-height: 500px;
  overflow-y: auto;
  padding: 8px;
}

.item-card {
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.item-card:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.item-card:last-child {
  margin-bottom: 0;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.item-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.item-form {
  margin-bottom: 12px;
}

.item-total-amount {
  padding: 8px 12px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
  font-weight: 600;
  color: #52c41a;
  text-align: center;
}

.items-actions {
  text-align: center;
  margin: 16px 0;
  padding: 16px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  background: #fafafa;
}

.total-amount-section {
  margin-top: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f6ffed, #f0fff3);
  border-radius: 8px;
  border: 1px solid #b7eb8f;
}

.total-amount {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
}

.total-amount .amount {
  font-size: 24px;
  color: #52c41a;
  margin-left: 8px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .item-form .el-col {
    margin-bottom: 12px;
  }
}
</style>
