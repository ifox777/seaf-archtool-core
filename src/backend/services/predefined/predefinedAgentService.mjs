import { CopilotAgent } from './copilotAgent.mjs';
import { SemanticSearchAgent } from './semanticSearchAgent.mjs';

const DEBUG = process.env.VUE_APP_DEBUG === 'true';

function log(...args) {
    if (DEBUG) {
        console.log('[PredefinedAgentService]:', ...args);
    }
}

/**
 * Сервис для управления предопределенными агентами
 */
export class PredefinedAgentService {
    constructor() {
        this.agents = new Map();
        this.registerAgents();
    }

    /**
     * Регистрация всех предопределенных агентов
     * При добавлении нового агента, его нужно зарегистрировать здесь
     */
    registerAgents() {
        try {
            // Регистрируем агент Copilot
            try {
                const copilotAgent = new CopilotAgent();
                this.registerAgent(copilotAgent);
                log('Агент Copilot успешно зарегистрирован');
            } catch (error) {
                console.error('[PredefinedAgentService] Ошибка при регистрации агента Copilot:', error);
                console.warn('[PredefinedAgentService] Приложение продолжит работу без агента Copilot');
            }

            // Регистрируем агент семантического поиска
            try {
                const semanticSearchAgent = new SemanticSearchAgent();
                this.registerAgent(semanticSearchAgent);
                log('Агент семантического поиска успешно зарегистрирован');
            } catch (error) {
                console.error('[PredefinedAgentService] Ошибка при регистрации агента семантического поиска:', error);
                console.warn('[PredefinedAgentService] Приложение продолжит работу без агента семантического поиска');
            }

            // Здесь можно добавить регистрацию других предопределенных агентов
            // this.registerAgent(new AnotherAgent());

            log('Зарегистрированные агенты:', Array.from(this.agents.keys()));
        } catch (error) {
            console.error('[PredefinedAgentService] Критическая ошибка при регистрации агентов:', error);
            console.warn('[PredefinedAgentService] Некоторые агенты могут быть недоступны');
        }
    }

    /**
     * Регистрация агента
     * @param {BasePredefinedAgent} agent - Экземпляр агента
     */
    registerAgent(agent) {
        const name = agent.getName();
        if (this.agents.has(name)) {
            console.warn(`Агент с именем ${name} уже зарегистрирован. Перезаписываем.`);
        }
        this.agents.set(name, agent);
        log(`Агент ${name} зарегистрирован`);
    }

    /**
     * Получить агент по имени
     * @param {string} name - Имя агента
     * @returns {BasePredefinedAgent|null} Экземпляр агента или null, если агент не найден
     */
    getAgent(name) {
        if (!this.agents.has(name)) {
            console.warn(`Агент с именем ${name} не найден`);
            return null;
        }
        return this.agents.get(name);
    }

    /**
     * Получить список всех зарегистрированных агентов
     * @returns {Array<{name: string, description: string}>} Список агентов
     */
    getAgentsList() {
        return Array.from(this.agents.entries()).map(([name, agent]) => ({
            name,
            description: agent.getDescription()
        }));
    }

    /**
     * Создать экземпляр агента
     * @param {string} name - Имя агента
     * @param {Object} config - Конфигурация агента
     * @param {string} sessionId - ID сессии
     * @returns {Promise<Object>} Экземпляр агента
     */
    async createAgent(name, config, sessionId) {
        const agent = this.getAgent(name);
        if (!agent) {
            throw new Error(`Агент с именем ${name} не найден`);
        }

        log(`Создание экземпляра агента ${name} для сессии ${sessionId}`);
        return await agent.createAgent(config, sessionId);
    }

    /**
     * Выполнить запрос к агенту
     * @param {string} name - Имя агента
     * @param {string} query - Запрос пользователя
     * @param {Object} agentInstance - Экземпляр агента
     * @param {Array} messages - История сообщений
     * @param {string} sessionId - ID сессии
     * @param {Function} onThinkingUpdate - Callback-функция для обновления процесса мышления
     * @returns {Promise<string>} Ответ агента
     */
    async executeQuery(name, query, agentInstance, messages, sessionId, onThinkingUpdate = null) {
        const agent = this.getAgent(name);
        if (!agent) {
            throw new Error(`Агент с именем ${name} не найден`);
        }

        log(`Выполнение запроса к агенту ${name} для сессии ${sessionId}`);
        return await agent.executeQuery(query, agentInstance, messages, sessionId, onThinkingUpdate);
    }
}

// Экспортируем синглтон
export const predefinedAgentService = new PredefinedAgentService(); 