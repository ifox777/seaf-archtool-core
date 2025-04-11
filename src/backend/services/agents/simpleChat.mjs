import { BaseChatController } from './baseChat.mjs';
import { GigaChat } from 'gigachat';
import { Agent } from 'node:https';
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { initializeGigaChat } from '../llmInitializer.mjs';

const httpsAgent = new Agent({
    rejectUnauthorized: false
});

export class SimpleChatController extends BaseChatController {
    constructor(sessionManager) {
        super(sessionManager);
        this.model = null;
        this.isInitialized = false;
        this.initPromise = this.initializeModel();
    }

    async initializeModel() {
        try {
            console.log("[SimpleChatController] Initializing GigaChat model...");
            this.model = await initializeGigaChat({
                timeout: 600,
                model: "GigaChat-2"
            });
            this.isInitialized = true;
            console.log("[SimpleChatController] GigaChat model successfully initialized");
            return true;
        } catch (error) {
            console.error("[SimpleChatController] Failed to initialize GigaChat model:", error);
            throw error;
        }
    }

    // Метод для ожидания инициализации модели
    async waitForInitialization() {
        if (this.isInitialized) return true;
        return this.initPromise;
    }

    formatMessagesForModel(messages) {
        return messages
            .filter(msg => msg.content?.trim())
            .map(msg => ({
                role: msg._getType() === 'human' ? 'user' : 
                      msg._getType() === 'ai' ? 'assistant' : 'system',
                content: msg.content || msg.text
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
        let session;
        try {
            // Сначала убедимся, что модель инициализирована
            await this.waitForInitialization();
            
            const { message, sessionId, systemPrompt } = req.body;
            
            if (!message || !sessionId) {
                const missingFields = [];
                if (!message) missingFields.push('message');
                if (!sessionId) missingFields.push('sessionId');
                throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
            }

            // Получаем сессию
            session = await this.sessionManager.getOrCreate(sessionId, {
                type: 'simple'
            });

            // Если это первое сообщение и передан системный промпт, добавляем его
            if (session.messages.length === 0 && systemPrompt) {
                session.messages.push(new SystemMessage(systemPrompt));
            }

            console.log('Processing simple chat message:', {
                sessionId,
                message,
                messagesCount: session.messages.length,
                hasSystemPrompt: session.messages.some(msg => msg._getType() === 'system')
            });

            // Добавляем сообщение пользователя в сессию
            const userMessage = new HumanMessage(message);
            session.messages.push(userMessage);

            // Форматируем все сообщения для модели
            const formattedMessages = this.formatMessagesForModel(session.messages);

            // Настраиваем стрим
            this.setupResponseStream(res);

            // Получаем стрим от GigaChat
            const stream = await this.model.stream({
                messages: formattedMessages,
                temperature: 0.7,
                max_tokens: 2000
            });

            let responseContent = '';
            let buffer = '';

            try {
                for await (const chunk of stream) {
                    if (chunk.choices?.[0]?.delta?.content) {
                        const content = chunk.choices[0].delta.content;
                        
                        // Добавляем в общий ответ
                        responseContent += content;
                        
                        // Буферизируем контент для отправки
                        buffer += content;
                        
                        // Отправляем буфер, когда накопится достаточно данных
                        if (buffer.length >= 500 || chunk.choices[0].finish_reason) {
                            this.sendChunk(res, { content: buffer });
                            buffer = '';
                        }
                    }
                }

                // Отправляем оставшийся буфер, если он есть
                if (buffer) {
                    this.sendChunk(res, { content: buffer });
                }

                // Сохраняем ответ ассистента в сессию
                if (responseContent) {
                    const assistantMessage = new AIMessage(responseContent);
                    session.messages.push(assistantMessage);
                    
                    // Форматируем все сообщения для фронтенда и отправляем их
                    const formattedMessages = this.formatMessages(session.messages);
                    this.sendChunk(res, { messages: formattedMessages });
                }
            } catch (streamError) {
                console.error('Stream processing error:', streamError);
                // Если произошла ошибка в процессе стриминга, отправляем то, что успели получить
                if (responseContent) {
                    const assistantMessage = new AIMessage(responseContent);
                    session.messages.push(assistantMessage);
                    
                    // Форматируем все сообщения для фронтенда и отправляем их
                    const formattedMessages = this.formatMessages(session.messages);
                    this.sendChunk(res, { messages: formattedMessages });
                }
            }

            this.endStream(res);

        } catch (error) {
            console.error('Request handling error:', error);
            const errorResponse = await this.handleError(session, error);
            this.sendChunk(res, errorResponse);
            this.endStream(res);
        }
    }

    // Улучшаем метод отправки чанков
    sendChunk(res, data) {
        try {
            const chunk = `data: ${JSON.stringify(data)}\n\n`;
            res.write(chunk);
        } catch (error) {
            console.error('Error sending chunk:', error);
        }
    }
}