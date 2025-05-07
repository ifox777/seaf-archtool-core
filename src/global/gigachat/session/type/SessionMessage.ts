import {SessionMessageType} from '@global/gigachat/session/type/SessionMessageType';

export type SessionMessage = {
  type: SessionMessageType,
  content?: string,
  thinking?: string
};
