<template>
  <div class="file-upload-container">
    <div 
      class="upload-area"
      :class="{ 'drag-over': isDragOver, 'has-file': selectedFile }"
      @drop="onDrop"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @click="triggerFileInput"
    >
      <div class="upload-content">
        <div class="upload-icon">
          <i class="icon-upload">📤</i>
        </div>
        <div class="upload-text">
          <h3 v-if="!selectedFile">上传设备台账文件</h3>
          <h3 v-else class="file-name">{{ selectedFile.name }}</h3>
          <p v-if="!selectedFile">
            拖拽文件到此处，或<em>点击选择文件</em>
          </p>
          <p v-else class="file-info">
            文件大小: {{ formatFileSize(selectedFile.size) }}
          </p>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept=".xlsx,.xls,.csv"
          @change="onFileSelect"
          style="display: none"
        />
      </div>
    </div>

    <!-- 文件要求说明 -->
    <div class="file-requirements">
      <h4>支持的文件格式：</h4>
      <ul>
        <li>Excel 文件 (.xlsx, .xls)</li>
        <li>CSV 文件 (.csv)</li>
      </ul>
      <h4>文件要求：</h4>
      <ul>
        <li>最大文件大小: 10MB</li>
        <li>必须包含设备编号、设备名称、设备类型等字段</li>
      </ul>
    </div>

    <!-- 操作按钮 -->
    <div class="upload-actions" v-if="selectedFile">
      <button 
        class="btn-primary" 
        @click="uploadFile"
        :disabled="uploading"
      >
        {{ uploading ? '上传中...' : '开始上传' }}
      </button>
      <button 
        class="btn-secondary" 
        @click="clearFile"
        :disabled="uploading"
      >
        取消
      </button>
    </div>

    <!-- 上传进度 -->
    <div class="upload-progress" v-if="uploading">
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: uploadProgress + '%' }"
        ></div>
      </div>
      <span class="progress-text">{{ uploadProgress }}%</span>
    </div>

    <!-- 错误提示 -->
    <div class="error-message" v-if="errorMessage">
      <i class="icon-error">❌</i>
      {{ errorMessage }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'FileUpload',
  props: {
    maxSize: {
      type: Number,
      default: 10 * 1024 * 1024
    }
  },
  data() {
    return {
      selectedFile: null,
      isDragOver: false,
      uploading: false,
      uploadProgress: 0,
      errorMessage: ''
    };
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    onFileSelect(event) {
      const file = event.target.files[0];
      this.validateAndSetFile(file);
    },
    onDrop(event) {
      event.preventDefault();
      this.isDragOver = false;
      const files = event.dataTransfer.files;
      if (files.length > 0) {
        this.validateAndSetFile(files[0]);
      }
    },
    onDragOver(event) {
      event.preventDefault();
      this.isDragOver = true;
    },
    onDragLeave(event) {
      event.preventDefault();
      this.isDragOver = false;
    },
    validateAndSetFile(file) {
      this.errorMessage = '';
      if (!file) {
        this.errorMessage = '请选择文件';
        return;
      }
      const fileExtension = file.name.split('.').pop().toLowerCase();
      const isAllowedExtension = ['xlsx', 'xls', 'csv'].includes(fileExtension);
      if (!isAllowedExtension) {
        this.errorMessage = '不支持的文件格式，请上传Excel或CSV文件';
        return;
      }
      if (file.size > this.maxSize) {
        this.errorMessage = '文件大小不能超过 ' + this.formatFileSize(this.maxSize);
        return;
      }
      this.selectedFile = file;
    },
    async uploadFile() {
      if (!this.selectedFile) {
        this.errorMessage = '请先选择文件';
        return;
      }
      this.uploading = true;
      this.uploadProgress = 0;
      this.errorMessage = '';
      try {
        const formData = new FormData();
        formData.append('file', this.selectedFile);
        const progressInterval = setInterval(() => {
          if (this.uploadProgress < 90) {
            this.uploadProgress += 10;
          }
        }, 200);
        const response = await fetch('http://localhost:3000/api/equipment/ledger/import', {
          method: 'POST',
          body: formData
        });
        clearInterval(progressInterval);
        const result = await response.json();
        console.log('上传响应:', result);
        if (!response.ok) {
          throw new Error(result.message || '上传失败: ' + response.status);
        }
        if (result.success) {
          this.uploadProgress = 100;
          this.$emit('upload-success', result);
          setTimeout(() => {
            this.clearFile();
          }, 1000);
        } else {
          throw new Error(result.message || '上传失败');
        }
      } catch (error) {
        this.errorMessage = error.message || '文件上传失败，请重试';
        this.uploadProgress = 0;
      } finally {
        this.uploading = false;
      }
    },
    clearFile() {
      this.selectedFile = null;
      this.uploadProgress = 0;
      this.errorMessage = '';
      this.$refs.fileInput.value = '';
      this.$emit('upload-cancel');
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  }
};
</script>

<style scoped>
.file-upload-container {
  max-width: 600px;
  margin: 0 auto;
}
.upload-area {
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: #fafafa;
}
.upload-area:hover {
  border-color: #1890ff;
  background-color: #f0f8ff;
}
.upload-area.drag-over {
  border-color: #1890ff;
  background-color: #e6f7ff;
}
.upload-area.has-file {
  border-color: #52c41a;
  background-color: #f6ffed;
}
.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
.upload-icon {
  font-size: 48px;
}
.upload-text h3 {
  margin: 0 0 8px 0;
  color: #262626;
  font-weight: 600;
}
.upload-text p {
  margin: 0;
  color: #8c8c8c;
}
.upload-text em {
  color: #1890ff;
  font-style: normal;
}
.file-name {
  color: #52c41a !important;
}
.file-info {
  color: #8c8c8c;
}
.file-requirements {
  margin-top: 24px;
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 6px;
  font-size: 14px;
}
.file-requirements h4 {
  margin: 0 0 8px 0;
  color: #262626;
}
.file-requirements ul {
  margin: 0 0 16px 0;
  padding-left: 20px;
  color: #595959;
}
.file-requirements li {
  margin-bottom: 4px;
}
.upload-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
  justify-content: center;
}
.btn-primary, .btn-secondary {
  padding: 8px 24px;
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
.btn-secondary:hover:not(:disabled) {
  background-color: #e8e8e8;
}
.upload-progress {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.progress-bar {
  flex: 1;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background-color: #52c41a;
  transition: width 0.3s ease;
}
.progress-text {
  font-size: 14px;
  color: #595959;
  min-width: 40px;
}
.error-message {
  margin-top: 16px;
  padding: 12px;
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 6px;
  color: #a8071a;
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-error {
  font-size: 16px;
}
</style>
