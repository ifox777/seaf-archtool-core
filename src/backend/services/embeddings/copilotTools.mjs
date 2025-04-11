/**
 * Заглушки для инструментов эмбеддингов
 * Сервис полностью отключен для повышения совместимости
 */

/**
 * Заглушка: Инициализирует сервис эмбеддингов
 * @returns {Promise<object>} - результат инициализации
 */
export async function initializeEmbeddings() {
    console.warn('Сервис эмбеддингов отключен: Функции семантического поиска недоступны');
    
    return {
        success: false,
        disabled: true,
        message: 'Сервис эмбеддингов отключен для повышения совместимости'
    };
}

/**
 * Заглушка: Создает инструмент для семантического поиска
 * @returns {object} - заглушка инструмента
 */
export function createEmbeddingSearchTool() {
    return {
        name: "search_embeddings",
        description: "Семантический поиск отключен",
        invoke: async () => {
            return {
                error: true,
                disabled: true,
                message: "Семантический поиск отключен: сервис эмбеддингов удалён из решения",
                results: []
            };
        }
    };
}

/**
 * Заглушка: Создает инструмент для индексации сущностей
 * @returns {object} - заглушка инструмента
 */
export function createEmbeddingIndexTool() {
    return {
        name: "index_entity_embeddings",
        description: "Индексация отключена",
        invoke: async () => {
            return {
                error: true,
                disabled: true,
                message: "Индексация отключена: сервис эмбеддингов удалён из решения",
                success: false
            };
        }
    };
}

/**
 * Заглушка: Создает инструмент для обучения процессоров
 * @returns {object} - заглушка инструмента
 */
export function createEmbeddingTrainTool() {
    return {
        name: "train_entity_processors",
        description: "Обучение процессоров отключено",
        invoke: async () => {
            return {
                error: true,
                disabled: true,
                message: "Обучение процессоров отключено: сервис эмбеддингов удалён из решения",
                success: false
            };
        }
    };
}

/**
 * Заглушка: Индексирует все сущности определенного типа
 * @returns {Promise<object>} - результат индексирования
 */
export async function indexEntities() {
    return {
        success: false,
        disabled: true,
        message: "Индексация отключена: сервис эмбеддингов удалён из решения"
    };
}

/**
 * Заглушка: Выполняет поиск по эмбеддингам
 * @returns {Promise<object>} - результаты поиска
 */
export async function searchEmbeddings() {
    return {
        success: false,
        disabled: true,
        message: "Поиск отключен: сервис эмбеддингов удалён из решения",
        results: []
    };
}

/**
 * Заглушка: Сбрасывает коллекцию эмбеддингов
 * @returns {Promise<object>} - результат сброса
 */
export async function resetEmbeddings() {
    return {
        success: false,
        disabled: true,
        message: "Сброс коллекции отключен: сервис эмбеддингов удалён из решения"
    };
} 