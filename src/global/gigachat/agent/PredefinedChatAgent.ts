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
import logger from '@global/logger/logger.mjs';

const LOGGER_NAME = 'PredefinedChatAgent';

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
      yield { content };
      return;
    }

    session.messages.push({ type: 'human', content: message });
    await this.sessionManager.update(session);
    
    const config = session.config as PredefinedAgentConfig | undefined;
    
    if (!config?.predefinedAgents) {
      const content = '[predefined-error] Конфигурация предопределённых агентов не найдена';
      session.messages.push({ type: 'ai', content });
      yield { content };
      return;
    }

    try {
      // Используем новый реестр агентов если доступен, иначе fallback к старой реализации
      if (this.agentRegistry) {
        yield* this.handleMessageWithNewRegistry(message, session, config);
      } else {
        yield* this.handleMessageWithLegacyService(message, session, config);
      }
    } catch (error) {
      logger.error(`Неожиданная ошибка в PredefinedChatAgent: ${error.message}`, LOGGER_NAME);
      const content = `[predefined-error] Неожиданная ошибка: ${error.message}`;
      session.messages.push({ type: 'ai', content });
      yield { content };
    }
  }

  /**
   * Обработка сообщения через новый реестр агентов
   */
  private async* handleMessageWithNewRegistry(
    message: string, 
    session: any, 
    config: PredefinedAgentConfig
  ): AsyncIterable<ContentChunk> {
    // Определяем, какого предопределённого агента использовать
    const agentKeys = Object.keys(config.predefinedAgents);
    if (agentKeys.length === 0) {
      const content = '[predefined-error] Нет доступных предопределённых агентов';
      session.messages.push({ type: 'ai', content });
      yield { content };
      return;
    }

    const selectedAgentKey = agentKeys[0]; // Пока берём первого
    logger.log(`[predefined-debug] Processing query with agent: ${selectedAgentKey}`, LOGGER_NAME, 'debug');

    try {
      // Проверяем, есть ли уже экземпляр агента в сессии
      let agentInstance = this.agentRegistry!.getAgentInstance(session.id, selectedAgentKey);
      
      if (!agentInstance) {
        // Создаём новый экземпляр агента
        agentInstance = await this.agentRegistry!.createAgentInstance(
          selectedAgentKey,
          config,
          session.id
        );
        session.selectedPredefinedAgent = selectedAgentKey;
        await this.sessionManager.update(session);
        logger.log(`Создан экземпляр агента ${selectedAgentKey} для сессии ${session.id}`, LOGGER_NAME, 'debug');
      }

      // Получаем агента для выполнения запроса
      const agent = this.agentRegistry!.getAgent(selectedAgentKey);
      if (!agent) {
        const content = `[predefined-error] Агент ${selectedAgentKey} не найден в реестре`;
        session.messages.push({ type: 'ai', content });
        yield { content };
        return;
      }

      // Подготавливаем контекст для агента
      const context = {
        sessionId: session.id,
        messages: session.messages,
        config,
        thinking: (thinkingContent: string) => {
          // Отправляем thinking только в детальный лог бэкенда
          logger.log(`[predefined-thinking] ${thinkingContent}`, LOGGER_NAME, 'debug');
        }
      };

      // Выполняем запрос к агенту
      logger.log(`[predefined-debug] Executing query with agent ${selectedAgentKey}`, LOGGER_NAME, 'debug');
      const response = await agent.executeQuery(message, agentInstance, context);
      
      // Debug информация о токенах
      const tokensUsed = response.metadata?.tokensUsed || 0;
      logger.log(`[predefined-debug] Agent response completed. Tokens used: ${tokensUsed}`, LOGGER_NAME, 'debug');
      
      session.messages.push({ type: 'ai', content: response.content });
      await this.sessionManager.update(session);
      
      // Возвращаем результат
      yield { 
        content: response.content,
        tokens: response.metadata?.tokensUsed ? {
          total: response.metadata.tokensUsed,
          prompt: Math.floor(response.metadata.tokensUsed * 0.3),
          completion: Math.floor(response.metadata.tokensUsed * 0.7)
        } : undefined
      };

    } catch (error) {
      logger.error(`Ошибка при работе с новым реестром агентов: ${error.message}`, LOGGER_NAME);
      const content = `[predefined-error] Ошибка при выполнении запроса: ${error.message}`;
      session.messages.push({ type: 'ai', content });
      yield { content };
    }
  }

  /**
   * Fallback обработка через старую реализацию
   */
  private async* handleMessageWithLegacyService(
    message: string, 
    session: any, 
    config: PredefinedAgentConfig
  ): AsyncIterable<ContentChunk> {
    // Попытка загрузить predefinedAgentService динамически из старой реализации
    if (!this.predefinedAgentService) {
      try {
        const module = await import('../../../../../../public/workspace/services/predefined/predefinedAgentService.mjs');
        this.predefinedAgentService = module.predefinedAgentService;
        logger.log('PredefinedAgentService загружен успешно (fallback)', LOGGER_NAME, 'debug');
      } catch (importError) {
        logger.error(`Ошибка при загрузке PredefinedAgentService: ${importError.message}`, LOGGER_NAME);
        const content = '[predefined-error] Не удалось загрузить сервис предопределённых агентов';
        session.messages.push({ type: 'ai', content });
        yield { content };
        return;
      }
    }

    // Остальная логика как в оригинальной реализации
    const agentKeys = Object.keys(config.predefinedAgents);
    if (agentKeys.length === 0) {
      const content = '[predefined-error] Нет доступных предопределённых агентов';
      session.messages.push({ type: 'ai', content });
      yield { content };
      return;
    }

    const selectedAgentKey = agentKeys[0];
    logger.log(`Используем legacy агента: ${selectedAgentKey}`, LOGGER_NAME, 'debug');

    // Проверяем, есть ли уже агент в сессии, если нет - создаём
    if (!session.predefinedAgentInstance) {
      try {
        session.predefinedAgentInstance = await this.predefinedAgentService.createAgent(
          selectedAgentKey,
          {
            pullDataTool: config.pullDataTool,
            jsonataParams: config.jsonataParams,
            jsonataOrigin: config.jsonataOrigin,
            model: config.model,
            profanityCheck: config.profanityCheck,
            temperature: config.temperature,
            topP: config.topP,
            maxTokens: config.maxTokens,
            n: config.n,
            repetitionPenalty: config.repetitionPenalty
          },
          session.id
        );
        session.selectedPredefinedAgent = selectedAgentKey;
        await this.sessionManager.update(session);
        logger.log(`Legacy агент ${selectedAgentKey} создан для сессии ${session.id}`, LOGGER_NAME, 'debug');
      } catch (createError) {
        logger.error(`Ошибка при создании legacy агента ${selectedAgentKey}: ${createError.message}`, LOGGER_NAME);
        const content = `[predefined-error] Ошибка при создании агента: ${createError.message}`;
        session.messages.push({ type: 'ai', content });
        yield { content };
        return;
      }
    }

    // Выполняем запрос через legacy агента
    try {
      const response = await this.predefinedAgentService.executeQuery(
        session.selectedPredefinedAgent,
        message,
        session.predefinedAgentInstance,
        session.messages,
        session.id
      );

      session.messages.push({ type: 'ai', content: response });
      await this.sessionManager.update(session);
      
      yield { content: response };
      
    } catch (queryError) {
      logger.error(`Ошибка при выполнении запроса к legacy агенту: ${queryError.message}`, LOGGER_NAME);
      const content = `[predefined-error] Ошибка при выполнении запроса: ${queryError.message}`;
      session.messages.push({ type: 'ai', content });
      yield { content };
    }
  }

  async endChat(sessionId: string): Promise<void> {
    // Очищаем экземпляры агентов если используется новый реестр
    if (this.agentRegistry) {
      try {
        await this.agentRegistry.destroySessionInstances(sessionId);
        logger.log(`Destroyed agent instances for session ${sessionId}`, LOGGER_NAME, 'debug');
      } catch (error) {
        logger.warn(`Error destroying agent instances for session ${sessionId}: ${error.message}`, LOGGER_NAME);
      }
    }
    
    await this.sessionManager.invalidate(sessionId);
  }
}
