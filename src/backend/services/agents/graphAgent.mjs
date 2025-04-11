import { BaseChatController } from './baseChat.mjs';
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { graphAgentService } from '../graphAgentService.mjs';

export class GraphAgentController extends BaseChatController {
    constructor(sessionManager) {
        super(sessionManager);
    }

    formatMessagesForModel(messages) {
        return messages.map(msg => ({
            role: msg._getType() === 'human' ? 'user' : 
                  msg._getType() === 'ai' ? 'assistant' : 'system',
            content: msg.content
        }));
    }

    formatModelResponse(response) {
        return {
            role: 'assistant',
            text: response,
            mine: false
        };
    }

    async handleMessage(req, res) {
        const { query, sessionId } = req.body;
        let session;
    
        try {
            session = await this.sessionManager.getOrCreate(sessionId);
            
            if (!session.agent) {
                throw new Error('Agent not initialized');
            }
    
            console.log('Processing Graph agent message:', {
                sessionId,
                query,
                messagesCount: session.messages.length
            });
    
            // Добавляем сообщение пользователя
            const userMessage = new HumanMessage(query);
            session.messages.push(userMessage);
    
            // Настраиваем стрим
            this.setupResponseStream(res);
    
            try {
                // Получаем полный ответ от агента
                const agentResponse = await graphAgentService.executeAgentQuery(
                    query,
                    { agent: session.agent },
                    session.messages,
                    session.id
                );
    
                // Извлекаем текст ответа в правильном порядке
                let responseText;
                if (agentResponse.final_answer) {
                    responseText = agentResponse.final_answer;
                } else if (agentResponse.output) {
                    responseText = agentResponse.output;
                } else if (agentResponse.messages?.length > 0) {
                    responseText = agentResponse.messages[agentResponse.messages.length - 1].content;
                } else {
                    throw new Error('Некорректный формат ответа от агента');
                }

                // Создаем сообщение от агента
                const agentMessage = this.formatModelResponse(responseText);  // Используем responseText вместо result
                session.messages.push(new AIMessage(responseText));  // И здесь тоже

                // Форматируем сообщения для фронтенда
                const formattedMessages = session.messages.map(msg => {
                    if (msg._getType() === 'human') {
                        return {
                            role: 'user',
                            text: msg.content,
                            mine: true
                        };
                    } else if (msg._getType() === 'ai') {
                        return {
                            role: 'assistant',
                            text: msg.content,
                            mine: false
                        };
                    } else {
                        return {
                            role: 'system',
                            text: msg.content,
                            mine: false
                        };
                    }
                });

                // Отправляем ответ
                this.sendChunk(res, { content: responseText });
                this.sendChunk(res, { messages: formattedMessages });

            } catch (error) {
                console.error('Error executing Graph agent:', error);
                
                // Добавляем сообщение об ошибке в историю
                const errorMessage = new AIMessage(`Произошла ошибка при выполнении запроса: ${error.message}`);
                session.messages.push(errorMessage);
                
                // Форматируем сообщения для фронтенда
                const formattedMessages = session.messages.map(msg => {
                    if (msg._getType() === 'human') {
                        return {
                            role: 'user',
                            text: msg.content,
                            mine: true
                        };
                    } else if (msg._getType() === 'ai') {
                        return {
                            role: 'assistant',
                            text: msg.content,
                            mine: false
                        };
                    } else {
                        return {
                            role: 'system',
                            text: msg.content,
                            mine: false
                        };
                    }
                });
                
                this.sendChunk(res, { 
                    error: true,
                    content: `Произошла ошибка при выполнении запроса: ${error.message}`,
                    messages: formattedMessages
                });
            }

            this.endStream(res);

        } catch (error) {
            const errorResponse = await this.handleError(session, error);
            this.sendChunk(res, errorResponse);
            this.endStream(res);
        }
    }
} 