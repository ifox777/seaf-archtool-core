import { BaseChatController } from './baseChat.mjs';
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { reactAgentService } from '../reactAgentService.mjs';

export class ReactAgentController extends BaseChatController {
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

            console.log('Processing React agent message:', {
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
                // Вызываем агента через сервис
                const result = await reactAgentService.executeAgentQuery(
                    query,
                    { agent: session.agent },
                    session.messages
                );

                // Создаем сообщение от агента
                const agentMessage = this.formatModelResponse(result);
                session.messages.push(new AIMessage(result));

                // Форматируем все сообщения для фронтенда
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
                this.sendChunk(res, { content: result });
                this.sendChunk(res, { messages: formattedMessages });

            } catch (error) {
                console.error('Error executing React agent:', error);
                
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