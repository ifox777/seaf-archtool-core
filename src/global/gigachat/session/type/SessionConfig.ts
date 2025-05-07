import {AgentConfig} from "@global/gigachat/agent/type/AgentConfig";
import {AgentType} from "@global/gigachat/agent/type/AgentType";

export type SessionConfig = {
  type: AgentType;
  systemPrompt: string;
  agentConfig: AgentConfig;
}
