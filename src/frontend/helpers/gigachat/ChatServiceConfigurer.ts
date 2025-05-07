import {PullDataFn} from "@global/gigachat/agent/type/PullDataFn";
import {ChatService} from "@global/gigachat/ChatService";
import {BrowserSessionStorageImpl} from "@global/gigachat/session/BrowserSessionStorageImpl";
import {gigachatOptions} from "./GigachatOptionsHelper";
import {ChatServiceImpl} from "@global/gigachat/ChatServiceImpl";

export const chatService = (pullData: PullDataFn): ChatService => {
  const sessionManager = new BrowserSessionStorageImpl();
  return new ChatServiceImpl(sessionManager, pullData, gigachatOptions);
}
