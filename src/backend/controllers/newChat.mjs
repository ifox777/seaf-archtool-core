import { sessionManager } from '../services/sessionManager.mjs';
import { SimpleChatController } from '../services/agents/simpleChat.mjs';
import { ReactAgentController } from '../services/agents/reactAgent.mjs';
import { GraphAgentController } from '../services/agents/graphAgent.mjs';
import { PredefinedAgentController } from '../services/agents/predefinedAgent.mjs';
import { SystemMessage } from "@langchain/core/messages";
import { predefinedAgentService } from '../services/predefined/predefinedAgentService.mjs';
import express from 'express';

// Создаем и инициализируем контроллеры
const simpleChat = new SimpleChatController(sessionManager);
const reactAgent = new ReactAgentController(sessionManager);
const graphAgent = new GraphAgentController(sessionManager);
const predefinedAgent = new PredefinedAgentController(sessionManager);

// Ожидаем инициализации всех контроллеров
const initControllers = async () => {
    console.log("[newChat] Waiting for controllers initialization...");
    try {
        // Ждем инициализации SimpleChatController
        if (simpleChat.waitForInitialization) {
            await simpleChat.waitForInitialization();
        }
        
        // Здесь можно добавить ожидание для других контроллеров, 
        // если они тоже требуют асинхронной инициализации
        
        console.log("[newChat] All controllers initialized successfully");
    } catch (error) {
        console.error("[newChat] Error initializing controllers:", error);
    }
};

// Запускаем инициализацию
initControllers();

export default (app) => {
    // Добавляем middleware для парсинга JSON
    app.use(express.json());

    // Эндпоинт для получения списка предопределенных агентов
    app.get('/new/chat/predefined-agents', (req, res) => {
        try {
            const agents = predefinedAgentService.getAgentsList();
            res.json({ agents });
        } catch (error) {
            console.error('Error getting predefined agents:', error);
            res.status(500).json({ 
                error: error.message || 'Failed to get predefined agents' 
            });
        }
    });

    // Используем префикс /new для новых эндпоинтов
    app.post('/new/chat/start', async (req, res) => {
        const { systemPrompt, type = 'simple', agentConfig, jsonataQuery, predefinedAgentName } = req.body;
        
        try {
            console.log('Starting chat with config:', { 
                type, 
                systemPrompt, 
                agentConfig, 
                jsonataQuery,
                predefinedAgentName
            });
            
            // Проверяем, инициализирован ли simpleChat, если это simple тип
            if (type === 'simple' && simpleChat.waitForInitialization) {
                await simpleChat.waitForInitialization();
            }
            
            // Создаем начальную сессию с правильным типом и конфигурацией
            const session = await sessionManager.getOrCreate(null, {
                type,
                systemPrompt,
                agentConfig,
                predefinedAgentName
            });

            // Определяем контроллер на основе типа
            let controller;
            switch (type) {
                case 'react':
                    controller = reactAgent;
                    break;
                case 'graph':
                    controller = graphAgent;
                    break;
                case 'predefined':
                    controller = predefinedAgent;
                    break;
                default:
                    controller = simpleChat;
            }

            // Если есть JSONata запрос, обогащаем системный промпт
            let finalPrompt = systemPrompt;
            if (jsonataQuery) {
                console.log('Enriching system prompt with JSONata query:', jsonataQuery);
                finalPrompt = await controller.enrichSystemPrompt(systemPrompt, jsonataQuery);
                console.log('Enriched system prompt:', finalPrompt);
            }

            // Инициализируем сессию
            session.messages = finalPrompt 
                ? [new SystemMessage(finalPrompt)]
                : [];
            
            // Форматируем сообщения в зависимости от типа контроллера
            const formattedMessages = controller.formatMessages ? 
                controller.formatMessages(session.messages) : 
                session.messages;

            res.json({
                sessionId: session.id,
                messages: formattedMessages
            });
        } catch (error) {
            console.error('Error starting chat:', error);
            res.status(500).json({ 
                error: error.message || 'Failed to start chat session' 
            });
        }
    });

    // Обработка сообщений с учетом асинхронной инициализации
    app.post('/new/chat/message', async (req, res) => {
        // Проверяем, инициализирован ли контроллер
        if (simpleChat.waitForInitialization) {
            await simpleChat.waitForInitialization();
        }
        simpleChat.handleMessage(req, res);
    });
    
    app.post('/new/chat/execute-agent', (req, res) => reactAgent.handleMessage(req, res));
    app.post('/new/chat/execute-graph-agent', (req, res) => graphAgent.handleMessage(req, res));
    app.post('/new/chat/execute-predefined-agent', (req, res) => predefinedAgent.handleMessage(req, res));
    app.post('/new/chat/end', async (req, res) => {
        const { sessionId } = req.body;
        if (sessionId) {
            sessionManager.delete(sessionId);
            res.json({ success: true });
        } else {
            res.status(400).json({ error: 'SessionId is required' });
        }
    });
}; 