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

import { 
  IPredefinedAgent, 
  PredefinedAgentConfig, 
  PredefinedAgentInstance, 
  PredefinedAgentContext,
  PredefinedAgentResponse 
} from './types/PredefinedAgentInterface';
import {getLoggerWithTag} from '@global/logger/v2/logger';

/**
 * Абстрактный базовый класс для всех predefined агентов
 * Предоставляет общую функциональность и шаблон для реализации
 */
export abstract class BasePredefinedAgent implements IPredefinedAgent {
  protected readonly loggerName: string;
  protected readonly logger: any;

  constructor() {
    this.loggerName = `PredefinedAgent:${this.key}`;
    this.logger = getLoggerWithTag(this.loggerName);
  }

  // Абстрактные свойства, которые должны быть реализованы в наследниках
  abstract readonly key: string;
  abstract readonly displayName: string;
  abstract readonly description: string;
  abstract readonly version: string;

  /**
   * Создает новый экземпляр агента для сессии
   * Базовая реализация - наследники могут переопределить для специфичной логики
   */
  async createInstance(config: PredefinedAgentConfig, sessionId: string): Promise<PredefinedAgentInstance> {
    this.logger.debug(() => `Creating instance for session ${sessionId}`);
    
    const instance: PredefinedAgentInstance = {
      sessionId,
      agentKey: this.key,
      config,
      data: await this.initializeAgentData(config, sessionId)
    };

    this.logger.debug(() => `Instance created successfully for session ${sessionId}`);
    return instance;
  }

  /**
   * Выполняет запрос пользователя
   * Базовая реализация с обработкой ошибок и логированием
   */
  async executeQuery(
    query: string, 
    instance: PredefinedAgentInstance, 
    context: PredefinedAgentContext
  ): Promise<PredefinedAgentResponse> {
    const startTime = Date.now();
    
    this.logger.debug(() => `Executing query for session ${instance.sessionId}: ${query.substring(0, 100)}...`);

    try {
      // Вызываем защищенный метод для обработки запроса
      const response = await this.processQuery(query, instance, context);
      
      const processingTime = Date.now() - startTime;
      this.logger.debug(() => `Query executed successfully in ${processingTime}ms`);

      // Добавляем метаданные к ответу
      return {
        ...response,
        metadata: {
          ...response.metadata,
          processingTime,
          agentKey: this.key,
          agentVersion: this.version
        }
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      this.logger.error(() => `Error executing query: ${error.message}`, error);
      
      // Возвращаем пользователю понятное сообщение об ошибке
      return {
        content: this.formatErrorMessage(error),
        metadata: {
          processingTime,
          agentKey: this.key,
          agentVersion: this.version,
          error: true,
          errorMessage: error.message
        }
      };
    }
  }

  /**
   * Завершает работу с экземпляром агента
   * Базовая реализация - наследники могут переопределить для cleanup логики
   */
  async destroyInstance(instance: PredefinedAgentInstance): Promise<void> {
    this.logger.debug(() => `Destroying instance for session ${instance.sessionId}`);
    
    try {
      await this.cleanupAgentData(instance);
      this.logger.debug(() => `Instance destroyed successfully for session ${instance.sessionId}`);
    } catch (error) {
      this.logger.error(() => `Error destroying instance: ${error.message}`, error);
    }
  }

  /**
   * Проверяет, поддерживает ли агент указанную возможность
   * Базовая реализация - наследники могут переопределить
   */
  supportsCapability(capability: string): boolean {
    const supportedCapabilities = this.getSupportedCapabilities();
    return supportedCapabilities.includes(capability);
  }

  // Защищенные методы для переопределения в наследниках

  /**
   * Инициализирует данные агента при создании экземпляра
   * Наследники могут переопределить для специфичной инициализации
   */
  protected async initializeAgentData(config: PredefinedAgentConfig, sessionId: string): Promise<any> {
    return {
      createdAt: new Date().toISOString(),
      sessionId,
      agentKey: this.key
    };
  }

  /**
   * Основная логика обработки запроса
   * ДОЛЖЕН быть реализован в наследниках
   */
  protected abstract processQuery(
    query: string, 
    instance: PredefinedAgentInstance, 
    context: PredefinedAgentContext
  ): Promise<PredefinedAgentResponse>;

  /**
   * Очищает данные агента при уничтожении экземпляра
   * Наследники могут переопределить для специфичной очистки
   */
  protected async cleanupAgentData(instance: PredefinedAgentInstance): Promise<void> {
    // Базовая реализация - ничего не делаем
    // Наследники могут переопределить для очистки ресурсов
  }

  /**
   * Возвращает список поддерживаемых возможностей
   * Наследники могут переопределить
   */
  protected getSupportedCapabilities(): string[] {
    return ['basic-chat', 'text-processing'];
  }

  /**
   * Форматирует сообщение об ошибке для пользователя
   * Наследники могут переопределить для кастомизации сообщений
   */
  protected formatErrorMessage(error: Error): string {
    // Не показываем техническую информацию пользователю
    if (error.message.includes('GigaChat') || error.message.includes('API')) {
      return 'Временные проблемы с сервисом ИИ. Пожалуйста, попробуйте позже.';
    }
    
    return `Произошла ошибка при обработке запроса. Пожалуйста, попробуйте переформулировать вопрос.`;
  }

  /**
   * Вспомогательный метод для логирования
   */
  protected log(message: string, level: 'debug' | 'info' | 'warn' | 'error' = 'debug'): void {
    this.logger[level](() => message);
  }
}
