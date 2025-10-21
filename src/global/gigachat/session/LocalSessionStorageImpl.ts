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

import {v4 as uuid4} from 'uuid';
import {SessionStorageRepository} from '@global/gigachat/session/SessionStorageRepository';
import {SessionConfig} from '@global/gigachat/session/type/SessionConfig';
import {SessionSerializable} from '@global/gigachat/session/type/SessionSerializable';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const SESSION_EXPIRE_MILLISECONDS = 15 * 60 * 1000;
const LOGGER_NAME = 'LocalSessionStorage';
const logger = getLoggerWithTag(LOGGER_NAME);

export class LocalSessionStorageImpl implements SessionStorageRepository {
  private storage = new Map<string, SessionSerializable>();

  async create(config: SessionConfig): Promise<SessionSerializable | null> {
    if (typeof config === 'undefined') return null;
    const session: SessionSerializable = {
      id: uuid4(),
      type: config.type,
      config: config.agentConfig,
      messages: [{type: 'system', content: config.systemPrompt || ''}],
      created: Date.now(),
      lastAccess: Date.now()
    };
    this.storage.set(session.id, session);
    logger.debug(() => `Session created: ${session.id}`);
    return session;
  }

  async get(sessionId: string): Promise<SessionSerializable | null> {
    const session = this.storage.get(sessionId);
    if (session) {
      if (Date.now() - session.lastAccess > SESSION_EXPIRE_MILLISECONDS) {
        this.storage.delete(sessionId);
        logger.debug(() => `Session removed: ${sessionId}`);
        return null;
      }
      session.lastAccess = Date.now();
      this.storage.set(sessionId, session);
      return session;
    } else {
      return null;
    }
  }

  async invalidate(sessionId: string): Promise<void> {
    this.storage.delete(sessionId);
  }

  async touch(sessionId: string): Promise<void> {
    await this.get(sessionId);
  }

  async update(session: SessionSerializable): Promise<void> {
    session.lastAccess = Date.now();
    this.storage.set(session.id, session);
  }
}
