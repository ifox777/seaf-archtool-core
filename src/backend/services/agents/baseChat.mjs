import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { JsonataService } from '../jsonataService.mjs';

export class BaseChatController {
    constructor(sessionManager) {
        this.sessionManager = sessionManager;
        this.jsonataService = new JsonataService();
    }

    // Общий метод форматирования для фронтенда
    formatMessages(messages) {
        return messages.map(msg => {
            const type = msg._getType();
            return {
                content: msg.content,
                text: msg.content,
                role: type === 'human' ? 'user' : 
                      type === 'ai' ? 'assistant' : 'system',
                mine: type === 'human'
            };
        });
    }

    // Метод для преобразования сообщений в формат конкретной модели
    formatMessagesForModel(messages) {
        throw new Error('formatMessagesForModel must be implemented by child class');
    }

    // Метод для обработки ответа от модели
    formatModelResponse(response) {
        throw new Error('formatModelResponse must be implemented by child class');
    }

    // Метод для обработки JSONata запроса и обогащения системного промпта
    async enrichSystemPrompt(systemPrompt, jsonataQuery) {
        if (!jsonataQuery) return systemPrompt;

        try {
            const queryResult = await this.jsonataService.executeQuery(jsonataQuery);
            return this.jsonataService.formatContextPrompt(systemPrompt, queryResult);
        } catch (error) {
            console.error('Error executing JSONata query:', error);
            // В случае ошибки возвращаем оригинальный промпт
            return systemPrompt;
        }
    }

    // Общий метод обработки ошибок
    async handleError(session, error) {
        console.error('Chat error:', error);
        
        const errorMessage = new AIMessage(
            `Произошла ошибка при выполнении запроса: ${error.message}`
        );
        session.messages.push(errorMessage);
        
        return {
            error: error.message,
            messages: this.formatMessages(session.messages)
        };
    }

    // Общий метод для стриминга ответа
    setupResponseStream(res) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
    }

    // Метод для отправки чанка в стрим
    sendChunk(res, chunk) {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    // Метод для завершения стрима
    endStream(res) {
        res.write('data: [DONE]\n\n');
        res.end();
    }
}