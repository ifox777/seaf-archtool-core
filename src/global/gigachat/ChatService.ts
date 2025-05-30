import {AgentConfig} from "@global/gigachat/agent/type/AgentConfig";
import {AgentEntry} from "@global/gigachat/agent/type/AgentEntry";
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';


export interface ChatService {
  startChat(systemPrompt: string, type: string, config: AgentConfig, sessionId?: string): Promise<string>;
  message(message: string, sessionId: string): AsyncIterable<ContentChunk>;
  endChat(sessionId: string): void;
  getAgentsList(): AgentEntry[];
}
