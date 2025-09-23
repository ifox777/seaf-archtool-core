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

import {AiAgent} from '@global/gigachat/agent/AiAgent';
import {SessionStorageRepository} from '@global/gigachat/session/SessionStorageRepository';
import {GigaChat} from 'gigachat';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import logger from '@global/logger/logger.mjs';
import {Message} from 'gigachat/interfaces/message';
import {PullDataToolFn} from '@global/gigachat/agent/type/PullDataToolFn';
import {GigachatOptionsFn} from '@global/gigachat/agent/type/GigachatOptionsFn';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';
import {SessionMessage} from '@global/gigachat/session/type/SessionMessage';
import {Chat} from 'gigachat/interfaces';
import {SimpleAgentConfig} from '@global/gigachat/agent/type/SimpleAgentConfig';
import {GigaChatFilesService, GigaChatFilesServiceImpl, FileAttachment} from '../files';

const LOGGER_NAME = 'SimpleChatAgent';

export class SimpleChatAgent implements AiAgent {
  sessionManager: SessionStorageRepository;
  gigachat: GigaChat;
  gigachatOptions: GigachatOptionsFn;
  filesService: GigaChatFilesService;

  constructor(
    sessionManager: SessionStorageRepository, 
    gigachatOptions: GigachatOptionsFn,
    filesService?: GigaChatFilesService
  ) {
    this.sessionManager = sessionManager;
    this.gigachatOptions = gigachatOptions;
    this.filesService = filesService || new GigaChatFilesServiceImpl(gigachatOptions);
  }

  type: AgentType = 'simple';
  description = 'Простой RAG на GigaChat';

  async startNewChat(systemPrompt: string, config: AgentConfig, sessionId?: string): Promise<string> {
    if (!this.gigachat) {
      this.gigachat = new GigaChat(await this.gigachatOptions());
    }
    if (sessionId) {
      await this.sessionManager.touch(sessionId);
      return sessionId;
    }
    const sessionSerializable = await this.sessionManager.create({
      systemPrompt,
      type: this.type,
      agentConfig: config
    });
    
    if (config.jsonataQuery) {
      logger.log(`Enriching system prompt with JSONata query: ${config.jsonataQuery}`, LOGGER_NAME, 'debug');
      systemPrompt = await this.enrichSystemPrompt(systemPrompt, config.jsonataQuery, config.pullDataTool, (config as SimpleAgentConfig).jsonataParams, (config as SimpleAgentConfig).jsonataOrigin, sessionSerializable.id);
      logger.log(`Enriched system prompt: ${systemPrompt}`, LOGGER_NAME, 'debug');
      
      // Обновляем системный промпт в сессии
      sessionSerializable.messages[0].content = systemPrompt;
      await this.sessionManager.update(sessionSerializable);
    }
    
    return sessionSerializable.id;
  }

  async* handleMessage(message: string, sessionId: string, attachments?: FileAttachment[]): AsyncIterable<ContentChunk> {
    if (!this.gigachat) {
      this.gigachat = new GigaChat(await this.gigachatOptions());
    }
    const session = await this.sessionManager.get(sessionId);
    session.messages.push({type: 'human', content: message});
    
    // Отправляем накопленные логи (если есть) при первом сообщении
    const pendingLogs = session.pendingLogs;
    if (pendingLogs && pendingLogs.length > 0) {
      // Отправляем логи и очищаем их из сессии
      session.pendingLogs = [];
      await this.sessionManager.update(session);
      yield { logs: pendingLogs };
    } else {
      await this.sessionManager.update(session);
    }
    
    // Обрабатываем файловые вложения
    let attachmentIds: string[] = [];
    if (attachments && attachments.length > 0) {
      try {
        logger.log(`Processing ${attachments.length} file attachments for session ${sessionId}`, LOGGER_NAME, 'debug');
        const result = await this.filesService.processAttachments(attachments, sessionId);
        
        if (result.failed.length > 0) {
          logger.warn(`Failed to process ${result.failed.length} files: ${result.failed.map(f => f.error).join(', ')}`, LOGGER_NAME);
        }
        
        attachmentIds = result.attachmentIds;
        logger.log(`Successfully processed ${result.processed.length} files, got GigaChat file IDs: ${attachmentIds.join(', ')}`, LOGGER_NAME, 'debug');
        
      } catch (error) {
        logger.error(`Error processing file attachments: ${error.message}`, LOGGER_NAME);
        // Продолжаем без файлов при ошибке
      }
    }
    
    const gigachatMessages = mapMessagesForModel(session.messages);
    const agentConfig = session.config as SimpleAgentConfig;
    const streamConfig: Chat = {
      messages: gigachatMessages,
      model: agentConfig.model,
      profanity_check: agentConfig.profanityCheck,
      temperature: agentConfig.temperature,
      top_p: agentConfig.topP,
      max_tokens: agentConfig.maxTokens,
      n: agentConfig.n,
      repetition_penalty: agentConfig.repetitionPenalty
    };
    
    // Добавляем файлы в последнее сообщение пользователя, если есть
    if (attachmentIds.length > 0 && gigachatMessages.length > 0) {
      const lastUserMessage = gigachatMessages[gigachatMessages.length - 1];
      if (lastUserMessage.role === 'user') {
        (lastUserMessage as any).attachments = attachmentIds;
        logger.log(`Added ${attachmentIds.length} file attachments to user message`, LOGGER_NAME, 'debug');
      }
    }
    
    // Логируем запрос к LLM
    logger.log(`Sending request to GigaChat API:`, LOGGER_NAME, 'debug');
    logger.log(`Model: ${streamConfig.model}`, LOGGER_NAME, 'debug');
    logger.log(`Temperature: ${streamConfig.temperature}, Top-p: ${streamConfig.top_p}`, LOGGER_NAME, 'debug');
    logger.log(`Max tokens: ${streamConfig.max_tokens}`, LOGGER_NAME, 'debug');
    logger.log(`Messages count: ${gigachatMessages.length}`, LOGGER_NAME, 'debug');
    logger.log(`Attachments: ${attachmentIds.length} files`, LOGGER_NAME, 'debug');
    logger.log(`Request config: ${JSON.stringify(streamConfig, null, 2)}`, LOGGER_NAME, 'debug');
    
    let totalTokens = 0;
    let responseTokens = 0;
    let lastChunkWithTokens = null;
    let fullResponse = ''; // Накапливаем полный ответ
    
    for await (const chunk of this.gigachat.stream(streamConfig)) {
      const content = chunk?.choices[0].delta.content;
      
      // Накапливаем полный ответ вместо добавления каждого чанка как отдельное сообщение
      if (content) {
        fullResponse += content;
      }
      
      // Считаем токены из ответа (если доступно)
      if (chunk && 'usage' in chunk && chunk.usage) {
        totalTokens = (chunk.usage as any).total_tokens || 0;
        responseTokens = (chunk.usage as any).completion_tokens || 0;
        lastChunkWithTokens = chunk;
      }
      
      // Передаем токены только если это последний chunk с usage
      const tokens = (chunk && 'usage' in chunk && chunk.usage) ? {
        total: (chunk.usage as any).total_tokens || 0,
        prompt: (chunk.usage as any).prompt_tokens || 0,
        completion: (chunk.usage as any).completion_tokens || 0
      } : undefined;
      
      yield {content, tokens};
    }
    
    // После завершения стрима добавляем полный ответ в сессию как одно сообщение
    if (fullResponse) {
      session.messages.push({type: 'ai', content: fullResponse});
      await this.sessionManager.update(session);
    }
    
    // Если токены были получены, отправляем их в последнем chunk'е
    if (lastChunkWithTokens && totalTokens > 0) {
      const finalTokens = {
        total: totalTokens,
        prompt: (lastChunkWithTokens.usage as any).prompt_tokens || 0,
        completion: responseTokens
      };
      logger.log(`Sending final tokens to frontend: ${JSON.stringify(finalTokens)}`, LOGGER_NAME, 'debug');
      yield {tokens: finalTokens};
    } else {
      logger.log(`No tokens to send - lastChunkWithTokens: ${!!lastChunkWithTokens}, totalTokens: ${totalTokens}`, LOGGER_NAME, 'debug');
    }
    
    // Логируем статистику токенов
    if (totalTokens > 0) {
      logger.log(`GigaChat API response - Total tokens: ${totalTokens}, Response tokens: ${responseTokens}`, LOGGER_NAME, 'debug');
    } else {
      logger.log(`GigaChat API response completed (token count not available)`, LOGGER_NAME, 'debug');
    }
  }

  async enrichSystemPrompt(systemPrompt: string, jsonataQuery: string, pullDataTool: PullDataToolFn, jsonataParams?: any, jsonataOrigin?: any, sessionId?: string): Promise<string> {
    if (!jsonataQuery) return systemPrompt;
    try {
      const queryResponse = await pullDataTool(jsonataQuery, jsonataParams, jsonataOrigin);
      
      // Проверяем, возвращает ли pullDataTool объект с result и logs
      let queryResult: any;
      if (queryResponse && typeof queryResponse === 'object' && 'result' in queryResponse) {
        queryResult = queryResponse.result;
        // Сохраняем логи в сессии для отправки при первом сообщении
        if (queryResponse.logs && Array.isArray(queryResponse.logs) && sessionId) {
          const session = await this.sessionManager.get(sessionId);
          if (session) {
            session.pendingLogs = queryResponse.logs;
            await this.sessionManager.update(session);
          }
        }
      } else {
        // Обратная совместимость: если возвращается просто результат
        queryResult = queryResponse;
      }
      
      return formatContextPrompt(systemPrompt, queryResult);
    } catch (error) {
      logger.error(`Error executing JSONata query: ${error}`, LOGGER_NAME);
      return systemPrompt;
    }
  }

  async endChat(sessionId: string): Promise<void> {
    await this.sessionManager.invalidate(sessionId);
  }
}

const formatContextPrompt = (systemPrompt, queryResult): string => {
  return `${systemPrompt}\n\nКонтекст, полученный из базы знаний:\n${JSON.stringify(queryResult, null, 2)}`;
};

const mapMessagesForModel = (messages: SessionMessage[]): Message[] => {
  return messages
    .filter(msg => (msg.content as string)?.trim())
    .map(msg => ({
      role: (msg.type === 'human' ? 'user' : msg.type === 'ai' ? 'assistant' : 'system'),
      content: (msg.content as string)
    }));
};
