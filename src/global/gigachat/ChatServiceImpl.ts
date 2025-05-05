import {ChatService} from "@global/gigachat/ChatService";
import {AgentConfig} from "@global/gigachat/session/type/AgentConfig";
import {SessionStorageRepository} from "@global/gigachat/session/SessionStorageRepository";
import {AiAgent} from "@global/gigachat/agent/AiAgent";
import {SimpleChatAgent} from "@global/gigachat/agent/SimpleChatAgent";
import logger from "@global/logger/logger.mjs";
import {PullDataFn} from "@global/gigachat/agent/type/PullDataFn";
import {GigachatOptionsFn} from "@global/gigachat/agent/type/GigachatOptionsFn";

const LOGGER_NAME = "ChatService";

export class ChatServiceImpl implements ChatService {
  sessionManager: SessionStorageRepository;
  chatAgentsMap: Map<string, AiAgent>;
  pullData: PullDataFn;
  gigachatOptions: GigachatOptionsFn;

  constructor(sessionManager: SessionStorageRepository, pullData: PullDataFn, gigachatOptions: GigachatOptionsFn) {
    this.sessionManager = sessionManager;
    this.chatAgentsMap = new Map<string, AiAgent>([
      ["simple", new SimpleChatAgent(sessionManager, pullData, gigachatOptions)]
    ]);
    this.pullData = pullData;
    this.gigachatOptions = gigachatOptions;
  }

  async startChat(systemPrompt: string, type: string, config: AgentConfig, predefinedAgentName: string): Promise<string> {
    logger.log("Starting chat with config: " + JSON.stringify({
      type,
      systemPrompt,
      config,
      predefinedAgentName
    }), LOGGER_NAME, "debug");
    try {
      const agent: AiAgent = this.chatAgentsMap[type];
      if(!agent) logger.error(`Incorrect agent type "${type}" encountered`, LOGGER_NAME);
      return await agent?.startNewChat(systemPrompt, config, predefinedAgentName);
    } catch (e) {
      logger.error('Error starting chat: ' + JSON.stringify(e), LOGGER_NAME);
      throw e;
    }
  }

  message(message: string, sessionId: string): AsyncIterable<string> {
    if (!message || !sessionId) {
      const missingFields = [];
      if (!message) missingFields.push('message');
      if (!sessionId) missingFields.push('sessionId');
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
    const session = this.sessionManager.get(sessionId);
    const agent = this.chatAgentsMap[session.type];
    logger.debug('Processing simple chat message: ' + JSON.stringify({
      sessionId,
      message,
      messagesCount: session.messages.length,
      hasSystemPrompt: session.messages.some(msg => msg.getType() === "system")
    }), LOGGER_NAME, "debug");
    return agent.handleMessage(message, sessionId);
  }

  endChat(sessionId: string): void {
    const session = this.sessionManager.get(sessionId);
    const agent = this.chatAgentsMap[session.type];
    logger.debug(`Finishing chat session: ${sessionId}`, LOGGER_NAME, "debug");
    agent.endChat(sessionId);
    this.sessionManager.invalidate(sessionId);
  }
}
