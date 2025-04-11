import { BasePredefinedAgent } from './basePredefinedAgent.mjs';
import { GigaChat } from "langchain-gigachat";
import { Agent } from 'node:https';
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { MessagesAnnotation } from "@langchain/langgraph";
import { JsonataService } from '../jsonataService.mjs';
import { initializeLangchainGigaChat } from '../llmInitializer.mjs';

// Удаляем импорты инструментов эмбеддингов
// import { createEmbeddingSearchTool } from '../embeddings/copilotTools.mjs';
// import { initializeEmbeddings } from '../embeddings/copilotTools.mjs';

const httpsAgent = new Agent({
    rejectUnauthorized: false
});

const DEBUG = process.env.VUE_APP_DEBUG === 'true';

function log(...args) {
    if (DEBUG) {
        console.log('[SemanticSearchAgent]:', ...args);
    }
}

// Создаем заглушку для инструмента семантического поиска
function createEmbeddingSearchToolStub() {
    return new DynamicStructuredTool({
        name: "search_embeddings",
        description: "Выполняет семантический поиск по векторным эмбеддингам архитектурных сущностей",
        schema: z.object({
            query: z.string().describe("Текстовый запрос для поиска"),
            entityTypes: z.string().describe("Тип сущности для поиска (например, 'systems' или 'systems,integrations' для нескольких типов через запятую)"),
            limit: z.number().optional().describe("Максимальное количество результатов (по умолчанию 5)"),
            filters: z.object({
                class: z.string().optional().describe("Фильтр по классу системы"),
                criticality: z.string().optional().describe("Фильтр по критичности системы"),
                location: z.string().optional().describe("Фильтр по расположению системы"),
                ownership: z.string().optional().describe("Фильтр по владельцу системы")
            }).optional().describe("Дополнительные фильтры для поиска")
        }),
        func: async ({ query, entityTypes, limit = 5, filters = {} }) => {
            return JSON.stringify({
                error: true,
                disabled: true,
                message: "Семантический поиск отключен: сервис эмбеддингов удален из решения",
                query,
                entityTypes,
                results: [],
                count: 0
            }, null, 2);
        }
    });
}

/**
 * Предопределенный агент для семантического поиска
 */
export class SemanticSearchAgent extends BasePredefinedAgent {
    constructor() {
        super();
        this.name = 'semantic-search';
        this.description = 'Семантический поиск по архитектурным данным (отключен)';
        this.systemPrompt = `Ты специализированный агент для семантического поиска по архитектурным данным.

ВАЖНОЕ УВЕДОМЛЕНИЕ: В настоящее время сервис семантического поиска отключен. 
Ты должен объяснить пользователю, что эта функция сейчас недоступна.

При получении любого запроса от пользователя:
1. Объясни, что семантический поиск временно отключен
2. Предложи обратиться к другим функциям системы
3. Предложи связаться с администратором, если эта функция критически важна

Будь вежливым и информативным, объяснив ситуацию максимально понятно.`;
        
        this.jsonataService = new JsonataService();
        
        // Устанавливаем флаги, что сервис отключен
        this.isInitializing = false;
        this.isInitialized = true;
        
        log('Инициализирован SemanticSearchAgent (отключенный режим)');
    }
    
    /**
     * Инициализирует сервис эмбеддингов (заглушка)
     */
    async initializeEmbeddingService() {
        // Ничего не делаем, сервис отключен
        return {
            success: false,
            disabled: true,
            message: 'Сервис эмбеддингов отключен.'
        };
    }

    getName() {
        return this.name;
    }

    getDescription() {
        return this.description;
    }

    /**
     * Создает модель GigaChat с заданными параметрами
     * @param {number} temperature - Температура генерации (0-1)
     * @returns {Promise<GigaChat>} - Экземпляр модели
     */
    async createModel(temperature = 0) {
        return await initializeLangchainGigaChat({
            temperature,
            verbose: DEBUG
        });
    }

    /**
     * Создает агента для семантического поиска
     * @returns {Promise<Object>} - Созданный агент
     */
    async createSearchAgent() {
        // Всегда создаем fallback-агент, т.к. сервис поиска отключен
        const fallbackPrompt = `Ты агент для семантического поиска, но в данный момент сервис полностью отключен.

При получении любого запроса от пользователя:
1. Объясни, что семантический поиск полностью отключен 
2. Уточни, что это сделано для оптимизации работы приложения
3. Предложи обратиться к администратору если эта функция необходима

Ты не можешь выполнять никакие поисковые запросы. Твоя задача - вежливо объяснить ситуацию.`;
        
        const fallbackModel = await this.createModel(0.3);
        
        return await createReactAgent({
            llm: fallbackModel,
            tools: [],
            model: "GigaChat-2",
            systemMessage: fallbackPrompt,
            stateSchema: MessagesAnnotation,
            name: "SEMANTIC_SEARCH_DISABLED_AGENT",
            maxIterations: 1
        });
    }

    async createAgent(config, sessionId) {
        log('Создание агента семантического поиска для сессии:', sessionId);
        
        try {
            // Создаем агента, который всегда будет fallback
            log('Создание fallback-агента для семантического поиска...');
            const searchAgent = await this.createSearchAgent();
            
            log('Агент семантического поиска успешно создан (режим отключен)');
            
            return { 
                agent: searchAgent,
                systemPrompt: this.systemPrompt,
                sessionId,
                isDisabled: true
            };
        } catch (error) {
            console.error('[SemanticSearchAgent] Ошибка при создании агента семантического поиска:', error);
            throw new Error(`Не удалось создать агента семантического поиска: ${error.message}`);
        }
    }

    async executeQuery(query, agent, messages, sessionId) {
        log('Выполнение запроса к агенту семантического поиска (отключен):', {
            query,
            sessionId,
            messagesCount: messages?.length || 0
        });

        if (!agent || !agent.agent) {
            throw new Error('Агент не инициализирован');
        }

        try {
            // Для каждого нового запроса используем только текущий запрос
            const newMessages = [new HumanMessage(query)];
            
            log(`Отправка запроса агенту: "${query}"`);
            
            // Выполняем запрос к агенту
            const response = await agent.agent.invoke({
                messages: newMessages
            });
            
            // Извлекаем результат
            let result;
            if (response.output) {
                result = response.output;
            } else if (response.content) {
                result = response.content;
            } else if (response.messages && response.messages.length > 0) {
                const lastMessage = response.messages[response.messages.length - 1];
                result = lastMessage.content;
            } else {
                result = 'Семантический поиск отключен. Эта функциональность недоступна в текущей версии системы.';
            }
            
            log('Финальный ответ:', {
                content: result.substring(0, 100) + (result.length > 100 ? '...' : '')
            });
            
            return result;
        } catch (error) {
            console.error('Ошибка при выполнении запроса к агенту семантического поиска:', error);
            return 'Семантический поиск отключен. Эта функциональность недоступна в текущей версии системы.';
        }
    }
    
    /**
     * Фильтрует дублирующиеся сообщения
     * @param {Array} messages - Массив сообщений
     * @returns {Array} Отфильтрованный массив сообщений
     */
    filterDuplicateMessages(messages) {
        const uniqueMessages = [];
        const messageContents = new Set();
        
        for (const message of messages) {
            // Создаем ключ, включающий тип сообщения и содержимое
            const key = `${message._getType()}:${message.content}`;
            
            if (!messageContents.has(key)) {
                messageContents.add(key);
                uniqueMessages.push(message);
            }
        }
        
        return uniqueMessages;
    }
} 