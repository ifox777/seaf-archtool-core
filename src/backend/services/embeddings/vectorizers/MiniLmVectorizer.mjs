import { pipeline } from '@xenova/transformers';

/**
 * Векторизатор на основе модели MiniLM
 */
export class MiniLmVectorizer {
    constructor(options = {}) {
        this.modelName = options.modelName || 'Xenova/all-MiniLM-L6-v2';
        this.pipeline = null;
        this.debug = options.debug || false;
    }

    /**
     * Инициализирует модель
     */
    async init() {
        if (this.pipeline) {
            return this.pipeline;
        }
        
        if (this.debug) {
            console.log(`Загрузка модели ${this.modelName}...`);
        }
        
        this.pipeline = await pipeline('feature-extraction', this.modelName);
        
        if (this.debug) {
            console.log('Модель успешно загружена');
        }
        
        return this.pipeline;
    }

    /**
     * Создает эмбеддинг для текста
     * @param {string} text - текст для векторизации
     * @returns {Array<number>} - вектор эмбеддинга
     */
    async createEmbedding(text) {
        if (!this.pipeline) {
            await this.init();
        }
        
        if (!text || typeof text !== 'string') {
            return new Array(384).fill(0);
        }
        
        const result = await this.pipeline(text, {
            pooling: 'mean',
            normalize: true
        });
        
        return Array.from(result.data);
    }
} 