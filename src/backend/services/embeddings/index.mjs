/**
 * Заглушки для сервиса эмбеддингов (отключен)
 */

/**
 * Заглушка для создания сервиса эмбеддингов
 * @returns {Object} - заглушка сервиса
 */
export function createStructuredEmbeddingService() {
    console.warn('Сервис эмбеддингов отключен. Возвращаем заглушку.');
    
    return {
        degradedMode: true,
        disabled: true,
        init: async () => Promise.resolve(),
        search: async () => [],
        indexAllEntities: async () => 0,
        trainProcessors: async () => {},
        dropCollection: async () => {},
        indexEntity: async () => {}
    };
}

// Заглушки для прочих экспортов
export class StructuredEmbeddingService {
    constructor() {
        console.warn('Класс StructuredEmbeddingService отключен');
        this.disabled = true;
    }
}

export class CategoryProcessor {
    constructor() {
        console.warn('Класс CategoryProcessor отключен');
        this.disabled = true;
    }
}

export class NumberProcessor {
    constructor() {
        console.warn('Класс NumberProcessor отключен');
        this.disabled = true;
    }
}

export class MiniLmVectorizer {
    constructor() {
        console.warn('Класс MiniLmVectorizer отключен');
        this.disabled = true;
    }
}

export const DEFAULT_COLLECTION_NAME = 'embeddings_collection'; 