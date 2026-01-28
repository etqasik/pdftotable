export class TableParser {
  /**
   * Пытается определить, является ли текст таблицей
   * @param {string} text - Текст для анализа
   * @returns {boolean} true если это таблица
   */
  isTableText(text) {
    // Проверяем наличие табличных разделителей
    const tablePatterns = [
      /\|.*\|.*\|/,           // Таблицы с разделителями |
      /-{3,}/,                // Горизонтальные линии
      /\d+\s+[а-яА-Яa-zA-Z]/, // Числа рядом с текстом (типично для таблиц)
      /товар\s+цена\s+количество/i, // Заголовки таблиц
      /\d{2}\.\d{2}\.\d{4}/   // Даты в формате таблиц
    ];
    
    return tablePatterns.some(pattern => pattern.test(text));
  }
  
  /**
   * Парсит текст в структуру таблицы
   * @param {string} text - Текст для парсинга
   * @returns {Array<Array<string>>} Двумерный массив с данными таблицы
   */
  parseTextToTable(text) {
    if (!text || !text.trim()) return [];
    
    // Разделяем текст на строки
    const lines = text.split('\n').filter(line => line.trim());
    
    // Определяем разделители таблицы
    const hasPipes = lines.some(line => line.includes('|'));
    const hasTabs = lines.some(line => line.includes('\t'));
    const hasMultipleSpaces = lines.some(line => /\s{2,}/.test(line));
    
    let tableData = [];
    
    if (hasPipes) {
      // Парсим таблицу с разделителями |
      tableData = this.parsePipeTable(lines);
    } else if (hasTabs) {
      // Парсим таблицу с табами
      tableData = this.parseTabTable(lines);
    } else if (hasMultipleSpaces) {
      // Парсим таблицу с пробелами
      tableData = this.parseSpaceTable(lines);
    } else {
      // Простой парсинг по строкам
      tableData = lines.map(line => [line.trim()]);
    }
    
    return tableData;
  }
  
  /**
   * Парсит таблицу с разделителями |
   * @param {Array<string>} lines - Строки таблицы
   * @returns {Array<Array<string>>} Данные таблицы
   */
  parsePipeTable(lines) {
    return lines
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('---')) // Удаляем разделительные линии
      .map(line => {
        // Разделяем по | и очищаем от лишних пробелов
        return line
          .split('|')
          .map(cell => cell.trim())
          .filter(cell => cell); // Удаляем пустые ячейки
      })
      .filter(row => row.length > 0); // Удаляем пустые строки
  }
  
  /**
   * Парсит таблицу с табами
   * @param {Array<string>} lines - Строки таблицы
   * @returns {Array<Array<string>>} Данные таблицы
   */
  parseTabTable(lines) {
    return lines.map(line => 
      line.split('\t')
        .map(cell => cell.trim())
        .filter(cell => cell)
    );
  }
  
  /**
   * Парсит таблицу с пробелами
   * @param {Array<string>} lines - Строки таблицы
   * @returns {Array<Array<string>>} Данные таблицы
   */
  parseSpaceTable(lines) {
    // Находим максимальное количество столбцов
    const maxColumns = Math.max(...lines.map(line => 
      line.trim().split(/\s{2,}/).filter(cell => cell.trim()).length
    ));
    
    return lines.map(line => {
      const cells = line.trim().split(/\s{2,}/)
        .map(cell => cell.trim())
        .filter(cell => cell);
      
      // Дополняем до максимального количества столбцов
      while (cells.length < maxColumns) {
        cells.push('');
      }
      
      return cells;
    });
  }
  
  /**
   * Преобразует данные таблицы в HTML
   * @param {Array<Array<string>>} tableData - Данные таблицы
   * @returns {string} HTML таблицы
   */
  tableDataToHTML(tableData) {
    if (!tableData || tableData.length === 0) return '<p>Таблица не найдена</p>';
    
    let html = '<table border="1" style="border-collapse: collapse; width: 100%;">';
    
    // Заголовок таблицы
    html += '<thead><tr>';
    tableData[0].forEach(cell => {
      html += `<th style="padding: 8px; text-align: left; background-color: #f2f2f2;">${this.escapeHTML(cell)}</th>`;
    });
    html += '</tr></thead>';
    
    // Тело таблицы
    html += '<tbody>';
    for (let i = 1; i < tableData.length; i++) {
      html += '<tr>';
      tableData[i].forEach(cell => {
        html += `<td style="padding: 8px; border: 1px solid #ddd;">${this.escapeHTML(cell)}</td>`;
      });
      html += '</tr>';
    }
    html += '</tbody></table>';
    
    return html;
  }
  
  /**
   * Экранирует HTML символы
   */
  escapeHTML(str) {
    return str.replace(/[&<>"']/g, m => 
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
    );
  }
}