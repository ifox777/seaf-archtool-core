import {SessionStorageRepository} from "@global/gigachat/session/SessionStorageRepository";
import {SessionConfig} from "@global/gigachat/session/type/SessionConfig";
import {SessionSerializable} from "@global/gigachat/session/type/SessionSerializable";
import {v4 as uuid4} from "uuid";
import logger from "@global/logger/logger.mjs";

const SESSION_EXPIRE_MILLISECONDS = 15 * 60 * 1000;
const SESSION_KEY_PREFIX = "gigachat_session_";

const LOGGER_NAME = "BrowserSessionStorage";

export class BrowserSessionStorageImpl implements SessionStorageRepository {

  create(config: SessionConfig): SessionSerializable | null {
    if(typeof config === 'undefined') return null;
    const session: SessionSerializable = {
      id: uuid4(),
      type: config.type,
      messages: [{type: "system", content: config.systemPrompt || ''}],
      created: Date.now(),
      lastAccess: Date.now()
    }
    saveToSessionStorage(session);
    logger.log(`Session created: ${session.id}`, LOGGER_NAME, "debug");
    return session;
  }

  get(sessionId: string): SessionSerializable | null {
    const session = getFromSessionStorage(sessionId);
    if(session) {
      if(Date.now() - session.lastAccess > SESSION_EXPIRE_MILLISECONDS) {
        removeFromSessionStorage(sessionId);
        logger.log(`Session removed: ${sessionId}`, LOGGER_NAME, "debug");
        return null;
      }
      session.lastAccess = Date.now();
      saveToSessionStorage(session);
      return session;
    } else {
      return null;
    }
  }
  update(session: SessionSerializable): void {
    session.lastAccess = Date.now();
    saveToSessionStorage(session);
  }

  invalidate(sessionId: string): void {
    removeFromSessionStorage(sessionId);
  }

  touch(sessionId: string): void {
    const session = getFromSessionStorage(sessionId);
    if(session) {
      if(Date.now() - session.lastAccess > SESSION_EXPIRE_MILLISECONDS) {
        removeFromSessionStorage(sessionId);
        logger.log(`Session removed: ${sessionId}`, LOGGER_NAME, "debug");
      } else {
        session.lastAccess = Date.now();
        saveToSessionStorage(session);
      }
    }
  }
}

const saveToSessionStorage = (session: SessionSerializable): void => {
  sessionStorage.setItem(`${SESSION_KEY_PREFIX}${session.id}`, JSON.stringify(session));
}

const getFromSessionStorage = (sessionId: string): SessionSerializable | null => {
  const data = sessionStorage.getItem(`${SESSION_KEY_PREFIX}${sessionId}`);
  return !data ? null : JSON.parse(data);
}

const removeFromSessionStorage = (sessionId: string): void => {
  sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${sessionId}`);
}
