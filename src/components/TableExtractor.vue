<template>
  <div class="table-extractor">
    <div v-if="isLoading" class="loading-container">
      <div class="spinner"></div>
      <p class="loading-text">{{ loadingMessage }}</p>
      <p v-if="progress > 0" class="progress-text">{{ progress }}%</p>
    </div>
    
    <div v-else-if="error" class="error-container">
      <div class="error-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      </div>
      <p class="error-message">{{ error }}</p>
      <button @click="retryExtraction" class="retry-button">Попробовать снова</button>
    </div>
    
    <div v-else-if="tableData && tableData.length > 0" class="results-container">
      <div class="table-preview">
        <div v-html="tableHTML"></div>
      </div>
      
      <div class="actions">
        <button @click="copyToClipboard" class="action-button copy">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          Копировать
        </button>
        <button @click="exportCSV" class="action-button export">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Экспорт CSV
        </button>
        <button @click="exportJSON" class="action-button export">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          Экспорт JSON
        </button>
      </div>
    </div>
    
    <div v-else class="no-results">
      <div class="no-results-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      </div>
      <p class="no-results-text">Таблицы не найдены в документе</p>
      <p class="no-results-hint">Попробуйте другой PDF файл или проверьте качество сканирования</p>
    </div>
  </div>
</template>

<script>
import { PDFService } from '@/services/pdfService';
import { OCRService } from '@/services/ocrService';
import { TableParser } from '@/services/tableParser';

export default {
  name: 'TableExtractor',
  props: {
    pdfFile: {
      type: File,
      required: true
    }
  },
  data() {
    return {
      isLoading: false,
      loadingMessage: 'Загрузка PDF...',
      progress: 0,
      error: null,
      tableData: null,
      tableHTML: '',
      currentStep: 1,
      totalSteps: 3,
      pdfService: null
    };
  },
  watch: {
    pdfFile: {
      immediate: true,
      handler(newFile) {
        if (newFile) {
          this.extractTables();
        }
      }
    }
  },
  methods: {
    async extractTables() {
      this.isLoading = true;
      this.error = null;
      this.tableData = null;
      this.progress = 0;
      
      this.pdfService = new PDFService();
      const ocrService = new OCRService();
      const tableParser = new TableParser();
      
      try {
        // Шаг 1: Загружаем PDF документ
        this.updateProgress(1, 'Загрузка и анализ документа...');
        await this.pdfService.loadPDF(this.pdfFile);
        
        // Получаем количество страниц
        const pageCount = this.pdfService.getPageCount();
        console.log(`PDF загружен. Количество страниц: ${pageCount}`);
        
        // Шаг 2: Конвертируем все страницы в изображения
        this.updateProgress(2, `Конвертация ${pageCount} страниц в изображения...`);
        const pages = await this.pdfService.convertAllPagesToImages(2.0);
        
        // Шаг 3: Распознаем текст с каждой страницы
        this.updateProgress(3, 'Распознавание текста и поиск таблиц...');
        let allRecognizedText = '';
        let tableFound = false;
        
        // Сначала пробуем извлечь текст напрямую (для текстовых таблиц)
        const fullText = await this.pdfService.extractTextFromAllPages();
        
        if (tableParser.isTableText(fullText)) {
          console.log('Таблица найдена в текстовом формате');
          tableFound = true;
          allRecognizedText = fullText;
        } else {
          console.log('Текстовая таблица не найдена, пробуем поиск на изображениях...');
          
          // Если текстовая таблица не найдена, используем OCR для изображений
          for (let i = 0; i < pages.length; i++) {
            const pageCanvas = pages[i];
            
            // Распознаем текст с изображения
            const ocrResult = await ocrService.recognizeTable(pageCanvas);
            
            console.log(`Страница ${i + 1}:`, ocrResult.substring(0, 100));
            
            if (tableParser.isTableText(ocrResult)) {
              console.log(`Таблица найдена на странице ${i + 1}`);
              tableFound = true;
              allRecognizedText = ocrResult;
              break;
            }
          }
        }
        
        // Шаг 4: Парсим таблицу
        this.updateProgress(4, 'Парсинг структуры таблицы...');
        
        if (tableFound && allRecognizedText) {
          this.tableData = tableParser.parseTextToTable(allRecognizedText);
          this.tableHTML = tableParser.tableDataToHTML(this.tableData);
          
          if (this.tableData.length === 0) {
            throw new Error('Не удалось распознать структуру таблицы');
          }
          
          console.log('Таблица успешно извлечена:', this.tableData);
          
          this.$emit('tables-extracted', {
            tableData: this.tableData,
            tableHTML: this.tableHTML,
            pageCount: pageCount
          });
        } else {
          throw new Error('Таблицы не найдены в документе');
        }
        
      } catch (err) {
        console.error('Error extracting tables:', err);
        this.error = err.message || 'Произошла ошибка при извлечении таблиц';
        this.$emit('extraction-error', this.error);
      } finally {
        // Освобождаем ресурсы
        if (this.pdfService) {
          this.pdfService.destroy();
        }
        this.isLoading = false;
      }
    },
    
    updateProgress(step, message) {
      this.currentStep = step;
      this.loadingMessage = message;
      this.progress = Math.round((step / 4) * 100); // Теперь 4 шага
    },
    
    retryExtraction() {
      this.error = null;
      this.extractTables();
    },
    
    copyToClipboard() {
      if (!this.tableData) return;
      
      try {
        const textContent = this.tableData
          .map(row => row.join('\t'))
          .join('\n');
        
        navigator.clipboard.writeText(textContent)
          .then(() => {
            this.showNotification('Данные скопированы в буфер обмена', 'success');
          })
          .catch(err => {
            console.error('Ошибка копирования:', err);
            this.showNotification('Не удалось скопировать данные', 'error');
          });
      } catch (err) {
        console.error('Clipboard error:', err);
        this.showNotification('Не удалось скопировать данные', 'error');
      }
    },
    
    exportCSV() {
      if (!this.tableData || this.tableData.length === 0) {
        this.showNotification('Нет данных для экспорта', 'error');
        return;
      }
      
      const csvContent = this.tableData
        .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
        .join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `table_${new Date().toISOString().replace(/[:.]/g, '-')}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.showNotification('Файл экспортирован в формате CSV', 'success');
    },
    
    exportJSON() {
      if (!this.tableData || this.tableData.length === 0) {
        this.showNotification('Нет данных для экспорта', 'error');
        return;
      }
      
      // Преобразуем в объект с именами полей
      const headers = this.tableData[0];
      const jsonData = this.tableData.slice(1).map(row => {
        const obj = {};
        headers.forEach((header, index) => {
          obj[header.toLowerCase().replace(/\s+/g, '_')] = row[index] || '';
        });
        return obj;
      });
      
      const jsonContent = JSON.stringify(jsonData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `table_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.showNotification('Файл экспортирован в формате JSON', 'success');
    },
    
    showNotification(message, type = 'success') {
      // В реальном проекте можно добавить компонент уведомлений
      const notification = document.createElement('div');
      notification.className = `notification notification-${type}`;
      notification.textContent = message;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        background-color: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 9999;
        animation: slideIn 0.3s ease;
      `;
      
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
          document.body.removeChild(notification);
        }, 300);
      }, 3000);
      
      // Добавляем CSS анимации
      const style = document.createElement('style');
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  },
  beforeUnmount() {
    // Очищаем ресурсы при уничтожении компонента
    if (this.pdfService) {
      this.pdfService.destroy();
    }
  }
};
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 40px;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(74, 108, 247, 0.2);
  border-radius: 50%;
  border-top-color: #4a6cf7;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 18px;
  font-weight: 500;
  color: #1e293b;
  margin-bottom: 8px;
}

.progress-text {
  font-size: 14px;
  color: #64748b;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 40px;
  text-align: center;
}

.error-icon {
  color: #ef4444;
  margin-bottom: 16px;
}

.error-message {
  font-size: 16px;
  color: #ef4444;
  margin-bottom: 20px;
  max-width: 80%;
}

.retry-button {
  background-color: #4a6cf7;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.retry-button:hover {
  background-color: #2563eb;
}

.results-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.table-preview {
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  background-color: white;
}

.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.action-button.copy {
  background-color: #0ea5e9;
  color: white;
}

.action-button.copy:hover {
  background-color: #0284c7;
}

.action-button.export {
  background-color: #10b981;
  color: white;
}

.action-button.export:hover {
  background-color: #059669;
}

.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 40px;
  text-align: center;
}

.no-results-icon {
  color: #64748b;
  margin-bottom: 16px;
}

.no-results-text {
  font-size: 18px;
  font-weight: 500;
  color: #1e293b;
  margin-bottom: 8px;
}

.no-results-hint {
  font-size: 14px;
  color: #64748b;
  max-width: 80%;
}
</style>