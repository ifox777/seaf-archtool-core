import { MilvusClient } from '@zilliz/milvus2-sdk-node';
import { pipeline } from '@xenova/transformers';
import { DEFAULT_COLLECTION_NAME } from './types.mjs';

/**
 * Класс для работы с эмбеддингами
 */
export class EmbeddingService {
    /**
     * Создает экземпляр сервиса эмбеддингов
     * @param {Object} options - опции сервиса
     */
    constructor(options = {}) {
        this.collectionName = options.collectionName || DEFAULT_COLLECTION_NAME;
        this.milvusConfig = options.milvusConfig || {
            address: 'localhost:19530',
            username: '',
            password: ''
        };
        this.modelName = options.modelName || 'Xenova/all-MiniLM-L6-v2';
        this.debug = options.debug || false;
        
        this.milvusClient = new MilvusClient(this.milvusConfig);
        this.pipeline = null;
    }

    /**
     * Инициализирует сервис эмбеддингов
     */
    async init() {
        if (this.debug) {
            console.log('Инициализация сервиса эмбеддингов...');
        }
        
        // Загружаем модель
        await this.loadModel();
        
        // Проверяем и создаем коллекцию, если она не существует
        await this.ensureCollectionExists();
        
        if (this.debug) {
            console.log('Сервис эмбеддингов успешно инициализирован');
        }
    }

    /**
     * Загружает модель для создания эмбеддингов
     */
    async loadModel() {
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
     * Проверяет и создает коллекцию, если она не существует
     */
    async ensureCollectionExists() {
        try {
            // Проверяем существование коллекции
            const collections = await this.milvusClient.listCollections();
            const collectionExists = collections.data.some(c => c.name === this.collectionName);
            
            if (collectionExists) {
                if (this.debug) {
                    console.log(`Коллекция "${this.collectionName}" уже существует`);
                }
                return;
            }
            
            if (this.debug) {
                console.log(`Создание коллекции "${this.collectionName}"...`);
            }
            
            // Определение схемы коллекции
            const createParams = {
                collection_name: this.collectionName,
                fields: [
                    {
                        name: 'id',
                        data_type: 'VarChar',
                        is_primary_key: true,
                        max_length: 100
                    },
                    {
                        name: 'embedding',
                        data_type: 'FloatVector',
                        dim: 384 // Размерность эмбеддингов MiniLM
                    },
                    {
                        name: 'text',
                        data_type: 'VarChar',
                        max_length: 65535
                    },
                    {
                        name: 'metadata',
                        data_type: 'VarChar',
                        max_length: 65535
                    }
                ]
            };
            
            // Создание коллекции
            await this.milvusClient.createCollection(createParams);
            
            // Создание индекса для поиска
            await this.milvusClient.createIndex({
                collection_name: this.collectionName,
                field_name: 'embedding',
                extra_params: {
                    index_type: 'HNSW',
                    metric_type: 'COSINE',
                    params: JSON.stringify({ M: 8, efConstruction: 64 })
                }
            });
            
            if (this.debug) {
                console.log(`Коллекция "${this.collectionName}" успешно создана`);
            }
        } catch (error) {
            console.error(`Ошибка при создании коллекции: ${error.message}`);
            throw error;
        }
    }

    /**
     * Создает эмбеддинг для текста
     * @param {string} text - текст для эмбеддинга
     * @returns {Promise<Array<number>>} - вектор эмбеддинга
     */
    async createEmbedding(text) {
        if (!this.pipeline) {
            await this.loadModel();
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

    /**
     * Сохраняет эмбеддинг в Milvus
     * @param {string} id - идентификатор
     * @param {string} text - исходный текст
     * @param {Array<number>} embedding - вектор эмбеддинга
     * @param {Object} metadata - дополнительные метаданные
     */
    async saveEmbedding(id, text, embedding, metadata = {}) {
        try {
            await this.milvusClient.insert({
                collection_name: this.collectionName,
                fields_data: [{
                    id,
                    embedding,
                    text,
                    metadata: JSON.stringify(metadata)
                }]
            });
            
            if (this.debug) {
                console.log(`Эмбеддинг для ID "${id}" успешно сохранен`);
            }
        } catch (error) {
            console.error(`Ошибка при сохранении эмбеддинга: ${error.message}`);
            throw error;
        }
    }

    /**
     * Выполняет поиск по эмбеддингам
     * @param {string} query - поисковый запрос
     * @param {Object} options - опции поиска
     * @returns {Promise<Array<Object>>} - результаты поиска
     */
    async search(query, options = {}) {
        try {
            const limit = options.limit || 10;
            
            // Создаем эмбеддинг для запроса
            const queryEmbedding = await this.createEmbedding(query);
            
            // Выполняем поиск
            const searchResult = await this.milvusClient.search({
                collection_name: this.collectionName,
                vector: queryEmbedding,
                limit,
                output_fields: ['id', 'text', 'metadata']
            });
            
            // Обрабатываем и возвращаем результаты
            return searchResult.results.map(result => {
                let metadata = {};
                try {
                    metadata = JSON.parse(result.metadata);
                } catch (error) {
                    if (this.debug) {
                        console.warn(`Ошибка при парсинге метаданных для ID "${result.id}"`);
                    }
                }
                
                return {
                    id: result.id,
                    text: result.text,
                    score: result.score,
                    ...metadata
                };
            });
        } catch (error) {
            console.error(`Ошибка при поиске: ${error.message}`);
            throw error;
        }
    }

    /**
     * Удаляет коллекцию эмбеддингов
     */
    async dropCollection() {
        try {
            const collections = await this.milvusClient.listCollections();
            const collectionExists = collections.data.some(c => c.name === this.collectionName);
            
            if (!collectionExists) {
                if (this.debug) {
                    console.log(`Коллекция "${this.collectionName}" не существует`);
                }
                return;
            }
            
            if (this.debug) {
                console.log(`Удаление коллекции "${this.collectionName}"...`);
            }
            
            await this.milvusClient.dropCollection({
                collection_name: this.collectionName
            });
            
            if (this.debug) {
                console.log(`Коллекция "${this.collectionName}" успешно удалена`);
            }
        } catch (error) {
            console.error(`Ошибка при удалении коллекции: ${error.message}`);
            throw error;
        }
    }
} 