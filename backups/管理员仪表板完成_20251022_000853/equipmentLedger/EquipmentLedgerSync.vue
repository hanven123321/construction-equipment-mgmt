<template>
  <div class="equipment-ledger-sync">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>设备台账同步</h1>
      <p>上传设备台账文件，实现设备信息的批量导入和同步更新</p>
    </div>

    <!-- 主要内容区域 -->
    <div class="sync-content">
      <!-- 步骤指示器 -->
      <div class="steps-container">
        <div class="steps">
          <div 
            class="step-item" 
            :class="{ active: currentStep === 1, completed: currentStep > 1 }"
          >
            <div class="step-number">1</div>
            <div class="step-label">上传文件</div>
          </div>
          <div class="step-connector" :class="{ completed: currentStep > 1 }"></div>
          <div 
            class="step-item" 
            :class="{ active: currentStep === 2, completed: currentStep > 2 }"
          >
            <div class="step-number">2</div>
            <div class="step-label">数据预览</div>
          </div>
          <div class="step-connector" :class="{ completed: currentStep > 2 }"></div>
          <div 
            class="step-item" 
            :class="{ active: currentStep === 3, completed: currentStep > 3 }"
          >
            <div class="step-number">3</div>
            <div class="step-label">确认同步</div>
          </div>
        </div>
      </div>

      <!-- 步骤内容 -->
      <div class="step-content">
        <!-- 步骤1: 文件上传 -->
        <div v-if="currentStep === 1" class="step-panel">
          <FileUpload
            @upload-success="onUploadSuccess"
            @upload-cancel="onUploadCancel"
          />
        </div>

        <!-- 步骤2: 数据预览 -->
        <div v-if="currentStep === 2" class="step-panel">
          <DataPreview
            :fileData="uploadedData"
            @data-validated="onDataValidated"
            @go-back="currentStep = 1"
          />
        </div>

        <!-- 步骤3: 同步结果 -->
        <div v-if="currentStep === 3" class="step-panel">
          <SyncResults
            :syncData="validatedData"
            :syncResults="syncResults"
            @sync-complete="onSyncComplete"
            @sync-failed="onSyncFailed"
            @start-over="resetProcess"
          />
        </div>
      </div>

      <!-- 导航按钮 -->
      <div class="navigation-actions" v-if="currentStep > 1">
        <button class="btn-secondary" @click="goToPreviousStep">
          上一步
        </button>
        <button 
          class="btn-primary" 
          @click="goToNextStep"
          :disabled="!canProceed"
          v-if="currentStep < 3"
        >
          下一步
        </button>
      </div>
    </div>

    <!-- 操作历史 -->
    <div class="sync-history" v-if="syncHistory.length > 0">
      <h3>同步历史</h3>
      <div class="history-list">
        <div 
          v-for="(history, index) in syncHistory.slice(0, 5)" 
          :key="index"
          class="history-item"
        >
          <div class="history-time">{{ formatTime(history.timestamp) }}</div>
          <div class="history-info">
            <span class="history-file">{{ history.fileName }}</span>
            <span class="history-status" :class="history.status">
              {{ getStatusText(history.status) }}
            </span>
          </div>
          <div class="history-stats">
            成功: {{ history.stats.success }} / 
            失败: {{ history.stats.failed }} / 
            总计: {{ history.stats.total }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FileUpload from './FileUpload.vue'
import DataPreview from './DataPreview.vue'
import SyncResults from './SyncResults.vue'

export default {
  name: 'EquipmentLedgerSync',
  components: {
    FileUpload,
    DataPreview,
    SyncResults
  },
  data() {
    return {
      currentStep: 1,
      uploadedData: null,
      validatedData: null,
      syncResults: null,
      syncHistory: []
    }
  },
  computed: {
    canProceed() {
      switch (this.currentStep) {
        case 1:
          return this.uploadedData !== null
        case 2:
          return this.validatedData !== null
        default:
          return true
      }
    }
  },
  methods: {
    // 上传成功处理
    onUploadSuccess(data) {
      this.uploadedData = data
      this.currentStep = 2
    },

    // 上传取消处理
    onUploadCancel() {
      this.uploadedData = null
    },

    // 数据验证通过
    onDataValidated(validatedData) {
      this.validatedData = validatedData
      this.currentStep = 3
    },

    // 同步完成
    onSyncComplete(results) {
      this.syncResults = results
      
      // 添加到历史记录
      this.syncHistory.unshift({
        timestamp: new Date(),
        fileName: this.uploadedData?.fileName || '未知文件',
        status: 'success',
        stats: {
          success: results.successCount || 0,
          failed: results.failedCount || 0,
          total: (results.successCount || 0) + (results.failedCount || 0)
        }
      })
    },

    // 同步失败
    onSyncFailed(error) {
      this.syncResults = { error }
      
      // 添加到历史记录
      this.syncHistory.unshift({
        timestamp: new Date(),
        fileName: this.uploadedData?.fileName || '未知文件',
        status: 'failed',
        stats: {
          success: 0,
          failed: 0,
          total: 0
        }
      })
    },

    // 重置流程
    resetProcess() {
      this.currentStep = 1
      this.uploadedData = null
      this.validatedData = null
      this.syncResults = null
    },

    // 上一步
    goToPreviousStep() {
      if (this.currentStep > 1) {
        this.currentStep--
      }
    },

    // 下一步
    goToNextStep() {
      if (this.currentStep < 3 && this.canProceed) {
        this.currentStep++
      }
    },

    // 格式化时间
    formatTime(timestamp) {
      return new Date(timestamp).toLocaleString('zh-CN')
    },

    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        'success': '成功',
        'failed': '失败',
        'processing': '处理中'
      }
      return statusMap[status] || status
    }
  },
mounted() {
  // 组件挂载时可以加载历史记录
  // this.loadSyncHistory() // 暂时注释掉，等后端API完成后实现
}
}
</script>

<style scoped>
.equipment-ledger-sync {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 28px;
  color: #262626;
  margin: 0 0 8px 0;
  font-weight: 600;
}

.page-header p {
  font-size: 16px;
  color: #595959;
  margin: 0;
}

/* 步骤指示器样式 */
.steps-container {
  margin-bottom: 40px;
}

.steps {
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.step-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #f0f0f0;
  border: 2px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #8c8c8c;
  transition: all 0.3s ease;
}

.step-item.active .step-number {
  background-color: #1890ff;
  border-color: #1890ff;
  color: white;
}

.step-item.completed .step-number {
  background-color: #52c41a;
  border-color: #52c41a;
  color: white;
}

.step-label {
  margin-top: 8px;
  font-size: 14px;
  color: #8c8c8c;
  transition: all 0.3s ease;
}

.step-item.active .step-label {
  color: #1890ff;
  font-weight: 500;
}

.step-item.completed .step-label {
  color: #52c41a;
}

.step-connector {
  width: 100px;
  height: 2px;
  background-color: #f0f0f0;
  margin: 0 16px;
  transition: all 0.3s ease;
}

.step-connector.completed {
  background-color: #52c41a;
}

/* 步骤内容样式 */
.step-content {
  min-height: 400px;
  margin-bottom: 24px;
}

.step-panel {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 导航按钮样式 */
.navigation-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
}

.btn-primary, .btn-secondary {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  min-width: 100px;
}

.btn-primary {
  background-color: #1890ff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #40a9ff;
}

.btn-primary:disabled {
  background-color: #bae7ff;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #262626;
  border: 1px solid #d9d9d9;
}

.btn-secondary:hover {
  background-color: #e8e8e8;
}

/* 同步历史样式 */
.sync-history {
  margin-top: 40px;
  border-top: 1px solid #f0f0f0;
  padding-top: 24px;
}

.sync-history h3 {
  font-size: 18px;
  color: #262626;
  margin: 0 0 16px 0;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #fafafa;
  border-radius: 6px;
  border-left: 4px solid #d9d9d9;
}

.history-item .history-status.success {
  color: #52c41a;
}

.history-item .history-status.failed {
  color: #ff4d4f;
}

.history-time {
  font-size: 12px;
  color: #8c8c8c;
  min-width: 160px;
}

.history-info {
  flex: 1;
  display: flex;
  gap: 12px;
  align-items: center;
}

.history-file {
  font-weight: 500;
  color: #262626;
}

.history-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  background-color: #f5f5f5;
}

.history-stats {
  font-size: 12px;
  color: #595959;
  min-width: 120px;
  text-align: right;
}
</style>
