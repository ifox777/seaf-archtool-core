import {SessionStorageRepository} from "@global/gigachat/session/SessionStorageRepository";
import {SessionConfig} from "@global/gigachat/session/type/SessionConfig";
import {SessionSerializable} from "@global/gigachat/session/type/SessionSerializable";
import {v7 as uuid7} from "uuid";
import {SystemMessage} from "@langchain/core/messages";

const SESSION_EXPIRE_MILLISECONDS = 15 * 60 * 1000;

export class BrowserSessionStorageImpl implements SessionStorageRepository {

  create(config: SessionConfig): SessionSerializable | null {
    if(typeof config === 'undefined') return null;
    const session: SessionSerializable = {
      id: uuid7(),
      type: config.type,
      predefinedAgentName: config.predefinedAgentName,
      messages: [new SystemMessage(config.systemPrompt || '')],
      created: Date.now(),
      lastAccess: Date.now()
    }
    saveToSessionStorage(session);
    return session;
  }

  get(sessionId: string): SessionSerializable | null {
    const session = getFromSessionStorage(sessionId);
    if(session) {
      if(Date.now() - session.lastAccess > SESSION_EXPIRE_MILLISECONDS) {
        removeFromSessionStorage(sessionId);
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
      } else {
        session.lastAccess = Date.now();
        saveToSessionStorage(session);
      }
    }
  }
}

const saveToSessionStorage = (session: SessionSerializable): void => {
  sessionStorage.setItem(`gigachat_session_${session.id}`, JSON.stringify(session));
}

const getFromSessionStorage = (key: string): SessionSerializable | null => {
  const data = sessionStorage.getItem(key);
  return !data ? null : JSON.parse(data);
}

const removeFromSessionStorage = (key: string): void => {
  sessionStorage.removeItem(key)
}
