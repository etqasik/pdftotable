import Tesseract from 'tesseract.js';

export class OCRService {
  constructor() {
    this.tesseractWorker = null;
    this.isWorkerInitialized = false;
  }
  
  /**
   * Инициализирует Tesseract worker
   */
  async initializeWorker() {
    if (!this.isWorkerInitialized) {
      this.tesseractWorker = await Tesseract.createWorker({
        logger: m => console.log(m),
        cacheMethod: 'none', // Отключаем кэширование для экономии памяти
      });
      
      await this.tesseractWorker.load();
      await this.tesseractWorker.loadLanguage('rus+eng'); // Русский и английский
      await this.tesseractWorker.initialize('rus+eng');
      
      this.isWorkerInitialized = true;
    }
    return this.tesseractWorker;
  }
  
  /**
   * Распознает текст из изображения
   * @param {HTMLCanvasElement|HTMLImageElement} image - Изображение для распознавания
   * @returns {Promise<Object>} Результат распознавания
   */
  async recognizeText(image) {
    try {
      await this.initializeWorker();
      
      const result = await this.tesseractWorker.recognize(image, {
        tessedit_pageseg_mode: 6, // Auto page segmentation
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,;:-_+*/=()[]{}<>@#$%^&\'"\\|/?!~` ',
      });
      
      return result;
    } catch (error) {
      console.error('OCR recognition error:', error);
      throw error;
    }
  }
  
  /**
   * Распознает текст с оптимизацией для таблиц
   * @param {HTMLCanvasElement} canvas - Canvas с изображением таблицы
   * @returns {Promise<string>} Текст таблицы
   */
  async recognizeTable(canvas) {
    try {
      // Применяем предварительную обработку для улучшения качества
      const processedCanvas = this.preprocessTableImage(canvas);
      
      const result = await this.recognizeText(processedCanvas);
      
      // Дополнительная обработка для улучшения распознавания таблиц
      return this.postProcessTableText(result.data.text);
    } catch (error) {
      console.error('Table OCR error:', error);
      throw error;
    }
  }
  
  /**
   * Предварительная обработка изображения таблицы
   * @param {HTMLCanvasElement} canvas - Исходное изображение
   * @returns {HTMLCanvasElement} Обработанное изображение
   */
  preprocessTableImage(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Применяем бинаризацию для улучшения контраста
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Вычисляем яркость
      const brightness = (r + g + b) / 3;
      
      // Бинаризация: темные пиксели становятся черными, светлые - белыми
      if (brightness < 150) {
        data[i] = 0;     // R
        data[i + 1] = 0; // G
        data[i + 2] = 0; // B
      } else {
        data[i] = 255;   // R
        data[i + 1] = 255; // G
        data[i + 2] = 255; // B
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }
  
  /**
   * Постобработка текста таблицы
   * @param {string} text - Распознанный текст
   * @returns {string} Обработанный текст
   */
  postProcessTableText(text) {
    // Удаляем лишние пробелы и переносы строк
    let processedText = text.replace(/\s+/g, ' ').trim();
    
    // Восстанавливаем структуру таблицы на основе разделителей
    processedText = processedText.replace(/(\d+)\s+(\d+)/g, '$1|$2');
    processedText = processedText.replace(/([а-яА-Яa-zA-Z])\s+(\d)/g, '$1|$2');
    
    return processedText;
  }
  
  /**
   * Освобождает ресурсы worker
   */
  async terminateWorker() {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
      this.tesseractWorker = null;
      this.isWorkerInitialized = false;
    }
  }
}