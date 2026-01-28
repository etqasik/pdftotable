<template>
  <div class="pdf-uploader">
    <div class="upload-area" @dragover.prevent @drop.prevent="handleDrop">
      <input 
        type="file" 
        accept=".pdf" 
        @change="handleFileUpload" 
        ref="fileInput" 
        hidden
      />
      
      <div class="upload-content" @click="$refs.fileInput.click()">
        <div class="upload-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 13v8M8 17l4 4 4-4M2 13V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7m-8-3h.01M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>
          </svg>
        </div>
        <p class="upload-text">Перетащите PDF файл сюда или нажмите для выбора</p>
        <p class="upload-hint">Поддерживаются только файлы формата PDF</p>
      </div>
    </div>
    
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'PDFUploader',
  props: {
    onFileSelected: {
      type: Function,
      required: true
    }
  },
  data() {
    return {
      errorMessage: ''
    };
  },
  methods: {
    handleFileUpload(event) {
      const file = event.target.files[0];
      this.processFile(file);
      event.target.value = ''; // Сбрасываем input для повторной загрузки
    },
    
    handleDrop(event) {
      const file = event.dataTransfer.files[0];
      this.processFile(file);
    },
    
    processFile(file) {
      this.errorMessage = '';
      
      if (!file) return;
      
      if (file.type !== 'application/pdf') {
        this.errorMessage = 'Пожалуйста, выберите файл в формате PDF';
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        this.errorMessage = 'Файл слишком большой. Максимальный размер: 10MB';
        return;
      }
      
      this.$emit('file-selected', file);
    }
  }
};
</script>

<style scoped>
.upload-area {
  border: 2px dashed #4a6cf7;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: #f8fafc;
}

.upload-area:hover {
  border-color: #2563eb;
  background-color: #f1f5f9;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.upload-icon {
  color: #4a6cf7;
}

.upload-text {
  font-size: 16px;
  font-weight: 500;
  color: #1e293b;
}

.upload-hint {
  font-size: 14px;
  color: #64748b;
}

.error-message {
  color: #ef4444;
  margin-top: 12px;
  font-size: 14px;
  text-align: center;
}
</style>