import {AiAgent} from "@global/gigachat/agent/AiAgent";
import {SessionStorageRepository} from "@global/gigachat/session/SessionStorageRepository";
import {GigaChat} from "gigachat";
import {AgentType} from "@global/gigachat/agent/type/AgentType";
import {SimpleAgentConfig} from "@global/gigachat/session/type/SimpleAgentConfig";
import logger from "@global/logger/logger.mjs";
import {AIMessage, BaseMessage, HumanMessage} from "@langchain/core/messages";
import {Message} from 'gigachat/interfaces/message';
import {PullDataFn} from "@global/gigachat/agent/type/PullDataFn";
import {GigachatOptionsFn} from "@global/gigachat/agent/type/GigachatOptionsFn";

const LOGGER_NAME = "SimpleChatAgent";

export class SimpleChatAgent implements AiAgent {
  sessionManager: SessionStorageRepository;
  gigachat: GigaChat;
  pullData: PullDataFn;
  gigachatOptions: GigachatOptionsFn;

  constructor(sessionManager: SessionStorageRepository, pullData: PullDataFn, gigachatOptions: GigachatOptionsFn) {
    this.sessionManager = sessionManager;
    this.gigachat = new GigaChat(this.gigachatOptions({
      credentials: process.env.VUE_APP_GIGACHAT_CREDENTIAL,
      timeout: 600,
      model: 'GigaChat'
    }));
    this.pullData = pullData;
    this.gigachatOptions = gigachatOptions;
  }

  type: AgentType = "simple";

  async startNewChat(systemPrompt: string, config: SimpleAgentConfig, predefinedAgentName: string): Promise<string> {
    if (config.jsonataQuery) {
      logger.log(`Enriching system prompt with JSONata query: ${config.jsonataQuery}`, LOGGER_NAME, "debug");
      systemPrompt = await this.enrichSystemPrompt(systemPrompt, config.jsonataQuery);
      logger.log(`Enriched system prompt: ${systemPrompt}`, LOGGER_NAME, "debug");
    }
    return this.sessionManager.create({
      systemPrompt,
      type: this.type,
      agentConfig: config,
      predefinedAgentName
    }).id;
  }

  handleMessage(message: string, sessionId: string): AsyncIterable<string> {
    return {
      [Symbol.asyncIterator]: () => {
        const session = this.sessionManager.get(sessionId);
        session.messages.push(new HumanMessage(message));
        const gigachatMessages = mapMessagesForModel(session.messages);
        const streamConfig = {
          messages: gigachatMessages,
          temperature: 0.7,
          max_tokens: 2000
        };
        const delegateIterator = this.gigachat.stream(streamConfig)[Symbol.asyncIterator]();
        return {
          next: async () => {
            const chunkPromise = delegateIterator.next();
            return chunkPromise.then((iteratorResult) => {
              const chunk = iteratorResult.value;
              const content = chunk?.choices[0].delta.content;
              session.messages.push(new AIMessage(content));
              return content;
            })
          }
        }
      }
    }
  }

  async enrichSystemPrompt(systemPrompt: string, jsonataQuery: string): Promise<string> {
    if (!jsonataQuery) return systemPrompt;
    try {
      const queryResult = await this.pullData(jsonataQuery);
      return formatContextPrompt(systemPrompt, queryResult);
    } catch (error) {
      logger.error(`Error executing JSONata query: ${error}`, LOGGER_NAME);
      return systemPrompt;
    }
  }

  endChat(sessionId: string) {
    // nothing to do
  }
}

const formatContextPrompt = (systemPrompt, queryResult): string => {
  console.log('Formatting context prompt:', {systemPrompt, queryResult});
  const formattedPrompt = `${systemPrompt}\n\nКонтекст, полученный из базы знаний:\n${JSON.stringify(queryResult, null, 2)}`;
  console.log('Formatted prompt:', formattedPrompt);
  return formattedPrompt;
}

const mapMessagesForModel = (messages: BaseMessage[]): Message[] => {
  return messages
    .filter(msg => (msg.content as string)?.trim())
    .map(msg => ({
      role: (msg.getType() === "human" ? "user" : msg.getType() === "ai" ? "assistant" : "system"),
      content: (msg.content as string)
    }));
}
