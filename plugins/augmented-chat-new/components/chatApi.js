export default class ChatAPI {
  constructor() {
    this.baseUrl = '';
  }

  async getPredefinedAgents() {
    const response = await fetch('/new/chat/predefined-agents', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async startChat(systemPrompt, source, agentConfig, jsonataQuery) {
    const response = await fetch('/new/chat/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        systemPrompt,
        type: agentConfig?.type || 'simple',
        agentConfig,
        source,
        jsonataQuery,
        predefinedAgentName: agentConfig?.predefinedAgentName
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async sendMessage(params) {
    const { message, sessionId, jsonataQuery } = params;
    
    const response = await fetch('/new/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        sessionId,
        jsonataQuery
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    return {
      [Symbol.asyncIterator]: async function* () {
        let buffer = '';
        
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            if (buffer) {
              try {
                const lines = buffer.split('\n');
                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') break;
                    try {
                      const parsed = JSON.parse(data);
                      if (parsed.content || parsed.messages || parsed.thinking) {
                        yield parsed;
                      }
                    } catch (e) {
                      console.error('Failed to parse:', data);
                    }
                  }
                }
              } catch (e) {
                console.error('Error processing buffer:', e);
              }
            }
            break;
          }
          
          buffer += decoder.decode(value, { stream: true });
          
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content || parsed.messages || parsed.thinking) {
                  yield parsed;
                }
              } catch (e) {
                console.error('Failed to parse:', data);
              }
            }
          }
        }
      }
    };
  }

  async sendAgentMessage(message, sessionId, agentType) {
    let endpoint;
    
    switch (agentType) {
      case 'graph':
        endpoint = '/new/chat/execute-graph-agent';
        break;
      case 'predefined':
        endpoint = '/new/chat/execute-predefined-agent';
        break;
      default:
        endpoint = '/new/chat/execute-agent';
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sessionId,
        query: message
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    return {
      [Symbol.asyncIterator]: async function* () {
        let buffer = '';
        
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            if (buffer) {
              try {
                const lines = buffer.split('\n');
                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') break;
                    try {
                      const parsed = JSON.parse(data);
                      if (parsed.content || parsed.messages || parsed.thinking) {
                        yield parsed;
                      }
                    } catch (e) {
                      console.error('Failed to parse:', data);
                    }
                  }
                }
              } catch (e) {
                console.error('Error processing buffer:', e);
              }
            }
            break;
          }
          
          buffer += decoder.decode(value, { stream: true });
          
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content || parsed.messages || parsed.thinking) {
                  yield parsed;
                }
              } catch (e) {
                console.error('Failed to parse:', data);
              }
            }
          }
        }
      }
    };
  }

  async endChat(sessionId) {
    const response = await fetch('/new/chat/end', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sessionId
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
}
