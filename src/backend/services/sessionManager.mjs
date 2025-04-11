import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { reactAgentService } from './reactAgentService.mjs';
import { graphAgentService } from './graphAgentService.mjs';
import { predefinedAgentService } from './predefined/predefinedAgentService.mjs';

const SESSION_TIMEOUT = 1000 * 60 * 60; // 1 час

export class SessionManager {
    constructor() {
        this.sessions = new Map();
    }

    generateSessionId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    async getOrCreate(sessionId, config) {
        if (sessionId && this.sessions.has(sessionId)) {
            return this.sessions.get(sessionId);
        }

        const newSessionId = sessionId || this.generateSessionId();
        const session = await this.createSession(newSessionId, config);
        
        this.sessions.set(newSessionId, session);
        
        // Автоматическая очистка
        setTimeout(() => {
            this.sessions.delete(newSessionId);
        }, SESSION_TIMEOUT);
        
        return session;
    }

    async createSession(sessionId, config) {
        const { type, systemPrompt, agentConfig, predefinedAgentName } = config || {};
        
        const baseSession = {
            id: sessionId,
            type,
            messages: [new SystemMessage(systemPrompt || '')],
            created: Date.now()
        };

        switch (type) {
            case 'simple':
                return {
                    ...baseSession,
                    systemPrompt
                };
            
            case 'react':
                console.log('Creating React agent session with config:', agentConfig);
                const { agent: reactAgent } = await reactAgentService.createAgent(systemPrompt, agentConfig.tools);
                return {
                    ...baseSession,
                    agent: reactAgent,
                    tools: agentConfig.tools.map(tool => ({
                        ...tool,
                        available: true
                    }))
                };
            
            case 'graph':
                console.log('Creating Graph agent session with config:', agentConfig);
                const graphAgent = await graphAgentService.createAgentGraph(agentConfig, sessionId);
                return {
                    ...baseSession,
                    agent: graphAgent,
                    config: agentConfig
                };
            
            case 'predefined':
                console.log('Creating Predefined agent session:', predefinedAgentName);
                if (!predefinedAgentName) {
                    throw new Error('predefinedAgentName is required for predefined agent');
                }
                
                const predefinedAgent = await predefinedAgentService.createAgent(
                    predefinedAgentName, 
                    {}, // Пустая конфигурация, так как агент предопределен
                    sessionId
                );
                
                return {
                    ...baseSession,
                    agent: predefinedAgent,
                    predefinedAgentName
                };
            
            default:
                throw new Error(`Unsupported session type: ${type}`);
        }
    }

    get(sessionId) {
        return this.sessions.get(sessionId);
    }

    delete(sessionId) {
        return this.sessions.delete(sessionId);
    }
}

export const sessionManager = new SessionManager(); 