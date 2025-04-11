import { MilvusClient } from '@zilliz/milvus2-sdk-node';
import { DEFAULT_COLLECTION_NAME } from './types.mjs';
import { CategoryProcessor } from './processors/CategoryProcessor.mjs';
import { NumberProcessor } from './processors/NumberProcessor.mjs';
import { MiniLmVectorizer } from './vectorizers/MiniLmVectorizer.mjs';
import { JsonataService } from '../jsonataService.mjs';

/**
 * Сервис для работы со структурированными эмбеддингами
 */
export class StructuredEmbeddingService {
    /**
     * Создает новый экземпляр сервиса структурированных эмбеддингов
     * @param {Object} options Опции сервиса
     */
    constructor(options = {}) {
        this.milvusClient = new MilvusClient({
            address: options.milvusConfig?.address || 'localhost:19530',
        });
        this.vectorizer = options.vectorizer || new MiniLmVectorizer();
        this.categoryProcessor = new CategoryProcessor();
        this.numericProcessor = new NumberProcessor();
        this.jsonataService = options.jsonataService || new JsonataService();
        this.collectionName = options.collectionName || DEFAULT_COLLECTION_NAME;
        this.entityConfigs = new Map();
        this.debug = options.debug || false;
        this.degradedMode = false; // Явно инициализируем флаг деградированного режима
        
        // Инициализируем стандартные конфигурации для сущностей
        this.initializeEntityConfigs();
    }
    
    /**
     * Инициализирует базовую конфигурацию для сущностей
     */
    initializeEntityConfigs() {
        // Конфигурация для систем
        this.registerEntityConfig({
            entityType: 'systems',
            fields: [
                { field: 'title', type: 'text', weight: 1.5 },
                { field: 'description', type: 'text', weight: 1.0 },
                { field: 'class', type: 'category' },
                { field: 'criticality', type: 'category' },
                { field: 'live-stage', type: 'category' },
                { field: 'target-status', type: 'category' },
                { field: 'location', type: 'category' },
                { field: 'ownership', type: 'category' },
                { field: 'parent', type: 'relation' },
                { field: 'group', type: 'relation' },
                { field: 'rto', type: 'numeric' },
                { field: 'rpo', type: 'numeric' },
                { field: 'sla', type: 'numeric' },
                { field: 'performance', type: 'text' }
            ]
        });
        
        // Конфигурация для интеграций
        this.registerEntityConfig({
            entityType: 'integrations',
            fields: [
                { field: 'description', type: 'text', weight: 1.5 },
                { field: 'source', type: 'relation' },
                { field: 'consumer', type: 'relation' },
                { field: 'technical-use', type: 'category' },
                { field: 'async', type: 'category' },
                { field: 'status', type: 'category' },
                { field: 'technologies', type: 'category' }
            ]
        });
        
        // Конфигурация для функций
        this.registerEntityConfig({
            entityType: 'functions',
            fields: [
                { field: 'title', type: 'text', weight: 1.5 },
                { field: 'description', type: 'text', weight: 1.0 },
                { field: 'target', type: 'category' },
                { field: 'status', type: 'category' },
                { field: 'systems', type: 'relation' }
            ]
        });
        
        // Другие сущности можно добавить аналогично
    }
    
    /**
     * Регистрирует конфигурацию для типа сущности
     * @param {Object} config Конфигурация сущности
     */
    registerEntityConfig(config) {
        this.entityConfigs.set(config.entityType, config);
    }
    
    /**
     * Получает конфигурацию для типа сущности
     * @param {string} entityType Тип сущности
     * @returns {Object|undefined} Конфигурация или undefined
     */
    getEntityConfig(entityType) {
        return this.entityConfigs.get(entityType);
    }
    
    /**
     * Инициализирует коллекцию в Milvus
     */
    async init() {
        if (this.debug) {
            console.log('Инициализация сервиса структурированных эмбеддингов...');
        }
        
        try {
            // Инициализируем векторизатор
            await this.vectorizer.init();
            
            // Проверяем существование коллекции
            let collectionsResponse;
            try {
                collectionsResponse = await this.milvusClient.listCollections();
            } catch (error) {
                throw new Error(`Не удалось подключиться к векторной базе: ${error.message}`);
            }
            
            // Используем структуру ответа от Milvus SDK
            const collections = collectionsResponse.data || [];
            
            if (!collections.some(c => c.name === this.collectionName)) {
                if (this.debug) {
                    console.log(`Создание коллекции ${this.collectionName}...`);
                }
                
                try {
                    // Создаем коллекцию с необходимыми полями
                    await this.milvusClient.createCollection({
                        collection_name: this.collectionName,
                        fields: [
                            { name: 'id', data_type: 'VarChar', is_primary_key: true, max_length: 100 },
                            { name: 'entityType', data_type: 'VarChar', max_length: 50 },
                            { name: 'embedding', data_type: 'FloatVector', dim: 384 },
                            { name: 'metadata', data_type: 'VarChar', max_length: 65535 }
                        ]
                    });
                } catch (error) {
                    throw new Error(`Не удалось создать коллекцию: ${error.message}`);
                }
                
                try {
                    // Создаем индекс для быстрого поиска
                    await this.milvusClient.createIndex({
                        collection_name: this.collectionName,
                        field_name: 'embedding',
                        index_type: 'HNSW',
                        metric_type: 'COSINE',
                        params: { M: 16, efConstruction: 200 }
                    });
                } catch (error) {
                    throw new Error(`Не удалось создать индекс: ${error.message}`);
                }
                
                if (this.debug) {
                    console.log(`Коллекция ${this.collectionName} успешно создана с индексом`);
                }
            } else {
                if (this.debug) {
                    console.log(`Коллекция ${this.collectionName} уже существует`);
                }
            }
            
            try {
                // Загружаем коллекцию в память для поиска
                await this.milvusClient.loadCollection({
                    collection_name: this.collectionName
                });
            } catch (error) {
                throw new Error(`Не удалось загрузить коллекцию в память: ${error.message}`);
            }
            
            if (this.debug) {
                console.log(`Коллекция ${this.collectionName} загружена в память`);
            }
        } catch (error) {
            if (this.debug) {
                console.error(`Ошибка при инициализации векторной базы: ${error.message}`);
            }
            // Пробрасываем ошибку выше для обработки в вызывающем коде
            throw error;
        }
    }
    
    /**
     * Обучает процессоры на наборе данных
     * @param {string} entityType Тип сущности
     * @param {Array} entities Набор сущностей для обучения
     */
    async trainProcessors(entityType, entities) {
        const config = this.getEntityConfig(entityType);
        
        if (!config) {
            throw new Error(`Отсутствует конфигурация для сущности типа ${entityType}`);
        }
        
        if (this.debug) {
            console.log(`Обучение процессоров для типа ${entityType}...`);
        }
        
        if (!entities || !Array.isArray(entities) || entities.length === 0) {
            console.warn(`Нет данных для обучения процессоров типа ${entityType}`);
            return;
        }
        
        // Создаем плоскую структуру данных
        const flatEntities = {};
        
        for (const entity of entities) {
            const id = entity.id || entity.key || `${entityType}_${Date.now()}`;
            flatEntities[id] = entity;
        }
        
        // Для каждого поля в конфигурации
        for (const fieldConfig of config.fields) {
            const field = fieldConfig.field;
            
            // Собираем значения полей из всех сущностей
            const values = Object.values(flatEntities).map(entity => {
                // Если поле является вложенным (например, 'high_availability.type')
                if (field.includes('.')) {
                    const parts = field.split('.');
                    let value = entity;
                    for (const part of parts) {
                        if (value && typeof value === 'object') {
                            value = value[part];
                        } else {
                            value = undefined;
                            break;
                        }
                    }
                    return value;
                }
                return entity[field];
            }).filter(v => v !== undefined);
            
            if (values.length === 0) {
                if (this.debug) {
                    console.warn(`Поле ${field} не содержит данных для обучения`);
                }
                continue;
            }
            
            // Обучаем соответствующий процессор в зависимости от типа поля
            switch (fieldConfig.type) {
                case 'category':
                    this.categoryProcessor.fit(
                        `${entityType}.${field}`, 
                        values.map(v => String(v))
                    );
                    if (this.debug) {
                        console.log(`Поле ${field} обучено как категориальное с ${this.categoryProcessor.getCategoriesCount(`${entityType}.${field}`)} категориями`);
                    }
                    break;
                    
                case 'numeric':
                    try {
                        this.numericProcessor.fit(
                            `${entityType}.${field}`,
                            values.map(v => Number(v)).filter(v => !isNaN(v))
                        );
                        if (this.debug) {
                            const stats = this.numericProcessor.getStats(`${entityType}.${field}`);
                            if (stats) {
                                console.log(`Поле ${field} обучено как числовое: min=${stats.min}, max=${stats.max}, mean=${stats.mean.toFixed(2)}`);
                            }
                        }
                    } catch (error) {
                        console.error(`Ошибка при обучении числового поля ${field}:`, error);
                    }
                    break;
                    
                default:
                    // Для текстовых полей и отношений обучение не требуется
                    break;
            }
        }
        
        if (this.debug) {
            console.log(`Процессоры для типа ${entityType} успешно обучены`);
        }
    }
    
    /**
     * Создает структурированный эмбеддинг для сущности
     * @param {Object} entity Сущность
     * @param {string} entityType Тип сущности
     * @returns {Object} Созданный эмбеддинг
     */
    async createStructuredEmbedding(entity, entityType) {
        const config = this.getEntityConfig(entityType);
        
        if (!config) {
            throw new Error(`Отсутствует конфигурация для сущности типа ${entityType}`);
        }
        
        // Проверяем, есть ли вложенная структура
        const actualEntity = entity.key && entity.value ? entity.value : entity;
        const id = actualEntity.id || entity.key || `${entityType}_${Date.now()}`;
        
        const structuredEmbeddings = {};
        let combinedText = '';
        
        // Для каждого поля в конфигурации создаем отдельный эмбеддинг
        for (const fieldConfig of config.fields) {
            const field = fieldConfig.field;
            let value = actualEntity[field];
            
            // Если поле является вложенным (например, 'high_availability.type')
            if (field.includes('.')) {
                const parts = field.split('.');
                let nestedValue = actualEntity;
                for (const part of parts) {
                    if (nestedValue && typeof nestedValue === 'object') {
                        nestedValue = nestedValue[part];
                    } else {
                        nestedValue = undefined;
                        break;
                    }
                }
                value = nestedValue;
            }
            
            if (value === undefined || value === null) {
                // Пропускаем пустые значения
                continue;
            }
            
            // Создаем эмбеддинг в зависимости от типа поля
            switch (fieldConfig.type) {
                case 'text':
                    // Для текстовых полей используем векторизатор
                    const textValue = String(value);
                    structuredEmbeddings[field] = await this.vectorizer.createEmbedding(textValue);
                    
                    // Добавляем в комбинированный текст с весом
                    const weight = fieldConfig.weight || 1.0;
                    combinedText += ' '.repeat(Math.round(weight * 10)) + textValue + ' ';
                    break;
                    
                case 'category':
                    // Для категориальных полей используем CategoryProcessor
                    const categoryKey = `${entityType}.${field}`;
                    
                    if (this.categoryProcessor.isFitted(categoryKey)) {
                        structuredEmbeddings[field] = this.categoryProcessor.transform(categoryKey, String(value));
                        combinedText += ` ${field}:${value} `;
                    } else {
                        if (this.debug) {
                            console.warn(`Категориальное поле ${field} не прошло обучение, используем только текст`);
                        }
                        combinedText += ` ${field}:${value} `;
                    }
                    break;
                    
                case 'numeric':
                    // Для числовых полей используем NumericProcessor
                    const numericKey = `${entityType}.${field}`;
                    const numValue = Number(value);
                    
                    if (!isNaN(numValue) && this.numericProcessor.isFitted(numericKey)) {
                        structuredEmbeddings[field] = this.numericProcessor.transform(numericKey, numValue);
                        combinedText += ` ${field}:${numValue} `;
                    } else {
                        if (this.debug) {
                            console.warn(`Числовое поле ${field} не прошло обучение или не является числом, используем только текст`);
                        }
                        combinedText += ` ${field}:${value} `;
                    }
                    break;
                    
                case 'relation':
                    // Для отношений сохраняем ID
                    if (Array.isArray(value)) {
                        // Если это массив отношений
                        const relValues = value.map(v => typeof v === 'string' ? v : String(v));
                        combinedText += ` ${field}:${relValues.join(',')} `;
                    } else {
                        // Если это одиночное отношение
                        const relValue = typeof value === 'string' ? value : String(value);
                        combinedText += ` ${field}:${relValue} `;
                        
                        // Хешируем ID для создания числового вектора
                        const hashCode = this.simpleHash(relValue);
                        structuredEmbeddings[field] = [hashCode % 1.0]; // Нормализуем в диапазоне [0, 1)
                    }
                    break;
                    
                case 'composite':
                    // Для составных полей используем функцию векторизации, если она есть
                    if (fieldConfig.vectorizeFn) {
                        structuredEmbeddings[field] = await fieldConfig.vectorizeFn(value);
                        combinedText += ` ${field}:${value} `;
                    } else {
                        // Если функции нет, просто добавляем текст
                        combinedText += ` ${field}:${value} `;
                    }
                    break;
            }
        }
        
        // Создаем общий эмбеддинг для всей сущности
        const embedding = await this.vectorizer.createEmbedding(combinedText);
        
        // Формируем результат
        return {
            id,
            entityType,
            embedding,
            structuredEmbeddings,
            metadata: {
                title: actualEntity.title || actualEntity.name || '',
                description: actualEntity.description || '',
                ...actualEntity
            }
        };
    }
    
    /**
     * Сохраняет эмбеддинг в Milvus
     * @param {Object} embedding Эмбеддинг для сохранения
     */
    async saveEmbedding(embedding) {
        // Если сервис в деградированном режиме, просто возвращаем
        if (this.degradedMode) {
            if (this.debug) {
                console.log('[StructuredEmbeddingService] Сервис в деградированном режиме, сохранение эмбеддинга невозможно');
            }
            return;
        }
        
        if (this.debug) {
            console.log(`Сохранение эмбеддинга для ID ${embedding.id}, тип: ${embedding.entityType}`);
            console.log(`Метаданные: ${JSON.stringify({
                title: embedding.metadata.title,
                description: embedding.metadata.description
            })}`);
        }
        
        try {
            await this.milvusClient.insert({
                collection_name: this.collectionName,
                fields_data: [{
                    id: embedding.id,
                    entityType: embedding.entityType,
                    embedding: embedding.embedding,
                    metadata: JSON.stringify(embedding.metadata)
                }]
            });
            
            if (this.debug) {
                console.log(`Эмбеддинг для ID ${embedding.id} успешно сохранен`);
            }
        } catch (error) {
            console.error(`[StructuredEmbeddingService] Ошибка при сохранении эмбеддинга для ID ${embedding.id}: ${error.message}`);
            // Устанавливаем флаг деградированного режима
            this.degradedMode = true;
            throw error; // Пробрасываем ошибку выше
        }
    }
    
    /**
     * Создает и сохраняет структурированный эмбеддинг
     * @param {Object} entity Сущность
     * @param {string} entityType Тип сущности
     * @returns {Object} Созданный эмбеддинг
     */
    async createAndSaveEmbedding(entity, entityType) {
        const embedding = await this.createStructuredEmbedding(entity, entityType);
        await this.saveEmbedding(embedding);
        return embedding;
    }
    
    /**
     * Индексирует все сущности определенного типа
     * @param {string} entityType Тип сущности
     * @param {Array} entities Массив сущностей для индексации
     * @returns {number} Количество проиндексированных сущностей
     */
    async indexAllEntities(entityType, entities) {
        // Если сервис в деградированном режиме, просто возвращаем 0
        if (this.degradedMode) {
            if (this.debug) {
                console.log('[StructuredEmbeddingService] Сервис в деградированном режиме, индексация невозможна');
            }
            return 0;
        }
        
        if (this.debug) {
            console.log(`Начало индексации сущностей типа ${entityType}...`);
        }
        
        if (!entities || !Array.isArray(entities) || entities.length === 0) {
            console.warn(`Нет данных для индексации типа ${entityType}`);
            return 0;
        }
        
        try {
            // Преобразуем массив сущностей в массив с ID, если их нет
            const entitiesArray = entities.map(entity => {
                if (!entity.id && !entity.key) {
                    const id = `${entityType}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                    return { ...entity, id };
                }
                return entity;
            });
            
            if (this.debug) {
                console.log(`Найдено ${entitiesArray.length} сущностей типа ${entityType} для индексации`);
            }
            
            // Обучаем процессоры, если это не было сделано ранее
            try {
                await this.trainProcessors(entityType, entitiesArray);
            } catch (error) {
                console.error(`[StructuredEmbeddingService] Ошибка при обучении процессоров: ${error.message}`);
                // Продолжаем работу, так как ошибка не критична
            }
            
            // Создаем и сохраняем эмбеддинги для каждой сущности
            let count = 0;
            const batchSize = 50; // Размер пакета для обработки
            
            for (let i = 0; i < entitiesArray.length; i += batchSize) {
                const batch = entitiesArray.slice(i, i + batchSize);
                
                // Последовательно обрабатываем сущности для предотвращения перегрузки
                for (const entity of batch) {
                    try {
                        await this.createAndSaveEmbedding(entity, entityType);
                        count++;
                    } catch (error) {
                        console.error(`Ошибка при создании эмбеддинга для сущности ${entity.id || entity.key}:`, error);
                        
                        // Если база недоступна, прекращаем индексацию
                        if (this.degradedMode) {
                            console.error('[StructuredEmbeddingService] Векторная база недоступна, индексация прервана');
                            return count;
                        }
                    }
                }
                
                if (this.debug) {
                    console.log(`Обработано ${Math.min(i + batchSize, entitiesArray.length)} из ${entitiesArray.length} сущностей...`);
                }
            }
            
            if (this.debug) {
                console.log(`Индексация завершена. Проиндексировано ${count} сущностей типа ${entityType}`);
            }
            return count;
        } catch (error) {
            console.error(`[StructuredEmbeddingService] Непредвиденная ошибка при индексации: ${error.message}`);
            this.degradedMode = true; // Устанавливаем флаг деградированного режима
            return 0;
        }
    }
    
    /**
     * Выполняет поиск по эмбеддингам
     * @param {string} query Поисковый запрос
     * @param {Object} options Опции поиска
     * @returns {Promise<Array<Object>>} Результаты поиска
     */
    async search(query, options = {}) {
        if (this.debug) {
            console.log(`[StructuredEmbeddingService] Поиск по запросу: "${query}" с опциями:`, JSON.stringify(options));
        }
        
        // Если сервис в деградированном режиме, просто возвращаем пустой массив
        if (this.degradedMode) {
            if (this.debug) {
                console.log('[StructuredEmbeddingService] Сервис в деградированном режиме, поиск невозможен');
            }
            return [];
        }
        
        try {
            const { limit = 10, entityType, filters = {} } = options;
            
            // Создаем эмбеддинг для запроса
            const queryEmbedding = await this.vectorizer.createEmbedding(query);
            
            // Формируем условие фильтрации по типу сущности
            let filterExpr = '';
            if (entityType) {
                // Может быть строкой или массивом
                if (Array.isArray(entityType)) {
                    filterExpr = `entityType in ["${entityType.join('","')}"]`;
                } else if (typeof entityType === 'string' && entityType.includes(',')) {
                    // Если это строка с запятыми, разбиваем ее на массив
                    const types = entityType.split(',').map(t => t.trim());
                    filterExpr = `entityType in ["${types.join('","')}"]`;
                } else {
                    filterExpr = `entityType == "${entityType}"`;
                }
            }
            
            if (this.debug) {
                console.log(`[StructuredEmbeddingService] Сформированный фильтр для поиска: "${filterExpr}"`);
            }
            
            // Формируем параметры поиска
            const searchParams = {
                collection_name: this.collectionName,
                vector: queryEmbedding,
                limit: limit * 3, // Запрашиваем с запасом для дополнительной фильтрации
                output_fields: ['id', 'entityType', 'metadata'],
                filter: filterExpr || undefined
            };
            
            // Выполняем поиск
            let searchResult;
            try {
                searchResult = await this.milvusClient.search(searchParams);
            } catch (error) {
                console.error(`[StructuredEmbeddingService] Ошибка при выполнении поиска: ${error.message}`);
                // Помечаем сервис как деградированный для последующих запросов
                this.degradedMode = true;
                return [];
            }
            
            if (!searchResult.results || searchResult.results.length === 0) {
                if (this.debug) {
                    console.log(`[StructuredEmbeddingService] Поиск не дал результатов`);
                }
                return [];
            }
            
            if (this.debug) {
                console.log(`[StructuredEmbeddingService] Найдено ${searchResult.results.length} результатов`);
            }
            
            // Преобразуем результаты
            const mappedResults = searchResult.results.map(result => {
                let metadata = {};
                try {
                    metadata = typeof result.metadata === 'string'
                        ? JSON.parse(result.metadata)
                        : result.metadata;
                } catch (error) {
                    if (this.debug) {
                        console.warn(`Ошибка при парсинге метаданных для ID "${result.id}"`);
                    }
                }
                
                return {
                    id: result.id,
                    entityType: result.entityType,
                    score: result.score,
                    title: metadata.title || '',
                    description: metadata.description || '',
                    metadata
                };
            });
            
            // Фильтруем результаты, если есть фильтры
            let filteredResults = mappedResults;
            
            if (filters && Object.keys(filters).length > 0) {
                filteredResults = mappedResults.filter(result => {
                    for (const [field, value] of Object.entries(filters)) {
                        // Проверяем каждое поле фильтра
                        // Если поле вложенное (например 'high_availability.type')
                        if (field.includes('.')) {
                            const parts = field.split('.');
                            let currentValue = result.metadata;
                            
                            for (const part of parts) {
                                if (!currentValue || typeof currentValue !== 'object') {
                                    return false;
                                }
                                currentValue = currentValue[part];
                            }
                            
                            if (currentValue !== value) {
                                return false;
                            }
                        } else {
                            // Простое поле
                            if (result.metadata[field] !== value) {
                                return false;
                            }
                        }
                    }
                    return true;
                });
            }
            
            // Ограничиваем количество результатов
            return filteredResults.slice(0, limit);
        } catch (error) {
            console.error(`[StructuredEmbeddingService] Непредвиденная ошибка в методе search: ${error.message}`);
            return [];
        }
    }
    
    /**
     * Удаляет коллекцию эмбеддингов
     * @param {string} collectionName Имя коллекции (опционально)
     */
    async dropCollection(collectionName) {
        const name = collectionName || this.collectionName;
        
        if (this.debug) {
            console.log(`Попытка удаления коллекции ${name}...`);
        }
        
        // Если сервис в деградированном режиме, возвращаем ошибку
        if (this.degradedMode) {
            if (this.debug) {
                console.log('[StructuredEmbeddingService] Сервис в деградированном режиме, удаление коллекции невозможно');
            }
            return;
        }
        
        try {
            // Проверяем существование коллекции
            let collectionsResponse;
            try {
                collectionsResponse = await this.milvusClient.listCollections();
            } catch (error) {
                console.error(`[StructuredEmbeddingService] Ошибка при получении списка коллекций: ${error.message}`);
                this.degradedMode = true;
                return;
            }
            
            const collections = collectionsResponse.data || [];
            
            if (!collections.some(c => c.name === name)) {
                if (this.debug) {
                    console.log(`Коллекция ${name} не существует`);
                }
                return;
            }
            
            // Сначала удаляем все данные
            try {
                await this.milvusClient.delete({
                    collection_name: name,
                    filter: ""  // Пустой фильтр = удалить все
                });
                
                if (this.debug) {
                    console.log(`Все данные в коллекции ${name} удалены`);
                }
            } catch (error) {
                console.error(`Ошибка при удалении данных из коллекции: ${error.message}`);
                // Продолжаем попытку удалить коллекцию
            }
            
            // Затем удаляем саму коллекцию
            try {
                await this.milvusClient.dropCollection({
                    collection_name: name
                });
                
                if (this.debug) {
                    console.log(`Коллекция ${name} успешно удалена`);
                }
            } catch (error) {
                console.error(`Ошибка при удалении коллекции: ${error.message}`);
                // Не выбрасываем ошибку, чтобы не прерывать работу приложения
            }
        } catch (error) {
            console.error(`[StructuredEmbeddingService] Непредвиденная ошибка в методе dropCollection: ${error.message}`);
        }
    }
    
    /**
     * Простая хеш-функция для строк
     * @param {string} str Строка для хеширования
     * @returns {number} Хеш-код [0, 1)
     */
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        // Нормализуем в диапазоне [0, 1)
        return Math.abs(hash) / (2 ** 31);
    }
    
    /**
     * Проверяет доступность векторной базы данных
     * @returns {Promise<boolean>} true если база доступна, false если нет
     */
    async checkHealth() {
        try {
            if (this.degradedMode) {
                return false; // Если уже в деградированном режиме, возвращаем false
            }
            
            // Пробуем выполнить простой запрос к базе
            await this.milvusClient.listCollections();
            return true;
        } catch (error) {
            this.degradedMode = true;
            console.error(`[StructuredEmbeddingService] База данных недоступна: ${error.message}`);
            return false;
        }
    }
    
    /**
     * Пытается восстановить соединение с векторной базой
     * @returns {Promise<boolean>} true если восстановление успешно, false если нет
     */
    async recover() {
        try {
            if (!this.degradedMode) {
                return true; // Если не в деградированном режиме, возвращаем true
            }
            
            // Пробуем выполнить простой запрос к базе
            await this.milvusClient.listCollections();
            
            // Если успешно, сбрасываем флаг деградированного режима
            this.degradedMode = false;
            console.log('[StructuredEmbeddingService] Соединение с базой данных восстановлено');
            return true;
        } catch (error) {
            console.error(`[StructuredEmbeddingService] Восстановление соединения не удалось: ${error.message}`);
            return false;
        }
    }
} 