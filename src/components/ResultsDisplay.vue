<template>
  <div class="results-display">
    <div v-if="!hasResults" class="empty-state">
      <div class="empty-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      </div>
      <h3 class="empty-title">Результаты еще не получены</h3>
      <p class="empty-description">Загрузите PDF файл, чтобы увидеть извлеченные данные</p>
    </div>

    <div v-else class="results-content">
      <!-- Информация о документе -->
      <div class="document-info">
        <div class="info-card">
          <div class="info-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
          </div>
          <div class="info-content">
            <span class="info-label">Страниц обработано</span>
            <span class="info-value">{{ pageCount }}</span>
          </div>
        </div>

        <div class="info-card">
          <div class="info-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <div class="info-content">
            <span class="info-label">Таблиц найдено</span>
            <span class="info-value">{{ tableCount }}</span>
          </div>
        </div>

        <div class="info-card">
          <div class="info-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
            </svg>
          </div>
          <div class="info-content">
            <span class="info-label">Строк в таблице</span>
            <span class="info-value">{{ rowCount }}</span>
          </div>
        </div>

        <div class="info-card">
          <div class="info-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div class="info-content">
            <span class="info-label">Столбцов</span>
            <span class="info-value">{{ columnCount }}</span>
          </div>
        </div>
      </div>

      <!-- Вкладки -->
      <div class="tabs">
        <button 
          :class="['tab-button', { active: activeTab === 'table' }]" 
          @click="activeTab = 'table'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 3v18h18"></path>
            <path d="M3 9h18"></path>
            <path d="M3 15h18"></path>
            <path d="M9 3v18"></path>
            <path d="M15 3v18"></path>
          </svg>
          Таблица
        </button>
        <button 
          :class="['tab-button', { active: activeTab === 'json' }]" 
          @click="activeTab = 'json'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          JSON
        </button>
        <button 
          :class="['tab-button', { active: activeTab === 'raw' }]" 
          @click="activeTab = 'raw'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          Сырой текст
        </button>
      </div>

      <!-- Содержимое вкладок -->
      <div class="tab-content">
        <!-- Таблица -->
        <div v-if="activeTab === 'table'" class="tab-pane">
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th 
                    v-for="(header, index) in tableData[0]" 
                    :key="index"
                    class="table-header"
                  >
                    {{ header }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, rowIndex) in tableData.slice(1)" :key="rowIndex">
                  <td 
                    v-for="(cell, cellIndex) in row" 
                    :key="cellIndex"
                    class="table-cell"
                  >
                    {{ cell }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- JSON -->
        <div v-if="activeTab === 'json'" class="tab-pane">
          <div class="json-container">
            <pre class="json-pre"><code>{{ formattedJSON }}</code></pre>
          </div>
        </div>

        <!-- Сырой текст -->
        <div v-if="activeTab === 'raw'" class="tab-pane">
          <div class="raw-container">
            <pre class="raw-pre">{{ rawText }}</pre>
          </div>
        </div>
      </div>

      <!-- Действия -->
      <div class="results-actions">
        <button @click="copyTable" class="action-btn primary">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          Копировать таблицу
        </button>
        <button @click="exportCSV" class="action-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Экспорт CSV
        </button>
        <button @click="exportJSON" class="action-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          Экспорт JSON
        </button>
        <button @click="clearResults" class="action-btn danger">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
          Очистить
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ResultsDisplay',
  props: {
    tableData: {
      type: Array,
      default: () => []
    },
    tableHTML: {
      type: String,
      default: ''
    },
    pageCount: {
      type: Number,
      default: 0
    },
    rawText: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      activeTab: 'table'
    };
  },
  computed: {
    hasResults() {
      return this.tableData && this.tableData.length > 0;
    },
    tableCount() {
      return this.hasResults ? 1 : 0;
    },
    rowCount() {
      return this.hasResults ? this.tableData.length - 1 : 0;
    },
    columnCount() {
      return this.hasResults && this.tableData[0] ? this.tableData[0].length : 0;
    },
    formattedJSON() {
      if (!this.hasResults) return '';
      
      const headers = this.tableData[0];
      const jsonData = this.tableData.slice(1).map(row => {
        const obj = {};
        headers.forEach((header, index) => {
          obj[header.toLowerCase().replace(/\s+/g, '_')] = row[index] || '';
        });
        return obj;
      });
      
      return JSON.stringify(jsonData, null, 2);
    }
  },
  methods: {
    copyTable() {
      if (!this.hasResults) return;
      
      const textContent = this.tableData
        .map(row => row.join('\t'))
        .join('\n');
      
      navigator.clipboard.writeText(textContent)
        .then(() => {
          this.showNotification('Таблица скопирована в буфер обмена');
        })
        .catch(err => {
          console.error('Ошибка копирования:', err);
        });
    },
    
    exportCSV() {
      if (!this.hasResults) return;
      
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
      
      this.showNotification('Файл экспортирован в формате CSV');
    },
    
    exportJSON() {
      if (!this.hasResults) return;
      
      const blob = new Blob([this.formattedJSON], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `table_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.showNotification('Файл экспортирован в формате JSON');
    },
    
    clearResults() {
      this.$emit('clear-results');
    },
    
    showNotification(message) {
      console.log(message);
      // Можно добавить toast уведомление
    }
  }
};
</script>

<style scoped>
.results-display {
  margin-top: 24px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px;
  text-align: center;
  background-color: #f8fafc;
  border-radius: 12px;
}

.empty-icon {
  color: #64748b;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 8px;
}

.empty-description {
  font-size: 14px;
  color: #64748b;
}

.results-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.document-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.info-icon {
  color: #4a6cf7;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(74, 108, 247, 0.1);
  border-radius: 8px;
}

.info-content {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 4px;
}

.info-value {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
}

.tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid #e2e8f0;
}

.tab-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.tab-button:hover {
  color: #4a6cf7;
}

.tab-button.active {
  color: #4a6cf7;
  border-bottom: 3px solid #4a6cf7;
}

.tab-content {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.tab-pane {
  padding: 24px;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header {
  padding: 12px 16px;
  background-color: #f1f5f9;
  font-weight: 600;
  text-align: left;
  border-bottom: 2px solid #e2e8f0;
}

.table-cell {
  padding: 12px 16px;
  border-bottom: 1px solid #e2e8f0;
}

.json-container,
.raw-container {
  background-color: #1e293b;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
}

.json-pre,
.raw-pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
}

.results-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding: 16px;
  background-color: #f8fafc;
  border-radius: 8px;
}

.action-btn {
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
}

.action-btn.primary {
  background-color: #4a6cf7;
  color: white;
}

.action-btn.primary:hover {
  background-color: #2563eb;
}

.action-btn {
  background-color: #f1f5f9;
  color: #1e293b;
}

.action-btn:hover {
  background-color: #e2e8f0;
}

.action-btn.danger {
  background-color: #ef4444;
  color: white;
}

.action-btn.danger:hover {
  background-color: #dc2626;
}
</style>