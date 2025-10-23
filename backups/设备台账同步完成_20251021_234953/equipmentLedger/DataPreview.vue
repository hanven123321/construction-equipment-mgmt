<template>
  <div class="data-preview">
    <!-- 预览头部 -->
    <div class="preview-header">
      <h2>数据预览</h2>
      <p>请确认导入数据的准确性，系统会自动验证数据格式</p>
    </div>

    <!-- 数据统计 -->
    <div class="data-stats">
      <div class="stat-item">
        <div class="stat-number">{{ totalRows }}</div>
        <div class="stat-label">总记录数</div>
      </div>
      <div class="stat-item">
        <div class="stat-number" :class="{ 'error': errorCount > 0 }">
          {{ errorCount }}
        </div>
        <div class="stat-label">错误数据</div>
      </div>
      <div class="stat-item">
        <div class="stat-number" :class="{ 'warning': duplicateCount > 0 }">
          {{ duplicateCount }}
        </div>
        <div class="stat-label">重复数据</div>
      </div>
      <div class="stat-item">
        <div class="stat-number success">{{ validCount }}</div>
        <div class="stat-label">有效数据</div>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="preview-table-container">
      <div class="table-header">
        <h3>设备数据预览</h3>
        <div class="table-actions">
          <button class="btn-secondary" @click="exportErrorData" :disabled="errorCount === 0">
            导出错误数据
          </button>
          <button class="btn-secondary" @click="toggleValidation" v-if="showValidation">
            {{ showValidationDetails ? '隐藏' : '显示' }}验证详情
          </button>
        </div>
      </div>

      <!-- 验证详情 -->
      <div class="validation-details" v-if="showValidationDetails && validationResults.length > 0">
        <h4>数据验证结果</h4>
        <div class="validation-list">
          <div 
            v-for="(result, index) in validationResults" 
            :key="index"
            class="validation-item"
            :class="result.type"
          >
            <div class="validation-icon">
              <span v-if="result.type === 'error'">❌</span>
              <span v-else-if="result.type === 'warning'">⚠️</span>
              <span v-else>✅</span>
            </div>
            <div class="validation-content">
              <div class="validation-message">{{ result.message }}</div>
              <div class="validation-location" v-if="result.row">
                行号: {{ result.row }}, 字段: {{ result.field }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 数据表格 -->
      <div class="table-wrapper">
        <table class="preview-table">
          <thead>
            <tr>
              <th v-for="header in tableHeaders" :key="header.key">
                {{ header.title }}
              </th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="(row, index) in paginatedData" 
              :key="index"
              :class="getRowClass(row)"
            >
              <td v-for="header in tableHeaders" :key="header.key">
                {{ row[header.key] || '-' }}
              </td>
              <td>
                <span class="status-badge" :class="getRowStatus(row)">
                  {{ getRowStatusText(row) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页控件 -->
      <div class="pagination" v-if="totalPages > 1">
        <button 
          class="pagination-btn" 
          @click="prevPage" 
          :disabled="currentPage === 1"
        >
          上一页
        </button>
        <span class="pagination-info">
          第 {{ currentPage }} 页，共 {{ totalPages }} 页
        </span>
        <button 
          class="pagination-btn" 
          @click="nextPage" 
          :disabled="currentPage === totalPages"
        >
          下一页
        </button>
      </div>

      <!-- 空状态 -->
      <div class="empty-state" v-if="tableData.length === 0">
        <div class="empty-icon">📊</div>
        <h3>暂无数据</h3>
        <p>请先上传有效的设备台账文件</p>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="preview-actions">
      <button class="btn-secondary" @click="$emit('go-back')">
        返回上传
      </button>
      <button 
        class="btn-primary" 
        @click="handleConfirm"
        :disabled="validCount === 0 || isProcessing"
      >
        {{ isProcessing ? '验证中...' : `确认导入 (${validCount} 条有效数据)` }}
      </button>
    </div>

    <!-- 处理进度 -->
    <div class="processing-overlay" v-if="isProcessing">
      <div class="processing-content">
        <div class="spinner"></div>
        <h3>数据验证中...</h3>
        <p>正在验证数据格式和业务规则，请稍候</p>
        <div class="progress-stats">
          已处理: {{ processedRows }}/{{ totalRows }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DataPreview',
  props: {
    fileData: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      tableData: [],
      validationResults: [],
      currentPage: 1,
      pageSize: 10,
      isProcessing: false,
      processedRows: 0,
      showValidationDetails: false
    }
  },
  computed: {
    // 表格列头定义
    tableHeaders() {
      return [
        { key: 'equipmentId', title: '设备编号' },
        { key: 'equipmentName', title: '设备名称' },
        { key: 'equipmentType', title: '设备类型' },
        { key: 'model', title: '型号' },
        { key: 'manufacturer', title: '制造商' },
        { key: 'purchaseDate', title: '采购日期' },
        { key: 'status', title: '状态' },
        { key: 'location', title: '位置' }
      ]
    },
    
    // 分页数据
    paginatedData() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.tableData.slice(start, end)
    },
    
    // 总页数
    totalPages() {
      return Math.ceil(this.tableData.length / this.pageSize)
    },
    
    // 总行数
    totalRows() {
      return this.tableData.length
    },
    
    // 错误数量
    errorCount() {
      return this.validationResults.filter(r => r.type === 'error').length
    },
    
    // 重复数量
    duplicateCount() {
      return this.validationResults.filter(r => r.type === 'warning').length
    },
    
    // 有效数量
    validCount() {
      return this.totalRows - this.errorCount
    },
    
    // 是否显示验证
    showValidation() {
      return this.validationResults.length > 0
    }
  },
  watch: {
    fileData: {
      immediate: true,
      handler(newData) {
        if (newData) {
          this.processFileData(newData)
        }
      }
    }
  },
  methods: {
    // 处理文件数据
    async processFileData(fileData) {
      this.isProcessing = true
      this.processedRows = 0
      this.tableData = []
      this.validationResults = []
      
      try {
        // 模拟数据处理过程
        const data = await this.parseFileData(fileData)
        this.tableData = data
        
        // 验证数据
        await this.validateData(data)
        
      } catch (error) {
        console.error('数据处理失败:', error)
        this.validationResults.push({
          type: 'error',
          message: `数据处理失败: ${error.message}`,
          row: null,
          field: null
        })
      } finally {
        this.isProcessing = false
        this.processedRows = this.totalRows
      }
    },
    
    // 解析文件数据
    async parseFileData(fileData) {
      // 模拟解析过程
      return new Promise((resolve) => {
        setTimeout(() => {
          // 这里应该是实际的文件解析逻辑
          // 现在使用模拟数据
          const mockData = [
            {
              equipmentId: 'EQ001',
              equipmentName: '挖掘机-001',
              equipmentType: '挖掘机',
              model: 'CAT-320',
              manufacturer: '卡特彼勒',
              purchaseDate: '2023-01-15',
              status: '可用',
              location: '北京工地',
              _validation: { isValid: true, errors: [] }
            },
            {
              equipmentId: 'EQ002',
              equipmentName: '起重机-001',
              equipmentType: '起重机',
              model: 'QY25K',
              manufacturer: '徐工',
              purchaseDate: '2023-02-20',
              status: '维修中',
              location: '上海工地',
              _validation: { isValid: true, errors: [] }
            },
            {
              equipmentId: 'EQ003', 
              equipmentName: '', // 空设备名称，应该报错
              equipmentType: '推土机',
              model: 'SD16',
              manufacturer: '山推',
              purchaseDate: '无效日期', // 无效日期格式
              status: '可用',
              location: '广州工地',
              _validation: { isValid: false, errors: ['设备名称不能为空', '采购日期格式错误'] }
            }
          ]
          resolve(mockData)
        }, 1000)
      })
    },
    
    // 验证数据
    async validateData(data) {
      this.validationResults = []
      
      data.forEach((row, index) => {
        // 验证设备编号
        if (!row.equipmentId) {
          this.validationResults.push({
            type: 'error',
            message: '设备编号不能为空',
            row: index + 1,
            field: 'equipmentId'
          })
        }
        
        // 验证设备名称
        if (!row.equipmentName) {
          this.validationResults.push({
            type: 'error',
            message: '设备名称不能为空',
            row: index + 1,
            field: 'equipmentName'
          })
        }
        
        // 验证设备类型
        if (!row.equipmentType) {
          this.validationResults.push({
            type: 'error',
            message: '设备类型不能为空',
            row: index + 1,
            field: 'equipmentType'
          })
        }
        
        // 验证采购日期格式
        if (row.purchaseDate && !this.isValidDate(row.purchaseDate)) {
          this.validationResults.push({
            type: 'error',
            message: '采购日期格式不正确',
            row: index + 1,
            field: 'purchaseDate'
          })
        }
        
        // 检查重复设备编号
        const duplicateIndex = data.findIndex(
          (r, i) => i < index && r.equipmentId === row.equipmentId
        )
        if (duplicateIndex !== -1) {
          this.validationResults.push({
            type: 'warning',
            message: `设备编号 ${row.equipmentId} 与第 ${duplicateIndex + 1} 行重复`,
            row: index + 1,
            field: 'equipmentId'
          })
        }
      })
    },
    
    // 验证日期格式
    isValidDate(dateString) {
      const date = new Date(dateString)
      return date instanceof Date && !isNaN(date)
    },
    
    // 获取行样式
    getRowClass(row) {
      const hasErrors = this.validationResults.some(
        r => r.row === this.tableData.indexOf(row) + 1 && r.type === 'error'
      )
      return { 'error-row': hasErrors }
    },
    
    // 获取行状态
    getRowStatus(row) {
      const hasErrors = this.validationResults.some(
        r => r.row === this.tableData.indexOf(row) + 1 && r.type === 'error'
      )
      const hasWarnings = this.validationResults.some(
        r => r.row === this.tableData.indexOf(row) + 1 && r.type === 'warning'
      )
      
      if (hasErrors) return 'error'
      if (hasWarnings) return 'warning'
      return 'success'
    },
    
    // 获取行状态文本
    getRowStatusText(row) {
      const status = this.getRowStatus(row)
      const statusMap = {
        error: '错误',
        warning: '警告', 
        success: '正常'
      }
      return statusMap[status]
    },
    
    // 导出错误数据
    exportErrorData() {
      const errorData = this.tableData.filter((row, index) => 
        this.validationResults.some(r => r.row === index + 1 && r.type === 'error')
      )
      
      // 这里实现导出逻辑
      console.log('导出错误数据:', errorData)
      alert(`已导出 ${errorData.length} 条错误数据`)
    },
    
    // 切换验证详情显示
    toggleValidation() {
      this.showValidationDetails = !this.showValidationDetails
    },
    
    // 上一页
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
      }
    },
    
    // 下一页
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
      }
    },
    
    // 确认导入
    handleConfirm() {
      const validData = this.tableData.filter((row, index) => 
        !this.validationResults.some(r => r.row === index + 1 && r.type === 'error')
      )
      
      this.$emit('data-validated', {
        validData,
        totalRows: this.totalRows,
        errorCount: this.errorCount,
        validationResults: this.validationResults
      })
    }
  }
}
</script>

<style scoped>
.data-preview {
  max-width: 100%;
}

.preview-header {
  text-align: center;
  margin-bottom: 32px;
}

.preview-header h2 {
  font-size: 24px;
  color: #262626;
  margin: 0 0 8px 0;
}

.preview-header p {
  font-size: 14px;
  color: #595959;
  margin: 0;
}

/* 数据统计样式 */
.data-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}

.stat-item {
  background: white;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #f0f0f0;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.stat-number.success {
  color: #52c41a;
}

.stat-number.error {
  color: #ff4d4f;
}

.stat-number.warning {
  color: #faad14;
}

.stat-label {
  font-size: 14px;
  color: #595959;
}

/* 表格容器样式 */
.preview-table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.table-header h3 {
  margin: 0;
  font-size: 16px;
  color: #262626;
}

.table-actions {
  display: flex;
  gap: 8px;
}

/* 验证详情样式 */
.validation-details {
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.validation-details h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #262626;
}

.validation-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.validation-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 13px;
}

.validation-item.error {
  background-color: #fff2f0;
  border-left: 3px solid #ff4d4f;
}

.validation-item.warning {
  background-color: #fffbe6;
  border-left: 3px solid #faad14;
}

.validation-item.success {
  background-color: #f6ffed;
  border-left: 3px solid #52c41a;
}

.validation-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.validation-content {
  flex: 1;
}

.validation-message {
  color: #262626;
  margin-bottom: 2px;
}

.validation-location {
  color: #8c8c8c;
  font-size: 12px;
}

/* 表格样式 */
.table-wrapper {
  overflow-x: auto;
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.preview-table th,
.preview-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.preview-table th {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
  white-space: nowrap;
}

.preview-table tbody tr:hover {
  background-color: #fafafa;
}

.preview-table tbody tr.error-row {
  background-color: #fff2f0;
}

.preview-table tbody tr.error-row:hover {
  background-color: #ffe7e5;
}

/* 状态标签 */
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

.status-badge.error {
  background-color: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.status-badge.warning {
  background-color: #fffbe6;
  color: #faad14;
  border: 1px solid #ffe58f;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

.pagination-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination-btn:disabled {
  color: #d9d9d9;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 14px;
  color: #595959;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #8c8c8c;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #262626;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

/* 操作按钮样式 */
.preview-actions {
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
  min-width: 120px;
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

/* 处理进度样式 */
.processing-overlay {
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

.processing-content {
  background: white;
  padding: 40px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.processing-content h3 {
  margin: 0 0 8px 0;
  color: #262626;
}

.processing-content p {
  margin: 0 0 16px 0;
  color: #595959;
}

.progress-stats {
  font-size: 14px;
  color: #1890ff;
  font-weight: 500;
}
</style>
