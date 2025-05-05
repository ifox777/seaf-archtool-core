import {AgentConfig} from "@global/gigachat/session/type/AgentConfig";


export interface ChatService {
  startChat(systemPrompt: string, type: string, config: AgentConfig, predefinedAgentName: string): Promise<string>;
  message(message: string, sessionId: string): AsyncIterable<string>;
  endChat(sessionId: string): void;
}
