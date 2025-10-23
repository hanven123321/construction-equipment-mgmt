<template>
  <div class="admin-dashboard">
    <div class="header">
      <h1>管理员仪表板</h1>
      <p>欢迎回来，{{ userStore.user?.name }}！</p>
    </div>
    
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalEquipment }}</div>
          <div class="stat-label">总设备数</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.availableEquipment }}</div>
          <div class="stat-label">可用设备</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-number">{{ stats.inUseEquipment }}</div>
        <div class="stat-label">使用中设备</div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.maintenanceEquipment }}</div>
          <div class="stat-label">维修中设备</div>
        </div>
      </el-card>
    </div>

    <div class="quick-actions">
      <h2>快捷操作</h2>
      <div class="action-buttons">
        <el-button type="primary" size="large" @click="goToEquipmentManagement">
          <el-icon><Setting /></el-icon>
          设备管理
        </el-button>
        <el-button type="success" size="large" @click="goToUserManagement">
          <el-icon><User /></el-icon>
          用户管理
        </el-button>
        <el-button type="warning" size="large" @click="goToReports">
          <el-icon><DataAnalysis /></el-icon>
          报表统计
        </el-button>
      </div>
    </div>

    <div class="logout-section">
      <el-button type="info" @click="handleLogout">退出登录</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Setting, User, DataAnalysis } from '@element-plus/icons-vue'
import axios from 'axios'

const userStore = useUserStore()
const router = useRouter()

const stats = ref({
  totalEquipment: 0,
  availableEquipment: 0,
  inUseEquipment: 0,
  maintenanceEquipment: 0
})

const goToEquipmentManagement = () => {
  router.push('/admin/equipment')
}

const goToUserManagement = () => {
  ElMessage.info('用户管理功能开发中...')
}

const goToReports = () => {
  ElMessage.info('报表统计功能开发中...')
}

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}

const fetchStats = async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/equipment')
    const equipment = response.data.data
    
    stats.value.totalEquipment = equipment.length
    stats.value.availableEquipment = equipment.filter((e: any) => e.status === 'AVAILABLE').length
    stats.value.inUseEquipment = equipment.filter((e: any) => e.status === 'IN_USE').length
    stats.value.maintenanceEquipment = equipment.filter((e: any) => e.status === 'MAINTENANCE').length
  } catch (error) {
    console.error('获取统计信息失败:', error)
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 40px;
}

.header h1 {
  color: #303133;
  margin-bottom: 8px;
}

.header p {
  color: #606266;
  font-size: 16px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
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

.quick-actions {
  margin-bottom: 40px;
}

.quick-actions h2 {
  color: #303133;
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  flex: 1;
  min-width: 200px;
  height: 60px;
  font-size: 16px;
}

.logout-section {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}
</style>
