import { GigaChat } from "langchain-gigachat";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { MessagesAnnotation } from "@langchain/langgraph";
import { z } from "zod";
import { Agent } from 'node:https';
import { JsonataService } from './jsonataService.mjs';
import { initializeLangchainGigaChat } from './llmInitializer.mjs';

const httpsAgent = new Agent({
    rejectUnauthorized: false
});

const DEBUG = process.env.DEBUG_REACT === 'true';

const log = (...args) => {
    if (DEBUG) {
        console.log('[ReactAgentService]', ...args);
    }
};

export class ReactAgentService {
    constructor() {
        this.jsonataService = new JsonataService();
    }

    createDynamicTool({ name, description, schema, query }) {
        const zodSchema = Object.entries(schema).reduce((acc, [key, value]) => {
            acc[key] = typeof value === 'string' ? z.string().describe(value) : value;
            return acc;
        }, {});

        return new DynamicStructuredTool({
            name,
            description,
            schema: Object.keys(schema).length ? z.object(zodSchema) : z.object({}),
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

    async createAgent(systemPrompt, tools = []) {
        log('createAgent вызван с параметрами:', {
            systemPrompt,
            toolsCount: tools?.length,
            toolsData: JSON.stringify(tools, null, 2)
        });

        const model = await initializeLangchainGigaChat({
            temperature: 0,
            verbose: DEBUG
        });

        if (!tools?.length) {
            throw new Error('Tools are required for React agent');
        }

        log('Создание инструментов для агента...');
        const toolsWithExecutors = tools.map(tool => {
            log('Создание инструмента:', tool.name);
            return this.createDynamicTool(tool);
        });
        
        log(`Создано ${toolsWithExecutors.length} инструментов`);
        
        const agent = await createReactAgent({
            llm: model,
            tools: toolsWithExecutors,
            systemMessage: systemPrompt,
            stateSchema: MessagesAnnotation
        });

        log('Созданный агент:', {
            type: agent?.constructor?.name,
            methods: Object.getOwnPropertyNames(agent || {}),
            prototype: Object.getOwnPropertyNames(Object.getPrototypeOf(agent || {}))
        });
        
        return { agent };
    }

    async executeAgentQuery(query, { agent }, messages) {
        try {
            log('Начало выполнения запроса');
            log('Входные параметры:');
            log('- query:', query);
            log('- messages:', messages?.length || 0, 'сообщений');
            log('- agent:', {
                type: agent?.constructor?.name,
                methods: Object.getOwnPropertyNames(agent || {}),
                prototype: Object.getOwnPropertyNames(Object.getPrototypeOf(agent || {}))
            });
            
            if (!agent) {
                throw new Error('Агент не инициализирован');
            }
            
            if (!Array.isArray(messages)) {
                log('Сообщения не являются массивом, создаем пустой массив');
                messages = [];
            }
            
            log('Сообщения перед вызовом агента:', JSON.stringify(messages, null, 2));
            
            try {
                log('Вызываем агента...');
                
                const result = await agent.invoke({
                    messages: messages
                });
                
                log('Получен результат от агента:', JSON.stringify(result, null, 2));
                
                return result.messages[result.messages.length - 1].content;
            } catch (agentError) {
                console.error('Ошибка при вызове агента:', agentError);
                console.error('Детали ошибки:', {
                    message: agentError.message,
                    stack: agentError.stack,
                    name: agentError.name,
                    cause: agentError.cause
                });
                
                if (agentError.cause) {
                    console.error('Причина ошибки:', agentError.cause);
                }
                
                if (agentError.message && (
                    agentError.message.includes('GigaChat') || 
                    agentError.message.includes('500') ||
                    agentError.message.includes('Internal Server Error')
                )) {
                    throw new Error('Ошибка в сервисе GigaChat. Пожалуйста, попробуйте позже.');
                }
                
                throw agentError;
            }
        } catch (error) {
            console.error('Ошибка при выполнении запроса:', error);
            console.error('Детали ошибки:', {
                message: error.message,
                stack: error.stack,
                name: error.name,
                cause: error.cause
            });
            
            return `Произошла ошибка при выполнении запроса: ${error.message || 'Неизвестная ошибка'}. Пожалуйста, проверьте доступность сервисов и попробуйте снова.`;
        }
    }
}

export const reactAgentService = new ReactAgentService(); 