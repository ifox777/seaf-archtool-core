import {SessionStorageRepository} from '@global/gigachat/session/SessionStorageRepository';
import {SessionConfig} from '@global/gigachat/session/type/SessionConfig';
import {SessionSerializable} from '@global/gigachat/session/type/SessionSerializable';
import redis from '@back/drivers/redis.mjs';
import {v4 as uuid4} from 'uuid';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const LOGGER_NAME = 'RedisSessionStorage';
const logger = getLoggerWithTag(LOGGER_NAME);
const SESSION_KEY_PREFIX = 'gigachat_session_';
const SESSION_EXPIRE_SECONDS = 15 * 60;

export class RedisSessionStorageImpl implements SessionStorageRepository {
  private redis;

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
    const key = `${SESSION_KEY_PREFIX}${session.id}`;
    if(!this.redis) this.redis = await redis();
    await this.redis.set(key, JSON.stringify(session), {'EX': SESSION_EXPIRE_SECONDS});
    logger.debug(() => `Session created: ${session.id}`);
    return session;
  }

  async get(sessionId: string): Promise<SessionSerializable | null> {
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    if(!this.redis) this.redis = await redis();
    await this.redis.expire(key, SESSION_EXPIRE_SECONDS);
    return JSON.parse(await this.redis.get(key));
  }

  async invalidate(sessionId: string): Promise<void> {
    if(!this.redis) this.redis = await redis();
    await this.redis.del(sessionId);
  }

  async touch(sessionId: string): Promise<void> {
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    if(!this.redis) this.redis = await redis();
    await this.redis.expire(key, SESSION_EXPIRE_SECONDS);
  }

  async update(session: SessionSerializable): Promise<void> {
    const key = `${SESSION_KEY_PREFIX}${session.id}`;
    session.lastAccess = Date.now();
    if(!this.redis) this.redis = await redis();
    await this.redis.set(key, JSON.stringify(session), {'EX': SESSION_EXPIRE_SECONDS});
  }
}
