import {AgentType} from "@global/gigachat/agent/type/AgentType";
import {AgentConfig} from "@global/gigachat/session/type/AgentConfig";

export interface AiAgent {
  readonly type: AgentType;

  startNewChat(systemPrompt: string, config: AgentConfig, predefinedAgentName: string): Promise<string>;
  handleMessage(message: string, sessionId: string): AsyncIterable<string>;
  endChat(sessionId: string);
}
