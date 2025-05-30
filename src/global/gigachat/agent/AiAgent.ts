import {AgentType} from "@global/gigachat/agent/type/AgentType";
import {AgentConfig} from "@global/gigachat/agent/type/AgentConfig";
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';

export interface AiAgent {
  readonly type: AgentType;
  readonly description?: string;

  startNewChat(systemPrompt: string, config: AgentConfig, sessionId?: string): Promise<string>;
  handleMessage(message: string, sessionId: string): AsyncIterable<ContentChunk>;
  endChat(sessionId: string);
}
