import { BaseChatController } from './baseChat.mjs';
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { predefinedAgentService } from '../predefined/predefinedAgentService.mjs';

export class PredefinedAgentController extends BaseChatController {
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
            
            if (!session.agent || !session.predefinedAgentName) {
                throw new Error('Предопределенный агент не инициализирован');
            }

            console.log('Обработка сообщения для предопределенного агента:', {
                sessionId,
                agentName: session.predefinedAgentName,
                query,
                messagesCount: session.messages.length
            });

            // Добавляем сообщение пользователя
            const userMessage = new HumanMessage(query);
            session.messages.push(userMessage);

            // Настраиваем стрим
            this.setupResponseStream(res);

            try {
                // Создаем callback-функцию для отправки процесса мышления на фронтенд
                const onThinkingUpdate = (thinking) => {
                    console.log('Отправка результата анализа запроса на фронтенд');
                    console.log('Содержимое thinking:', thinking.substring(0, 100) + '...');
                    this.sendChunk(res, { thinking });
                };

                // Выполняем запрос к предопределенному агенту с поддержкой стриминга процесса мышления
                const response = await predefinedAgentService.executeQuery(
                    session.predefinedAgentName,
                    query,
                    session.agent,
                    session.messages,
                    sessionId,
                    onThinkingUpdate
                );

                // Создаем сообщение от ассистента
                const aiMessage = new AIMessage(response);
                session.messages.push(aiMessage);

                // Отправляем ответ
                this.sendChunk(res, { content: response });
                this.endStream(res);

                return { content: response };
            } catch (error) {
                console.error('Ошибка при выполнении запроса к предопределенному агенту:', error);
                
                const errorMessage = `Произошла ошибка при выполнении запроса: ${error.message || 'Неизвестная ошибка'}`;
                const aiMessage = new AIMessage(errorMessage);
                session.messages.push(aiMessage);
                
                this.sendChunk(res, { content: errorMessage });
                this.endStream(res);
                
                return { error: error.message };
            }
        } catch (error) {
            console.error('Ошибка при обработке сообщения:', error);
            
            const errorResponse = await this.handleError(
                session || { messages: [] }, 
                error
            );
            
            this.sendChunk(res, { content: errorResponse.error });
            this.endStream(res);
            
            return errorResponse;
        }
    }
} 