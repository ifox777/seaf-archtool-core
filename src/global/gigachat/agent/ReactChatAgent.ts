/*
  Copyright (C) 2025 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexander Romashin, Sber

  Contributors:
      Alexander Romashin, Sber - 2025
*/

import {AiAgent} from '@global/gigachat/agent/AiAgent';
import {SessionStorageRepository} from '@global/gigachat/session/SessionStorageRepository';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';
import {ReactAgentConfig} from '@global/gigachat/agent/type/ReactAgentConfig';
import {z} from 'zod';
import {ContentChunk} from '@global/gigachat/agent/type/ContentChunk';
import {logger} from '@back/utils/logger/index.mjs';
// LangChain/LangGraph модули подключаем динамически внутри метода, чтобы не требовать типов на этапе компиляции

const LOGGER_NAME = 'ReactChatAgent';

export class ReactChatAgent implements AiAgent {
  sessionManager: SessionStorageRepository;

  constructor(sessionManager: SessionStorageRepository) {
    this.sessionManager = sessionManager;
  }

  type: AgentType = 'react';
  description = 'ReAct-агент (заглушка)';

  async startNewChat(systemPrompt: string, config: AgentConfig, sessionId?: string): Promise<string> {
    if (sessionId) {
      await this.sessionManager.touch(sessionId);
      return sessionId;
    }
    const session = await this.sessionManager.create({
      systemPrompt,
      type: this.type,
      agentConfig: config
    });
    return session.id;
  }

  async* handleMessage(message: string, sessionId: string): AsyncIterable<ContentChunk> {
    const session = await this.sessionManager.get(sessionId);
    session.messages.push({type: 'human', content: message});
    await this.sessionManager.update(session);
    const config = session.config as ReactAgentConfig | undefined;
    const tools = config?.tools || [];
    
    // Защита от зацикливания: проверяем последние сообщения
    const recentMessages = session.messages.slice(-4); // последние 4 сообщения
    const duplicateCount = recentMessages.filter(m => 
      m.type === 'ai' && m.content === recentMessages[recentMessages.length - 1]?.content
    ).length;
    
    if (duplicateCount >= 2) {
      logger.log(`Potential loop detected in session ${sessionId}, stopping`, LOGGER_NAME, 'warn');
      const content = '[react-error] Обнаружено зацикливание, прекращаю генерацию';
      session.messages.push({type: 'ai', content});
      yield {content};
      return;
    }

    // Попытка распознать вызов инструмента в сообщении пользователя
    const toolCall = parseToolCall(message);
    if (toolCall) {
      const toolDef = tools.find(t => t.name === toolCall.name);
      if (!toolDef) {
        const content = `[react-tool:error] инструмент '${toolCall.name}' не найден`;
        session.messages.push({type: 'ai', content});
        yield {content};
        return;
      }
      if (!config?.pullDataTool) {
        const content = `[react-tool:error] pullDataTool недоступен`;
        session.messages.push({type: 'ai', content});
        yield {content};
        return;
      }
      try {
        const parsedParams = validateParamsWithZod(toolDef.schema, toolCall.params || {});
        const query = substitutePlaceholders(toolDef.query, parsedParams);
        const queryResponse = await config.pullDataTool(query, (config as any)?.jsonataParams, (toolDef as any)?.origin || (config as any)?.jsonataOrigin);
        
        // Проверяем, возвращает ли pullDataTool объект с result и logs
        let result: any;
        if (queryResponse && typeof queryResponse === 'object' && 'result' in queryResponse) {
          result = queryResponse.result;
          // Передаем логи через ContentChunk (если есть)
          if (queryResponse.logs && Array.isArray(queryResponse.logs)) {
            yield { logs: queryResponse.logs };
          }
        } else {
          // Обратная совместимость: если возвращается просто результат
          result = queryResponse;
        }
        
        const content = `[react-tool:${toolDef.name}] ${safeStringify(result)}`;
        session.messages.push({type: 'ai', content});
        yield {content};
        return;
      } catch (e) {
        const content = `[react-tool:error] ${toolDef.name}: ${e?.message || e}`;
        session.messages.push({type: 'ai', content});
        yield {content};
        return;
      }
    }

    // Если явного вызова инструмента нет — пробуем через LangChain-агента с включенными tools
    try {
      const { GigaChat: LCGigaChat } = await import('langchain-gigachat');
      const { DynamicStructuredTool } = await import('@langchain/core/tools');
      const { createReactAgent } = await import('@langchain/langgraph/prebuilt');
      const { MessagesAnnotation } = await import('@langchain/langgraph');

      const lcModel = new LCGigaChat({
        credentials: process.env.VUE_APP_GIGACHAT_CREDENTIAL,
        model: config?.model || process.env.VUE_APP_GIGACHAT_DEFAULT_MODEL || 'GigaChat',
        temperature: typeof config?.temperature === 'number' ? config.temperature : 0,
        top_p: typeof (config as any)?.topP === 'number' ? (config as any).topP : undefined
      } as any);

      // Добавляем обработчик для получения токенов
      let totalTokens = 0;
      let promptTokens = 0;
      let completionTokens = 0;
      
      // Перехватываем вызовы модели для получения токенов
      const originalInvoke = lcModel.invoke.bind(lcModel);
      lcModel.invoke = async function(input: any, options?: any) {
        const result = await originalInvoke(input, options);
        
        // Пытаемся получить токены из результата
        if (result && typeof result === 'object') {
          logger.log(`LangChain input: ${JSON.stringify(input, null, 2)}`, LOGGER_NAME, 'debug');
          logger.log(`LangChain result structure: ${JSON.stringify(Object.keys(result))}`, LOGGER_NAME, 'debug');
          
          // Проверяем разные возможные места для токенов
          if (result.usage_metadata) {
            totalTokens = result.usage_metadata.total_tokens || 0;
            promptTokens = result.usage_metadata.prompt_tokens || 0;
            completionTokens = result.usage_metadata.completion_tokens || 0;
            logger.log(`LangChain tokens (usage_metadata): total=${totalTokens}, prompt=${promptTokens}, completion=${completionTokens}`, LOGGER_NAME, 'debug');
          } else if (result.usage) {
            totalTokens = result.usage.total_tokens || 0;
            promptTokens = result.usage.prompt_tokens || 0;
            completionTokens = result.usage.completion_tokens || 0;
            logger.log(`LangChain tokens (usage): total=${totalTokens}, prompt=${promptTokens}, completion=${completionTokens}`, LOGGER_NAME, 'debug');
          } else if (result.response_metadata && result.response_metadata.usage) {
            totalTokens = result.response_metadata.usage.total_tokens || 0;
            promptTokens = result.response_metadata.usage.prompt_tokens || 0;
            completionTokens = result.response_metadata.usage.completion_tokens || 0;
            logger.log(`LangChain tokens (response_metadata.usage): total=${totalTokens}, prompt=${promptTokens}, completion=${completionTokens}`, LOGGER_NAME, 'debug');
          } else if (result.response_metadata && result.response_metadata.usage_metadata) {
            totalTokens = result.response_metadata.usage_metadata.total_tokens || 0;
            promptTokens = result.response_metadata.usage_metadata.prompt_tokens || 0;
            completionTokens = result.response_metadata.usage_metadata.completion_tokens || 0;
            logger.log(`LangChain tokens (response_metadata.usage_metadata): total=${totalTokens}, prompt=${promptTokens}, completion=${completionTokens}`, LOGGER_NAME, 'debug');
          } else {
            // Если не нашли токены, логируем структуру для отладки
            logger.log(`LangChain result full structure: ${JSON.stringify(result, null, 2)}`, LOGGER_NAME, 'debug');
          }
          
          // Fallback: если нашли total_tokens, но не нашли prompt/completion, 
          // то пытаемся оценить разделение на основе длины входных и выходных данных
          if (totalTokens > 0 && promptTokens === 0 && completionTokens === 0) {
            // Пытаемся оценить токены запроса на основе входных сообщений
            const inputText = Array.isArray(input) ? input.map(m => m.content || '').join(' ') : (input?.content || '');
            const outputText = result?.content || '';
            
            // Простая оценка: примерно 1 токен = 4 символа для русского текста
            const estimatedPromptTokens = Math.ceil(inputText.length / 4);
            const estimatedCompletionTokens = Math.ceil(outputText.length / 4);
            
            // Если оценка близка к общему количеству токенов, используем её
            if (estimatedPromptTokens + estimatedCompletionTokens <= totalTokens * 1.2) {
              promptTokens = Math.min(estimatedPromptTokens, totalTokens);
              completionTokens = totalTokens - promptTokens;
              logger.log(`LangChain estimated tokens: prompt=${promptTokens}, completion=${completionTokens} (from text length)`, LOGGER_NAME, 'debug');
            } else {
              // Иначе считаем что все токены - это completion (ответ)
              completionTokens = totalTokens;
              logger.log(`LangChain fallback: treating all ${totalTokens} tokens as completion`, LOGGER_NAME, 'debug');
            }
          }
        }
        
        return result;
      };

      const lcTools = (tools || []).map(t => new DynamicStructuredTool({
        name: t.name,
        description: t.description,
        schema: buildZodFromSchema(t.schema),
        func: async (params) => {
          if (!config?.pullDataTool) throw new Error('pullDataTool недоступен');
          const q = substitutePlaceholders(t.query, params || {});
          const queryResponse = await config.pullDataTool(q, (config as any)?.jsonataParams, (t as any)?.origin || (config as any)?.jsonataOrigin);
          
          // Проверяем, возвращает ли pullDataTool объект с result и logs
          let result: any;
          if (queryResponse && typeof queryResponse === 'object' && 'result' in queryResponse) {
            result = queryResponse.result;
            // Выводим логи в консоль браузера (если есть)
            if (queryResponse.logs && Array.isArray(queryResponse.logs)) {
              queryResponse.logs.forEach((logEntry: any) => {
                console.log(`[gigachat-log]${logEntry.tag ? `[${logEntry.tag}]` : ''}: `, logEntry.content);
              });
            }
          } else {
            // Обратная совместимость: если возвращается просто результат
            result = queryResponse;
          }
          
          return safeStringify(result);
        }
      } as any));

      // Диагностика: выведем информацию о schema для каждого инструмента
      try {
        const { default: zodToJsonSchema } = await import('zod-to-json-schema');
        const toolSchemasDebug = (tools || []).map(t => {
          const z = buildZodFromSchema(t.schema);
          let keys: string[] | undefined;
          try { keys = (z as any)._def?.shape ? Object.keys((z as any)._def.shape()) : undefined; } catch {}
          let jsonSchema: any;
          try { jsonSchema = zodToJsonSchema(z as any, { target: 'jsonSchema7' as any }); } catch { jsonSchema = null; }
          return { name: t.name, zodType: (z as any)?._def?.typeName, keys, jsonSchema };
        });
        // eslint-disable-next-line no-console
        console.debug(`[${LOGGER_NAME}] tools schemas:`, JSON.stringify(toolSchemasDebug));
      } catch {}

      const agent = await createReactAgent({
        llm: lcModel as any,
        tools: lcTools as any,
        stateSchema: MessagesAnnotation as any
      } as any);
      
      // Подготавливаем сообщения с системным промптом
      const lcMessages = mapSessionToLCMessages(session.messages);
      const systemPrompt = extractSystemPrompt(session.messages);
      
      // Если есть системный промпт и его нет в сообщениях, добавляем
      if (systemPrompt && !lcMessages.some(m => m.role === 'system')) {
        lcMessages.unshift({ role: 'system', content: systemPrompt });
      }
      
      // Логируем запрос к LangGraph
      logger.log(`Sending request to LangGraph:`, LOGGER_NAME, 'debug');
      logger.log(`Messages count: ${lcMessages.length}`, LOGGER_NAME, 'debug');
      logger.log(`System prompt length: ${systemPrompt.length}`, LOGGER_NAME, 'debug');
      logger.log(`Tools count: ${tools.length}`, LOGGER_NAME, 'debug');
      logger.log(`Request messages: ${JSON.stringify(lcMessages, null, 2)}`, LOGGER_NAME, 'debug');
      
      const result = await agent.invoke({ messages: lcMessages } as any);
      
      // Диагностика: логируем результат
      logger.log(`LangGraph result: ${JSON.stringify({ 
        totalMessages: result?.messages?.length || 0,
        inputMessages: lcMessages.length,
        hasMessages: !!result?.messages
      })}`, LOGGER_NAME, 'debug');
      
      // Извлекаем все новые сообщения от ассистента
      const resultMessages = result?.messages || [];
      const existingMessageCount = lcMessages.filter(m => m.role === 'assistant').length;
      const newAssistantMessages = resultMessages.filter((m: any) => m.role === 'assistant').slice(existingMessageCount);
      
      logger.log(`Message processing: existing=${existingMessageCount}, new=${newAssistantMessages.length}`, LOGGER_NAME, 'debug');
      
      // Если нет новых сообщений, берем последнее
      const messagesToProcess = newAssistantMessages.length > 0 ? newAssistantMessages : [resultMessages[resultMessages.length - 1]];
      
      // Защита от дублирования: проверяем, что сообщение не повторяется
      const lastSessionMessage = session.messages[session.messages.length - 1];
      const lastContent = lastSessionMessage?.content || '';
      
      for (const msg of messagesToProcess) {
        if (msg && msg.content) {
          const content = typeof msg.content === 'string' ? msg.content : safeStringify(msg.content);
          
          // Пропускаем дубликаты
          if (content === lastContent) {
            logger.log(`Skipping duplicate message: ${content.substring(0, 50)}...`, LOGGER_NAME, 'debug');
            continue;
          }
          
          session.messages.push({type: 'ai', content});
          
          // Передаем токены если они есть
          const tokens = totalTokens > 0 ? {
            total: totalTokens,
            prompt: promptTokens,
            completion: completionTokens
          } : undefined;
          
          yield {content, tokens};
        }
      }
      return;
    } catch (e) {
      // Доп. диагностика GigaChat: если есть payload запроса — выведем
      try {
        const data = (e as any)?.response?.config?.data;
        if (data) {
          // eslint-disable-next-line no-console
          console.debug(`[${LOGGER_NAME}] GigaChat request data:`, typeof data === 'string' ? data : JSON.stringify(data));
        }
      } catch {}
      const content = `[react-error] Ошибка при выполнении запроса: ${(e as any)?.message || e}`;
      session.messages.push({type: 'ai', content});
      yield {content};
    }
  }

  async endChat(sessionId: string): Promise<void> {
    await this.sessionManager.invalidate(sessionId);
  }
}

type ToolCall = { name: string; params?: Record<string, any> } | null;

const parseToolCall = (input: string): ToolCall => {
  const trimmed = (input || '').trim();
  // Вариант 1: JSON-формат {"tool":"name", "params":{...}}
  try {
    const asJson = JSON.parse(trimmed);
    if (asJson && typeof asJson === 'object' && typeof asJson.tool === 'string') {
      return { name: asJson.tool, params: asJson.params || {} };
    }
  } catch (_) {
    // ignore
  }
  // Вариант 2: @tool <name> {json}
  const atToolMatch = trimmed.match(/^@tool\s+(\w+)(?:\s+(\{[\s\S]*\}))?$/i);
  if (atToolMatch) {
    const name = atToolMatch[1];
    const paramsRaw = atToolMatch[2];
    if (paramsRaw) {
      try {
        const params = JSON.parse(paramsRaw);
        return { name, params };
      } catch (_) {
        return { name };
      }
    }
    return { name };
  }
  // Вариант 3: tool:<name> key=value key2=value2
  const toolPrefix = trimmed.match(/^tool:(\w+)\s*(.*)$/i);
  if (toolPrefix) {
    const name = toolPrefix[1];
    const rest = toolPrefix[2] || '';
    const params: Record<string, any> = {};
    for (const token of rest.split(/\s+/).filter(Boolean)) {
      const eq = token.indexOf('=');
      if (eq > 0) {
        const k = token.slice(0, eq);
        const v = token.slice(eq + 1);
        params[k] = v;
      }
    }
    return { name, params };
  }
  return null;
};

const substitutePlaceholders = (query: string, params: Record<string, any>): string => {
  if (!query) return query;
  let out = query;
  for (const [key, value] of Object.entries(params || {})) {
    const re = new RegExp(`\\$\\{${escapeRegExp(key)}\\}`, 'g');
    out = out.replace(re, String(value));
  }
  return out;
};

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const safeStringify = (val: any): string => {
  try { return JSON.stringify(val); } catch { return String(val); }
};

const validateParamsWithZod = (schema: unknown, params: Record<string, any>): Record<string, any> => {
  // schema может быть объектом вида {key: string | ZodType}
  if (!schema || typeof schema !== 'object') return params || {};
  const entries = Object.entries(schema as Record<string, unknown>)
    .map(([key, value]) => [key as string, (typeof value === 'string' ? z.string().describe(value) : (value as z.ZodTypeAny))]);
  const shape: Record<string, z.ZodTypeAny> = {} as Record<string, z.ZodTypeAny>;
  for (const [k, v] of entries as Array<[string, z.ZodTypeAny]>) shape[k] = v || z.any();
  const zodSchema = z.object(shape);
  const parse = zodSchema.safeParse(params || {});
  if (!parse.success) {
    throw new Error('Неверные параметры инструмента: ' + parse.error.issues.map(i => i.message).join('; '));
  }
  return parse.data;
};

// Преобразование JSON Schema → Zod (подмножество: object/properties/required, string/number/integer/boolean, array(items), enum, вложенные объекты)
const jsonSchemaToZod = (schema: any): z.ZodTypeAny => {
  if (!schema || typeof schema !== 'object') return z.any();
  // enum
  if (Array.isArray(schema.enum) && schema.enum.length) {
    const values = schema.enum.map(String) as [string, ...string[]];
    return z.enum(values as any);
  }
  const type = schema.type;
  switch (type) {
    case 'string':
      return z.string();
    case 'integer':
      return z.number().int();
    case 'number':
      return z.number();
    case 'boolean':
      return z.boolean();
    case 'array': {
      const itemSchema = jsonSchemaToZod(schema.items || {});
      return z.array(itemSchema);
    }
    case 'object': {
      const properties = schema.properties || {};
      const required: string[] = Array.isArray(schema.required) ? schema.required : [];
      const shape: Record<string, z.ZodTypeAny> = {};
      for (const [propName, propSchemaAny] of Object.entries(properties)) {
        const propSchema = propSchemaAny as any;
        let zodProp = jsonSchemaToZod(propSchema);
        // title/description → describe
        if (propSchema && typeof propSchema === 'object' && (propSchema as any).description) {
          zodProp = (zodProp as any).describe((propSchema as any).description);
        } else if (propSchema && typeof propSchema === 'object' && (propSchema as any).title) {
          zodProp = (zodProp as any).describe((propSchema as any).title);
        }
        if (!required.includes(propName)) {
          zodProp = zodProp.optional();
        }
        shape[propName] = zodProp;
      }
      // если нет свойств вовсе, добавим искусственное опциональное поле, чтобы был properties
      if (Object.keys(shape).length === 0) {
        shape['_noop'] = z.string().optional().describe('no params');
      }
      return z.object(shape);
    }
    default:
      return z.any();
  }
};

const buildZodFromSchema = (schema: unknown): z.ZodObject<any> => {
  // Если не задано — создаём пустой объект с _noop
  if (!schema || typeof schema !== 'object' || Object.keys(schema as Record<string, unknown>).length === 0) {
    return z.object({ _noop: z.string().optional().describe('no params') });
  }
  const s: any = schema;
  // Если это JSON Schema (есть type/properties/required) — конвертируем
  if (s.type || s.properties || Array.isArray(s.required)) {
    const zod = jsonSchemaToZod(s);
    // Гарантируем объект верхнего уровня
    return zod && (zod as any)._def?.typeName === 'ZodObject' ? (zod as z.ZodObject<any>) : z.object({ _noop: z.string().optional() });
  }
  // Иначе поддерживаем «плоский» формат: { key: "Описание" | zodType }
  const entries = Object.entries(s as Record<string, unknown>)
    .map(([key, value]) => [key as string, (typeof value === 'string' ? z.string().describe(value) : (value as z.ZodTypeAny))]);
  const shape: Record<string, z.ZodTypeAny> = {} as Record<string, z.ZodTypeAny>;
  for (const [k, v] of entries as Array<[string, z.ZodTypeAny]>) shape[k] = v || z.any();
  return z.object(shape);
};

const mapSessionToLCMessages = (messages: Array<{type: string, content?: string}>): any[] => {
  return (messages || []).filter(m => (m.content || '').trim()).map(m => {
    const role = m.type === 'human' ? 'user' : m.type === 'ai' ? 'assistant' : 'system';
    return { role, content: m.content } as any;
  });
};

const extractLastContent = (result: any): string => {
  try {
    const arr = result?.messages || [];
    const last = arr[arr.length - 1];
    if (!last) return '';
    return (last.content && typeof last.content === 'string') ? last.content : safeStringify(last.content);
  } catch {
    return '';
  }
};

const extractSystemPrompt = (messages: Array<{type: string, content?: string}>): string => {
  const sys = (messages || []).find(m => m.type === 'system' && (m.content || '').trim());
  return sys?.content || '';
};


