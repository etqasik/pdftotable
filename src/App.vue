<template>
  <div class="app">
    <header class="app-header">
      <div class="header-content">
        <h1 class="app-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
            <polyline points="13 2 13 9 20 9"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          PDF Table Extractor
        </h1>
        <p class="app-description">Извлечение таблиц из PDF документов с поддержкой сканированных изображений</p>
      </div>
    </header>
    
    <main class="app-main">
      <div class="container">
        <PDFUploader @file-selected="handleFileSelected" />
        
        <div v-if="selectedFile" class="file-info">
          <div class="file-details">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
              <polyline points="13 2 13 9 20 9"></polyline>
            </svg>
            <span class="file-name">{{ selectedFile.name }}</span>
            <span class="file-size">{{ formatFileSize(selectedFile.size) }}</span>
          </div>
          <button @click="clearFile" class="clear-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <!-- Добавлено условие v-if -->
        <TableExtractor 
          v-if="selectedFile"
          :pdfFile="selectedFile" 
          @tables-extracted="handleTablesExtracted"
          @extraction-error="handleExtractionError"
        />
        
        <ResultsDisplay
          :tableData="extractedData?.tableData || []"
          :tableHTML="extractedData?.tableHTML || ''"
          :pageCount="extractedData?.pageCount || 0"
          :rawText="extractedData?.tableHTML || ''"
          @clear-results="clearResults"
        />
      </div>
    </main>
    
    <footer class="app-footer">
      <div class="footer-content">
        <p>© 2026 PDF Table Extractor. Open Source решение.</p>
        <p class="footer-tech">
          Технологии: Vue.js, pdf.js, Tesseract.js
        </p>
      </div>
    </footer>
  </div>
</template>

<script>
import PDFUploader from '@/components/PDFUploader.vue';
import TableExtractor from '@/components/TableExtractor.vue';
import ResultsDisplay from '@/components/ResultsDisplay.vue';

export default {
  name: 'App',
  components: {
    PDFUploader,
    TableExtractor,
    ResultsDisplay
  },
  data() {
    return {
      selectedFile: null,
      extractedData: null,
      errorMessage: null
    };
  },
  methods: {
    handleFileSelected(file) {
      this.selectedFile = file;
      this.extractedData = null;
      this.errorMessage = null;
    },
    
    handleTablesExtracted(data) {
      this.extractedData = data;
      this.errorMessage = null;
    },
    
    handleExtractionError(error) {
      this.errorMessage = error;
      this.extractedData = null;
    },
    
    clearFile() {
      this.selectedFile = null;
      this.extractedData = null;
      this.errorMessage = null;
    },
    
    clearResults() {
      this.extractedData = null;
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

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  line-height: 1.5;
  color: #1e293b;
  background-color: #f8fafc;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #4a6cf7 0%, #2563eb 100%);
  color: white;
  padding: 2rem 0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  text-align: center;
}

.app-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.app-description {
  font-size: 1.1rem;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  padding: 2rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.file-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f1f5f9;
  padding: 12px 20px;
  border-radius: 8px;
  margin: 20px 0;
}

.file-details {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-name {
  font-weight: 500;
}

.file-size {
  color: #64748b;
  font-size: 0.9rem;
}

.clear-button {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: color 0.2s;
}

.clear-button:hover {
  color: #ef4444;
}

.app-footer {
  background-color: #f1f5f9;
  padding: 1.5rem 0;
  border-top: 1px solid #e2e8f0;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  text-align: center;
}

.footer-tech {
  font-size: 0.9rem;
  color: #64748b;
  margin-top: 4px;
}

@media (max-width: 768px) {
  .app-title {
    font-size: 1.5rem;
  }
  
  .app-description {
    font-size: 1rem;
  }
  
  .actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .action-button {
    width: 100%;
    justify-content: center;
  }
}
</style>