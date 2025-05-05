import {SessionSerializable} from "@global/gigachat/session/type/SessionSerializable";
import {SessionConfig} from "@global/gigachat/session/type/SessionConfig";

export interface SessionStorageRepository {
  create(config: SessionConfig): SessionSerializable | null;
  get(sessionId: string): SessionSerializable | null;
  update(session: SessionSerializable): void;
  touch(sessionId: string): void;
  invalidate(sessionId: string): void;
}
