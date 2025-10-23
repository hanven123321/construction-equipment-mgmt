<template>
  <div class="parts-warehouse">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <el-button @click="$router.push('/maintenance')" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
          返回维保系统
        </el-button>
        <div class="header-title">
          <h1 class="page-title">配件仓库管理</h1>
          <p class="page-description">配件入库、出库管理、库存预警、消耗统计</p>
        </div>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showAddPartDialog = true">
          <el-icon><Plus /></el-icon>
          新增配件
        </el-button>
        <el-button type="success" @click="showInboundDialog = true">
          <el-icon><Box /></el-icon>
          配件入库
        </el-button>
        <el-button type="warning" @click="showOutboundDialog = true">
          <el-icon><Upload /></el-icon>
          配件出库
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 - 添加点击功能 -->
    <div class="stats-cards">
      <el-card class="stat-card" @click="viewAllParts">
        <div class="stat-content">
          <div class="stat-icon total">
            <el-icon><Box /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.totalParts || 0 }}</div>
            <div class="stat-label">配件种类</div>
          </div>
          <div class="stat-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card warning-card" @click="viewLowStockParts">
        <div class="stat-content">
          <div class="stat-icon warning">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.lowStockParts || 0 }}</div>
            <div class="stat-label">库存预警</div>
          </div>
          <div class="stat-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card danger-card" @click="viewOutOfStockParts">
        <div class="stat-content">
          <div class="stat-icon danger">
            <el-icon><CircleClose /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ stats.outOfStockParts || 0 }}</div>
            <div class="stat-label">缺货配件</div>
          </div>
          <div class="stat-arrow">
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="配件搜索">
            <el-input
              v-model="searchForm.search"
              placeholder="配件编号/名称/规格"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="配件类别">
            <el-select
              v-model="searchForm.category"
              placeholder="请选择类别"
              clearable
            >
              <el-option label="发动机配件" value="发动机配件" />
              <el-option label="液压系统" value="液压系统" />
              <el-option label="电气系统" value="电气系统" />
              <el-option label="传动系统" value="传动系统" />
              <el-option label="制动系统" value="制动系统" />
              <el-option label="轮胎轮毂" value="轮胎轮毂" />
              <el-option label="滤清器" value="滤清器" />
              <el-option label="润滑油" value="润滑油" />
              <el-option label="工具附件" value="工具附件" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
          <el-form-item label="库存状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
            >
              <el-option label="正常" value="正常" />
              <el-option label="缺货" value="缺货" />
              <el-option label="库存预警" value="库存预警" />
              <el-option label="停用" value="停用" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadInventory">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 库存预警提醒 -->
    <el-alert
      v-if="alertParts.length > 0"
      title="库存预警提醒"
      type="warning"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    >
      <template #default>
        <span>以下配件库存不足，请及时补充：</span>
        <el-tag
          v-for="part in alertParts"
          :key="part._id"
          type="warning"
          size="small"
          class="alert-part-tag"
          @click="viewPartDetail(part)"
        >
          {{ part.partName }} (当前: {{ part.currentStock }}, 最低: {{ part.minStock }})
        </el-tag>
      </template>
    </el-alert>

    <!-- 配件库存表格 -->
    <el-card>
      <template #header>
        <div class="table-header">
          <span>配件库存列表</span>
          <el-button text @click="loadInventory">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>
      
      <el-table
        :data="inventoryData"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="partNumber" label="配件编号" width="120" />
        <el-table-column prop="partName" label="配件名称" width="180" />
        <el-table-column prop="partSpec" label="规格型号" width="150" />
        <el-table-column prop="category" label="类别" width="120">
          <template #default="{ row }">
            <el-tag>{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="currentStock" label="当前库存" width="100" align="center">
          <template #default="{ row }">
            <span :class="getStockClass(row)">{{ row.currentStock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="minStock" label="最低库存" width="100" align="center" />
        <el-table-column prop="maxStock" label="最高库存" width="100" align="center" />
        <el-table-column prop="unit" label="单位" width="80" align="center" />
        <el-table-column prop="unitPrice" label="单价(元)" width="100" align="right">
          <template #default="{ row }">
            {{ row.unitPrice ? row.unitPrice.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="totalValue" label="库存价值" width="120" align="right">
          <template #default="{ row }">
            {{ row.totalValue ? row.totalValue.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="supplier" label="供应商" width="150" show-overflow-tooltip />
        <el-table-column prop="location" label="存放位置" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button size="small" @click="editPart(row)" class="action-btn">
                编辑
              </el-button>
              <el-button size="small" type="success" @click="quickInbound(row)" class="action-btn">
                快速入库
              </el-button>
              <el-button size="small" type="warning" @click="quickOutbound(row)" class="action-btn">
                快速出库
              </el-button>
            </div>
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
          @size-change="loadInventory"
          @current-change="loadInventory"
        />
      </div>
    </el-card>

    <!-- 新增/编辑配件对话框 -->
    <el-dialog
      v-model="showAddPartDialog"
      :title="editMode ? '编辑配件信息' : '新增配件'"
      width="700px"
    >
      <el-form
        ref="partFormRef"
        :model="partFormData"
        :rules="partFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="配件编号" prop="partNumber">
              <el-input v-model="partFormData.partNumber" placeholder="请输入配件编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配件名称" prop="partName">
              <el-input v-model="partFormData.partName" placeholder="请输入配件名称" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="partSpec">
              <el-input v-model="partFormData.partSpec" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配件类别" prop="category">
              <el-select v-model="partFormData.category" placeholder="请选择类别" style="width: 100%">
                <el-option label="发动机配件" value="发动机配件" />
                <el-option label="液压系统" value="液压系统" />
                <el-option label="电气系统" value="电气系统" />
                <el-option label="传动系统" value="传动系统" />
                <el-option label="制动系统" value="制动系统" />
                <el-option label="轮胎轮毂" value="轮胎轮毂" />
                <el-option label="滤清器" value="滤清器" />
                <el-option label="润滑油" value="润滑油" />
                <el-option label="工具附件" value="工具附件" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="当前库存" prop="currentStock">
              <el-input-number
                v-model="partFormData.currentStock"
                :min="0"
                :precision="0"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最低库存" prop="minStock">
              <el-input-number
                v-model="partFormData.minStock"
                :min="0"
                :precision="0"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最高库存" prop="maxStock">
              <el-input-number
                v-model="partFormData.maxStock"
                :min="0"
                :precision="0"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="partFormData.unit" placeholder="如：个、件、套" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单价(元)" prop="unitPrice">
              <el-input-number
                v-model="partFormData.unitPrice"
                :min="0"
                :precision="2"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplier">
              <el-input v-model="partFormData.supplier" placeholder="请输入供应商" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放位置" prop="location">
              <el-input v-model="partFormData.location" placeholder="如：A区-1架-2层" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="partFormData.notes"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showAddPartDialog = false">取消</el-button>
        <el-button type="primary" @click="submitPartForm" :loading="submitting">
          {{ editMode ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 入库对话框 -->
    <el-dialog
      v-model="showInboundDialog"
      title="配件入库"
      width="500px"
    >
      <el-form
        ref="inboundFormRef"
        :model="inboundFormData"
        :rules="inboundFormRules"
        label-width="100px"
      >
        <el-form-item label="配件编号" prop="partNumber">
          <el-input v-model="inboundFormData.partNumber" placeholder="请输入配件编号" />
        </el-form-item>
        <el-form-item label="配件名称" prop="partName">
          <el-input v-model="inboundFormData.partName" placeholder="请输入配件名称" />
        </el-form-item>
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number
            v-model="inboundFormData.quantity"
            :min="1"
            :precision="0"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="单价(元)" prop="unitPrice">
          <el-input-number
            v-model="inboundFormData.unitPrice"
            :min="0"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="供应商" prop="supplier">
          <el-input v-model="inboundFormData.supplier" placeholder="请输入供应商" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showInboundDialog = false">取消</el-button>
        <el-button type="primary" @click="submitInboundForm" :loading="submitting">
          确认入库
        </el-button>
      </template>
    </el-dialog>

    <!-- 出库对话框 -->
    <el-dialog
      v-model="showOutboundDialog"
      title="配件出库"
      width="500px"
    >
      <el-form
        ref="outboundFormRef"
        :model="outboundFormData"
        :rules="outboundFormRules"
        label-width="100px"
      >
        <el-form-item label="配件编号" prop="partNumber">
          <el-input v-model="outboundFormData.partNumber" placeholder="请输入配件编号" />
        </el-form-item>
        <el-form-item label="出库数量" prop="quantity">
          <el-input-number
            v-model="outboundFormData.quantity"
            :min="1"
            :precision="0"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="领用人" prop="recipient">
          <el-input v-model="outboundFormData.recipient" placeholder="请输入领用人" />
        </el-form-item>
        <el-form-item label="用途" prop="purpose">
          <el-input
            v-model="outboundFormData.purpose"
            type="textarea"
            :rows="2"
            placeholder="请输入出库用途"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showOutboundDialog = false">取消</el-button>
        <el-button type="primary" @click="submitOutboundForm" :loading="submitting">
          确认出库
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
  Box,
  Warning,
  CircleClose,
  Refresh,
  Upload,
  ArrowLeft,
  ArrowRight
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const showAddPartDialog = ref(false)
const showInboundDialog = ref(false)
const showOutboundDialog = ref(false)
const editMode = ref(false)
const submitting = ref(false)
const partFormRef = ref()
const inboundFormRef = ref()
const outboundFormRef = ref()

// 统计数据
const stats = reactive({
  totalParts: 0,
  lowStockParts: 0,
  outOfStockParts: 0
})

// 预警配件列表
const alertParts = ref([])

// 搜索表单
const searchForm = reactive({
  search: '',
  category: '',
  status: ''
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 库存数据
const inventoryData = ref([])

// 配件表单数据
const partFormData = reactive({
  partNumber: '',
  partName: '',
  partSpec: '',
  category: '',
  unit: '个',
  currentStock: 0,
  minStock: 1,
  maxStock: 100,
  supplier: '',
  unitPrice: 0,
  location: '',
  notes: '',
  status: '正常'
})

// 入库表单数据
const inboundFormData = reactive({
  partNumber: '',
  partName: '',
  quantity: 1,
  unitPrice: 0,
  supplier: ''
})

// 出库表单数据
const outboundFormData = reactive({
  partNumber: '',
  quantity: 1,
  recipient: '',
  purpose: ''
})

// 表单验证规则
const partFormRules = {
  partNumber: [{ required: true, message: '请输入配件编号', trigger: 'blur' }],
  partName: [{ required: true, message: '请输入配件名称', trigger: 'blur' }],
  partSpec: [{ required: true, message: '请输入规格型号', trigger: 'blur' }],
  category: [{ required: true, message: '请选择配件类别', trigger: 'change' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  supplier: [{ required: true, message: '请输入供应商', trigger: 'blur' }],
  location: [{ required: true, message: '请输入存放位置', trigger: 'blur' }]
}

const inboundFormRules = {
  partNumber: [{ required: true, message: '请输入配件编号', trigger: 'blur' }],
  partName: [{ required: true, message: '请输入配件名称', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }],
  unitPrice: [{ required: true, message: '请输入单价', trigger: 'blur' }],
  supplier: [{ required: true, message: '请输入供应商', trigger: 'blur' }]
}

const outboundFormRules = {
  partNumber: [{ required: true, message: '请输入配件编号', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入出库数量', trigger: 'blur' }],
  recipient: [{ required: true, message: '请输入领用人', trigger: 'blur' }],
  purpose: [{ required: true, message: '请输入用途', trigger: 'blur' }]
}

// 生命周期
onMounted(() => {
  loadInventory()
  loadStats()
})

// 加载库存数据
const loadInventory = async () => {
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

    const response = await fetch(`/api/parts/inventory?${new URLSearchParams(params)}`)
    const data = await response.json()
    
    if (response.ok) {
      inventoryData.value = data.inventory
      pagination.total = data.total
    } else {
      ElMessage.error(data.message || '加载库存数据失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请检查后端服务')
    console.error('加载库存数据错误:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    const response = await fetch('/api/parts/stats')
    const data = await response.json()
    
    if (response.ok) {
      Object.assign(stats, data)
      alertParts.value = data.alertParts || []
    }
  } catch (error) {
    console.error('加载统计数据错误:', error)
  }
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    search: '',
    category: '',
    status: ''
  })
  pagination.currentPage = 1
  loadInventory()
}

// 获取库存样式类
const getStockClass = (row) => {
  if (row.currentStock === 0) {
    return 'stock-out';
  } else if (row.currentStock <= row.minStock) {
    return 'stock-low';
  }
  return '';
}

// 获取状态标签样式
const getStatusTag = (status) => {
  const statusMap = {
    '正常': 'success',
    '缺货': 'danger',
    '库存预警': 'warning',
    '停用': 'info'
  }
  return statusMap[status] || ''
}

// 查看所有配件
const viewAllParts = () => {
  resetSearch()
  ElMessage.info('显示所有配件')
}

// 查看库存预警配件
const viewLowStockParts = () => {
  searchForm.status = '库存预警'
  loadInventory()
  ElMessage.info('显示库存预警配件')
}

// 查看缺货配件
const viewOutOfStockParts = () => {
  searchForm.status = '缺货'
  loadInventory()
  ElMessage.info('显示缺货配件')
}

// 查看配件详情
const viewPartDetail = (part) => {
  ElMessageBox.alert(
    `<div>
      <h3>${part.partName}</h3>
      <p><strong>配件编号:</strong> ${part.partNumber}</p>
      <p><strong>规格型号:</strong> ${part.partSpec}</p>
      <p><strong>当前库存:</strong> <span style="color: #ff4d4f">${part.currentStock}</span></p>
      <p><strong>最低库存:</strong> ${part.minStock}</p>
      <p><strong>建议操作:</strong> 请及时补充库存</p>
    </div>`,
    '配件详情',
    {
      dangerouslyUseHTMLString: true,
      confirmButtonText: '确定'
    }
  )
}

// 编辑配件
const editPart = (part) => {
  editMode.value = true
  Object.assign(partFormData, part)
  showAddPartDialog.value = true
}

// 快速入库
const quickInbound = (part) => {
  Object.assign(inboundFormData, {
    partNumber: part.partNumber,
    partName: part.partName,
    unitPrice: part.unitPrice,
    supplier: part.supplier
  })
  showInboundDialog.value = true
}

// 快速出库
const quickOutbound = (part) => {
  Object.assign(outboundFormData, {
    partNumber: part.partNumber
  })
  showOutboundDialog.value = true
}

// 提交配件表单
const submitPartForm = async () => {
  if (!partFormRef.value) return

  await partFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const url = editMode.value 
        ? `/api/parts/inventory/${partFormData._id}`
        : '/api/parts/inventory'
      
      const method = editMode.value ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(partFormData)
      })

      if (response.ok) {
        ElMessage.success(editMode.value ? '更新成功' : '创建成功')
        showAddPartDialog.value = false
        loadInventory()
        loadStats()
        resetPartForm()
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

// 提交入库表单
const submitInboundForm = async () => {
  if (!inboundFormRef.value) return

  await inboundFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const response = await fetch('/api/parts/inbound', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...inboundFormData,
          partSpec: '标准规格',
          unit: '个',
          inboundDate: new Date().toISOString().split('T')[0],
          receiver: '系统管理员',
          storageLocation: '临时存放区',
          status: '已入库',
          createdBy: 'system'
        })
      })

      if (response.ok) {
        ElMessage.success('入库成功')
        showInboundDialog.value = false
        loadInventory()
        loadStats()
        resetInboundForm()
      } else {
        const data = await response.json()
        ElMessage.error(data.message || '入库失败')
      }
    } catch (error) {
      ElMessage.error('网络错误，请检查后端服务')
    } finally {
      submitting.value = false
    }
  })
}

// 提交出库表单
const submitOutboundForm = async () => {
  if (!outboundFormRef.value) return

  await outboundFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const response = await fetch('/api/parts/outbound', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...outboundFormData,
          partName: '配件',
          partSpec: '标准规格',
          unit: '个',
          unitPrice: 0,
          outboundDate: new Date().toISOString().split('T')[0],
          recipientDepartment: '维修部',
          issuer: '系统管理员',
          status: '已出库',
          createdBy: 'system'
        })
      })

      if (response.ok) {
        ElMessage.success('出库成功')
        showOutboundDialog.value = false
        loadInventory()
        loadStats()
        resetOutboundForm()
      } else {
        const data = await response.json()
        ElMessage.error(data.message || '出库失败')
      }
    } catch (error) {
      ElMessage.error('网络错误，请检查后端服务')
    } finally {
      submitting.value = false
    }
  })
}

// 重置表单
const resetPartForm = () => {
  if (partFormRef.value) {
    partFormRef.value.resetFields()
  }
  Object.assign(partFormData, {
    partNumber: '',
    partName: '',
    partSpec: '',
    category: '',
    unit: '个',
    currentStock: 0,
    minStock: 1,
    maxStock: 100,
    supplier: '',
    unitPrice: 0,
    location: '',
    notes: '',
    status: '正常'
  })
  editMode.value = false
}

const resetInboundForm = () => {
  if (inboundFormRef.value) {
    inboundFormRef.value.resetFields()
  }
  Object.assign(inboundFormData, {
    partNumber: '',
    partName: '',
    quantity: 1,
    unitPrice: 0,
    supplier: ''
  })
}

const resetOutboundForm = () => {
  if (outboundFormRef.value) {
    outboundFormRef.value.resetFields()
  }
  Object.assign(outboundFormData, {
    partNumber: '',
    quantity: 1,
    recipient: '',
    purpose: ''
  })
}
</script>

<style scoped>
.parts-warehouse {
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
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.back-btn {
  margin-top: 8px;
}

.header-title {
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
  grid-template-columns: repeat(3, 1fr);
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

.warning-card:hover {
  border-color: #fa8c16;
}

.danger-card:hover {
  border-color: #ff4d4f;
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

.stat-icon.warning {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.stat-icon.danger {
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

.stat-arrow {
  color: #bfbfbf;
  transition: all 0.3s ease;
}

.stat-card:hover .stat-arrow {
  color: #1890ff;
  transform: translateX(4px);
}

.alert-part-tag {
  margin: 4px 8px 4px 0;
  cursor: pointer;
  transition: all 0.3s ease;
}

.alert-part-tag:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(250, 140, 22, 0.3);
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

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.action-btn {
  width: 100%;
  justify-content: center;
}

/* 库存状态样式 */
.stock-out {
  color: #ff4d4f;
  font-weight: bold;
}

.stock-low {
  color: #fa8c16;
  font-weight: bold;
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
  
  .header-left {
    flex-direction: column;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .action-btn {
    width: auto;
    flex: 1;
    min-width: 80px;
  }
}
</style>
