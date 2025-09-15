import {ChatService} from '@global/gigachat/ChatService';
import {AgentEntry} from '@global/gigachat/agent/type/AgentEntry';
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';
import env from '@front/helpers/env';
import EventSourceStream from '@server-sent-stream/web';

export default class ChatServiceProxy implements ChatService {
  async getAgentsList(): Promise<AgentEntry[]> {
    const response = await fetch(env.backendURL + '/new/chat/agents');
    if (!response.ok) {
      throw new Error(`[ChatServiceProxy.startChat] Response status: ${response.status}`);
    }
    return await response.json();
  }

  async startChat(systemPrompt: string, type: string, config: AgentConfig, sessionId?: string): Promise<string> {
    const data = {
      systemPrompt,
      type,
      config,
      sessionId
    };
    const response = await fetch(env.backendURL + '/new/chat/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`[ChatServiceProxy.startChat] Response status: ${response.status}`);
    }
    return (await response.json()).sessionId;
  }

  async* message(message: string, sessionId: string, attachments?: Array<{id: string, title: string, content: any, type: string}>): AsyncIterable<ContentChunk> {
    const data = {
      message,
      sessionId,
      files: attachments  // Используем старое имя для совместимости с backend
    };
    const response = await fetch(env.backendURL + '/new/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`[ChatServiceProxy.message] Response status: ${response.status}`);
    }
    const decoder = new EventSourceStream();
    const reader = response.body.pipeThrough(decoder).getReader();
    while (true) {
      const {done, value} = await reader.read();
      if (done || value.data === '[DONE]') break;
      const parse = JSON.parse(value.data) as ContentChunk;
      yield parse;
    }
  }

  async endChat(sessionId: string): Promise<void> {
    const data = {
      sessionId
    };
    const response = await fetch(env.backendURL + '/new/chat/end', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`[ChatServiceProxy.endChat] Response status: ${response.status}`);
    }
  }

  async cleanupSessionFiles(sessionId: string): Promise<number> {
    const data = { sessionId };
    const response = await fetch('/new/chat/cleanup-files', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`[ChatServiceProxy.cleanupSessionFiles] Response status: ${response.status}`);
    }
    const result = await response.json();
    return result.deletedCount || 0;
  }
}
