import { BaseMessage } from "@langchain/core/messages";
import {AgentType} from "@global/gigachat/agent/type/AgentType";

export type SessionSerializable = {
  id: string;
  type: AgentType;
  predefinedAgentName: string | null;
  messages: BaseMessage[];
  created: number;
  lastAccess:  number;
}
