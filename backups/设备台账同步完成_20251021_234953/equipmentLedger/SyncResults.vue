<template>
  <div class="sync-results">
    <!-- 结果头部 -->
    <div class="results-header">
      <h2>同步结果</h2>
      <p>设备台账数据同步完成，以下是同步结果详情</p>
    </div>

    <!-- 结果概览 -->
    <div class="results-overview">
      <div class="overview-card success" v-if="syncSuccess">
        <div class="overview-icon">✅</div>
        <div class="overview-content">
          <h3>同步成功</h3>
          <p>设备台账数据已成功同步到系统</p>
        </div>
        <div class="overview-stats">
          <div class="stat">
            <span class="stat-number">{{ results.stats.success }}</span>
            <span class="stat-label">成功</span>
          </div>
          <div class="stat">
            <span class="stat-number">{{ results.stats.failed }}</span>
            <span class="stat-label">失败</span>
          </div>
          <div class="stat">
            <span class="stat-number">{{ results.stats.total }}</span>
            <span class="stat-label">总计</span>
          </div>
        </div>
      </div>

      <div class="overview-card error" v-else>
        <div class="overview-icon">❌</div>
        <div class="overview-content">
          <h3>同步失败</h3>
          <p>{{ errorMessage }}</p>
        </div>
      </div>
    </div>

    <!-- 详细结果 -->
    <div class="detailed-results" v-if="syncSuccess">
      <!-- 成功记录 -->
      <div class="result-section success" v-if="successRecords.length > 0">
        <div class="section-header">
          <h4>成功记录 ({{ successRecords.length }})</h4>
          <button class="btn-secondary" @click="exportSuccessData">
            导出成功数据
          </button>
        </div>
        <div class="records-table">
          <table>
            <thead>
              <tr>
                <th>设备编号</th>
                <th>设备名称</th>
                <th>设备类型</th>
                <th>操作</th>
                <th>结果</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in paginatedSuccessRecords" :key="record.equipmentId">
                <td>{{ record.equipmentId }}</td>
                <td>{{ record.equipmentName }}</td>
                <td>{{ record.equipmentType }}</td>
                <td>
                  <span class="operation-badge" :class="record.operation">
                    {{ getOperationText(record.operation) }}
                  </span>
                </td>
                <td>
                  <span class="status-badge success">成功</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="pagination" v-if="successPages > 1">
            <button @click="prevSuccessPage" :disabled="successCurrentPage === 1">上一页</button>
            <span>第 {{ successCurrentPage }} 页，共 {{ successPages }} 页</span>
            <button @click="nextSuccessPage" :disabled="successCurrentPage === successPages">下一页</button>
          </div>
        </div>
      </div>

      <!-- 失败记录 -->
      <div class="result-section error" v-if="failedRecords.length > 0">
        <div class="section-header">
          <h4>失败记录 ({{ failedRecords.length }})</h4>
          <div class="section-actions">
            <button class="btn-secondary" @click="exportFailedData">
              导出失败数据
            </button>
            <button class="btn-secondary" @click="showErrorDetails = !showErrorDetails">
              {{ showErrorDetails ? '隐藏' : '显示' }}错误详情
            </button>
          </div>
        </div>
        
        <!-- 错误详情 -->
        <div class="error-details" v-if="showErrorDetails">
          <div 
            v-for="(error, index) in errorDetails" 
            :key="index"
            class="error-item"
          >
            <div class="error-message">
              <strong>设备 {{ error.equipmentId }}:</strong> {{ error.message }}
            </div>
            <div class="error-suggestion" v-if="error.suggestion">
              建议: {{ error.suggestion }}
            </div>
          </div>
        </div>

        <div class="records-table">
          <table>
            <thead>
              <tr>
                <th>设备编号</th>
                <th>设备名称</th>
                <th>设备类型</th>
                <th>错误信息</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in paginatedFailedRecords" :key="record.equipmentId">
                <td>{{ record.equipmentId }}</td>
                <td>{{ record.equipmentName }}</td>
                <td>{{ record.equipmentType }}</td>
                <td>
                  <span class="error-text">{{ record.error }}</span>
                </td>
                <td>
                  <button 
                    class="btn-small" 
                    @click="retryRecord(record)"
                    :disabled="retryingRecord === record.equipmentId"
                  >
                    {{ retryingRecord === record.equipmentId ? '重试中...' : '重试' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="pagination" v-if="failedPages > 1">
            <button @click="prevFailedPage" :disabled="failedCurrentPage === 1">上一页</button>
            <span>第 {{ failedCurrentPage }} 页，共 {{ failedPages }} 页</span>
            <button @click="nextFailedPage" :disabled="failedCurrentPage === failedPages">下一页</button>
          </div>
        </div>
      </div>

      <!-- 冲突记录 -->
      <div class="result-section warning" v-if="conflictRecords.length > 0">
        <div class="section-header">
          <h4>冲突记录 ({{ conflictRecords.length }})</h4>
          <div class="section-actions">
            <button class="btn-secondary" @click="resolveAllConflicts('overwrite')">
              全部覆盖
            </button>
            <button class="btn-secondary" @click="resolveAllConflicts('skip')">
              全部跳过
            </button>
          </div>
        </div>
        <div class="records-table">
          <table>
            <thead>
              <tr>
                <th>设备编号</th>
                <th>设备名称</th>
                <th>冲突类型</th>
                <th>当前值</th>
                <th>新值</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in paginatedConflictRecords" :key="record.equipmentId">
                <td>{{ record.equipmentId }}</td>
                <td>{{ record.equipmentName }}</td>
                <td>
                  <span class="conflict-type">{{ record.conflictType }}</span>
                </td>
                <td>
                  <span class="current-value">{{ record.currentValue }}</span>
                </td>
                <td>
                  <span class="new-value">{{ record.newValue }}</span>
                </td>
                <td>
                  <div class="conflict-actions">
                    <button class="btn-small primary" @click="resolveConflict(record, 'overwrite')">
                      覆盖
                    </button>
                    <button class="btn-small secondary" @click="resolveConflict(record, 'skip')">
                      跳过
                    </button>
                    <button class="btn-small" @click="showConflictDetails(record)">
                      详情
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="pagination" v-if="conflictPages > 1">
            <button @click="prevConflictPage" :disabled="conflictCurrentPage === 1">上一页</button>
            <span>第 {{ conflictCurrentPage }} 页，共 {{ conflictPages }} 页</span>
            <button @click="nextConflictPage" :disabled="conflictCurrentPage === conflictPages">下一页</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作汇总 -->
    <div class="operations-summary" v-if="syncSuccess">
      <h4>操作汇总</h4>
      <div class="summary-grid">
        <div class="summary-item">
          <span class="summary-label">新增设备</span>
          <span class="summary-value add">{{ operationCounts.add }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">更新设备</span>
          <span class="summary-value update">{{ operationCounts.update }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">跳过设备</span>
          <span class="summary-value skip">{{ operationCounts.skip }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">处理时间</span>
          <span class="summary-value">{{ processingTime }}秒</span>
        </div>
      </div>
    </div>

    <!-- 完成操作 -->
    <div class="completion-actions">
      <button class="btn-secondary" @click="$emit('start-over')">
        重新开始
      </button>
      <button class="btn-primary" @click="completeSync">
        完成同步
      </button>
      <button class="btn-secondary" @click="exportFullReport">
        导出完整报告
      </button>
    </div>

    <!-- 冲突详情对话框 -->
    <div class="modal-overlay" v-if="showConflictModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>冲突详情</h3>
          <button class="modal-close" @click="showConflictModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="conflict-detail" v-if="selectedConflict">
            <div class="detail-row">
              <label>设备编号:</label>
              <span>{{ selectedConflict.equipmentId }}</span>
            </div>
            <div class="detail-row">
              <label>设备名称:</label>
              <span>{{ selectedConflict.equipmentName }}</span>
            </div>
            <div class="detail-row">
              <label>冲突字段:</label>
              <span>{{ selectedConflict.conflictField }}</span>
            </div>
            <div class="value-comparison">
              <div class="value-item current">
                <h5>当前值</h5>
                <p>{{ selectedConflict.currentValue }}</p>
              </div>
              <div class="value-item new">
                <h5>新值</h5>
                <p>{{ selectedConflict.newValue }}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showConflictModal = false">关闭</button>
          <button class="btn-primary" @click="resolveSelectedConflict('overwrite')">覆盖当前值</button>
          <button class="btn-secondary" @click="resolveSelectedConflict('skip')">保留当前值</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SyncResults',
  props: {
    syncData: {
      type: Object,
      default: null
    },
    syncResults: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      results: {
        success: true,
        stats: {
          success: 0,
          failed: 0,
          total: 0
        },
        records: []
      },
      successCurrentPage: 1,
      failedCurrentPage: 1,
      conflictCurrentPage: 1,
      pageSize: 5,
      showErrorDetails: false,
      showConflictModal: false,
      selectedConflict: null,
      retryingRecord: null,
      processingTime: 0
    }
  },
  computed: {
    // 同步是否成功
    syncSuccess() {
      return this.results.success
    },
    
    // 错误信息
    errorMessage() {
      return this.results.error || '同步过程中发生未知错误'
    },
    
    // 成功记录
    successRecords() {
      return this.results.records.filter(r => r.status === 'success')
    },
    
    // 失败记录
    failedRecords() {
      return this.results.records.filter(r => r.status === 'failed')
    },
    
    // 冲突记录
    conflictRecords() {
      return this.results.records.filter(r => r.status === 'conflict')
    },
    
    // 错误详情
    errorDetails() {
      return this.failedRecords.map(record => ({
        equipmentId: record.equipmentId,
        message: record.error,
        suggestion: this.getErrorSuggestion(record.error)
      }))
    },
    
    // 操作统计
    operationCounts() {
      const counts = { add: 0, update: 0, skip: 0 }
      this.successRecords.forEach(record => {
        if (counts[record.operation]) {
          counts[record.operation]++
        }
      })
      return counts
    },
    
    // 分页相关计算
    paginatedSuccessRecords() {
      const start = (this.successCurrentPage - 1) * this.pageSize
      return this.successRecords.slice(start, start + this.pageSize)
    },
    
    paginatedFailedRecords() {
      const start = (this.failedCurrentPage - 1) * this.pageSize
      return this.failedRecords.slice(start, start + this.pageSize)
    },
    
    paginatedConflictRecords() {
      const start = (this.conflictCurrentPage - 1) * this.pageSize
      return this.conflictRecords.slice(start, start + this.pageSize)
    },
    
    successPages() {
      return Math.ceil(this.successRecords.length / this.pageSize)
    },
    
    failedPages() {
      return Math.ceil(this.failedRecords.length / this.pageSize)
    },
    
    conflictPages() {
      return Math.ceil(this.conflictRecords.length / this.pageSize)
    }
  },
  watch: {
    syncData: {
      immediate: true,
      handler(newData) {
        if (newData) {
          this.processSyncData(newData)
        }
      }
    }
  },
  methods: {
    // 处理同步数据
    async processSyncData(syncData) {
      // 模拟同步处理
      const startTime = Date.now()
      
      try {
        // 这里应该是实际的同步逻辑
        await this.performSync(syncData)
        
        this.results = {
          success: true,
          stats: {
            success: 8,
            failed: 2,
            total: 10
          },
          records: [
            // 成功记录
            { equipmentId: 'EQ001', equipmentName: '挖掘机-001', equipmentType: '挖掘机', operation: 'add', status: 'success' },
            { equipmentId: 'EQ002', equipmentName: '起重机-001', equipmentType: '起重机', operation: 'add', status: 'success' },
            { equipmentId: 'EQ003', equipmentName: '推土机-001', equipmentType: '推土机', operation: 'add', status: 'success' },
            { equipmentId: 'EQ004', equipmentName: '压路机-001', equipmentType: '压路机', operation: 'update', status: 'success' },
            { equipmentId: 'EQ005', equipmentName: '装载机-001', equipmentType: '装载机', operation: 'add', status: 'success' },
            { equipmentId: 'EQ006', equipmentName: '混凝土泵车-001', equipmentType: '泵车', operation: 'add', status: 'success' },
            { equipmentId: 'EQ007', equipmentName: '塔吊-001', equipmentType: '起重设备', operation: 'update', status: 'success' },
            { equipmentId: 'EQ008', equipmentName: '升降机-001', equipmentType: '升降设备', operation: 'add', status: 'success' },
            // 失败记录
            { equipmentId: 'EQ009', equipmentName: '故障设备-001', equipmentType: '测试设备', operation: 'add', status: 'failed', error: '设备编号已存在' },
            { equipmentId: 'EQ010', equipmentName: '', equipmentType: '测试设备', operation: 'add', status: 'failed', error: '设备名称不能为空' },
            // 冲突记录
            { equipmentId: 'EQ011', equipmentName: '冲突设备', equipmentType: '测试设备', status: 'conflict', conflictType: '数据冲突', currentValue: '旧型号', newValue: '新型号' }
          ]
        }
        
        this.$emit('sync-complete', this.results)
        
      } catch (error) {
        this.results = {
          success: false,
          error: error.message,
          stats: { success: 0, failed: 0, total: 0 },
          records: []
        }
        this.$emit('sync-failed', error)
      } finally {
        this.processingTime = ((Date.now() - startTime) / 1000).toFixed(2)
      }
    },
    
    // 执行同步
    async performSync(syncData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve()
        }, 2000)
      })
    },
    
    // 获取操作文本
    getOperationText(operation) {
      const operationMap = {
        'add': '新增',
        'update': '更新', 
        'skip': '跳过'
      }
      return operationMap[operation] || operation
    },
    
    // 获取错误建议
    getErrorSuggestion(error) {
      const suggestions = {
        '设备编号已存在': '请修改设备编号或更新现有设备信息',
        '设备名称不能为空': '请填写设备名称',
        '设备类型不存在': '请使用系统中已定义的设备类型',
        '制造商信息无效': '请检查制造商名称是否正确'
      }
      return suggestions[error] || '请检查数据格式后重试'
    },
    
    // 导出成功数据
    exportSuccessData() {
      console.log('导出成功数据:', this.successRecords)
      alert(`已导出 ${this.successRecords.length} 条成功数据`)
    },
    
    // 导出失败数据
    exportFailedData() {
      console.log('导出失败数据:', this.failedRecords)
      alert(`已导出 ${this.failedRecords.length} 条失败数据`)
    },
    
    // 导出完整报告
    exportFullReport() {
      const report = {
        summary: this.results.stats,
        successRecords: this.successRecords,
        failedRecords: this.failedRecords,
        conflictRecords: this.conflictRecords,
        timestamp: new Date().toISOString()
      }
      console.log('导出完整报告:', report)
      alert('完整报告已导出')
    },
    
    // 重试记录
    async retryRecord(record) {
      this.retryingRecord = record.equipmentId
      try {
        // 模拟重试操作
        await new Promise(resolve => setTimeout(resolve, 1000))
        alert(`设备 ${record.equipmentId} 重试成功`)
      } catch (error) {
        alert(`重试失败: ${error.message}`)
      } finally {
        this.retryingRecord = null
      }
    },
    
    // 显示冲突详情
    showConflictDetails(record) {
      this.selectedConflict = {
        ...record,
        conflictField: '设备型号'
      }
      this.showConflictModal = true
    },
    
    // 解决冲突
    resolveConflict(record, action) {
      console.log(`解决冲突: ${record.equipmentId}, 操作: ${action}`)
      alert(`设备 ${record.equipmentId} 的冲突已解决 (${action})`)
    },
    
    // 解决所有冲突
    resolveAllConflicts(action) {
      console.log(`批量解决冲突: ${action}`)
      alert(`所有冲突已${action === 'overwrite' ? '覆盖' : '跳过'}`)
    },
    
    // 解决选中的冲突
    resolveSelectedConflict(action) {
      if (this.selectedConflict) {
        this.resolveConflict(this.selectedConflict, action)
        this.showConflictModal = false
      }
    },
    
    // 完成同步
    completeSync() {
      this.$emit('sync-complete', this.results)
      alert('设备台账同步已完成')
    },
    
    // 分页方法
    prevSuccessPage() {
      if (this.successCurrentPage > 1) this.successCurrentPage--
    },
    
    nextSuccessPage() {
      if (this.successCurrentPage < this.successPages) this.successCurrentPage++
    },
    
    prevFailedPage() {
      if (this.failedCurrentPage > 1) this.failedCurrentPage--
    },
    
    nextFailedPage() {
      if (this.failedCurrentPage < this.failedPages) this.failedCurrentPage++
    },
    
    prevConflictPage() {
      if (this.conflictCurrentPage > 1) this.conflictCurrentPage--
    },
    
    nextConflictPage() {
      if (this.conflictCurrentPage < this.conflictPages) this.conflictCurrentPage++
    }
  }
}
</script>

<style scoped>
.sync-results {
  max-width: 100%;
}

.results-header {
  text-align: center;
  margin-bottom: 32px;
}

.results-header h2 {
  font-size: 24px;
  color: #262626;
  margin: 0 0 8px 0;
}

.results-header p {
  font-size: 14px;
  color: #595959;
  margin: 0;
}

/* 概览卡片样式 */
.results-overview {
  margin-bottom: 32px;
}

.overview-card {
  display: flex;
  align-items: center;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.overview-card.success {
  background: linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%);
  border-left: 4px solid #52c41a;
}

.overview-card.error {
  background: linear-gradient(135deg, #fff2f0 0%, #ffccc7 100%);
  border-left: 4px solid #ff4d4f;
}

.overview-icon {
  font-size: 48px;
  margin-right: 20px;
}

.overview-content {
  flex: 1;
}

.overview-content h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #262626;
}

.overview-content p {
  margin: 0;
  color: #595959;
}

.overview-stats {
  display: flex;
  gap: 24px;
}

.stat {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #52c41a;
}

.stat-label {
  font-size: 14px;
  color: #595959;
}

/* 结果区域样式 */
.detailed-results {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 32px;
}

.result-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.result-section.success {
  border-left: 4px solid #52c41a;
}

.result-section.error {
  border-left: 4px solid #ff4d4f;
}

.result-section.warning {
  border-left: 4px solid #faad14;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.section-header h4 {
  margin: 0;
  font-size: 16px;
  color: #262626;
}

.section-actions {
  display: flex;
  gap: 8px;
}

/* 错误详情样式 */
.error-details {
  padding: 16px 24px;
  background-color: #fff2f0;
  border-bottom: 1px solid #ffccc7;
}

.error-item {
  margin-bottom: 12px;
  padding: 8px 12px;
  background: white;
  border-radius: 4px;
  border-left: 3px solid #ff4d4f;
}

.error-item:last-child {
  margin-bottom: 0;
}

.error-message {
  color: #a8071a;
  margin-bottom: 4px;
}

.error-suggestion {
  font-size: 12px;
  color: #595959;
  font-style: italic;
}

/* 表格样式 */
.records-table {
  padding: 0;
}

.records-table table {
  width: 100%;
  border-collapse: collapse;
}

.records-table th,
.records-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.records-table th {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
}

.records-table tbody tr:hover {
  background-color: #fafafa;
}

/* 标签样式 */
.operation-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.operation-badge.add {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.operation-badge.update {
  background-color: #e6f7ff;
  color: #1890ff;
  border: 1px solid #91d5ff;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.success {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.error-text {
  color: #ff4d4f;
  font-size: 12px;
}

.conflict-type {
  padding: 4px 8px;
  background-color: #fffbe6;
  color: #faad14;
  border-radius: 4px;
  font-size: 12px;
}

.current-value {
  color: #8c8c8c;
  text-decoration: line-through;
}

.new-value {
  color: #52c41a;
  font-weight: 500;
}

/* 按钮样式 */
.btn-primary, .btn-secondary {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-primary {
  background-color: #1890ff;
  color: white;
}

.btn-primary:hover {
  background-color: #40a9ff;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #262626;
  border: 1px solid #d9d9d9;
}

.btn-secondary:hover {
  background-color: #e8e8e8;
}

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}

.btn-small.primary {
  background-color: #1890ff;
  color: white;
  border-color: #1890ff;
}

.btn-small.secondary {
  background-color: #52c41a;
  color: white;
  border-color: #52c41a;
}

.conflict-actions {
  display: flex;
  gap: 4px;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.pagination button {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}

.pagination button:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination button:disabled {
  color: #d9d9d9;
  cursor: not-allowed;
}

/* 操作汇总样式 */
.operations-summary {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.operations-summary h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #262626;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.summary-item {
  text-align: center;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 6px;
}

.summary-label {
  display: block;
  font-size: 14px;
  color: #595959;
  margin-bottom: 8px;
}

.summary-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
}

.summary-value.add {
  color: #52c41a;
}

.summary-value.update {
  color: #1890ff;
}

.summary-value.skip {
  color: #faad14;
}

/* 完成操作样式 */
.completion-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #262626;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #8c8c8c;
}

.modal-close:hover {
  color: #262626;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

/* 冲突详情样式 */
.conflict-detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-row label {
  font-weight: 600;
  color: #262626;
}

.detail-row span {
  color: #595959;
}

.value-comparison {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 16px;
}

.value-item {
  padding: 16px;
  border-radius: 6px;
  text-align: center;
}

.value-item.current {
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
}

.value-item.new {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
}

.value-item h5 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #262626;
}

.value-item p {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}
</style>
