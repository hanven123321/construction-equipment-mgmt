<template>
  <div class="reports-management">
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
        <el-button text @click="$router.push('/dispatch')" class="nav-btn">
          <el-icon><DataBoard /></el-icon>
          调度管理
        </el-button>
        <el-button text @click="handleLogout" class="logout-btn">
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
          <h1 class="page-title">数据统计报表</h1>
          <p class="page-description">设备台账、使用统计、报表导出</p>
        </div>
        <div class="header-actions">
          <router-link to="/equipment-ledger-sync">
            <el-button type="primary" class="sync-btn">
              <el-icon><Upload /></el-icon>
              设备台账同步
            </el-button>
          </router-link>
        </div>
      </div>

      <!-- 报表生成卡片 -->
      <div class="report-cards">
        <el-card class="report-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Document /></el-icon>
                设备台账报表
              </span>
            </div>
          </template>
          
          <div class="card-content">
            <p>生成完整的设备台账信息，包括设备基本信息、状态、位置、使用情况等。</p>
            
            <div class="card-actions">
              <el-button 
                type="primary" 
                :loading="generatingLedger"
                @click="generateEquipmentLedger"
                class="generate-btn"
              >
                <el-icon><Download /></el-icon>
                {{ generatingLedger ? '生成中...' : '生成设备台账' }}
              </el-button>
            </div>

            <div v-if="ledgerResult" class="result-section">
              <el-alert
                :title="`生成成功！共 ${ledgerResult.data.length} 台设备`"
                type="success"
                :closable="false"
                show-icon
              />
              
              <div class="file-info">
                <p>生成文件：</p>
                <ul>
                  <li v-for="file in getGeneratedFiles()" :key="file.name">
                    {{ file.name }} 
                    <el-button 
                      link 
                      type="primary" 
                      @click="downloadFile(file.name)"
                      size="small"
                    >
                      <el-icon><Download /></el-icon>
                      下载
                    </el-button>
                  </li>
                </ul>
              </div>
              
              <div class="result-actions">
                <el-button @click="viewLedgerData" type="primary">
                  <el-icon><View /></el-icon>
                  查看数据
                </el-button>
                <el-button @click="exportToExcel(ledgerResult.data, '设备台账')" type="success">
                  <el-icon><Download /></el-icon>
                  导出Excel
                </el-button>
              </div>
            </div>
          </div>
        </el-card>

        <el-card class="report-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><DataAnalysis /></el-icon>
                使用统计报表
              </span>
            </div>
          </template>
          
          <div class="card-content">
            <p>生成设备使用率统计，包括工作时长、任务数量、使用率分析等。</p>
            
            <div class="card-actions">
              <el-button 
                type="warning" 
                :loading="generatingStats"
                @click="generateUsageStatistics"
                class="generate-btn"
              >
                <el-icon><TrendCharts /></el-icon>
                {{ generatingStats ? '生成中...' : '生成使用统计' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 数据预览对话框 -->
      <el-dialog v-model="showDataPreview" title="设备台账数据预览" width="90%" top="5vh">
        <el-table :data="previewData" border stripe height="60vh">
          <el-table-column 
            v-for="key in Object.keys(previewData[0] || {})" 
            :key="key"
            :prop="key"
            :label="key"
            min-width="120"
          />
        </el-table>
        
        <template #footer>
          <el-button @click="showDataPreview = false">关闭</el-button>
          <el-button type="primary" @click="exportToExcel(previewData, '设备台账')">
            <el-icon><Download /></el-icon>
            导出Excel
          </el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Opportunity, User, SwitchButton, DataBoard,
  Document, Download, View, DataAnalysis, TrendCharts, Upload
} from '@element-plus/icons-vue'

export default {
  name: 'ReportsManagement',
  components: {
    Opportunity, User, SwitchButton, DataBoard,
    Document, Download, View, DataAnalysis, TrendCharts, Upload
  },
  setup() {
    const router = useRouter()
    
    const generatingLedger = ref(false)
    const generatingStats = ref(false)
    const showDataPreview = ref(false)
    const ledgerResult = ref(null)
    const previewData = ref([])
    
    const currentUser = reactive({
      username: '',
      role: ''
    })

    // 计算生成的文件列表
    const getGeneratedFiles = () => {
      if (!ledgerResult.value || !ledgerResult.value.files) return []
      
      const files = []
      if (ledgerResult.value.files.json) {
        files.push({ name: ledgerResult.value.files.json, type: 'JSON' })
      }
      if (ledgerResult.value.files.csv) {
        files.push({ name: ledgerResult.value.files.csv, type: 'CSV' })
      }
      return files
    }

    // 生命周期
    onMounted(() => {
      loadUserInfo()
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

    // 生成设备台账
    const generateEquipmentLedger = async () => {
      generatingLedger.value = true
      try {
        const response = await fetch('http://localhost:3000/api/reports/equipment-ledger')
        const data = await response.json()
        
        if (data.success) {
          ledgerResult.value = data
          ElMessage.success(data.message)
        } else {
          ElMessage.error(data.message)
        }
      } catch (error) {
        console.error('生成设备台账失败:', error)
        ElMessage.error('生成设备台账失败')
      } finally {
        generatingLedger.value = false
      }
    }

    // 下载文件
    const downloadFile = async (filename) => {
      try {
        ElMessage.info('开始下载文件...')
        
        const response = await fetch(`http://localhost:3000/api/reports/download/${filename}`)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        
        ElMessage.success('文件下载成功')
      } catch (error) {
        console.error('下载文件失败:', error)
        ElMessage.error('下载文件失败: ' + error.message)
      }
    }

    // 生成使用统计
    const generateUsageStatistics = async () => {
      generatingStats.value = true
      try {
        // 这里调用使用统计API
        ElMessage.info('使用统计功能开发中...')
      } catch (error) {
        console.error('生成使用统计失败:', error)
        ElMessage.error('生成使用统计失败')
      } finally {
        generatingStats.value = false
      }
    }

    // 查看台账数据
    const viewLedgerData = () => {
      if (ledgerResult.value && ledgerResult.value.data) {
        previewData.value = ledgerResult.value.data
        showDataPreview.value = true
      }
    }

    // 导出到Excel（模拟）
    const exportToExcel = (data, filename) => {
      // 这里可以集成第三方Excel导出库
      ElMessage.info('Excel导出功能开发中，当前可下载JSON/CSV文件进行数据交换')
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
      generatingLedger,
      generatingStats,
      showDataPreview,
      ledgerResult,
      previewData,
      getGeneratedFiles,
      generateEquipmentLedger,
      generateUsageStatistics,
      viewLedgerData,
      downloadFile,
      exportToExcel,
      handleLogout
    }
  }
}
</script>

<style scoped>
/* 样式保持不变，只添加文件信息样式 */
.file-info {
  margin: 16px 0;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.file-info p {
  margin: 0 0 8px 0;
  font-weight: 500;
  color: #303133;
}

.file-info ul {
  margin: 0;
  padding-left: 20px;
}

.file-info li {
  margin: 4px 0;
  color: #606266;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 页面头部操作按钮样式 */
.page-header {
  margin-bottom: 32px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left {
  flex: 1;
}

.header-actions {
  margin-left: 20px;
}

.sync-btn {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(82, 196, 26, 0.3);
}

.sync-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(82, 196, 26, 0.4);
}

/* 其他样式保持不变 */
.reports-management {
  min-height: 100vh;
  background: #f5f7fa;
}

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

.page-content {
  padding: 24px;
  min-height: calc(100vh - 64px);
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 16px;
  color: #909399;
  margin: 0;
}

.report-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  max-width: 1200px;
}

.report-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.report-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.card-header {
  padding: 20px 24px 0;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.card-content {
  padding: 20px 24px 24px;
}

.card-content p {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 20px;
}

.card-actions {
  margin-bottom: 16px;
}

.generate-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.result-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.result-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

@media (max-width: 768px) {
  .report-cards {
    grid-template-columns: 1fr;
  }
  
  .navbar {
    padding: 0 16px;
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .navbar-right {
    gap: 8px;
  }
  
  .user-info {
    padding: 6px 12px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .header-actions {
    margin-left: 0;
    width: 100%;
  }
  
  .sync-btn {
    width: 100%;
  }
}
</style>
