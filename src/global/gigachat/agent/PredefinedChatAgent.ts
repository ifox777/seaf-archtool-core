/*
  Copyright (C) 2025 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexander Romashin, Sber

  Contributors:
      Alexander Romashin, Sber - 2025
*/

import { AiAgent } from '@global/gigachat/agent/AiAgent';
import { SessionStorageRepository } from '@global/gigachat/session/SessionStorageRepository';
import { AgentType } from '@global/gigachat/agent/type/AgentType';
import { AgentConfig } from '@global/gigachat/agent/type/AgentConfig';
import { PredefinedAgentConfig } from '@global/gigachat/agent/type/PredefinedAgentConfig';
import { ContentChunk } from '@global/gigachat/agent/type/ContentChunk';
import { FileAttachment } from '../files/types/FileAttachment';
import {getLoggerWithTag} from '@global/logger/v2/logger';

const LOGGER_NAME = 'PredefinedChatAgent';
const logger = getLoggerWithTag(LOGGER_NAME);

// Интерфейс для реестра агентов (будет импортироваться из backend в конструкторе)
interface IPredefinedAgentRegistry {
  getAgent(agentKey: string): any;
  createAgentInstance(agentKey: string, config: any, sessionId: string): Promise<any>;
  getAgentInstance(sessionId: string, agentKey: string): any;
  destroySessionInstances(sessionId: string): Promise<void>;
}

export class PredefinedChatAgent implements AiAgent {
  sessionManager: SessionStorageRepository;
  private agentRegistry: IPredefinedAgentRegistry | null = null;
  private predefinedAgentService: any; // Fallback к старой реализации

  constructor(sessionManager: SessionStorageRepository, agentRegistry?: IPredefinedAgentRegistry) {
    this.sessionManager = sessionManager;
    this.agentRegistry = agentRegistry || null;
  }

  type: AgentType = 'predefined';
  description = 'Предопределённые агенты для специализированных задач';

  async startNewChat(systemPrompt: string, config: AgentConfig, sessionId?: string): Promise<string> {
    if (sessionId) {
      // Получаем существующую сессию и обновляем её конфигурацию
      const existingSession = await this.sessionManager.get(sessionId);
      if (existingSession) {
        existingSession.config = config;
        // Обновляем системный промпт в первом сообщении если оно есть
        if (existingSession.messages.length > 0 && existingSession.messages[0].type === 'system') {
          existingSession.messages[0].content = systemPrompt;
        }
        await this.sessionManager.update(existingSession);
      }
      await this.sessionManager.touch(sessionId);
      return sessionId;
    }
    
    const session = await this.sessionManager.create({
      systemPrompt,
      type: this.type,
      agentConfig: config
    });
    
    return session.id;
  }

  async* handleMessage(message: string, sessionId: string, attachments?: FileAttachment[]): AsyncIterable<ContentChunk> {
    const session = await this.sessionManager.get(sessionId);
    
    if (!session) {
      const content = '[predefined-error] Сессия не найдена';
      logger.error(() => `Session not found: ${sessionId}`);
      yield { type: 'content', content };
      return;
    }

    const config = session.config as PredefinedAgentConfig;
    
    logger.debug(() => `PredefinedChatAgent config: ${JSON.stringify(config)}`);
    
    if (!config.predefinedAgents || Object.keys(config.predefinedAgents).length === 0) {
      const content = '[predefined-error] Не настроены predefined агенты в конфигурации';
      logger.error(() => 'No predefined agents configured');
      yield { type: 'content', content };
      return;
    }

    // Получаем первого доступного агента (в будущем можно добавить логику выбора)
    const agentKey = Object.keys(config.predefinedAgents)[0];
    
    if (!this.agentRegistry) {
      const content = '[predefined-error] Реестр predefined агентов не инициализирован (доступно только в портальном режиме)';
      logger.error(() => 'Predefined agent registry not initialized');
      yield { type: 'content', content };
      return;
    }

    try {
      // Получаем или создаем экземпляр агента
      let agentInstance = this.agentRegistry.getAgentInstance(sessionId, agentKey);
      
      if (!agentInstance) {
        logger.debug(() => `Creating new agent instance: ${agentKey} for session ${sessionId}`);
        agentInstance = await this.agentRegistry.createAgentInstance(agentKey, config, sessionId);
      }

      // Получаем агента из реестра
      const agent = this.agentRegistry.getAgent(agentKey);
      if (!agent) {
        const content = `[predefined-error] Агент '${agentKey}' не найден в реестре`;
        logger.error(() => `Agent not found in registry: ${agentKey}`);
        yield { type: 'content', content };
        return;
      }

      // Контекст для выполнения запроса
      const context = {
        sessionId,
        messages: [], // Можно добавить историю сообщений из сессии
        config,
        thinking: (content: string) => {
          // Отправляем thinking updates как отдельные чанки
          logger.debug(() => `Thinking update: ${content}`);
        }
      };

      // Выполняем запрос
      logger.debug(() => `Executing query with agent ${agentKey}: ${message.substring(0, 100)}...`);
      const response = await agent.executeQuery(message, agentInstance, context);

      // Возвращаем ответ как content chunk
      yield {
        type: 'content',
        content: response.content
      };

      // Добавляем метаданные если есть
      if (response.metadata) {
        yield {
          type: 'metadata',
          content: JSON.stringify(response.metadata)
        };
      }

    } catch (error) {
      const content = `[predefined-error] Ошибка при обработке запроса: ${error.message}`;
      logger.error(() => `Error processing message: ${error.message}`, error);
      yield { type: 'content', content };
    }
  }

  async endChat(sessionId: string): Promise<void> {
    try {
      // Уничтожаем все экземпляры агентов для сессии
      if (this.agentRegistry) {
        await this.agentRegistry.destroySessionInstances(sessionId);
        logger.debug(() => `Destroyed agent instances for session ${sessionId}`);
      }
      
      // Удаляем сессию
      await this.sessionManager.delete(sessionId);
      logger.debug(() => `Session ${sessionId} ended`);
    } catch (error) {
      logger.error(() => `Error ending session ${sessionId}: ${error.message}`, error);
    }
  }
}
