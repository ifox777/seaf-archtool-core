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

import {ChatService} from '@global/gigachat/ChatService';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';
import {SessionStorageRepository} from '@global/gigachat/session/SessionStorageRepository';
import {AiAgent} from '@global/gigachat/agent/AiAgent';
import {SimpleChatAgent} from '@global/gigachat/agent/SimpleChatAgent';
import {PredefinedChatAgent} from '@global/gigachat/agent/PredefinedChatAgent';
import logger from '@global/logger/logger.mjs';
import {GigachatOptionsFn} from '@global/gigachat/agent/type/GigachatOptionsFn';
import {AgentEntry} from '@global/gigachat/agent/type/AgentEntry';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';
import {GigaChatFilesService, GigaChatFilesServiceImpl, FileAttachment} from './files';

const LOGGER_NAME = 'ChatService';

export class ChatServiceImpl implements ChatService {
  sessionManager: SessionStorageRepository;
  chatAgentsMap: Map<AgentType, AiAgent>;
  gigachatOptions: GigachatOptionsFn;
  filesService: GigaChatFilesService;
  private enabledAgents?: Set<AgentType>;

  constructor(
    sessionManager: SessionStorageRepository, 
    gigachatOptions: GigachatOptionsFn, 
    enabledAgents?: AgentType[],
    filesService?: GigaChatFilesService
  ) {
    this.sessionManager = sessionManager;
    this.gigachatOptions = gigachatOptions;
    this.filesService = filesService || new GigaChatFilesServiceImpl(gigachatOptions);
    this.enabledAgents = enabledAgents ? new Set(enabledAgents) : undefined;
    this.chatAgentsMap = new Map([
      ['simple', new SimpleChatAgent(sessionManager, gigachatOptions, this.filesService)],
      ['predefined', new PredefinedChatAgent(sessionManager)]
    ]);
    if (this.enabledAgents && !this.enabledAgents.has('simple')) {
      this.chatAgentsMap.delete('simple');
    }
    if (this.enabledAgents && !this.enabledAgents.has('predefined')) {
      this.chatAgentsMap.delete('predefined');
    }
  }

  registerAgent(agent: AiAgent): void {
    if (this.enabledAgents && !this.enabledAgents.has(agent.type)) return;
    this.chatAgentsMap.set(agent.type, agent);
  }

  async startChat(systemPrompt: string, type: string, config: AgentConfig, sessionId?: string): Promise<string> {
    logger.log('Starting chat with config: ' + JSON.stringify({
      type,
      systemPrompt,
      config
    }), LOGGER_NAME, 'debug');
    try {
      const agent = this.chatAgentsMap.get(type as AgentType);
      if (!agent) logger.error(`Incorrect agent type "${type}" encountered`, LOGGER_NAME);
      return await agent?.startNewChat(systemPrompt, config, sessionId);
    } catch (e) {
      logger.error('Error starting chat: ' + e.message, LOGGER_NAME);
      throw e;
    }
  }

  async* message(message: string, sessionId: string, attachments?: FileAttachment[]): AsyncIterable<ContentChunk> {
    if (!message || !sessionId) {
      const missingFields = [];
      if (!message) missingFields.push('message');
      if (!sessionId) missingFields.push('sessionId');
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
    const session = await this.sessionManager.get(sessionId);
    if (!session) {
      throw new Error(`Session not found or expired: ${sessionId}`);
    }
    const agent = this.chatAgentsMap.get(session.type);
    if (!agent) {
      throw new Error(`Agent for type '${session.type}' is not registered`);
    }
    logger.log('Processing chat message: ' + JSON.stringify({
      sessionId,
      message,
      messagesCount: session.messages.length,
      hasSystemPrompt: session.messages.some(msg => msg.type === 'system'),
      attachmentsCount: attachments?.length || 0
    }), LOGGER_NAME, 'debug');
    
    for await (const m of agent.handleMessage(message, sessionId, attachments))
      yield m;
  }

  async endChat(sessionId: string): Promise<void> {
    const session = await this.sessionManager.get(sessionId);
    const agent = this.chatAgentsMap.get(session.type);
    logger.log(`Finishing chat session: ${sessionId}`, LOGGER_NAME, 'debug');
    
    // Очищаем файлы сессии
    try {
      const deletedCount = await this.filesService.cleanupSessionFiles(sessionId);
      if (deletedCount > 0) {
        logger.log(`Cleaned up ${deletedCount} files for session ${sessionId}`, LOGGER_NAME, 'debug');
      }
    } catch (error) {
      logger.warn(`Failed to cleanup files for session ${sessionId}: ${error.message}`, LOGGER_NAME);
    }
    
    await agent.endChat(sessionId);
  }

  async cleanupSessionFiles(sessionId: string): Promise<number> {
    try {
      const deletedCount = await this.filesService.cleanupSessionFiles(sessionId);
      logger.log(`Cleaned up ${deletedCount} files for session ${sessionId}`, LOGGER_NAME, 'debug');
      return deletedCount;
    } catch (error) {
      logger.warn(`Failed to cleanup files for session ${sessionId}: ${error.message}`, LOGGER_NAME);
      return 0;
    }
  }

  async getAgentsList(): Promise<AgentEntry[]> {
    return Array.from(this.chatAgentsMap, ([type, agent]): AgentEntry => ({
      type: type,
      description: agent.description
    }));
  }
}
