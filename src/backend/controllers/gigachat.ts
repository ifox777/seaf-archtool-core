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

import express, {Express, Request, Response} from 'express';
import {chatService} from '@back/helpers/gigachat/ChatServiceConfigurer';
import helpers from '@back/controllers/helpers.mjs';
import {ChatService} from '@global/gigachat/ChatService';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';
import datasets from '../helpers/datasets.mjs';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const logger = getLoggerWithTag('gigachat');

interface ExpressWithStorage extends Express {
  storage: any;
}

interface RequestWithBenefits extends Request {
  userProfile: {
    roleId: string,
    userName: string
  }
}

interface ChatStartParams {
  systemPrompt: string;
  type: AgentType;
  config: AgentConfig;
  sessionId: string;
}

interface ChatMessageParams {
  sessionId: string;
  message: string;
}

interface ChatEndParams {
  sessionId: string;
}

let chat: ChatService;

type reqHandlerFn = (req: RequestWithBenefits, res: Response) => Promise<void>;

const handleReq = async(app: ExpressWithStorage, req: RequestWithBenefits, res: Response, handler: reqHandlerFn) => {
  try {
    if (!helpers.isServiceReady(app, res)) {
      logger.error(() => 'Error handling request: Service is not ready');
      res.status(502).json({
        error: 'Service is not ready'
      });
      return;
    }
    await handler(req, res);
  } catch (error) {
    logger.error(() => 'Error handling request:', error);
    res.status(500).json({
      error: error.message
    });
  }
};

// Общий метод для стриминга ответа
const setupResponseStream = (res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
};

// Метод для отправки чанка в стрим
const sendChunk = (res: Response, chunk: any) => {
  res.write(`data: ${JSON.stringify(chunk)}\n\n`);
};

// Метод для завершения стрима
const endStream = (res: Response) => {
  res.write('data: [DONE]\n\n');
  res.end();
};

export default (app: ExpressWithStorage) => {
  // todo ERA-1592
  // Требуется рефакторинг - в конфигурации передаются несериализумые данные, при кэшировании сессии в redis часть данных теряется
  chat = chatService(false);

  app.use(express.json());

  app.get('/new/chat/agents', async(req: Request, res: Response) => {
    try {
      res.json(await chat.getAgentsList());
    } catch (e) {
      res.status(500).json({
        error: e.message
      });
    }
  });

  app.post('/new/chat/start', async(req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {systemPrompt, type, config, sessionId}: ChatStartParams = req.body;
      // pullDataTool принимает params как во фронтовых presentations
      config.pullDataTool = async(query: string, params?: any, originArg?: any): Promise<any> => {
        // Поддержка origin как в presentations: используем tool-origin приоритетно, затем конфигурационный
        const resolvedParams = params ?? (config as any)?.jsonataParams ?? undefined;
        const origin = originArg ?? (config as any)?.jsonataOrigin;

        // Создаем массив для сбора логов
        const logEntries: Array<{content: any, tag?: string, timestamp: number}> = [];

        // Создаем кастомную функцию log для сбора логов
        const logFunction = (content: any, tag?: string) => {
          const logEntry = {
            content: content,
            tag: tag,
            timestamp: Date.now()
          };
          // Добавляем в массив логов
          logEntries.push(logEntry);
          // Выводим лог в консоль сервера (для отладки)
          logger.debug(() => `[gigachat-log] ${JSON.stringify(content, null, 2)}`);
          // Возвращаем значение как обычно для JSONata
          return content;
        };

        if (origin) {
          // Используем datasets API напрямую как в presentations
          const datasetsInstance = datasets(app.storage, req.userProfile?.roleId);

          if (typeof origin === 'string') {
            // Тип 1: origin: "dataset_id" или JSONata запрос
            let originData;

            if (origin.startsWith('(') || origin.startsWith('$')) {
              // JSONata запрос - выполняем его в контексте манифеста
              const manifest = req.userProfile?.roleId
                ? app.storage.manifests[req.userProfile.roleId]
                : app.storage.manifest;
              originData = await datasetsInstance.parseSource(manifest, origin, undefined, resolvedParams);
            } else {
              // Идентификатор датасета
              originData = await datasetsInstance.releaseData(`/datasets/${origin}`, resolvedParams);
            }

            // Выполняем основной запрос с кастомной функцией log
            const queryDriver = datasetsInstance.jsonataDriver.expression(
              `(${query})`,
              undefined,
              resolvedParams,
              false,
              { log: logFunction }
            );
            const result = await queryDriver.evaluate(originData);

            // Возвращаем результат с логами
            return { result, logs: logEntries };
          } else if (Array.isArray(origin)) {
            // Массив датасетов или JSONata запросов: загружаем все и объединяем как объект с ключами-идентификаторами
            const originData = {};
            const manifest = req.userProfile?.roleId
              ? app.storage.manifests[req.userProfile.roleId]
              : app.storage.manifest;

            await Promise.all(origin.map(async(sourceValue) => {
              if (typeof sourceValue === 'string') {
                if (sourceValue.startsWith('(') || sourceValue.startsWith('$')) {
                  // JSONata запрос - выполняем в контексте манифеста, используем запрос как ключ
                  originData[sourceValue] = await datasetsInstance.parseSource(manifest, sourceValue, undefined, resolvedParams);
                } else {
                  // Идентификатор датасета
                  originData[sourceValue] = await datasetsInstance.releaseData(`/datasets/${sourceValue}`, resolvedParams);
                }
              } else {
                // Прямое значение - используем JSON представление как ключ
                const key = JSON.stringify(sourceValue);
                originData[key] = sourceValue;
              }
            }));

            // Выполняем JSONata запрос с кастомной функцией log
            const queryDriver = datasetsInstance.jsonataDriver.expression(
              `(${query})`,
              undefined,
              resolvedParams,
              false,
              { log: logFunction }
            );
            const result = await queryDriver.evaluate(originData);

            // Возвращаем результат с логами
            return { result, logs: logEntries };
          } else if (typeof origin === 'object') {
            // Тип 2: origin: {systems: "dataset_id", integrations: "dataset_id", manifest: "($)"}
            // В контексте query ($) доступен объект: {systems: данные, integrations: данные, manifest: данные}
            const originData = {};
            const manifest = req.userProfile?.roleId
              ? app.storage.manifests[req.userProfile.roleId]
              : app.storage.manifest;

            for (const [key, sourceValue] of Object.entries(origin)) {
              if (typeof sourceValue === 'string') {
                if (sourceValue.startsWith('(') || sourceValue.startsWith('$')) {
                  // JSONata запрос - выполняем в контексте манифеста
                  originData[key] = await datasetsInstance.parseSource(manifest, sourceValue, undefined, resolvedParams);
                } else {
                  // Идентификатор датасета
                  originData[key] = await datasetsInstance.releaseData(`/datasets/${sourceValue}`, resolvedParams);
                }
              } else {
                // Прямое значение
                originData[key] = sourceValue;
              }
            }

            // Выполняем JSONata запрос с кастомной функцией log
            const queryDriver = datasetsInstance.jsonataDriver.expression(
              `(${query})`,
              undefined,
              resolvedParams,
              false,
              { log: logFunction }
            );
            const result = await queryDriver.evaluate(originData);

            // Возвращаем результат с логами
            return { result, logs: logEntries };
          }
        }

        // Обычный JSONata запрос без origin, но с поддержкой $log()
        const datasetsInstance = datasets(app.storage, req.userProfile?.roleId);
        const queryDriver = datasetsInstance.jsonataDriver.expression(
          `(${query})`,
          undefined,
          resolvedParams,
          false,
          { log: logFunction }
        );
        const manifest = req.userProfile?.roleId
          ? app.storage.manifests[req.userProfile.roleId]
          : app.storage.manifest;
        const result = await queryDriver.evaluate(manifest);

        // Возвращаем результат с логами
        return { result, logs: logEntries };
      };
      res.json({
        sessionId: await chat.startChat(systemPrompt, type, config, sessionId)
      });
    });
  });

  app.post('/new/chat/message', async(req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {sessionId, message}: ChatMessageParams = req.body;
      setupResponseStream(res);
      for await (const chunk of chat.message(message, sessionId))
        sendChunk(res, chunk);
      endStream(res);
    });
  });

  app.post('/new/chat/end', async(req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {sessionId}: ChatEndParams = req.body;
      await chat.endChat(sessionId);
      res.end();
    });
  });
};
