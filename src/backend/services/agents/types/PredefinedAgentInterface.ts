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

/**
 * Конфигурация для создания predefined агента
 */
export interface PredefinedAgentConfig {
  pullDataTool?: (query: string, params?: any, origin?: any) => Promise<any>;
  jsonataParams?: any;
  jsonataOrigin?: string;
  model?: string;
  profanityCheck?: boolean;
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  n?: number;
  repetitionPenalty?: number;
  [key: string]: any; // Дополнительные параметры для агентов
}

/**
 * Экземпляр predefined агента
 */
export interface PredefinedAgentInstance {
  sessionId: string;
  agentKey: string;
  config: PredefinedAgentConfig;
  data?: any; // Внутренние данные агента
}

/**
 * Контекст выполнения запроса
 */
export interface PredefinedAgentContext {
  sessionId: string;
  messages: Array<{type: string, content: string}>;
  config: PredefinedAgentConfig;
  thinking?: (content: string) => void; // Callback для отправки процесса мышления
}

/**
 * Результат выполнения запроса агентом
 */
export interface PredefinedAgentResponse {
  content: string;
  thinking?: string;
  metadata?: {
    tokensUsed?: number;
    processingTime?: number;
    [key: string]: any;
  };
}

/**
 * Базовый интерфейс для всех predefined агентов
 */
export interface IPredefinedAgent {
  /**
   * Уникальный ключ агента (используется в конфигурации)
   */
  readonly key: string;
  
  /**
   * Отображаемое имя агента в UI
   */
  readonly displayName: string;
  
  /**
   * Описание возможностей агента
   */
  readonly description: string;
  
  /**
   * Версия агента
   */
  readonly version: string;
  
  /**
   * Создает новый экземпляр агента для сессии
   * @param config Конфигурация агента
   * @param sessionId ID сессии
   * @returns Экземпляр агента
   */
  createInstance(config: PredefinedAgentConfig, sessionId: string): Promise<PredefinedAgentInstance>;
  
  /**
   * Выполняет запрос пользователя
   * @param query Запрос пользователя
   * @param instance Экземпляр агента
   * @param context Контекст выполнения
   * @returns Ответ агента
   */
  executeQuery(
    query: string, 
    instance: PredefinedAgentInstance, 
    context: PredefinedAgentContext
  ): Promise<PredefinedAgentResponse>;
  
  /**
   * Завершает работу с экземпляром агента
   * @param instance Экземпляр агента
   */
  destroyInstance(instance: PredefinedAgentInstance): Promise<void>;
  
  /**
   * Проверяет, поддерживает ли агент указанную возможность
   * @param capability Название возможности
   */
  supportsCapability(capability: string): boolean;
}
