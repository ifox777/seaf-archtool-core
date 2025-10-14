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
import {GigachatOptionsFn} from '@global/gigachat/agent/type/GigachatOptionsFn';
import {AgentEntry} from '@global/gigachat/agent/type/AgentEntry';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';
import {getLoggerWithTag} from '@global/logger/v2/logger';

const LOGGER_NAME = 'ChatService';
const logger = getLoggerWithTag(LOGGER_NAME);

export class ChatServiceImpl implements ChatService {
  sessionManager: SessionStorageRepository;
  chatAgentsMap: Map<AgentType, AiAgent>;
  gigachatOptions: GigachatOptionsFn;
  private enabledAgents?: Set<AgentType>;

  constructor(
    sessionManager: SessionStorageRepository,
    gigachatOptions: GigachatOptionsFn,
    enabledAgents?: AgentType[]
  ) {
    this.sessionManager = sessionManager;
    this.gigachatOptions = gigachatOptions;
    this.enabledAgents = enabledAgents ? new Set(enabledAgents) : undefined;
    this.chatAgentsMap = new Map([
      ['simple', new SimpleChatAgent(sessionManager, gigachatOptions)]
    ]);
    if (this.enabledAgents && !this.enabledAgents.has('simple')) {
      this.chatAgentsMap.delete('simple');
    }
  }

  registerAgent(agent: AiAgent): void {
    if (this.enabledAgents && !this.enabledAgents.has(agent.type)) return;
    this.chatAgentsMap.set(agent.type, agent);
  }

  async startChat(systemPrompt: string, type: string, config: AgentConfig, sessionId?: string): Promise<string> {
    logger.debug(() => 'Starting chat with config: ' + JSON.stringify({
      type,
      systemPrompt,
      config,
      sessionId
    }));
    try {
      const agent = this.chatAgentsMap.get(type as AgentType);
      if (!agent) logger.error(() => `Incorrect agent type "${type}" encountered`);
      return await agent?.startNewChat(systemPrompt, config, sessionId);
    } catch (e) {
      logger.error(() => `Error starting chat: ${e.message}`, e);
      throw e;
    }
  }

  async* message(message: string, sessionId: string): AsyncIterable<ContentChunk> {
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
    logger.debug(() => `Processing ${session.type} chat message: ` + JSON.stringify({
      sessionId,
      message,
      messagesCount: session.messages.length,
      hasSystemPrompt: session.messages.some(msg => msg.type === 'system')
    }));
    for await (const m of agent.handleMessage(message, sessionId))
      yield m;
  }

  async endChat(sessionId: string): Promise<void> {
    const session = await this.sessionManager.get(sessionId);
    const agent = this.chatAgentsMap.get(session.type);
    logger.debug(() => `Finishing chat session: ${sessionId}`);
    await agent.endChat(sessionId);
  }

  async getAgentsList(): Promise<AgentEntry[]> {
    return Array.from(this.chatAgentsMap, ([type, agent]): AgentEntry => ({
      type: type,
      description: agent.description
    }));
  }
}
