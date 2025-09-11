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

const LOGGER_NAME = 'SimpleChatAgent';

export class SimpleChatAgent implements AiAgent {
  sessionManager: SessionStorageRepository;
  gigachat: GigaChat;
  gigachatOptions: GigachatOptionsFn;

  constructor(sessionManager: SessionStorageRepository, gigachatOptions: GigachatOptionsFn) {
    this.sessionManager = sessionManager;
    this.gigachatOptions = gigachatOptions;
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
    if (config.jsonataQuery) {
      logger.log(`Enriching system prompt with JSONata query: ${config.jsonataQuery}`, LOGGER_NAME, 'debug');
      systemPrompt = await this.enrichSystemPrompt(systemPrompt, config.jsonataQuery, config.pullDataTool, (config as SimpleAgentConfig).jsonataParams);
      logger.log(`Enriched system prompt: ${systemPrompt}`, LOGGER_NAME, 'debug');
    }
    const sessionSerializable = await this.sessionManager.create({
      systemPrompt,
      type: this.type,
      agentConfig: config
    });
    return sessionSerializable.id;
  }

  async* handleMessage(message: string, sessionId: string): AsyncIterable<ContentChunk> {
    if (!this.gigachat) {
      this.gigachat = new GigaChat(await this.gigachatOptions());
    }
    const session = await this.sessionManager.get(sessionId);
    session.messages.push({type: 'human', content: message});
    await this.sessionManager.update(session);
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
    for await (const chunk of this.gigachat.stream(streamConfig)) {
      const content = chunk?.choices[0].delta.content;
      session.messages.push({type: 'ai', content});
      yield {content};
    }
  }

  async enrichSystemPrompt(systemPrompt: string, jsonataQuery: string, pullDataTool: PullDataToolFn, jsonataParams?: any): Promise<string> {
    if (!jsonataQuery) return systemPrompt;
    try {
      const queryResult = await pullDataTool(jsonataQuery, jsonataParams);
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
