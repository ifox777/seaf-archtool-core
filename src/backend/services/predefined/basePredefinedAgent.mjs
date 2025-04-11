/**
 * Базовый класс для предопределенных агентов
 * Все предопределенные агенты должны наследоваться от этого класса
 */
export class BasePredefinedAgent {
    constructor() {
        if (this.constructor === BasePredefinedAgent) {
            throw new Error('BasePredefinedAgent не может быть инстанцирован напрямую');
        }
    }

    /**
     * Получить имя агента
     * @returns {string} Имя агента
     */
    getName() {
        throw new Error('Метод getName должен быть реализован в дочернем классе');
    }

    /**
     * Получить описание агента
     * @returns {string} Описание агента
     */
    getDescription() {
        throw new Error('Метод getDescription должен быть реализован в дочернем классе');
    }

    /**
     * Создать экземпляр агента
     * @param {Object} config - Конфигурация агента
     * @param {string} sessionId - ID сессии
     * @returns {Promise<Object>} Экземпляр агента
     */
    async createAgent(config, sessionId) {
        throw new Error('Метод createAgent должен быть реализован в дочернем классе');
    }

    /**
     * Выполнить запрос к агенту
     * @param {string} query - Запрос пользователя
     * @param {Object} agent - Экземпляр агента
     * @param {Array} messages - История сообщений
     * @param {string} sessionId - ID сессии
     * @returns {Promise<string>} Ответ агента
     */
    async executeQuery(query, agent, messages, sessionId) {
        throw new Error('Метод executeQuery должен быть реализован в дочернем классе');
    }
} 