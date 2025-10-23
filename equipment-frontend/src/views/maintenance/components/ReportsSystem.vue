<template>
  <div class="reports-system">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">维保报表系统</h1>
        <p class="page-description">统计报表、数据分析、图表展示、数据导出</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报表
        </el-button>
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>

    <!-- 报表类型选择 -->
    <el-card class="report-type-card">
      <template #header>
        <span>报表类型</span>
      </template>
      <div class="report-types">
        <el-radio-group v-model="activeReport" @change="loadReportData">
          <el-radio-button label="maintenance-stats">维保统计报表</el-radio-button>
          <el-radio-button label="parts-consumption">配件消耗报表</el-radio-button>
        </el-radio-group>
      </div>
    </el-card>

    <!-- 维保统计报表 -->
    <div v-if="activeReport === 'maintenance-stats'" class="report-content">
      <!-- 关键指标卡片 -->
      <div class="stats-cards">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportData.basicStats?.totalMaintenance || 0 }}</div>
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
              <div class="stat-number">{{ reportData.basicStats?.completionRate || 0 }}%</div>
              <div class="stat-label">完成率</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon cost">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportData.basicStats?.totalInventoryValue || 0 }}</div>
              <div class="stat-label">库存总值(元)</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon warning">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportData.basicStats?.lowStockParts || 0 }}</div>
              <div class="stat-label">库存预警</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 设备类型统计 -->
      <el-row :gutter="16" class="chart-row">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>设备类型维保统计</span>
            </template>
            <div class="chart-container">
              <el-table
                :data="reportData.equipmentTypeStats"
                style="width: 100%"
                height="300"
              >
                <el-table-column prop="type" label="设备类型" width="120" />
                <el-table-column prop="count" label="维保次数" width="100" align="center" />
                <el-table-column prop="totalCost" label="总成本(元)" width="120" align="right" />
                <el-table-column prop="avgCost" label="平均成本(元)" width="120" align="right" />
              </el-table>
            </div>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card>
            <template #header>
              <span>月度维保趋势</span>
            </template>
            <div class="chart-container">
              <el-table
                :data="reportData.monthlyStats"
                style="width: 100%"
                height="300"
              >
                <el-table-column prop="month" label="月份" width="100" />
                <el-table-column prop="count" label="维保次数" width="80" align="center" />
                <el-table-column prop="totalCost" label="总成本(元)" width="100" align="right" />
                <el-table-column prop="completionRate" label="完成率%" width="80" align="center" />
              </el-table>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 配件分类统计 -->
      <el-row :gutter="16" class="chart-row">
        <el-col :span="24">
          <el-card>
            <template #header>
              <span>配件分类统计</span>
            </template>
            <div class="chart-container">
              <el-table
                :data="reportData.partsCategoryStats"
                style="width: 100%"
              >
                <el-table-column prop="category" label="配件类别" width="150" />
                <el-table-column prop="count" label="种类数量" width="100" align="center" />
                <el-table-column prop="totalValue" label="库存价值(元)" width="120" align="right" />
                <el-table-column prop="avgValue" label="平均价值(元)" width="120" align="right" />
              </el-table>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 配件消耗报表 -->
    <div v-if="activeReport === 'parts-consumption'" class="report-content">
      <!-- 消耗统计 -->
      <div class="stats-cards">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ consumptionSummary?.totalParts || 0 }}</div>
              <div class="stat-label">配件种类</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon warning">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ consumptionSummary?.needReorder || 0 }}</div>
              <div class="stat-label">急需补货</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon low">
              <el-icon><InfoFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ consumptionSummary?.lowStock || 0 }}</div>
              <div class="stat-label">库存预警</div>
            </div>
          </div>
        </el-card>

        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon danger">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ consumptionSummary?.outOfStock || 0 }}</div>
              <div class="stat-label">缺货配件</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 配件消耗表格 -->
      <el-card>
        <template #header>
          <div class="table-header">
            <span>配件消耗分析</span>
            <el-button text @click="loadConsumptionData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </template>
        
        <el-table
          :data="consumptionData"
          v-loading="loading"
          style="width: 100%"
        >
          <el-table-column prop="partNumber" label="配件编号" width="120" />
          <el-table-column prop="partName" label="配件名称" width="180" />
          <el-table-column prop="category" label="类别" width="120">
            <template #default="{ row }">
              <el-tag>{{ row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="currentStock" label="当前库存" width="100" align="center">
            <template #default="{ row }">
              <span :class="getStockStatusClass(row)">{{ row.currentStock }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="minStock" label="最低库存" width="100" align="center" />
          <el-table-column prop="monthlyConsumption" label="月消耗量" width="100" align="center" />
          <el-table-column prop="reorderLevel" label="补货阈值" width="100" align="center" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status)">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Download,
  Refresh,
  Document,
  CircleCheck,
  Money,
  Warning,
  Box,
  InfoFilled,
  CircleClose
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const activeReport = ref('maintenance-stats')

// 报表数据
const reportData = reactive({
  basicStats: {},
  equipmentTypeStats: [],
  monthlyStats: [],
  partsCategoryStats: [],
  recentActivities: []
})

// 消耗数据
const consumptionData = ref([])
const consumptionSummary = ref({})

// 生命周期
onMounted(() => {
  loadReportData()
})

// 加载报表数据
const loadReportData = async () => {
  loading.value = true
  try {
    if (activeReport.value === 'maintenance-stats') {
      await loadMaintenanceStats()
    } else {
      await loadConsumptionData()
    }
  } catch (error) {
    ElMessage.error('加载报表数据失败')
    console.error('加载报表数据错误:', error)
  } finally {
    loading.value = false
  }
}

// 加载维保统计数据
const loadMaintenanceStats = async () => {
  try {
    const response = await fetch('/api/reports/maintenance-stats')
    const data = await response.json()
    
    if (response.ok) {
      Object.assign(reportData, data)
    } else {
      ElMessage.error(data.message || '加载维保统计数据失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请检查后端服务')
  }
}

// 加载消耗数据
const loadConsumptionData = async () => {
  try {
    const response = await fetch('/api/reports/parts-consumption')
    const data = await response.json()
    
    if (response.ok) {
      consumptionData.value = data.consumptionData
      consumptionSummary.value = data.summary
    } else {
      ElMessage.error(data.message || '加载消耗数据失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请检查后端服务')
  }
}

// 获取库存状态样式
const getStockStatusClass = (row) => {
  if (row.currentStock === 0) return 'stock-out'
  if (row.currentStock <= row.minStock) return 'stock-low'
  if (row.currentStock <= row.minStock * 1.2) return 'stock-warning'
  return ''
}

// 获取状态标签样式
const getStatusTag = (status) => {
  const statusMap = {
    '正常': 'success',
    '库存预警': 'warning',
    '急需补货': 'danger',
    '缺货': 'info'
  }
  return statusMap[status] || ''
}

// 导出报表
const exportReport = async () => {
  try {
    const response = await fetch(`/api/reports/export?type=${activeReport.value}`)
    const data = await response.json()
    
    if (response.ok) {
      ElMessage.success(`报表导出成功: ${data.message}`)
    } else {
      ElMessage.error(data.message || '导出报表失败')
    }
  } catch (error) {
    ElMessage.error('导出报表失败')
  }
}

// 刷新数据
const refreshData = () => {
  loadReportData()
  ElMessage.success('数据刷新成功')
}
</script>

<style scoped>
.reports-system {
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

.report-type-card {
  margin-bottom: 20px;
}

.report-types {
  display: flex;
  justify-content: center;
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

.stat-icon.cost {
  background: linear-gradient(135deg, #722ed1, #531dab);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #fa8c16, #d46b08);
}

.stat-icon.low {
  background: linear-gradient(135deg, #faad14, #d48806);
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

.chart-row {
  margin-bottom: 16px;
}

.chart-container {
  height: 300px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.stock-warning {
  color: #faad14;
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
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>
