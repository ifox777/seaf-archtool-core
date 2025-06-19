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
import {getCurrentRuleId, getCurrentRules, isRolesMode} from '@back/utils/rules.mjs';
import {getRoles} from '@back/helpers/jwt.mjs';
import {logger} from '@back/utils/logger/index.mjs';
import {ChatService} from '@global/gigachat/ChatService';
import {makeJSONataQueryResponse} from '@back/helpers/jsonata-query.mjs';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';

interface ExpressWithStorage extends Express {
  storage: any;
  roles: string[];
  roleId: string;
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

type reqHandlerFn = (req: Request, res: Response) => Promise<void>;

const handleReq = async(app: ExpressWithStorage, req: Request, res: Response, handler: reqHandlerFn) => {
  try {
    if (!helpers.isServiceReady(app, res)) {
      res.status(502).json({
        error: 'Service is not ready'
      });
      return;
    }
    if (isRolesMode()) {
      const roles = getRoles(req.headers);
      const id = await getCurrentRuleId(roles);
      const currentRules = await getCurrentRules(roles);
      app.storage = {...app.storage, roles: [...currentRules], roleId: id};
    }
    await handler(req, res);
  } catch (error) {
    console.error('Error handling request:', error);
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
  const pullData = async(query: string): Promise<any> =>
    await makeJSONataQueryResponse(app, query, undefined, undefined, undefined, app.storage.roleId);
  chat = chatService(pullData);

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

  app.post('/new/chat/start', async(req: Request, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {systemPrompt, type, config, sessionId}: ChatStartParams = req.body;
      res.json({
        sessionId: await chat.startChat(systemPrompt, type, config, sessionId)
      });
    });
  });

  app.post('/new/chat/message', async(req: Request, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {sessionId, message}: ChatMessageParams = req.body;
      setupResponseStream(res);
      for await (const chunk of chat.message(message, sessionId))
        sendChunk(res, chunk);
      endStream(res);
    });
  });

  app.post('/new/chat/end', async(req: Request, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {sessionId}: ChatEndParams = req.body;
      await chat.endChat(sessionId);
      res.end();
    });
  });
}
