import { DynamicStructuredTool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { createSupervisor } from "@langchain/langgraph-supervisor";
import { GigaChat } from "langchain-gigachat";
import { Agent } from 'node:https';
import { z } from "zod";
import { JsonataService } from './jsonataService.mjs';
import { StateGraph, START } from "@langchain/langgraph";
import { SystemMessage } from "@langchain/core/messages";
import { MessagesAnnotation } from "@langchain/langgraph";
import { MemorySaver, InMemoryStore } from "@langchain/langgraph";
import { initializeLangchainGigaChat } from './llmInitializer.mjs';

const DEBUG = process.env.VUE_APP_DEBUG === 'true';

function log(...args) {
    if (DEBUG) {
        console.log('[GraphAgentService]:', ...args);
    }
}

const httpsAgent = new Agent({
    rejectUnauthorized: false
});

class GraphAgentService {
    constructor() {
        this.agentGraphCache = new Map();
        this.jsonataService = new JsonataService();
    }

    async createAgent(systemPrompt, tools = [], agentName = "agent", sessionId) {
        const model = await initializeLangchainGigaChat({
            temperature: 0,
            verbose: true,
            callbacks: DEBUG ? [
                {
                    handleLLMStart: async (llm, prompts) => {
                        console.log('🤖 LLM Start:', {
                            model: llm.model,
                            prompts: JSON.stringify(prompts, null, 2)
                        });
                    },
                    handleLLMEnd: async (output) => {
                        console.log('🤖 LLM End:', {
                            generations: output.generations.map(gen => ({
                                text: gen[0].text,
                                role: gen[0].message?.role
                            })),
                            usage: output.llmOutput?.tokenUsage
                        });
                    },
                    handleLLMError: async (error) => {
                        console.error('🤖 LLM Error:', error);
                    }
                }
            ] : undefined
        });
        
        if (Array.isArray(tools) && tools.length > 0) {
            const dynamicTools = tools.map(tool => {
                const zodSchema = Object.entries(tool.schema || {}).reduce((acc, [key, value]) => {
                    acc[key] = typeof value === 'string' ? z.string().describe(value) : value;
                    return acc;
                }, {});
                
                return new DynamicStructuredTool({
                    name: tool.name || `tool_${Math.random().toString(36).substring(2, 7)}`,
                    description: tool.description || "Инструмент для выполнения запросов",
                    schema: Object.keys(tool.schema || {}).length ? z.object(zodSchema) : z.object({}),
                    func: async (params) => {
                        try {
                            log('Вызов инструмента:', tool.name, 'с параметрами:', params);
                            const processedQuery = Object.entries(params || {}).reduce(
                                (q, [key, value]) => q.replace(`\${${key}}`, value),
                                tool.query
                            );
                            log('Обработанный запрос:', processedQuery);
                            const result = await this.jsonataService.executeQuery(processedQuery);
                            return JSON.stringify(result);
                        } catch (error) {
                            console.error(`Ошибка в инструменте ${tool.name}:`, error);
                            throw error;
                        }
                    }
                });
            });

            return createReactAgent({
                llm: model,
                tools: dynamicTools,
                name: agentName,
                prompt: systemPrompt,
                thread_id: sessionId,
                stateSchema: MessagesAnnotation
            });
        } else {
            const builder = new StateGraph(MessagesAnnotation);
            const callModel = async (state) => {
                const response = await model.invoke([
                    new SystemMessage(systemPrompt),
                    ...state.messages
                ]);
                
                return {
                    messages: [...state.messages, response],
                    output: response.content
                };
            };

            builder.addNode('call_agent', callModel);
            builder.addEdge(START, 'call_agent');

            return builder.compile({
                name: agentName,
                configurable: {
                    thread_id: sessionId
                },
                stateSchema: MessagesAnnotation
            });
        }
    }

    async createAgentGraph(config, sessionId) {
        const configKey = JSON.stringify(config);
        
        if (this.agentGraphCache.has(configKey)) {
            return this.agentGraphCache.get(configKey);
        }
        
        log('Creating agent graph with config:', {
            supervisorPrompt: config.supervisor?.system_prompt,
            agentsCount: Object.keys(config.agents || {}).length,
            agentPrompts: Object.entries(config.agents || {}).map(([name, cfg]) => ({
                name,
                prompt: cfg.system_prompt
            }))
        });

        const model = await initializeLangchainGigaChat({
            temperature: 0,
            verbose: false,
            callbacks: DEBUG ? [
                {
                    handleLLMStart: async (llm, prompts) => {
                        console.log('🤖 LLM Start:', {
                            model: llm.model,
                            prompts: JSON.stringify(prompts, null, 2)
                        });
                    },
                    handleLLMEnd: async (output) => {
                        console.log('🤖 LLM End:', {
                            generations: output.generations.map(gen => ({
                                text: gen[0].text,
                                role: gen[0].message?.role
                            })),
                            usage: output.llmOutput?.tokenUsage
                        });
                    },
                    handleLLMError: async (error) => {
                        console.error('🤖 LLM Error:', error);
                    }
                }
            ] : undefined
        });
        
        const agents = [];
        const agentDescriptions = [];
        const agentsList = [];
        
        for (const [agentName, agentConfig] of Object.entries(config.agents)) {
            const agent = await this.createAgent(
                agentConfig.system_prompt,
                agentConfig.tools,
                agentName,
                sessionId
            );
            agents.push(agent);
            
            const toolsDescription = agentConfig.tools?.map(tool => 
                `- ${tool.name}: ${tool.description}`
            ).join('\n') || 'Нет инструментов';

            agentDescriptions.push(
                `Агент "${agentName}":
                Роль: ${agentConfig.system_prompt}`
                // Инструменты:
                // ${toolsDescription}`
            );

            agentsList.push(agentName);
        }
        agentsList.push('FINISH');
        
        if (agents.length === 0) {
            throw new Error("Не удалось создать ни одного агента для супервизора");
        }
        
        let supervisorPrompt = config.supervisor?.system_prompt;
        if (!supervisorPrompt) {
            throw new Error("Отсутствует system_prompt для супервизора");
        }

        supervisorPrompt = supervisorPrompt
            .replace('{agents}', agentDescriptions.join('\n\n'))
            .replace('{history}', '[]')
            .replace('{agentsList}', agentsList.join(', '));
        
        const workflow = createSupervisor({
            agents: agents,
            llm: model,
            prompt: supervisorPrompt,
            outputMode: "last_message",
            addHandoffBackMessages: false,
            stateSchema: MessagesAnnotation
        });

        const checkpointer = new MemorySaver();
        const store = new InMemoryStore();
        
        const compiledWorkflow = workflow.compile({
            checkpointer,
            store,
            configurable: {
                thread_id: sessionId
            }
        });
        
        this.agentGraphCache.set(configKey, compiledWorkflow);
        
        return compiledWorkflow;
    }

    async executeAgentQuery(query, { agent }, messages, sessionId) {
        log('Executing graph agent query:', {
            query,
            agent: agent?.constructor?.name,
            messagesCount: messages?.length,
            sessionId
        });

        if (!agent) {
            throw new Error('Agent is not initialized');
        }

        try {
            const history = messages.map(msg => ({
                role: msg._getType() === 'human' ? 'user' : 
                      msg._getType() === 'ai' ? 'assistant' : 'system',
                content: msg.content
            }));

            const response = await agent.invoke(
                {
                    messages: [
                        {
                            role: "user",
                            content: query
                        }
                    ],
                    history: history
                },
                {
                    configurable: {
                        thread_id: sessionId
                    }
                }
            );

            log('Agent response structure:', {
                hasOutput: !!response.output,
                hasFinalAnswer: !!response.final_answer,
                hasMessages: !!response.messages,
                messageCount: response.messages?.length,
                lastMessage: response.messages
            });

            return response;

        } catch (error) {
            console.error('Error executing graph agent:', error);
            throw error;
        }
    }
}

export const graphAgentService = new GraphAgentService(); 