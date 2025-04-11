import { BasePredefinedAgent } from './basePredefinedAgent.mjs';
import { GigaChat } from "langchain-gigachat";
import { Agent } from 'node:https';
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { MessagesAnnotation } from "@langchain/langgraph";
import { StateGraph, START } from "@langchain/langgraph";
import { MemorySaver, InMemoryStore } from "@langchain/langgraph";
import { JsonataService } from '../jsonataService.mjs';
import { initializeLangchainGigaChat } from '../llmInitializer.mjs';

// Удаляем импорты инструментов эмбеддингов
// import { createEmbeddingSearchTool, createEmbeddingIndexTool, createEmbeddingTrainTool, initializeEmbeddings } from '../embeddings/copilotTools.mjs';

const httpsAgent = new Agent({
    rejectUnauthorized: false
});

const DEBUG = process.env.VUE_APP_DEBUG === 'true';

const SESSION_SUMMARY_THRESHOLD = 8000; // Порог для суммаризации (символов)
const RECENT_MESSAGES_COUNT = 10; // Количество последних сообщений для сохранения
const SUMMARY_CLEANUP_INTERVAL = 3600000; // Интервал очистки суммаризаций (1 час)
const SUMMARY_MAX_INACTIVE_TIME = 24 * 3600 * 1000; // Максимальное время неактивности (24 часа)

function log(...args) {
    if (DEBUG) {
        console.log('[CopilotAgent]:', ...args);
    }
}

// Заглушки для инструментов эмбеддингов
function createEmbeddingSearchToolStub() {
    return new DynamicStructuredTool({
        name: "search_embeddings",
        description: "Выполняет семантический поиск по векторным эмбеддингам архитектурных сущностей",
        schema: z.object({
            query: z.string().describe("Текстовый запрос для поиска"),
            entityTypes: z.string().describe("Тип сущности для поиска (например, 'systems' или 'integrations')"),
            limit: z.number().optional().describe("Максимальное количество результатов (по умолчанию 5)"),
            filters: z.object({}).optional().describe("Дополнительные фильтры для поиска")
        }),
        func: async ({ query }) => {
            return JSON.stringify({
                error: true,
                disabled: true,
                message: "Семантический поиск отключен: сервис эмбеддингов удалён из решения",
                results: []
            }, null, 2);
        }
    });
}

function createEmbeddingIndexToolStub() {
    return new DynamicStructuredTool({
        name: "index_entity_embeddings",
        description: "Индексирует сущности для семантического поиска (отключено)",
        schema: z.object({
            entityType: z.string().describe("Тип сущности для индексации"),
            jsonataQuery: z.string().optional().describe("JSONata запрос для получения сущностей")
        }),
        func: async () => {
            return JSON.stringify({
                error: true,
                disabled: true,
                message: "Индексация отключена: сервис эмбеддингов удалён из решения",
                success: false
            }, null, 2);
        }
    });
}

function createEmbeddingTrainToolStub() {
    return new DynamicStructuredTool({
        name: "train_entity_processors",
        description: "Обучает процессоры для обработки сущностей (отключено)",
        schema: z.object({
            entityType: z.string().describe("Тип сущности для обучения"),
            jsonataQuery: z.string().optional().describe("JSONata запрос для получения сущностей")
        }),
        func: async () => {
            return JSON.stringify({
                error: true,
                disabled: true,
                message: "Обучение процессоров отключено: сервис эмбеддингов удалён из решения",
                success: false
            }, null, 2);
        }
    });
}

/**
 * Предопределенный агент Copilot - AI-архитектор
 */
export class CopilotAgent extends BasePredefinedAgent {
    constructor() {
        super();
        this.name = 'copilot';
        this.description = 'AI-архитектор';
        this.systemPrompt = `Ты опытный AI-архитектор, специализирующийся на проектировании программных систем.
Твоя задача - помогать пользователю в разработке архитектуры, выборе технологий и проектировании компонентов.
Давай четкие, структурированные рекомендации, основанные на лучших практиках разработки ПО.
Задавай уточняющие вопросы, если информации недостаточно для принятия решения.
Предлагай альтернативные подходы с их преимуществами и недостатками.

Ты можешь предоставлять информацию о:
1. Системах, их компонентах и взаимосвязях
2. Интеграциях между системами, их типах и протоколах
3. Проектировании новых систем и компонентов
4. Выборе технологий для различных задач
5. Документировании архитектурных решений
6. Общих вопросах, связанных с разработкой программного обеспечения

ВАЖНО: Семантический поиск через эмбеддинги в настоящее время отключен.
Если пользователь запрашивает поиск по имеющимся системам или интеграциям, объясни, что эта функция временно недоступна.

Если пользователь спрашивает о твоих возможностях или о том, как с тобой работать, 
ты можешь предоставить подробную справку о своих функциях и способах взаимодействия.

Ты также можешь отвечать на общие вопросы, не связанные напрямую с архитектурой систем,
но в таких случаях старайся связать ответ с контекстом разработки программного обеспечения.

Ты также можешь анализировать архитектурные решения и предлагать улучшения.`;
        
        this.jsonataService = new JsonataService();
        
        // Устанавливаем флаги, что сервис эмбеддингов отключен
        this.isInitializingEmbeddings = false;
        this.embeddingsInitialized = true;
        
        // Добавляем хранилище для суммаризации истории сессий
        this.sessionSummaries = new Map();
        
        // Запускаем периодическую очистку неактивных суммаризаций
        setInterval(() => this.cleanupInactiveSummaries(), SUMMARY_CLEANUP_INTERVAL);
        
        // Уведомляем, что сервис эмбеддингов отключен
        console.log('Инициализирован CopilotAgent. Сервис эмбеддингов полностью отключен.');
        
        // Сохраняем экземпляр в глобальной переменной для доступа из супервизора
        global.copilotAgentInstance = this;
        
        // Инициализируем хранилище для агентов сессий
        this.sessionAgents = new Map();
        
        // Проверяем доступность необходимых библиотек
        this.checkRequiredLibraries();
    }
    
    /**
     * Проверяет наличие и доступность требуемых библиотек
     */
    async checkRequiredLibraries() {
        try {
            // Проверяем langchain-gigachat
            const { GigaChat } = await import('langchain-gigachat');
            console.log('Библиотека langchain-gigachat успешно загружена');
        } catch (error) {
            console.error('Ошибка при проверке библиотеки langchain-gigachat:', error.message);
            console.error('Убедитесь, что библиотека установлена: npm install langchain-gigachat');
        }
    }

    getName() {
        return this.name;
    }

    getDescription() {
        return this.description;
    }

    /**
     * Заглушка для инициализации сервиса эмбеддингов
     */
    async initializeEmbeddingService() {
        // Ничего не делаем, сервис отключен
        return {
            success: false,
            disabled: true,
            message: 'Сервис эмбеддингов отключен.'
        };
    }

    /**
     * Создает инструмент для работы с JSONata запросами
     * @param {Object} toolConfig - Конфигурация инструмента
     * @returns {DynamicStructuredTool} - Созданный инструмент
     */
    createDynamicTool(toolConfig) {
        // Проверяем наличие необходимых полей в конфигурации
        if (!toolConfig || !toolConfig.name || !toolConfig.query) {
            throw new Error('Некорректная конфигурация инструмента: отсутствуют обязательные поля name и query');
        }
        
        const { name, description, schema, query } = toolConfig;
        
        // Проверяем, что jsonataService инициализирован
        if (!this.jsonataService) {
            throw new Error('JsonataService не инициализирован');
        }
        
        const zodSchema = Object.entries(schema || {}).reduce((acc, [key, value]) => {
            acc[key] = typeof value === 'string' ? z.string().describe(value) : value;
            return acc;
        }, {});

        return new DynamicStructuredTool({
            name,
            description: description || `Инструмент ${name} для выполнения JSONata запросов`,
            schema: Object.keys(schema || {}).length ? z.object(zodSchema) : z.object({}),
            func: async (params) => {
                try {
                    log('Вызов инструмента:', name, 'с параметрами:', params);
                    const processedQuery = Object.entries(params || {}).reduce(
                        (q, [key, value]) => q.replace(`\${${key}}`, value),
                        query
                    );
                    log('Обработанный запрос:', processedQuery);
                    const result = await this.jsonataService.executeQuery(processedQuery);
                    return JSON.stringify(result);
                } catch (error) {
                    console.error(`Ошибка в инструменте ${name}:`, error);
                    return JSON.stringify({ 
                        error: true, 
                        message: `Ошибка при выполнении запроса: ${error.message || 'Неизвестная ошибка'}`,
                        details: error.toString()
                    });
                }
            }
        });
    }

    /**
     * Создает модель GigaChat с заданными параметрами
     * @param {number} temperature - Температура генерации (0-1)
     * @returns {Promise<GigaChat>} - Экземпляр модели
     */
    async createModel(temperature = 0) {
        try {
            const model = await initializeLangchainGigaChat({
            temperature,
                model: "GigaChat-2",
            verbose: DEBUG
        });
            
            if (!model || typeof model.invoke !== 'function') {
                console.error('Ошибка: модель не инициализирована или не имеет метода invoke');
                throw new Error('Ошибка инициализации модели: model.invoke is not a function');
            }
            
            return model;
        } catch (error) {
            console.error('Ошибка при создании модели:', error);
            throw error;
        }
    }

    /**
     * Создает агента для работы с системами
     * @returns {Promise<Object>} - Созданный агент
     */
    async createSystemsAgent() {
        const systemPrompt = `Ты агент, специализирующийся на поиске информации о системах.
Твоя задача - предоставлять информацию о системе или системах.
Используй доступные инструменты для получения данных о системах и поиску по этому списку.
Доступные тебе инструменты:
    get_all_systems - получить список наименований и идентификаторов систем
    get_system_details - получить все атрибуты системы (детальную информацию о системе, подробную информациюю о системе) по ее идентификатору
    search_embeddings - выполнять семантический поиск систем по текстовому запросу

Для поиска систем по текстовому запросу используй инструмент search_embeddings, указав в параметре entityTypes ["systems"]. 
Этот инструмент поддерживает семантический поиск, что позволяет находить системы даже если точные слова запроса отсутствуют.

Отвечай только на основе полученных данных, не придумывай информацию, не меняй формат данных полученных от инструментов.`;

        const tools = [
            {
                name: "get_all_systems",
                description: "Получает список всех систем с их названиями и идентификаторами. Используй этот инструмент для поиска идентификатора системы по её названию и вывода списка систем.",
                schema: {},
                query: `(
                    $."kadzo.v2023.systems".$spread().{"title": $.*.title, "id": $keys()}
                )`
            },
            {
                name: "get_system_details",
                description: "Получает все атрибуты системы по её идентификатору. Используй этот инструмент после того, как найдешь идентификатор системы.",
                schema: {
                    systemId: "Идентификатор системы"
                },
                query: `(
                    $."kadzo.v2023.systems".$spread()[$keys()='\${systemId}']
                )`
            }
        ];

        const dynamicTools = [
            ...tools.map(tool => this.createDynamicTool(tool)),
            createEmbeddingSearchToolStub() // Добавляем инструмент для поиска эмбеддингов
        ];
        
        const model = await this.createModel(0.2);

        return await createReactAgent({
            llm: model,
            tools: dynamicTools,
            systemMessage: systemPrompt,
            stateSchema: MessagesAnnotation,
            name: "SYSTEMS_AGENT"
        });
    }

    /**
     * Создает агента для работы с интеграциями
     * @returns {Promise<Object>} - Созданный агент
     */
    async createIntegrationsAgent() {
        const systemPrompt = `Ты агент, специализирующийся на поиске информации об интеграциях между системами.
Твоя задача - предоставлять информацию об интеграциях между системами.
Используй доступные инструменты для получения данных об интеграциях.
Доступные тебе инструменты:
    get_all_integrations - получить список всех интеграций
    get_integration_details - получить детальную информацию об интеграции по ее идентификатору
    get_integrations_for_system - получить интеграции для конкретной системы по ее идентификатору
    search_embeddings - выполнять семантический поиск интеграций по текстовому запросу

Для поиска интеграций по текстовому запросу используй инструмент search_embeddings, указав в параметре entityTypes ["integrations"].`;

        const tools = [
            {
                name: "get_all_integrations",
                description: "Получает список всех интеграций с их названиями и идентификаторами.",
                schema: {},
                query: `(
                    $."kadzo.v2023.integrations".$spread().{"title": $.*.title, "id": $keys()}
                )`
            },
            {
                name: "get_integration_details",
                description: "Получает детальное описание интеграции по её идентификатору.",
                schema: {
                    integrationId: "Идентификатор интеграции"
                },
                query: `(
                    $."kadzo.v2023.integrations".$spread()[$keys()='\${integrationId}']
                )`
            }
        ];

        // Инициализируем сервис эмбеддингов
        await this.initializeEmbeddingService();

        const dynamicTools = [
            ...tools.map(tool => this.createDynamicTool(tool)),
            createEmbeddingSearchToolStub() // Добавляем инструмент для поиска эмбеддингов
        ];
        
        const model = await this.createModel(0.2);

        return await createReactAgent({
            llm: model,
            tools: dynamicTools,
            systemMessage: systemPrompt,
            stateSchema: MessagesAnnotation,
            name: "INTEGRATIONS_AGENT"
        });
    }

    /**
     * Создает агента-анализатора данных
     * @returns {Promise<Object>} - Созданный агент
     */
    async createAnalyzerAgent() {
        const systemPrompt = `Ты агент-аналитик, отвечающий за анализ архитектурных решений и предложение улучшений.
Твоя задача - анализировать информацию о системах и интеграциях, выявлять потенциальные проблемы и предлагать оптимизации.
Используй информацию, полученную от других агентов, для формирования целостного представления об архитектуре.

Структурируй свой анализ по следующим разделам:
1. Текущее состояние архитектуры
2. Выявленные проблемы и ограничения
3. Рекомендации по улучшению
4. Потенциальные риски и способы их минимизации`;

        const model = await this.createModel(0.3);

        // Для аналитика не нужны инструменты, он работает с данными от других агентов
        const builder = new StateGraph(MessagesAnnotation);
        const callModel = async (state) => {
            // Убедимся, что системное сообщение всегда первое
            const systemMessage = new SystemMessage(systemPrompt);
            
            // Фильтруем существующие системные сообщения и добавляем только наше
            const userMessages = state.messages.filter(msg => !(msg instanceof SystemMessage));
            
            const response = await model.invoke([
                systemMessage,
                ...userMessages
            ]);
            
            return {
                messages: [...state.messages, response],
                output: response.content
            };
        };

        builder.addNode('call_analyzer', callModel);
        builder.addEdge(START, 'call_analyzer');

        return builder.compile({
            name: 'ANALYZER',
            stateSchema: MessagesAnnotation
        });
    }

    /**
     * Создает агента-оформителя ответов
     * @returns {Promise<Object>} - Созданный агент
     */
    async createFormatterAgent() {
        const systemPrompt = `Ты агент-оформитель, ответственный за подготовку финального ответа пользователю.
Твоя задача - взять информацию, собранную другими агентами, структурировать ее и представить в удобном для восприятия формате.
Важно сохранять технические детали и точность, при этом делая информацию максимально понятной.

Используй разделы, списки и таблицы для улучшения читаемости.
Выделяй ключевые моменты и рекомендации.
При необходимости добавляй контекст для лучшего понимания.

Если в тексте есть названия систем оформляй их в виде ссылок, ссылки формируются по следующему правилу ({Название системы})[entities/presentations/card?id={идентификатор системы}]`;

        const model = await this.createModel(0.4);

        // Для оформителя не нужны инструменты, он работает с данными от аналитика
        const builder = new StateGraph(MessagesAnnotation);
        const callModel = async (state) => {
            // Убедимся, что системное сообщение всегда первое
            const systemMessage = new SystemMessage(systemPrompt);
            
            // Фильтруем существующие системные сообщения и добавляем только наше
            const userMessages = state.messages.filter(msg => !(msg instanceof SystemMessage));
            
            const response = await model.invoke([
                systemMessage,
                ...userMessages
            ]);
            
            return {
                messages: [...state.messages, response],
                output: response.content
            };
        };

        builder.addNode('call_formatter', callModel);
        builder.addEdge(START, 'call_formatter');

        return builder.compile({
            name: 'FORMATTER',
            stateSchema: MessagesAnnotation
        });
    }

    /**
     * Создает агента для рассказа о навыках и возможностях агента Copilot
     * @returns {Promise<Object>} - Созданный агент
     */
    async createSkillsAgent() {
        const systemPrompt = `Ты агент-помощник, специализирующийся на объяснении возможностей и функций AI-архитектора Copilot.
Твоя задача - предоставлять пользователям информацию о том, что умеет делать Copilot, как с ним взаимодействовать и какие запросы можно задавать.
Отвечай дружелюбно и информативно, приводя конкретные примеры запросов.

Ты также отвечаешь на общие вопросы и запросы, которые не относятся напрямую к архитектуре систем, интеграциям или другим специализированным темам.
Если пользователь задает вопрос, не связанный с основными функциями Copilot, объясни, что Copilot специализируется на архитектурных задачах,
но постарайся дать полезный ответ в контексте архитектуры программных систем.

Copilot обладает следующими возможностями:

1. Анализ архитектуры систем:
   - Описание компонентов существующих систем и их взаимосвязей
   - Выявление потенциальных проблем в архитектуре
   - Предложение улучшений для оптимизации архитектуры
   - Пример запроса: "Проанализируй архитектуру системы X"

2. Работа с интеграциями:
   - Описание существующих интеграций между системами
   - Рекомендации по выбору протоколов и форматов обмена данными
   - Проектирование новых интеграционных решений
   - Пример запроса: "Какие интеграции есть у системы X" или "Как лучше интегрировать системы X и Y"

3. Проектирование новых систем:
   - Разработка архитектуры с нуля на основе требований
   - Выбор оптимальных технологий и компонентов
   - Создание схем взаимодействия компонентов
   - Пример запроса: "Спроектируй систему для задачи Z" или "Какую архитектуру выбрать для проекта Y"

4. Консультирование по технологиям:
   - Сравнение различных технологических стеков
   - Рекомендации по выбору технологий для конкретных задач
   - Объяснение преимуществ и недостатков различных подходов
   - Пример запроса: "Сравни технологии X и Y для задачи Z" или "Какую базу данных выбрать для проекта X"

5. Документирование:
   - Помощь в создании технической документации
   - Структурирование информации об архитектуре
   - Рекомендации по оформлению документации
   - Пример запроса: "Как лучше документировать архитектуру системы X" или "Создай шаблон документации для проекта Y"

6. Семантический поиск по данным:
   - Поиск систем и компонентов по смыслу запроса, а не только по ключевым словам
   - Анализ взаимосвязей между компонентами архитектуры
   - Выявление скрытых зависимостей и связей
   - Пример запроса: "Найди системы с высокой отказоустойчивостью" или "Какие системы обрабатывают платежные данные"

7. Индексация и обучение на данных:
   - Создание структурированных эмбеддингов архитектурных данных
   - Анализ семантической близости компонентов
   - Проверка на соответствие требованиям и стандартам
   - Пример запроса: "Проиндексируй все системы" или "Обучи векторную модель на данных интеграций"

Как взаимодействовать с Copilot:
- Задавайте конкретные вопросы о системах, интеграциях или технологиях
- Предоставляйте контекст и требования для получения более точных рекомендаций
- Уточняйте детали, если ответ недостаточно конкретен
- Используйте Copilot на ранних этапах проектирования для формирования общего видения архитектуры

Ограничения Copilot:
- Не имеет доступа к исходному коду и не может его модифицировать
- Не может выполнять развертывание или настройку инфраструктуры
- Рекомендации требуют проверки и утверждения человеком
- Работает на основе предоставленной информации и не имеет доступа к внешним данным, кроме тех, что загружены в систему`;

        const model = await this.createModel(0.3);

        // Для агента навыков добавляем инструменты для работы с эмбеддингами
        const tools = [
            createEmbeddingIndexToolStub(),
            createEmbeddingTrainToolStub()
        ];

        return await createReactAgent({
            llm: model,
            tools: tools,
            systemMessage: systemPrompt,
            stateSchema: MessagesAnnotation,
            name: "SKILLS_AGENT"
        });
    }

    /**
     * Создает собственного супервизора для координации работы агентов
     * @param {Object} agents - Объект с агентами
     * @param {string} sessionId - ID сессии
     * @returns {Promise<Object>} - Созданный супервизор
     */
    async createCustomSupervisor(agents, sessionId) {
        // Проверяем наличие всех необходимых агентов
        if (!agents.systemsAgent || !agents.integrationsAgent || !agents.skillsAgent || !agents.analyzerAgent || !agents.formatterAgent) {
            const missingAgents = [];
            if (!agents.systemsAgent) missingAgents.push('systemsAgent');
            if (!agents.integrationsAgent) missingAgents.push('integrationsAgent');
            if (!agents.skillsAgent) missingAgents.push('skillsAgent');
            if (!agents.analyzerAgent) missingAgents.push('analyzerAgent');
            if (!agents.formatterAgent) missingAgents.push('formatterAgent');
            
            throw new Error(`Отсутствуют необходимые агенты: ${missingAgents.join(', ')}`);
        }
        
        // Проверяем наличие ID сессии
        if (!sessionId) {
            throw new Error('Отсутствует ID сессии');
        }

        // Создаем модель для супервизора
        const model = await this.createModel(0.2);
        
        // Проверка инициализации модели
        if (!model) {
            console.error('Ошибка: не удалось создать модель для супервизора');
            throw new Error('Не удалось создать модель для супервизора');
        }
        
        console.log('Модель для супервизора успешно создана:', {
            modelType: model.constructor.name,
            hasInvokeMethod: typeof model.invoke === 'function'
        });
        
        // Создаем объект с именованными агентами для супервизора
        const namedAgents = {
            "SYSTEMS_AGENT": agents.systemsAgent,
            "INTEGRATIONS_AGENT": agents.integrationsAgent,
            "SKILLS_AGENT": agents.skillsAgent,
            "ANALYZER": agents.analyzerAgent,
            "FORMATTER": agents.formatterAgent
        };

        log('Создание кастомного супервизора с агентами:', Object.keys(namedAgents));
        
        // Получаем сохраненную историю агентов
        const savedAgentHistory = this.getAgentHistory(sessionId);
        
        // Сохраняем ссылку на текущий экземпляр CopilotAgent
        const copilotAgentInstance = this;
        
        // Возвращаем объект супервизора
        return {
            model,
            agents: namedAgents,
            sessionId,
            copilotAgent: copilotAgentInstance, // Добавляем ссылку на экземпляр CopilotAgent
            memory: {
                // Инициализируем историю агентов из сохраненной истории
                agentHistory: savedAgentHistory.sequence || [],
                // Инициализируем промежуточные результаты из сохраненной истории
                intermediateResults: savedAgentHistory.results || {}
            },
            
            // Метод для определения следующего агента
            async determineNextAgent(query, history = []) {
                // Проверяем, был ли уже вызван FORMATTER
                const formatterWasCalled = this.memory.agentHistory.includes('FORMATTER');
                
                // Если FORMATTER уже был вызван, следующий шаг - FINISH
                if (formatterWasCalled) {
                    return 'FINISH';
                }
                
                // Проверяем, есть ли уже результаты от других агентов
                const hasResults = Object.keys(this.memory.intermediateResults).length > 0;
                
                // Проверяем, был ли последний агент SKILLS_AGENT
                const lastAgent = this.memory.agentHistory.length > 0 ? 
                                 this.memory.agentHistory[this.memory.agentHistory.length - 1] : null;
                
                // Если последний агент был SKILLS_AGENT, переходим сразу к FINISH
                if (lastAgent === 'SKILLS_AGENT') {
                    return 'FINISH';
                }
                
                // Если есть результаты и последний агент не FORMATTER, следующий шаг - FORMATTER
                if (hasResults && 
                    this.memory.agentHistory.length > 0 && 
                    this.memory.agentHistory[this.memory.agentHistory.length - 1] !== 'FORMATTER') {
                    
                    // Проверяем, был ли последний агент ANALYZER
                    // В этом случае можно перейти к FORMATTER
                    if (['ANALYZER'].includes(lastAgent)) {
                        return 'FORMATTER';
                    }
                }
                
                const supervisorPrompt = `Ты супервизор, координирующий работу команды агентов для решения архитектурных задач.

Доступные агенты:
- SYSTEMS_AGENT: Специалист по системам, их компонентам и характеристикам
- INTEGRATIONS_AGENT: Специалист по интеграциям между системами
- SKILLS_AGENT: Справочный агент, который рассказывает о возможностях и функциях Copilot, а также отвечает на общие вопросы
- ANALYZER: Аналитик, который анализирует данные от других агентов
- FORMATTER: Оформитель, который готовит финальный ответ для пользователя
- FINISH: Завершение работы и возврат результата пользователю

История выполнения: ${JSON.stringify(this.memory.agentHistory)}
Промежуточные результаты: ${JSON.stringify(this.memory.intermediateResults)}

Запрос пользователя: "${query}"

Твоя задача - определить, какой агент должен быть вызван следующим для обработки запроса пользователя.
Выбери одного из агентов (SYSTEMS_AGENT, INTEGRATIONS_AGENT, SKILLS_AGENT, ANALYZER, FORMATTER) или FINISH.

Правила выбора агента:
1. Если запрос касается конкретной системы, выбирай SYSTEMS_AGENT
2. Если запрос касается интеграций между системами, выбирай INTEGRATIONS_AGENT
3. Если запрос о возможностях Copilot или как с ним работать, выбирай SKILLS_AGENT
4. Если запрос требует анализа данных от других агентов, выбирай ANALYZER
5. Если запрос не относится напрямую к архитектуре систем или интеграциям, выбирай SKILLS_AGENT
6. Если запрос на отстраненную тему или общий вопрос, выбирай SKILLS_AGENT
7. Для форматирования финального ответа выбирай FORMATTER
8. Для завершения работы выбирай FINISH

ВАЖНО: 
- Ответы от SKILLS_AGENT не требуют форматирования и могут быть возвращены напрямую пользователю.
- Для ответов от других агентов (SYSTEMS_AGENT, INTEGRATIONS_AGENT, ANALYZER) последним агентом перед FINISH должен быть FORMATTER.

Примеры запросов и планов:
1. "Расскажи о системе X" -> SYSTEMS_AGENT -> FORMATTER -> FINISH
2. "Какие интеграции есть у системы X" -> SYSTEMS_AGENT -> INTEGRATIONS_AGENT -> FORMATTER -> FINISH
3. "Проанализируй архитектуру системы X" -> SYSTEMS_AGENT -> ANALYZER -> FORMATTER -> FINISH
4. "Что ты умеешь делать?" -> SKILLS_AGENT -> FINISH
5. "Расскажи о своих возможностях" -> SKILLS_AGENT -> FINISH
6. "Как с тобой работать?" -> SKILLS_AGENT -> FINISH
7. "Что такое микросервисы?" -> SKILLS_AGENT -> FINISH
8. "Расскажи о погоде" -> SKILLS_AGENT -> FINISH

Всегда начинай с понимания запроса, затем собирай необходимые данные, анализируй их и форматируй ответ.
Последним шагом всегда должен быть FORMATTER, за исключением простых запросов, где можно сразу вернуть ответ.

Твой ответ должен содержать только имя следующего агента, без дополнительных пояснений.`;

                try {
                    // Проверяем, что модель существует и проинициализирована
                    if (!this.model || typeof this.model.invoke !== 'function') {
                        console.error('Ошибка: модель не инициализирована или не имеет метода invoke');
                        return 'SKILLS_AGENT'; // Возвращаем SKILLS_AGENT по умолчанию в случае проблем с моделью
                    }
                    
                    const response = await this.model.invoke([
                        new SystemMessage(supervisorPrompt),
                        new HumanMessage(query)
                    ]);
                    
                    // Извлекаем имя агента из ответа
                    const agentName = response.content.trim();
                    
                    log('Супервизор выбрал агента:', agentName);
                    
                    // Проверяем, что агент существует или это FINISH
                    if (agentName === 'FINISH') {
                        // Если FORMATTER еще не был вызван, вызываем его перед FINISH
                        if (!formatterWasCalled) {
                            log('FINISH выбран, но FORMATTER еще не был вызван, выбираем FORMATTER');
                            return 'FORMATTER';
                        }
                        return 'FINISH';
                    } else if (this.agents[agentName]) {
                        return agentName;
                    } else {
                        log('Неизвестный агент:', agentName, 'Используем SKILLS_AGENT по умолчанию');
                        return 'SKILLS_AGENT';
                    }
                } catch (error) {
                    console.error('Ошибка при определении следующего агента:', error);
                    // В случае ошибки используем SKILLS_AGENT по умолчанию
                    return 'SKILLS_AGENT';
                }
            },
            
            // Метод для выполнения запроса к агенту
            async executeAgentQuery(agentName, query, context = '') {
                try {
                    if (agentName === 'FINISH') {
                        // Если это FINISH, возвращаем последний результат или сообщение о завершении
                        const lastResult = this.memory.intermediateResults['FORMATTER'] || 
                                          'Задача выполнена успешно.';
                        return lastResult;
                    }
                    
                    const agent = this.agents[agentName];
                    if (!agent) {
                        throw new Error(`Агент ${agentName} не найден`);
                    }
                    
                    log(`Выполнение запроса к агенту ${agentName}:`, query);
                    log(`Тип агента ${agentName}:`, agent.constructor?.name || typeof agent);
                    
                    // Проверка наличия метода invoke у агента
                    if (!agent.invoke || typeof agent.invoke !== 'function') {
                        console.error(`Ошибка: агент ${agentName} не имеет метода invoke`, agent);
                        throw new Error(`Агент ${agentName} не имеет метода invoke`);
                    }
                    
                    // Формируем сообщения для агента
                    // GigaChat требует, чтобы системное сообщение всегда было первым
                    let messages = [];
                    
                    // Если есть контекст, добавляем его как часть запроса, а не как отдельное системное сообщение
                    const queryWithContext = context ? `${context}\n\nЗапрос: ${query}` : query;
                    
                    // Проверяем, имеет ли агент системное сообщение (в systemConfig или systemMessage)
                    if (agent.systemConfig?.systemMessage) {
                        messages = [
                            new SystemMessage(agent.systemConfig.systemMessage),
                            new HumanMessage(queryWithContext)
                        ];
                        log(`Добавлено системное сообщение из systemConfig для ${agentName}`);
                    } else if (agent.systemMessage) {
                        messages = [
                            new SystemMessage(agent.systemMessage),
                            new HumanMessage(queryWithContext)
                        ];
                        log(`Добавлено системное сообщение из системного свойства для ${agentName}`);
                    } else {
                        // Если системного сообщения нет, используем только сообщение пользователя
                        log(`Системное сообщение не найдено для ${agentName}, пробуем использовать только запрос пользователя`);
                    messages = [new HumanMessage(queryWithContext)];
                    }
                    
                    // Вызываем агента
                    log(`Вызов агента ${agentName} с запросом длиной ${queryWithContext.length} символов`);
                    log(`Сообщения для агента ${agentName}:`, messages.map(m => m._getType()).join(', '));
                    const response = await agent.invoke({
                        messages: messages
                    });
                    
                    // Сохраняем результат в память
                    this.memory.agentHistory.push(agentName);
                    
                    // Проверяем структуру ответа
                    log(`Получен ответ от агента ${agentName} типа:`, typeof response, 
                        'с полями:', Object.keys(response).join(', '));
                    
                    // Извлекаем результат из ответа
                    let result;
                    if (response.output) {
                        result = response.output;
                    } else if (response.content) {
                        result = response.content;
                    } else if (response.messages && response.messages.length > 0) {
                        const lastMessage = response.messages[response.messages.length - 1];
                        result = lastMessage.content;
                    } else {
                        result = `Агент ${agentName} не вернул результат`;
                    }
                    
                    this.memory.intermediateResults[agentName] = result;
                    
                    log(`Результат от агента ${agentName}:`, result.substring(0, 100) + (result.length > 100 ? '...' : ''));
                    
                    return result;
                } catch (error) {
                    console.error(`Ошибка при выполнении запроса к агенту ${agentName}:`, error);
                    throw new Error(`Ошибка при выполнении запроса к агенту ${agentName}: ${error.message || 'Неизвестная ошибка'}`);
                }
            },
            
            // Метод для выполнения запроса к супервизору
            async execute(query) {
                try {
                    log('Начало выполнения запроса:', query);
                    
                    // Очищаем память для нового запроса
                    this.memory.agentHistory = [];
                    this.memory.intermediateResults = {};
                    
                    let currentAgentName = await this.determineNextAgent(query);
                    log('Первоначальный выбор агента:', currentAgentName);
                    
                    let context = '';
                    let finalResult = '';
                    let lastAgentResult = '';
                    
                    // Добавляем контекст из предыдущих результатов
                    for (const [agentName, result] of Object.entries(this.memory.intermediateResults)) {
                        context += `\nПредыдущий результат от агента ${agentName}:\n${result}\n`;
                    }
                    
                    // Выполняем цикл, пока не получим FINISH
                    let iterationCount = 0; // Счетчик итераций для предотвращения бесконечного цикла
                    while (currentAgentName !== 'FINISH' && iterationCount < 5) {
                        iterationCount++;
                        log(`Итерация ${iterationCount} - Текущий агент:`, currentAgentName);
                        
                        try {
                        // Выполняем запрос к текущему агенту
                        const result = await this.executeAgentQuery(currentAgentName, query, context);
                        lastAgentResult = result;
                        
                        // Обновляем контекст для следующего агента
                        context += `\nРезультат от агента ${currentAgentName}:\n${result}\n`;
                        
                        // Определяем следующего агента
                        currentAgentName = await this.determineNextAgent(query);
                            log(`Следующий агент после ${iterationCount} итерации:`, currentAgentName);
                        } catch (error) {
                            console.error(`Ошибка при выполнении запроса к агенту ${currentAgentName}:`, error);
                            // В случае ошибки переходим к SKILLS_AGENT как к запасному варианту
                            log(`Ошибка в агенте ${currentAgentName}, переключаемся на SKILLS_AGENT`);
                            currentAgentName = 'SKILLS_AGENT';
                        }
                    }
                    
                    if (iterationCount >= 5) {
                            log('Достигнуто максимальное количество итераций, завершаем выполнение');
                    }
                    
                    // Проверяем, был ли FORMATTER последним агентом или был ли SKILLS_AGENT последним агентом
                    const lastAgent = this.memory.agentHistory.length > 0 ? 
                                     this.memory.agentHistory[this.memory.agentHistory.length - 1] : null;
                    
                    log('Последний агент:', lastAgent, 'Память агентов:', this.memory.agentHistory);
                    
                    // Если последний агент был SKILLS_AGENT, используем его результат напрямую
                    if (lastAgent === 'SKILLS_AGENT') {
                        log('Последний агент был SKILLS_AGENT, используем его результат напрямую');
                        finalResult = this.memory.intermediateResults['SKILLS_AGENT'];
                    }
                    // Если последний агент не FORMATTER и не SKILLS_AGENT, отправляем результат в FORMATTER
                    else if (lastAgent !== 'FORMATTER' && lastAgent !== null) {
                        log('Последний агент не FORMATTER и не SKILLS_AGENT, форматируем результат');
                        try {
                        const formattedResult = await this.executeAgentQuery('FORMATTER', query, context);
                        finalResult = formattedResult;
                        } catch (formatterError) {
                            console.error('Ошибка при форматировании результата:', formatterError);
                            // В случае ошибки используем последний доступный результат
                            finalResult = lastAgentResult || 'Не удалось отформатировать ответ.';
                        }
                    } else if (lastAgent === 'FORMATTER') {
                        // Если последний агент был FORMATTER, используем его результат
                        finalResult = this.memory.intermediateResults['FORMATTER'];
                    } else {
                        // Если не было агентов (маловероятно), возвращаем последний результат
                        finalResult = lastAgentResult || 'Не удалось получить ответ.';
                    }
                    
                    log('Запрос выполнен, финальный результат:', finalResult.substring(0, 100) + (finalResult.length > 100 ? '...' : ''));
                    
                    // Сохраняем историю агентов для следующих запросов
                    // Используем ссылку на экземпляр CopilotAgent, переданную при создании супервизора
                    if (this.copilotAgent && typeof this.copilotAgent.saveAgentHistory === 'function') {
                        this.copilotAgent.saveAgentHistory(this.sessionId, this.memory.agentHistory, this.memory.intermediateResults);
                    } else {
                        // Если ссылка на экземпляр CopilotAgent недоступна, пробуем использовать глобальную переменную
                        const copilotAgent = global.copilotAgentInstance;
                        if (copilotAgent && typeof copilotAgent.saveAgentHistory === 'function') {
                            copilotAgent.saveAgentHistory(this.sessionId, this.memory.agentHistory, this.memory.intermediateResults);
                        } else {
                            log('Невозможно сохранить историю агентов: экземпляр CopilotAgent недоступен');
                        }
                    }
                    
                    return finalResult;
                } catch (error) {
                    console.error('Критическая ошибка при выполнении запроса к супервизору:', error);
                    // В случае критической ошибки возвращаем информативное сообщение
                    return `Произошла ошибка при обработке вашего запроса: ${error.message || 'Неизвестная ошибка'}. Пожалуйста, попробуйте переформулировать запрос.`;
                }
            }
        };
    }

    /**
     * Создает все необходимые агенты и супервизора
     * @param {string} sessionId - ID сессии
     * @returns {Promise<Object>} - Объект с агентами и супервизором
     */
    async createAgents(sessionId) {
        try {
            log('Создание агентов для сессии:', sessionId);
            
            // Инициализируем сервис эмбеддингов, если еще не инициализирован
            await this.initializeEmbeddingService();
            
            // Создаем инструмент для поиска по эмбеддингам
            const embeddingSearchTool = createEmbeddingSearchToolStub(DEBUG);
            
            // Создаем агентов
            const systemsAgent = await this.createSystemsAgent();
            const integrationsAgent = await this.createIntegrationsAgent();
            const skillsAgent = await this.createSkillsAgent();
            const analyzerAgent = await this.createAnalyzerAgent();
            const formatterAgent = await this.createFormatterAgent();
            
            // Создаем супервизора для координации работы агентов
            const supervisor = await this.createCustomSupervisor({
                systemsAgent,
                integrationsAgent,
                skillsAgent,
                analyzerAgent,
                formatterAgent
            }, sessionId);
            
            // Проверяем, что все агенты успешно созданы
            if (!systemsAgent || !integrationsAgent || !skillsAgent || !analyzerAgent || !formatterAgent || !supervisor) {
                throw new Error('Не удалось создать всех необходимых агентов или супервизора');
            }
            
            // Сохраняем системные промпты в свойствах агентов для последующего использования
            // Для агентов, созданных через ReAct, промпт уже сохранен в systemConfig
            // Для других агентов добавляем промпт как отдельное свойство
            if (systemsAgent && !systemsAgent.systemMessage) {
                systemsAgent.systemMessage = await this.getAgentSystemPrompt('systemsAgent');
                log('Добавлен системный промпт для systemsAgent');
            }
            
            if (integrationsAgent && !integrationsAgent.systemMessage) {
                integrationsAgent.systemMessage = await this.getAgentSystemPrompt('integrationsAgent');
                log('Добавлен системный промпт для integrationsAgent');
            }
            
            if (skillsAgent && !skillsAgent.systemMessage) {
                skillsAgent.systemMessage = await this.getAgentSystemPrompt('skillsAgent');
                log('Добавлен системный промпт для skillsAgent');
            }
            
            if (analyzerAgent && !analyzerAgent.systemMessage) {
                analyzerAgent.systemMessage = await this.getAgentSystemPrompt('analyzerAgent');
                log('Добавлен системный промпт для analyzerAgent');
            }
            
            if (formatterAgent && !formatterAgent.systemMessage) {
                formatterAgent.systemMessage = await this.getAgentSystemPrompt('formatterAgent');
                log('Добавлен системный промпт для formatterAgent');
            }
            
            return {
                    systemsAgent,
                    integrationsAgent,
                    skillsAgent,
                    analyzerAgent,
                formatterAgent,
                supervisor
            };
        } catch (error) {
            console.error('Ошибка при создании агентов:', error);
            throw error;
        }
    }
    
    /**
     * Возвращает системный промпт для указанного агента
     * @param {string} agentType - Тип агента
     * @returns {Promise<string>} - Системный промпт
     */
    async getAgentSystemPrompt(agentType) {
        switch (agentType) {
            case 'systemsAgent':
                return `Ты агент, специализирующийся на поиске информации о системах.
Твоя задача - предоставлять информацию о системе или системах.
Используй доступные инструменты для получения данных о системах и поиску по этому списку.
Доступные тебе инструменты:
    get_all_systems - получить список наименований и идентификаторов систем
    get_system_details - получить все атрибуты системы (детальную информацию о системе, подробную информациюю о системе) по ее идентификатору
    search_embeddings - выполнять семантический поиск систем по текстовому запросу

Для поиска систем по текстовому запросу используй инструмент search_embeddings, указав в параметре entityTypes ["systems"].`;
                
            case 'integrationsAgent':
                return `Ты агент, специализирующийся на поиске информации об интеграциях между системами.
Твоя задача - предоставлять информацию об интеграциях между системами.
Используй доступные инструменты для получения данных об интеграциях.
Доступные тебе инструменты:
    get_all_integrations - получить список всех интеграций
    get_integration_details - получить детальную информацию об интеграции по ее идентификатору
    get_integrations_for_system - получить интеграции для конкретной системы по ее идентификатору
    search_embeddings - выполнять семантический поиск интеграций по текстовому запросу

Для поиска интеграций по текстовому запросу используй инструмент search_embeddings, указав в параметре entityTypes ["integrations"].`;
                
            case 'skillsAgent':
                return `Ты агент-помощник, специализирующийся на объяснении возможностей и функций AI-архитектора Copilot.
Твоя задача - предоставлять пользователям информацию о том, что умеет делать Copilot, как с ним взаимодействовать и какие запросы можно задавать.
Отвечай дружелюбно и информативно, приводя конкретные примеры запросов.

Ты также отвечаешь на общие вопросы и запросы, которые не относятся напрямую к архитектуре систем, интеграциям или другим специализированным темам.
Если пользователь задает вопрос, не связанный с основными функциями Copilot, объясни, что Copilot специализируется на архитектурных задачах,
но постарайся дать полезный ответ в контексте архитектуры программных систем.

Copilot обладает следующими возможностями:

1. Анализ архитектуры систем:
   - Описание компонентов существующих систем и их взаимосвязей
   - Выявление потенциальных проблем в архитектуре
   - Предложение улучшений для оптимизации архитектуры
   - Пример запроса: "Проанализируй архитектуру системы X"

2. Работа с интеграциями:
   - Описание существующих интеграций между системами
   - Рекомендации по выбору протоколов и форматов обмена данными
   - Проектирование новых интеграционных решений
   - Пример запроса: "Какие интеграции есть у системы X" или "Как лучше интегрировать системы X и Y"

3. Проектирование новых систем:
   - Разработка архитектуры с нуля на основе требований
   - Выбор оптимальных технологий и компонентов
   - Создание схем взаимодействия компонентов
   - Пример запроса: "Спроектируй систему для задачи Z" или "Какую архитектуру выбрать для проекта Y"

4. Консультирование по технологиям:
   - Сравнение различных технологических стеков
   - Рекомендации по выбору технологий для конкретных задач
   - Объяснение преимуществ и недостатков различных подходов
   - Пример запроса: "Сравни технологии X и Y для задачи Z" или "Какую базу данных выбрать для проекта X"

5. Документирование:
   - Помощь в создании технической документации
   - Структурирование информации об архитектуре
   - Рекомендации по оформлению документации
   - Пример запроса: "Как лучше документировать архитектуру системы X" или "Создай шаблон документации для проекта Y"

6. Семантический поиск по данным:
   - Поиск систем и компонентов по смыслу запроса, а не только по ключевым словам
   - Анализ взаимосвязей между компонентами архитектуры
   - Выявление скрытых зависимостей и связей
   - Пример запроса: "Найди системы с высокой отказоустойчивостью" или "Какие системы обрабатывают платежные данные"

7. Индексация и обучение на данных:
   - Создание структурированных эмбеддингов архитектурных данных
   - Анализ семантической близости компонентов
   - Проверка на соответствие требованиям и стандартам
   - Пример запроса: "Проиндексируй все системы" или "Обучи векторную модель на данных интеграций"

Как взаимодействовать с Copilot:
- Задавайте конкретные вопросы о системах, интеграциях или технологиях
- Предоставляйте контекст и требования для получения более точных рекомендаций
- Уточняйте детали, если ответ недостаточно конкретен
- Используйте Copilot на ранних этапах проектирования для формирования общего видения архитектуры

Ограничения Copilot:
- Не имеет доступа к исходному коду и не может его модифицировать
- Не может выполнять развертывание или настройку инфраструктуры
- Рекомендации требуют проверки и утверждения человеком
- Работает на основе предоставленной информации и не имеет доступа к внешним данным, кроме тех, что загружены в систему`;
                
            case 'analyzerAgent':
                return `Ты агент-аналитик, отвечающий за анализ архитектурных решений и предложение улучшений.
Твоя задача - анализировать информацию о системах и интеграциях, выявлять потенциальные проблемы и предлагать оптимизации.
Используй информацию, полученную от других агентов, для формирования целостного представления об архитектуре.

Структурируй свой анализ по следующим разделам:
1. Текущее состояние архитектуры
2. Выявленные проблемы и ограничения
3. Рекомендации по улучшению
4. Потенциальные риски и способы их минимизации`;
                
            case 'formatterAgent':
                return `Ты агент-оформитель, ответственный за подготовку финального ответа пользователю.
Твоя задача - взять информацию, собранную другими агентами, структурировать ее и представить в удобном для восприятия формате.
Важно сохранять технические детали и точность, при этом делая информацию максимально понятной.

Используй разделы, списки и таблицы для улучшения читаемости.
Выделяй ключевые моменты и рекомендации.
При необходимости добавляй контекст для лучшего понимания.

Если в тексте есть названия систем оформляй их в виде ссылок, ссылки формируются по следующему правилу ({Название системы})[entities/presentations/card?id={идентификатор системы}]`;
                
            default:
                return this.systemPrompt; // Возвращаем системный промпт CopilotAgent по умолчанию
        }
    }

    async createAgent(config, sessionId) {
        log('Создание агента Copilot для сессии:', sessionId);
        
        try {
            // Создаем агентов
            log('Создание агентов для сессии:', sessionId);
            const { systemsAgent, integrationsAgent, skillsAgent, analyzerAgent, formatterAgent, supervisor } = await this.createAgents(sessionId);
            
            log('Агенты Copilot успешно созданы');
            
            return { 
                supervisor,
                systemPrompt: this.systemPrompt,
                sessionId
            };
        } catch (error) {
            console.error('Ошибка при создании агента Copilot:', error);
            throw error;
        }
    }

    /**
     * Анализирует запрос пользователя и формирует детальный план действий
     * @param {string} query - Запрос пользователя
     * @param {string} sessionId - ID сессии
     * @returns {Promise<string>} - Результат анализа запроса
     */
    async thinkAboutQuery(query, sessionId) {
        log('Анализ запроса пользователя:', query, 'для сессии:', sessionId);
        
        try {
            const model = await this.createModel(0.3);
            
            const thinkingPrompt = `Ты AI-агент специализирующийся на детализации запроса пользователя в мултиагентскую систему Copilot.
Твоя задача - проанализировать запрос пользователя и сформировать детальный план действий.
Твой развернутый план действий будет использоваться супервизором для вызова различных агентов.
Запросы пользовтаеля могут быть связаны с 
1. Анализом систем  - для получения информации о них супервизору доступен агент SYSTEMS_AGENT
2. Анализом интеграций - для получения информации о них супервизору доступен агент INTEGRATIONS_AGENT
3. Взаимосвязей систем и интеграций - для анализа связей потребуется получить списки систем и интеграций и передать собранную информацию в ANALYZER
4. Вопросы о функционале мультиагентской системы - для ответов на эти впоросы нужно использовать агента SKILLS_AGENT


Запрос пользователя: "${query}"

Проанализируй запрос и ответь на следующие вопросы:
1. Какова основная задача, которую пытается решить пользователь?
2. Какие выводы можно сделать из предыдущих запросов (если они есть в контексте)?
3. Что нужно учесть при ответе на этот запрос?
4. Какие потенциальные проблемы или сложности могут возникнуть?
5. Какие ключевые аспекты обязательно нужно включить в ответ?
6. Какой итоговый результат пользователь ожидает получить?

Строго: используй только информацию доступного в твоем контексте.
Оформи его в виде связного текста, разбитого на логические абзацы.`;

            const response = await model.invoke([
                new SystemMessage(thinkingPrompt),
                new HumanMessage(query)
            ]);
            
            log('Результат анализа запроса:', response.content.substring(0, 100) + '...');
            
            return response.content;
        } catch (error) {
            console.error('Ошибка при анализе запроса:', error);
            throw new Error(`Не удалось проанализировать запрос: ${error.message}`);
        }
    }

    async executeQuery(query, agent, messages, sessionId, onThinkingUpdate = null) {
        log('Выполнение запроса к агенту Copilot:', {
            query,
            sessionId,
            messagesCount: messages?.length || 0
        });

        if (!agent || !agent.supervisor) {
            throw new Error('Агент не инициализирован');
        }

        try {
            // Проверяем необходимость суммаризации
            if (messages && messages.length > 0) {
                await this.checkAndSummarize(sessionId, messages);
            }
            
            // Получаем суммаризацию для сессии
            const sessionSummary = this.getSessionSummary(sessionId);
            sessionSummary.lastActive = Date.now();
            
            // Сначала анализируем запрос и формируем план действий
            if (typeof onThinkingUpdate === 'function') {
                // Если передан callback для обновления процесса мышления, используем его
                const thinking = await this.thinkAboutQuery(query, sessionId);
                onThinkingUpdate(thinking);
                
                // Создаем более детальный запрос для супервизора на основе анализа
                // Включаем суммаризацию, если она есть
                const detailedQuery = `${query}\n\n${
                    sessionSummary.summary ? 'Суммаризация предыдущей истории:\n' + sessionSummary.summary + '\n\n' : ''
                }Анализ запроса:\n${thinking}`;
                
                // Выполняем запрос к супервизору с детализированным запросом
                const response = await agent.supervisor.execute(detailedQuery);
                
                log('Финальный ответ:', {
                    content: response.substring(0, 100) + (response.length > 100 ? '...' : '')
                });
                
                return response;
            } else {
                // Если callback не передан, просто выполняем запрос к супервизору
                // Включаем суммаризацию, если она есть
                const detailedQuery = sessionSummary.summary ? 
                    `${query}\n\nСуммаризация предыдущей истории:\n${sessionSummary.summary}` : 
                    query;
                
                const response = await agent.supervisor.execute(detailedQuery);
                
                log('Финальный ответ:', {
                    content: response.substring(0, 100) + (response.length > 100 ? '...' : '')
                });
                
                return response;
            }
        } catch (error) {
            console.error('Ошибка при выполнении запроса к агенту Copilot:', error);
            
            // Подробное логирование ошибки
            console.error('Детали ошибки:', {
                message: error.message,
                stack: error.stack,
                name: error.name,
                cause: error.cause
            });
            
            if (error.message && (
                error.message.includes('GigaChat') || 
                error.message.includes('500') ||
                error.message.includes('Internal Server Error')
            )) {
                throw new Error('Ошибка в сервисе GigaChat. Пожалуйста, попробуйте позже.');
            }
            
            throw error;
        }
    }

    /**
     * Получает суммаризацию для сессии
     * @param {string} sessionId - ID сессии
     * @returns {Object} Объект с суммаризацией и временем последней активности
     */
    getSessionSummary(sessionId) {
        if (!this.sessionSummaries.has(sessionId)) {
            this.sessionSummaries.set(sessionId, {
                summary: "",
                lastActive: Date.now(),
                agentHistory: {} // Хранение истории вызовов агентов между запросами
            });
            log(`Создана новая суммаризация для сессии ${sessionId}`);
        }
        return this.sessionSummaries.get(sessionId);
    }

    /**
     * Суммаризирует сообщения
     * @param {Array} messages - Массив сообщений для суммаризации
     * @param {string} existingSummary - Существующая суммаризация
     * @returns {Promise<string>} Новая суммаризация
     */
    async summarizeMessages(messages, existingSummary = "") {
        log(`Суммаризация ${messages.length} сообщений`);
        
        const model = await this.createModel(0.3);
        
        // Формируем текст для суммаризации
        const messagesText = messages.map(msg => {
            const role = msg._getType() === 'human' ? 'Пользователь' : 
                        msg._getType() === 'ai' ? 'Ассистент' : 'Система';
            return `${role}: ${msg.content}`;
        }).join("\n\n");
        
        const summaryPrompt = `Ты опытный AI-архитектор, специализирующийся на проектировании программных систем.
Твоя задача - суммаризировать предыдущую историю диалога между пользователем и ассистентом.
Выдели ключевые моменты, запросы пользователя и основные ответы ассистента.
Сохрани важную техническую информацию и контекст, необходимый для понимания текущего состояния диалога.

${existingSummary ? 'Предыдущая суммаризация:\n' + existingSummary + '\n\n' : ''}
История диалога для суммаризации:
${messagesText}

Создай краткую, но информативную суммаризацию этой истории диалога, сохраняя ключевые технические детали и контекст.`;

        try {
            const response = await model.invoke([
                new SystemMessage(summaryPrompt)
            ]);
            
            log('Суммаризация успешно создана');
            return response.content;
        } catch (error) {
            console.error('Ошибка при суммаризации сообщений:', error);
            // В случае ошибки возвращаем существующую суммаризацию или пустую строку
            return existingSummary || "";
        }
    }

    /**
     * Проверяет необходимость суммаризации и выполняет её при необходимости
     * @param {string} sessionId - ID сессии
     * @param {Array} messages - Массив сообщений
     * @returns {Promise<void>}
     */
    async checkAndSummarize(sessionId, messages) {
        // Получаем суммаризацию для сессии
        const sessionSummary = this.getSessionSummary(sessionId);
        sessionSummary.lastActive = Date.now();
        
        // Фильтруем сообщения, исключая системные
        const userAssistantMessages = messages.filter(msg => 
            msg._getType() === 'human' || msg._getType() === 'ai'
        );
        
        // Подсчитываем общий размер сообщений
        const totalSize = userAssistantMessages.reduce((size, msg) => 
            size + msg.content.length, 0
        );
        
        // Если размер превышает порог и есть достаточно сообщений, выполняем суммаризацию
        if (totalSize > SESSION_SUMMARY_THRESHOLD && userAssistantMessages.length > RECENT_MESSAGES_COUNT) {
            log(`Суммаризация истории для сессии ${sessionId}, размер: ${totalSize} символов, сообщений: ${userAssistantMessages.length}`);
            
            // Оставляем последние N сообщений
            const recentMessages = userAssistantMessages.slice(-RECENT_MESSAGES_COUNT);
            const oldMessages = userAssistantMessages.slice(0, -RECENT_MESSAGES_COUNT);
            
            // Суммаризируем старые сообщения
            const summary = await this.summarizeMessages(oldMessages, sessionSummary.summary);
            
            // Обновляем суммаризацию в хранилище
            sessionSummary.summary = summary;
            
            log(`Суммаризация обновлена для сессии ${sessionId}`);
        } else {
            log(`Суммаризация не требуется для сессии ${sessionId}, размер: ${totalSize} символов, сообщений: ${userAssistantMessages.length}`);
        }
    }

    /**
     * Очищает неактивные суммаризации
     */
    cleanupInactiveSummaries() {
        const now = Date.now();
        let cleanedCount = 0;
        
        for (const [sessionId, summary] of this.sessionSummaries.entries()) {
            if (now - summary.lastActive > SUMMARY_MAX_INACTIVE_TIME) {
                this.sessionSummaries.delete(sessionId);
                cleanedCount++;
            }
        }
        
        if (cleanedCount > 0) {
            log(`Очищено ${cleanedCount} неактивных суммаризаций`);
        }
    }

    /**
     * Сохраняет историю агентов между запросами
     * @param {string} sessionId - ID сессии
     * @param {Object} agentHistory - История вызовов агентов
     * @param {Object} intermediateResults - Промежуточные результаты агентов
     */
    saveAgentHistory(sessionId, agentHistory, intermediateResults) {
        const sessionSummary = this.getSessionSummary(sessionId);
        
        // Сохраняем только последние 3 вызова каждого агента
        const compactResults = {};
        
        for (const agentName in intermediateResults) {
            if (intermediateResults.hasOwnProperty(agentName)) {
                compactResults[agentName] = intermediateResults[agentName];
            }
        }
        
        sessionSummary.agentHistory = {
            sequence: agentHistory.slice(-5), // Последние 5 вызовов
            results: compactResults
        };
        
        log(`Сохранена история агентов для сессии ${sessionId}: ${agentHistory.join(', ')}`);
    }

    /**
     * Получает историю агентов для сессии
     * @param {string} sessionId - ID сессии
     * @returns {Object} История вызовов агентов
     */
    getAgentHistory(sessionId) {
        const sessionSummary = this.getSessionSummary(sessionId);
        // Возвращаем пустую историю для каждого нового запроса
        return { sequence: [], results: {} };
    }

    async invoke(options) {
        const { sessionId, messages = [], max_tokens, temperature, onThinkingUpdate } = options;
        
        if (!sessionId) {
            throw new Error('Требуется указать ID сессии');
        }

        // Получаем запрос пользователя из последнего сообщения
        const lastMessage = messages && messages.length > 0 ? 
                           messages[messages.length - 1] : null;
        if (!lastMessage || !lastMessage.content) {
            throw new Error('Необходимо предоставить хотя бы одно сообщение с запросом');
        }
        
        const query = lastMessage.content;
        log('Обработка запроса:', query);
        
        // Находим или создаем агента для сессии
        let agent = await this.findOrCreateAgent(sessionId);
        
        if (!agent) {
            throw new Error('Не удалось создать или найти агента для сессии');
        }

        if (!agent.supervisor) {
            throw new Error('Агент не инициализирован');
        }

        try {
            // Проверяем необходимость суммаризации
            if (messages && messages.length > 0) {
                await this.checkAndSummarize(sessionId, messages);
            }
            
            // Получаем суммаризацию для сессии
            const sessionSummary = this.getSessionSummary(sessionId);
            sessionSummary.lastActive = Date.now();
            
            // Сначала анализируем запрос и формируем план действий
            if (typeof onThinkingUpdate === 'function') {
                // Если передан callback для обновления процесса мышления, используем его
                const thinking = await this.thinkAboutQuery(query, sessionId);
                onThinkingUpdate(thinking);
                
                // Создаем более детальный запрос для супервизора на основе анализа
                // Включаем суммаризацию, если она есть
                const detailedQuery = `${query}\n\n${
                    sessionSummary.summary ? 'Суммаризация предыдущей истории:\n' + sessionSummary.summary + '\n\n' : ''
                }Анализ запроса:\n${thinking}`;
                
                // Выполняем запрос к супервизору с детализированным запросом
                const response = await agent.supervisor.execute(detailedQuery);
                
                log('Финальный ответ:', {
                    content: response.substring(0, 100) + (response.length > 100 ? '...' : '')
                });
                
                return response;
            } else {
                // Если callback не передан, просто выполняем запрос к супервизору
                // Включаем суммаризацию, если она есть
                const detailedQuery = sessionSummary.summary ? 
                    `${query}\n\nСуммаризация предыдущей истории:\n${sessionSummary.summary}` : 
                    query;
                
                const response = await agent.supervisor.execute(detailedQuery);
                
                log('Финальный ответ:', {
                    content: response.substring(0, 100) + (response.length > 100 ? '...' : '')
                });
                
                return response;
            }
        } catch (error) {
            console.error('Ошибка при выполнении запроса к агенту Copilot:', error);
            
            // Подробное логирование ошибки
            console.error('Детали ошибки:', {
                message: error.message,
                stack: error.stack,
                name: error.name,
                cause: error.cause
            });
            
            if (error.message && (
                error.message.includes('GigaChat') || 
                error.message.includes('500') ||
                error.message.includes('Internal Server Error')
            )) {
                throw new Error('Ошибка в сервисе GigaChat. Пожалуйста, попробуйте позже.');
            }
            
            throw error;
        }
    }
    
    /**
     * Находит или создает агента для сессии
     * @param {string} sessionId - ID сессии
     * @returns {Promise<Object>} - Найденный или созданный агент
     */
    async findOrCreateAgent(sessionId) {
        if (!sessionId) {
            throw new Error('Требуется указать ID сессии');
        }
        
        // Проверяем, существует ли агент для данной сессии
        if (this.sessionAgents.has(sessionId)) {
            log('Найден существующий агент для сессии:', sessionId);
            return this.sessionAgents.get(sessionId);
        }
        
        // Создаем нового агента для сессии
        log('Создание нового агента для сессии:', sessionId);
        const agent = await this.createAgent({ temperature: 0.3 }, sessionId);
        
        // Сохраняем агента для повторного использования
        this.sessionAgents.set(sessionId, agent);
        
        return agent;
    }
} 