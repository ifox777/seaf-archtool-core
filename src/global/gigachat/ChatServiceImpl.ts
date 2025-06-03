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

import {ChatService} from "@global/gigachat/ChatService";
import {AgentConfig} from "@global/gigachat/agent/type/AgentConfig";
import {SessionStorageRepository} from "@global/gigachat/session/SessionStorageRepository";
import {AiAgent} from "@global/gigachat/agent/AiAgent";
import {SimpleChatAgent} from "@global/gigachat/agent/SimpleChatAgent";
import logger from "@global/logger/logger.mjs";
import {PullDataFn} from "@global/gigachat/agent/type/PullDataFn";
import {GigachatOptionsFn} from "@global/gigachat/agent/type/GigachatOptionsFn";
import {AgentEntry} from "@global/gigachat/agent/type/AgentEntry";
import {AgentType} from "@global/gigachat/agent/type/AgentType";
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';

const LOGGER_NAME = "ChatService";

export class ChatServiceImpl implements ChatService {
  sessionManager: SessionStorageRepository;
  chatAgentsMap: Map<AgentType, AiAgent>;
  pullData: PullDataFn;
  gigachatOptions: GigachatOptionsFn;

  constructor(sessionManager: SessionStorageRepository, pullData: PullDataFn, gigachatOptions: GigachatOptionsFn) {
    this.sessionManager = sessionManager;
    this.chatAgentsMap = new Map([
      ["simple", new SimpleChatAgent(sessionManager, pullData, gigachatOptions)]
    ]);
    this.pullData = pullData;
    this.gigachatOptions = gigachatOptions;
  }

  async startChat(systemPrompt: string, type: string, config: AgentConfig, sessionId?: string): Promise<string> {
    logger.log("Starting chat with config: " + JSON.stringify({
      type,
      systemPrompt,
      config
    }), LOGGER_NAME, "debug");
    try {
      const agent = this.chatAgentsMap.get(type as AgentType);
      if (!agent) logger.error(`Incorrect agent type "${type}" encountered`, LOGGER_NAME);
      return await agent?.startNewChat(systemPrompt, config, sessionId);
    } catch (e) {
      logger.error('Error starting chat: ' + JSON.stringify(e), LOGGER_NAME);
      throw e;
    }
  }

  message(message: string, sessionId: string): AsyncIterable<ContentChunk> {
    if (!message || !sessionId) {
      const missingFields = [];
      if (!message) missingFields.push('message');
      if (!sessionId) missingFields.push('sessionId');
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
    const session = this.sessionManager.get(sessionId);
    const agent = this.chatAgentsMap.get(session.type);
    logger.log('Processing simple chat message: ' + JSON.stringify({
      sessionId,
      message,
      messagesCount: session.messages.length,
      hasSystemPrompt: session.messages.some(msg => msg.type === "system")
    }), LOGGER_NAME, "debug");
    return agent.handleMessage(message, sessionId);
  }

  endChat(sessionId: string): void {
    const session = this.sessionManager.get(sessionId);
    const agent = this.chatAgentsMap.get(session.type);
    logger.log(`Finishing chat session: ${sessionId}`, LOGGER_NAME, "debug");
    agent.endChat(sessionId);
    this.sessionManager.invalidate(sessionId);
  }

  getAgentsList(): AgentEntry[] {
    return Array.from(this.chatAgentsMap, ([type, agent]): AgentEntry => ({
      type: type,
      description: agent.description
    }));
  }
}
