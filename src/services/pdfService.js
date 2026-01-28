// src/services/pdfService.js

// Используем правильный ES6 импорт
import * as pdfjsLib from 'pdfjs-dist/build/pdf';

// Настройка воркера
pdfjsLib.GlobalWorkerOptions.workerSrc = 
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

// Экспортируем как класс по умолчанию
class PDFService {
  constructor() {
    this.pdfDoc = null;
  }

  /**
   * Загружает PDF документ
   */
  async loadPDF(file) {
    try {
      // Получаем ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      
      // Используем параметр "data" для версии 3.x
      const loadingTask = pdfjsLib.getDocument({
         arrayBuffer
      });
      
      this.pdfDoc = await loadingTask.promise;
      
      console.log('PDF загружен:', this.pdfDoc.numPages, 'страниц');
      
    } catch (error) {
      console.error('Ошибка загрузки PDF:', error);
      throw error;
    }
  }

  /**
   * Конвертирует страницу в изображение
   */
  async convertPageToImage(pageNumber = 1, scale = 2.0) {
    try {
      if (!this.pdfDoc) {
        throw new Error('PDF не загружен');
      }

      // Получаем страницу
      const page = await this.pdfDoc.getPage(pageNumber);
      
      // Создаем вьюпорт
      const viewport = page.getViewport({ scale: scale });
      
      // Создаем канву
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      // Рендерим страницу
      const renderTask = page.render({
        canvasContext: context,
        viewport: viewport
      });
      
      await renderTask.promise;
      
      return canvas;
      
    } catch (error) {
      console.error('Ошибка конвертации страницы:', error);
      throw error;
    }
  }

  /**
   * Конвертирует все страницы
   */
  async convertAllPagesToImages(scale = 2.0) {
    try {
      if (!this.pdfDoc) {
        throw new Error('PDF не загружен');
      }

      const pages = [];
      const pageCount = this.pdfDoc.numPages;
      
      for (let i = 1; i <= pageCount; i++) {
        const canvas = await this.convertPageToImage(i, scale);
        pages.push(canvas);
      }
      
      return pages;
      
    } catch (error) {
      console.error('Ошибка конвертации всех страниц:', error);
      throw error;
    }
  }

  /**
   * Извлекает текст со страницы
   */
  async extractTextFromPage(pageNumber = 1) {
    try {
      if (!this.pdfDoc) {
        throw new Error('PDF не загружен');
      }

      const page = await this.pdfDoc.getPage(pageNumber);
      const textContent = await page.getTextContent();
      
      return textContent.items.map(item => item.str).join(' ');
      
    } catch (error) {
      console.error('Ошибка извлечения текста:', error);
      return '';
    }
  }

  /**
   * Извлекает текст из всех страниц
   */
  async extractTextFromAllPages() {
    try {
      if (!this.pdfDoc) {
        throw new Error('PDF не загружен');
      }

      let fullText = '';
      const pageCount = this.pdfDoc.numPages;
      
      for (let i = 1; i <= pageCount; i++) {
        const pageText = await this.extractTextFromPage(i);
        fullText += pageText + '\n';
      }
      
      return fullText;
      
    } catch (error) {
      console.error('Ошибка извлечения текста:', error);
      return '';
    }
  }

  /**
   * Получает количество страниц
   */
  getPageCount() {
    return this.pdfDoc ? this.pdfDoc.numPages : 0;
  }

  /**
   * Очищает ресурсы
   */
  destroy() {
    if (this.pdfDoc) {
      try {
        // Для версии 3.x используем destroy()
        if (typeof this.pdfDoc.destroy === 'function') {
          this.pdfDoc.destroy();
        }
      } catch (error) {
        console.warn('Ошибка очистки ресурсов PDF:', error);
      }
      this.pdfDoc = null;
    }
  }
}

// Экспортируем только как дефолтный экспорт
export default PDFService;