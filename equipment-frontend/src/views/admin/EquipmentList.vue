<template>
  <div class="equipment-list">
    <div class="header">
      <h1>设备管理</h1>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        添加设备
      </el-button>
    </div>

    <!-- 设备列表 -->
    <el-table :data="equipmentList" v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="设备名称" />
      <el-table-column prop="model" label="型号" />
      <el-table-column prop="serialNumber" label="序列号" />
      <el-table-column prop="status" label="状态">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="currentOperator" label="当前操作手" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
          <el-button size="small" type="primary" @click="editEquipment(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteEquipment(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加设备对话框 -->
    <el-dialog v-model="showAddDialog" title="添加设备" width="500px">
      <el-form :model="newEquipment" label-width="80px">
        <el-form-item label="设备名称" required>
          <el-input v-model="newEquipment.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="型号">
          <el-input v-model="newEquipment.model" placeholder="请输入型号" />
        </el-form-item>
        <el-form-item label="序列号">
          <el-input v-model="newEquipment.serialNumber" placeholder="请输入序列号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="addEquipment" :loading="adding">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑设备对话框 -->
    <el-dialog v-model="showEditDialog" title="编辑设备" width="500px">
      <el-form :model="editingEquipment" label-width="100px">
        <el-form-item label="设备名称" required>
          <el-input v-model="editingEquipment.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="型号">
          <el-input v-model="editingEquipment.model" placeholder="请输入型号" />
        </el-form-item>
        <el-form-item label="序列号">
          <el-input v-model="editingEquipment.serialNumber" placeholder="请输入序列号" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editingEquipment.status" placeholder="请选择状态">
            <el-option label="可用" value="AVAILABLE" />
            <el-option label="使用中" value="IN_USE" />
            <el-option label="维修中" value="MAINTENANCE" />
            <el-option label="停用" value="OUT_OF_SERVICE" />
          </el-select>
        </el-form-item>
        <el-form-item label="当前操作手">
          <el-input v-model="editingEquipment.currentOperator" placeholder="请输入操作手" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="updateEquipment" :loading="updating">确定</el-button>
      </template>
    </el-dialog>

    <!-- 设备详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="设备详情" width="600px">
      <el-descriptions :column="2" border v-if="currentEquipment">
        <el-descriptions-item label="设备ID">{{ currentEquipment.id }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ currentEquipment.name }}</el-descriptions-item>
        <el-descriptions-item label="型号">{{ currentEquipment.model || '无' }}</el-descriptions-item>
        <el-descriptions-item label="序列号">{{ currentEquipment.serialNumber || '无' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentEquipment.status)">
            {{ getStatusText(currentEquipment.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前操作手">{{ currentEquipment.currentOperator }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(currentEquipment.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDate(currentEquipment.updatedAt) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import axios from 'axios'

interface Equipment {
  id: number
  name: string
  model: string
  serialNumber: string
  status: string
  currentOperator: string
  createdAt: string
  updatedAt: string
}

// 响应式数据
const equipmentList = ref<Equipment[]>([])
const loading = ref(false)
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const showDetailDialog = ref(false)
const adding = ref(false)
const updating = ref(false)

const newEquipment = ref({
  name: '',
  model: '',
  serialNumber: ''
})

const editingEquipment = ref<Equipment>({
  id: 0,
  name: '',
  model: '',
  serialNumber: '',
  status: 'AVAILABLE',
  currentOperator: '',
  createdAt: '',
  updatedAt: ''
})

const currentEquipment = ref<Equipment | null>(null)

// 状态映射
const statusMap = {
  AVAILABLE: { text: '可用', type: 'success' },
  IN_USE: { text: '使用中', type: 'primary' },
  MAINTENANCE: { text: '维修中', type: 'warning' },
  OUT_OF_SERVICE: { text: '停用', type: 'danger' }
}

// 方法
const getStatusText = (status: string) => {
  return statusMap[status as keyof typeof statusMap]?.text || status
}

const getStatusType = (status: string) => {
  return statusMap[status as keyof typeof statusMap]?.type || 'info'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 获取设备列表
const fetchEquipment = async () => {
  try {
    loading.value = true
    const response = await axios.get('http://localhost:3000/api/equipment')
    equipmentList.value = response.data.data
  } catch (error) {
    ElMessage.error('获取设备列表失败')
    console.error('获取设备列表错误:', error)
  } finally {
    loading.value = false
  }
}

// 添加设备
const addEquipment = async () => {
  if (!newEquipment.value.name.trim()) {
    ElMessage.warning('请输入设备名称')
    return
  }

  try {
    adding.value = true
    await axios.post('http://localhost:3000/api/equipment', newEquipment.value)
    ElMessage.success('设备添加成功')
    showAddDialog.value = false
    newEquipment.value = { name: '', model: '', serialNumber: '' }
    fetchEquipment()
  } catch (error) {
    ElMessage.error('添加设备失败')
    console.error('添加设备错误:', error)
  } finally {
    adding.value = false
  }
}

// 查看详情
const viewDetail = (equipment: Equipment) => {
  currentEquipment.value = equipment
  showDetailDialog.value = true
}

// 编辑设备
const editEquipment = (equipment: Equipment) => {
  editingEquipment.value = { ...equipment }
  showEditDialog.value = true
}

// 更新设备
const updateEquipment = async () => {
  if (!editingEquipment.value.name.trim()) {
    ElMessage.warning('请输入设备名称')
    return
  }

  try {
    updating.value = true
    await axios.put(`http://localhost:3000/api/equipment/${editingEquipment.value.id}`, editingEquipment.value)
    ElMessage.success('设备更新成功')
    showEditDialog.value = false
    fetchEquipment()
  } catch (error) {
    ElMessage.error('更新设备失败')
    console.error('更新设备错误:', error)
  } finally {
    updating.value = false
  }
}

// 删除设备
const deleteEquipment = async (equipment: Equipment) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除设备 "${equipment.name}" 吗？此操作不可恢复。`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await axios.delete(`http://localhost:3000/api/equipment/${equipment.id}`)
    ElMessage.success('设备删除成功')
    fetchEquipment()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除设备失败')
      console.error('删除设备错误:', error)
    }
  }
}

// 生命周期
onMounted(() => {
  fetchEquipment()
})
</script>

<style scoped>
.equipment-list {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  color: #303133;
}
</style>
