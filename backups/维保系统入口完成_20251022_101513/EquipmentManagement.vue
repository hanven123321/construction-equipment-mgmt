<template>
  <div class="equipment-management">
    <!-- 顶部导航栏 -->
    <div class="navbar">
      <div class="navbar-left">
        <div class="logo">
          <el-icon size="24"><Opportunity /></el-icon>
          <span class="logo-text">设备管理系统 - 设备清单管理</span>
        </div>
      </div>
      <div class="navbar-right">
        <div class="user-info">
          <el-icon><User /></el-icon>
          <span class="username">{{ currentUser.name }}</span>
          <span class="user-role">{{ currentUser.role === 'admin' ? '管理员' : '操作员' }}</span>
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
    <div class="management-content">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">设备清单管理</h1>
          <p class="page-description">设备信息维护、状态管理、数据更新</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="handleAddEquipment" class="add-btn">
            <el-icon><Plus /></el-icon>
            新增设备
          </el-button>
          <el-button type="success" @click="navigateToSync" class="sync-btn">
            <el-icon><Upload /></el-icon>
            台账同步
          </el-button>
          <el-button type="warning" @click="exportEquipmentData" class="export-btn">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-cards">
        <el-card class="stat-card total-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ equipmentList.length }}</div>
              <div class="stat-label">总设备数量</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card using-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Check /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ usingCount }}</div>
              <div class="stat-label">在用设备</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card owned-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Star /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ ownedCount }}</div>
              <div class="stat-label">自有设备</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card rented-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Collection /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ rentedCount }}</div>
              <div class="stat-label">外租设备</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-card class="filter-card">
          <div class="filter-content">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索设备编号、设备名称、车牌号..."
              class="search-input"
              clearable
              @clear="handleSearch"
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>

            <el-select
              v-model="filterStatus"
              placeholder="设备状态"
              class="filter-select"
              clearable
              @change="handleFilter"
            >
              <el-option label="在用" value="在用" />
              <el-option label="退场" value="退场" />
            </el-select>

            <el-select
              v-model="filterEquipmentType"
              placeholder="设备类型"
              class="filter-select"
              clearable
              @change="handleFilter"
            >
              <el-option label="自有设备" value="自有设备" />
              <el-option label="外租设备" value="外租设备" />
            </el-select>

            <el-button type="primary" @click="handleSearch" class="search-btn">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>

            <el-button @click="resetFilter" class="reset-btn">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- 设备表格 -->
      <el-card class="table-card">
        <template #header>
          <div class="table-header">
            <span class="table-title">设备清单</span>
            <div class="table-actions">
              <el-button text @click="refreshData">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </div>
        </template>

        <el-table
          :data="filteredEquipmentList"
          border
          stripe
          v-loading="loading"
          class="equipment-table"
          empty-text="暂无设备数据"
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          
          <el-table-column prop="equipmentId" label="设备编号" width="120" align="center">
            <template #default="{ row }">
              <el-tag type="primary">{{ row.equipmentId }}</el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="equipmentName" label="设备名称" min-width="150" />
          
          <el-table-column prop="specification" label="规格型号" min-width="120" />
          
          <el-table-column prop="equipmentType" label="设备类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.equipmentType === '自有设备' ? 'primary' : 'warning'">
                {{ row.equipmentType }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="manufactureDate" label="出厂时间" width="110" align="center">
            <template #default="{ row }">
              {{ formatDate(row.manufactureDate) }}
            </template>
          </el-table-column>

          <el-table-column prop="licensePlate" label="车牌号" width="100" align="center" />
          
          <el-table-column prop="registrationNumber" label="设备注册编号" width="140" align="center" />
          
          <el-table-column prop="nextInspectionDate" label="下次检测日期" width="120" align="center">
            <template #default="{ row }">
              <span :class="getInspectionDateClass(row.nextInspectionDate)">
                {{ formatDate(row.nextInspectionDate) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column prop="status" label="设备使用状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '在用' ? 'success' : 'info'">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="entryDate" label="进场时间" width="110" align="center">
            <template #default="{ row }">
              {{ formatDate(row.entryDate) }}
            </template>
          </el-table-column>

          <el-table-column prop="exitDate" label="退场时间" width="110" align="center">
            <template #default="{ row }">
              {{ formatDate(row.exitDate) || '-' }}
            </template>
          </el-table-column>

          <el-table-column label="操作" width="180" fixed="right" align="center">
            <template #default="{ row, $index }">
              <el-button
                size="small"
                type="primary"
                link
                @click="handleEdit(row, $index)"
              >
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button
                size="small"
                type="danger"
                link
                @click="handleDelete(row, $index)"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
              <el-button
                size="small"
                type="warning"
                link
                @click="handleStatusChange(row)"
              >
                <el-icon><RefreshRight /></el-icon>
                {{ row.status === '在用' ? '退场' : '启用' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑设备对话框 -->
    <el-dialog
      v-model="showEquipmentDialog"
      :title="dialogTitle"
      width="800px"
      :before-close="handleDialogClose"
    >
      <el-form
        ref="equipmentFormRef"
        :model="equipmentForm"
        :rules="equipmentRules"
        label-width="120px"
        class="equipment-form"
      >
        <div class="form-row">
          <el-form-item label="设备编号" prop="equipmentId">
            <el-input
              v-model="equipmentForm.equipmentId"
              placeholder="请输入设备编号"
              :disabled="isEditing"
            />
          </el-form-item>

          <el-form-item label="设备名称" prop="equipmentName">
            <el-input
              v-model="equipmentForm.equipmentName"
              placeholder="请输入设备名称"
            />
          </el-form-item>
        </div>

        <div class="form-row">
          <el-form-item label="规格型号" prop="specification">
            <el-input
              v-model="equipmentForm.specification"
              placeholder="请输入规格型号"
            />
          </el-form-item>

          <el-form-item label="出厂时间" prop="manufactureDate">
            <el-date-picker
              v-model="equipmentForm.manufactureDate"
              type="date"
              placeholder="选择出厂时间"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </div>

        <div class="form-row">
          <el-form-item label="车牌号" prop="licensePlate">
            <el-input
              v-model="equipmentForm.licensePlate"
              placeholder="请输入车牌号"
            />
          </el-form-item>

          <el-form-item label="设备注册编号" prop="registrationNumber">
            <el-input
              v-model="equipmentForm.registrationNumber"
              placeholder="请输入设备注册编号"
            />
          </el-form-item>
        </div>

        <div class="form-row">
          <el-form-item label="下次检测日期" prop="nextInspectionDate">
            <el-date-picker
              v-model="equipmentForm.nextInspectionDate"
              type="date"
              placeholder="选择下次检测日期"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="设备使用状态" prop="status">
            <el-radio-group v-model="equipmentForm.status">
              <el-radio label="在用">在用</el-radio>
              <el-radio label="退场">退场</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>

        <div class="form-row">
          <el-form-item label="设备类型" prop="equipmentType">
            <el-radio-group v-model="equipmentForm.equipmentType">
              <el-radio label="自有设备">自有设备</el-radio>
              <el-radio label="外租设备">外租设备</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="进场时间" prop="entryDate">
            <el-date-picker
              v-model="equipmentForm.entryDate"
              type="date"
              placeholder="选择进场时间"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </div>

        <div class="form-row">
          <el-form-item label="退场时间" prop="exitDate">
            <el-date-picker
              v-model="equipmentForm.exitDate"
              type="date"
              placeholder="选择退场时间"
              value-format="YYYY-MM-DD"
              style="width: 100%"
              :disabled="equipmentForm.status === '在用'"
            />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Opportunity,
  User,
  SwitchButton,
  HomeFilled,
  Plus,
  Upload,
  Download,
  Box,
  Check,
  Star,
  Collection,
  Search,
  Refresh,
  Edit,
  Delete,
  RefreshRight
} from '@element-plus/icons-vue'

export default {
  name: 'EquipmentManagement',
  components: {
    Opportunity,
    User,
    SwitchButton,
    HomeFilled,
    Plus,
    Upload,
    Download,
    Box,
    Check,
    Star,
    Collection,
    Search,
    Refresh,
    Edit,
    Delete,
    RefreshRight
  },
  setup() {
    const router = useRouter()
    const equipmentFormRef = ref()
    
    const currentUser = reactive({
      name: '',
      role: ''
    })

    // 数据状态
    const equipmentList = ref([])
    const loading = ref(false)
    const showEquipmentDialog = ref(false)
    const isEditing = ref(false)
    const editingIndex = ref(-1)
    const submitting = ref(false)
    
    // 搜索和筛选
    const searchKeyword = ref('')
    const filterStatus = ref('')
    const filterEquipmentType = ref('')
    const currentPage = ref(1)
    const pageSize = ref(10)

    // 设备表单
    const equipmentForm = reactive({
      equipmentId: '',
      equipmentName: '',
      specification: '',
      manufactureDate: '',
      licensePlate: '',
      registrationNumber: '',
      nextInspectionDate: '',
      status: '在用',
      entryDate: '',
      exitDate: '',
      equipmentType: '自有设备' // 新增设备类型字段
    })

    // 表单验证规则
    const equipmentRules = {
      equipmentId: [
        { required: true, message: '请输入设备编号', trigger: 'blur' }
      ],
      equipmentName: [
        { required: true, message: '请输入设备名称', trigger: 'blur' }
      ],
      specification: [
        { required: true, message: '请输入规格型号', trigger: 'blur' }
      ],
      status: [
        { required: true, message: '请选择设备状态', trigger: 'change' }
      ],
      equipmentType: [
        { required: true, message: '请选择设备类型', trigger: 'change' }
      ]
    }

    // 计算属性
    const total = computed(() => filteredEquipmentList.value.length)
    
    const usingCount = computed(() => 
      equipmentList.value.filter(item => item.status === '在用').length
    )
    
    const ownedCount = computed(() => 
      equipmentList.value.filter(item => item.equipmentType === '自有设备').length
    )
    
    const rentedCount = computed(() => 
      equipmentList.value.filter(item => item.equipmentType === '外租设备').length
    )

    const filteredEquipmentList = computed(() => {
      let filtered = equipmentList.value
      
      // 关键词搜索
      if (searchKeyword.value) {
        const keyword = searchKeyword.value.toLowerCase()
        filtered = filtered.filter(item => 
          item.equipmentId.toLowerCase().includes(keyword) ||
          item.equipmentName.toLowerCase().includes(keyword) ||
          (item.licensePlate && item.licensePlate.toLowerCase().includes(keyword))
        )
      }
      
      // 状态筛选
      if (filterStatus.value) {
        filtered = filtered.filter(item => item.status === filterStatus.value)
      }
      
      // 设备类型筛选
      if (filterEquipmentType.value) {
        filtered = filtered.filter(item => item.equipmentType === filterEquipmentType.value)
      }
      
      return filtered
    })

    const dialogTitle = computed(() => 
      isEditing.value ? '编辑设备信息' : '新增设备'
    )

    // 生命周期
    onMounted(() => {
      loadUserInfo()
      loadEquipmentData()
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

    // 加载设备数据
    const loadEquipmentData = () => {
      loading.value = true
      // 模拟加载数据
      setTimeout(() => {
        equipmentList.value = [
          {
            equipmentId: 'EQ001',
            equipmentName: '卡特彼勒挖掘机',
            specification: 'CAT-320',
            equipmentType: '自有设备',
            manufactureDate: '2020-03-15',
            licensePlate: '京A12345',
            registrationNumber: 'ZJ202003001',
            nextInspectionDate: '2024-12-31',
            status: '在用',
            entryDate: '2020-05-10',
            exitDate: ''
          },
          {
            equipmentId: 'EQ002',
            equipmentName: '徐工起重机',
            specification: 'QY25K',
            equipmentType: '自有设备',
            manufactureDate: '2019-08-20',
            licensePlate: '京B67890',
            registrationNumber: 'ZJ201908002',
            nextInspectionDate: '2024-10-15',
            status: '在用',
            entryDate: '2019-10-05',
            exitDate: ''
          },
          {
            equipmentId: 'EQ003',
            equipmentName: '山推推土机',
            specification: 'SD16',
            equipmentType: '自有设备',
            manufactureDate: '2018-05-10',
            licensePlate: '京C54321',
            registrationNumber: 'ZJ201805003',
            nextInspectionDate: '2024-08-20',
            status: '退场',
            entryDate: '2018-06-15',
            exitDate: '2023-12-01'
          },
          {
            equipmentId: 'EQ004',
            equipmentName: '租赁挖掘机',
            specification: 'PC200',
            equipmentType: '外租设备',
            manufactureDate: '2019-10-15',
            licensePlate: '京D98765',
            registrationNumber: 'ZL201910001',
            nextInspectionDate: '2024-11-30',
            status: '在用',
            entryDate: '2023-01-10',
            exitDate: ''
          }
        ]
        loading.value = false
      }, 1000)
    }

    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return '-'
      return dateString
    }

    // 获取检测日期样式
    const getInspectionDateClass = (dateString) => {
      if (!dateString) return ''
      const today = new Date()
      const inspectionDate = new Date(dateString)
      const daysDiff = Math.ceil((inspectionDate - today) / (1000 * 60 * 60 * 24))
      
      if (daysDiff < 0) return 'expired'
      if (daysDiff <= 30) return 'warning'
      return ''
    }

    // 搜索和筛选方法
    const handleSearch = () => {
      currentPage.value = 1
    }

    const handleFilter = () => {
      currentPage.value = 1
    }

    const resetFilter = () => {
      searchKeyword.value = ''
      filterStatus.value = ''
      filterEquipmentType.value = ''
      currentPage.value = 1
    }

    // 分页方法
    const handleSizeChange = (size) => {
      pageSize.value = size
      currentPage.value = 1
    }

    const handleCurrentChange = (page) => {
      currentPage.value = page
    }

    // 设备操作方法
    const handleAddEquipment = () => {
      isEditing.value = false
      editingIndex.value = -1
      resetEquipmentForm()
      showEquipmentDialog.value = true
    }

    const handleEdit = (row, index) => {
      isEditing.value = true
      editingIndex.value = index
      Object.assign(equipmentForm, { ...row })
      showEquipmentDialog.value = true
    }

    const handleDelete = async (row, index) => {
      try {
        await ElMessageBox.confirm(
          `确定要删除设备"${row.equipmentName}"吗？`,
          '删除确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        
        equipmentList.value.splice(index, 1)
        ElMessage.success('删除成功')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除失败')
        }
      }
    }

    const handleStatusChange = async (row) => {
      const newStatus = row.status === '在用' ? '退场' : '在用'
      const action = newStatus === '退场' ? '退场' : '启用'
      
      try {
        await ElMessageBox.confirm(
          `确定要将设备"${row.equipmentName}"${action}吗？`,
          `${action}确认`,
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        
        row.status = newStatus
        if (newStatus === '退场') {
          row.exitDate = new Date().toISOString().split('T')[0]
        } else {
          row.exitDate = ''
        }
        
        ElMessage.success(`${action}成功`)
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error(`${action}失败`)
        }
      }
    }

    // 表单处理方法
    const resetEquipmentForm = () => {
      Object.assign(equipmentForm, {
        equipmentId: '',
        equipmentName: '',
        specification: '',
        manufactureDate: '',
        licensePlate: '',
        registrationNumber: '',
        nextInspectionDate: '',
        status: '在用',
        entryDate: '',
        exitDate: '',
        equipmentType: '自有设备'
      })
    }

    const handleDialogClose = () => {
      equipmentFormRef.value?.resetFields()
      showEquipmentDialog.value = false
    }

    const handleSubmit = async () => {
      if (!equipmentFormRef.value) return

      try {
        await equipmentFormRef.value.validate()
        submitting.value = true

        if (isEditing.value) {
          // 编辑设备
          equipmentList.value[editingIndex.value] = { ...equipmentForm }
          ElMessage.success('设备信息更新成功')
        } else {
          // 新增设备
          equipmentList.value.unshift({ ...equipmentForm })
          ElMessage.success('设备添加成功')
        }

        showEquipmentDialog.value = false
      } catch (error) {
        console.error('表单验证失败:', error)
      } finally {
        submitting.value = false
      }
    }

    // 其他方法
    const refreshData = () => {
      loadEquipmentData()
      ElMessage.success('数据已刷新')
    }

    const navigateToSync = () => {
      router.push('/equipment-ledger-sync')
    }

    const exportEquipmentData = () => {
      ElMessage.info('导出功能开发中')
    }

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
      equipmentList,
      loading,
      showEquipmentDialog,
      isEditing,
      submitting,
      searchKeyword,
      filterStatus,
      filterEquipmentType,
      currentPage,
      pageSize,
      equipmentForm,
      equipmentRules,
      equipmentFormRef,
      total,
      usingCount,
      ownedCount,
      rentedCount,
      filteredEquipmentList,
      dialogTitle,
      formatDate,
      getInspectionDateClass,
      handleSearch,
      handleFilter,
      resetFilter,
      handleSizeChange,
      handleCurrentChange,
      handleAddEquipment,
      handleEdit,
      handleDelete,
      handleStatusChange,
      handleDialogClose,
      handleSubmit,
      refreshData,
      navigateToSync,
      exportEquipmentData,
      handleLogout
    }
  }
}
</script>

<style scoped>
.equipment-management {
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
.management-content {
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

.add-btn,
.sync-btn,
.export-btn {
  height: 40px;
  font-weight: 500;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 24px;
}

.total-card .stat-icon {
  background: linear-gradient(135deg, #1890ff, #69c0ff);
  color: white;
}

.using-card .stat-icon {
  background: linear-gradient(135deg, #52c41a, #95de64);
  color: white;
}

.owned-card .stat-icon {
  background: linear-gradient(135deg, #fa8c16, #ffc53d);
  color: white;
}

.rented-card .stat-icon {
  background: linear-gradient(135deg, #722ed1, #b37feb);
  color: white;
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
  color: #262626;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #8c8c8c;
}

/* 搜索筛选 */
.search-filter {
  margin-bottom: 24px;
}

.filter-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.filter-content {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 20px;
}

.search-input {
  flex: 1;
}

.filter-select {
  width: 140px;
}

.search-btn,
.reset-btn {
  height: 40px;
}

/* 表格区域 */
.table-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
}

.table-title {
  font-size: 18px;
  font-weight: 600;
  color: #262626;
}

.equipment-table {
  width: 100%;
}

.equipment-table :deep(.el-table__cell) {
  padding: 12px 0;
}

/* 检测日期样式 */
.expired {
  color: #ff4d4f;
  font-weight: 600;
}

.warning {
  color: #fa8c16;
  font-weight: 600;
}

/* 表单样式 */
.equipment-form {
  padding: 20px 0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-row:last-child {
  margin-bottom: 0;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px 0 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .management-content {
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
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .filter-content {
    flex-direction: column;
    gap: 12px;
  }
  
  .search-input,
  .filter-select {
    width: 100%;
  }
}
</style>
