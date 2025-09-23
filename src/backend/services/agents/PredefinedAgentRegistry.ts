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

import { IPredefinedAgent, PredefinedAgentConfig, PredefinedAgentInstance } from './types/PredefinedAgentInterface';
import { KnowledgeBaseAgent } from './KnowledgeBaseAgent';
import { logger } from '@back/utils/logger/index.mjs';

const LOGGER_NAME = 'PredefinedAgentRegistry';

/**
 * Информация об агенте для реестра
 */
export interface AgentInfo {
  key: string;
  displayName: string;
  description: string;
  version: string;
  capabilities: string[];
  isAvailable: boolean;
}

/**
 * Реестр predefined агентов
 * Управляет регистрацией, поиском и жизненным циклом агентов
 */
export class PredefinedAgentRegistry {
  private agents: Map<string, IPredefinedAgent> = new Map();
  private instances: Map<string, Map<string, PredefinedAgentInstance>> = new Map(); // sessionId -> agentKey -> instance

  constructor() {
    this.registerBuiltInAgents();
  }

  /**
   * Регистрирует встроенных агентов
   */
  private registerBuiltInAgents(): void {
    try {
      // Регистрируем KB агент с LangGraph и GigaChat
      this.registerAgent(new KnowledgeBaseAgent());
      
      logger.log('Built-in agents registered successfully', LOGGER_NAME, 'info');
    } catch (error) {
      logger.error(`Error registering built-in agents: ${error.message}`, LOGGER_NAME);
    }
  }

  /**
   * Регистрирует нового агента в реестре
   */
  registerAgent(agent: IPredefinedAgent): void {
    if (this.agents.has(agent.key)) {
      logger.warn(`Agent with key '${agent.key}' is already registered. Overriding.`, LOGGER_NAME);
    }

    this.agents.set(agent.key, agent);
    logger.log(`Agent '${agent.key}' (${agent.displayName}) registered`, LOGGER_NAME, 'debug');
  }

  /**
   * Отменяет регистрацию агента
   */
  unregisterAgent(agentKey: string): boolean {
    if (!this.agents.has(agentKey)) {
      logger.warn(`Agent with key '${agentKey}' not found for unregistration`, LOGGER_NAME);
      return false;
    }

    // Уничтожаем все активные экземпляры этого агента
    this.destroyAllInstancesOfAgent(agentKey);
    
    this.agents.delete(agentKey);
    logger.log(`Agent '${agentKey}' unregistered`, LOGGER_NAME, 'debug');
    return true;
  }

  /**
   * Получает агента по ключу
   */
  getAgent(agentKey: string): IPredefinedAgent | undefined {
    return this.agents.get(agentKey);
  }

  /**
   * Получает список всех зарегистрированных агентов
   */
  getAgentsList(): AgentInfo[] {
    return Array.from(this.agents.values()).map(agent => ({
      key: agent.key,
      displayName: agent.displayName,
      description: agent.description,
      version: agent.version,
      capabilities: this.getAgentCapabilities(agent),
      isAvailable: true // В будущем можно добавить проверку доступности
    }));
  }

  /**
   * Получает агентов с определенной возможностью
   */
  getAgentsByCapability(capability: string): AgentInfo[] {
    return this.getAgentsList().filter(agentInfo => 
      agentInfo.capabilities.includes(capability)
    );
  }

  /**
   * Создает экземпляр агента для сессии
   */
  async createAgentInstance(
    agentKey: string, 
    config: PredefinedAgentConfig, 
    sessionId: string
  ): Promise<PredefinedAgentInstance> {
    const agent = this.getAgent(agentKey);
    if (!agent) {
      throw new Error(`Agent with key '${agentKey}' not found`);
    }

    try {
      const instance = await agent.createInstance(config, sessionId);
      
      // Сохраняем экземпляр в реестре
      if (!this.instances.has(sessionId)) {
        this.instances.set(sessionId, new Map());
      }
      this.instances.get(sessionId)!.set(agentKey, instance);

      logger.log(`Created instance of '${agentKey}' for session '${sessionId}'`, LOGGER_NAME, 'debug');
      return instance;
    } catch (error) {
      logger.error(`Error creating instance of '${agentKey}': ${error.message}`, LOGGER_NAME);
      throw error;
    }
  }

  /**
   * Получает экземпляр агента для сессии
   */
  getAgentInstance(sessionId: string, agentKey: string): PredefinedAgentInstance | undefined {
    return this.instances.get(sessionId)?.get(agentKey);
  }

  /**
   * Получает все экземпляры агентов для сессии
   */
  getSessionInstances(sessionId: string): Map<string, PredefinedAgentInstance> {
    return this.instances.get(sessionId) || new Map();
  }

  /**
   * Уничтожает экземпляр агента
   */
  async destroyAgentInstance(sessionId: string, agentKey: string): Promise<void> {
    const sessionInstances = this.instances.get(sessionId);
    if (!sessionInstances) {
      logger.warn(`No instances found for session '${sessionId}'`, LOGGER_NAME);
      return;
    }

    const instance = sessionInstances.get(agentKey);
    if (!instance) {
      logger.warn(`No instance of '${agentKey}' found for session '${sessionId}'`, LOGGER_NAME);
      return;
    }

    const agent = this.getAgent(agentKey);
    if (agent) {
      try {
        await agent.destroyInstance(instance);
      } catch (error) {
        logger.error(`Error destroying instance of '${agentKey}': ${error.message}`, LOGGER_NAME);
      }
    }

    sessionInstances.delete(agentKey);
    if (sessionInstances.size === 0) {
      this.instances.delete(sessionId);
    }

    logger.log(`Destroyed instance of '${agentKey}' for session '${sessionId}'`, LOGGER_NAME, 'debug');
  }

  /**
   * Уничтожает все экземпляры агентов для сессии
   */
  async destroySessionInstances(sessionId: string): Promise<void> {
    const sessionInstances = this.instances.get(sessionId);
    if (!sessionInstances) {
      logger.log(`No instances found for session '${sessionId}'`, LOGGER_NAME, 'debug');
      return;
    }

    const agentKeys = Array.from(sessionInstances.keys());
    await Promise.all(
      agentKeys.map(agentKey => this.destroyAgentInstance(sessionId, agentKey))
    );

    logger.log(`Destroyed all instances for session '${sessionId}'`, LOGGER_NAME, 'debug');
  }

  /**
   * Уничтожает все экземпляры конкретного агента
   */
  private async destroyAllInstancesOfAgent(agentKey: string): Promise<void> {
    const agent = this.getAgent(agentKey);
    if (!agent) return;

    const sessionsToClean: string[] = [];
    
    for (const [sessionId, sessionInstances] of this.instances.entries()) {
      if (sessionInstances.has(agentKey)) {
        sessionsToClean.push(sessionId);
      }
    }

    await Promise.all(
      sessionsToClean.map(sessionId => this.destroyAgentInstance(sessionId, agentKey))
    );

    logger.log(`Destroyed all instances of agent '${agentKey}'`, LOGGER_NAME, 'debug');
  }

  /**
   * Получает возможности агента
   */
  private getAgentCapabilities(agent: IPredefinedAgent): string[] {
    try {
      // Получаем список стандартных возможностей
      const standardCapabilities = ['basic-chat', 'text-processing'];
      
      // Проверяем поддержку каждой возможности
      const supportedCapabilities = standardCapabilities.filter(capability => 
        agent.supportsCapability(capability)
      );

      // Добавляем специфичные возможности на основе типа агента
      if (agent.key === 'kb') {
        supportedCapabilities.push('knowledge-search', 'document-retrieval');
      }

      return supportedCapabilities;
    } catch (error) {
      logger.warn(`Error getting capabilities for agent '${agent.key}': ${error.message}`, LOGGER_NAME);
      return ['basic-chat'];
    }
  }

  /**
   * Получает статистику по использованию агентов
   */
  getUsageStatistics(): { totalAgents: number; totalInstances: number; sessionCount: number } {
    const totalInstances = Array.from(this.instances.values())
      .reduce((sum, sessionInstances) => sum + sessionInstances.size, 0);

    return {
      totalAgents: this.agents.size,
      totalInstances,
      sessionCount: this.instances.size
    };
  }

  /**
   * Очищает все неактивные экземпляры (можно вызывать периодически)
   */
  async cleanupInactiveInstances(): Promise<void> {
    // В будущем здесь можно добавить логику для определения неактивных сессий
    // и их очистки на основе времени последней активности
    logger.log('Cleanup of inactive instances completed', LOGGER_NAME, 'debug');
  }
}

// Создаем единственный экземпляр реестра (синглтон)
export const predefinedAgentRegistry = new PredefinedAgentRegistry();
