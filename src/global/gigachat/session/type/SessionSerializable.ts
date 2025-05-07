import {AgentType} from "@global/gigachat/agent/type/AgentType";
import {SessionMessage} from '@global/gigachat/session/type/SessionMessage';

export type SessionSerializable = {
  id: string;
  type: AgentType;
  messages: SessionMessage[];
  created: number;
  lastAccess:  number;
}
