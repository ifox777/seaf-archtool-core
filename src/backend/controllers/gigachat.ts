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
import {logger} from '@back/utils/logger/index.mjs';
import {ChatService} from '@global/gigachat/ChatService';
import {makeJSONataQueryResponse} from '@back/helpers/jsonata-query.mjs';
import {AgentType} from '@global/gigachat/agent/type/AgentType';
import {AgentConfig} from '@global/gigachat/agent/type/AgentConfig';
import datasets from '../helpers/datasets.mjs';

const LOGGER_NAME = 'GigaChatController';

// Функция для определения типа файла по расширению
function getFileType(fileName: string): string {
  if (!fileName) return 'unknown';
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'yaml':
    case 'yml':
      return 'yaml';
    case 'json':
      return 'json';
    case 'md':
      return 'markdown';
    case 'txt':
      return 'text';
    default:
      return ext || 'unknown';
  }
}

// Функция для получения содержимого файла
async function getFileContent(app: ExpressWithStorage, fileId: string, roleId?: string): Promise<any> {
  const parser = app.storage?.parser;
  if (!parser || !parser.getSourceData) {
    throw new Error('Parser not available');
  }

  const sourceData = parser.getSourceData();
  if (!sourceData) {
    throw new Error('Source data not available');
  }

  // Парсим fileId для определения типа и пути
  let fileContent: any = null;

  if (fileId.startsWith('import_')) {
    // Это импортированный файл
    const cleanId = fileId.replace('import_', '');
    const originalPath = cleanId.replace(/_/g, '/');
    
    // Ищем в sources сначала
    for (const [uri, source] of Object.entries(sourceData.sources)) {
      if (typeof source === 'object' && source !== null) {
        const sourceObj = source as any;
        if (sourceObj.uri === originalPath || uri === cleanId) {
          fileContent = sourceObj.manifest;
          break;
        }
      }
    }
    
    // Если не найден в sources, попробуем загрузить через datasets
    if (!fileContent) {
      try {
        const datasetsInstance = datasets(app, roleId);
        const result = await datasetsInstance.request(originalPath);
        if (result && (result as any).data) {
          fileContent = (result as any).data;
        }
      } catch (e) {
        logger.error(`Failed to load file content for ${originalPath}: ${e}`, LOGGER_NAME);
      }
    }
  }

  if (!fileContent) {
    throw new Error(`File not found: ${fileId}`);
  }

  return fileContent;
}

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
  files?: Array<{
    id: string;
    title: string;
    content: any;
    type: string;
  }>;
}

interface ChatEndParams {
  sessionId: string;
}

let chat: ChatService;

type reqHandlerFn = (req: RequestWithBenefits, res: Response) => Promise<void>;

const handleReq = async(app: ExpressWithStorage, req: RequestWithBenefits, res: Response, handler: reqHandlerFn) => {
  try {
    if (!helpers.isServiceReady(app, res)) {
      logger.error('Error handling request: Service is not ready');
      res.status(502).json({
        error: 'Service is not ready'
      });
      return;
    }
    await handler(req, res);
  } catch (error) {
    logger.error('Error handling request:', error);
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
  chat = chatService(app.storage?.isCluster);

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
          console.log(`[gigachat-log]${tag ? `[${tag}]` : ''}: ${JSON.stringify(content, null, 2)}`);
          // Возвращаем значение как обычно для JSONata
          return content;
        };
        
        if (origin) {
          // Используем datasets API напрямую как в presentations
          const datasetsInstance = datasets(app, req.userProfile?.roleId);
          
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
        const datasetsInstance = datasets(app, req.userProfile?.roleId);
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
      }
      res.json({
        sessionId: await chat.startChat(systemPrompt, type, config, sessionId)
      });
    });
  });

  app.post('/new/chat/message', async(req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      const {sessionId, message, files}: ChatMessageParams = req.body;
      setupResponseStream(res);
      
      // Если есть файлы, загружаем их содержимое
      let messageWithFiles = message;
      if (files && files.length > 0) {
        const fileContents = [];
        for (const file of files) {
          try {
            const fileData = await getFileContent(app, file.id, req.userProfile?.roleId);
            if (fileData) {
              fileContents.push({
                name: file.title,
                content: fileData,
                type: file.type
              });
            }
          } catch (error) {
            logger.error(`Error loading file ${file.id}: ${error}`, LOGGER_NAME);
          }
        }
        
        if (fileContents.length > 0) {
          messageWithFiles = `${message}\n\n[Прикрепленные файлы:]\n${fileContents.map(f => 
            `- ${f.name} (${f.type}):\n\`\`\`\n${JSON.stringify(f.content, null, 2)}\n\`\`\``
          ).join('\n\n')}`;
        }
      }
      
      for await (const chunk of chat.message(messageWithFiles, sessionId))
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

  // API для получения списка доступных файлов из озера данных
  app.get('/new/chat/files', async(req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      try {
        const manifest = app.storage?.manifest;
        if (!manifest) {
          res.status(500).json({error: 'Manifest not loaded'});
          return;
        }

        // Получаем только файлы, импортированные через ROOT_MANIFEST и dochub.yaml
        const files: Array<{id: string, title: string, path: string, type: string}> = [];
        
        const parser = app.storage?.parser;
        if (!parser || !parser.getSourceData) {
          res.status(500).json({error: 'Parser not available'});
          return;
        }

        const sourceData = parser.getSourceData();
        if (!sourceData) {
          res.status(500).json({error: 'Source data not available'});
          return;
        }

        // Получаем файлы из sources (импортированные через ROOT_MANIFEST и dochub.yaml)
        if (sourceData.sources) {
          for (const [uri, source] of Object.entries(sourceData.sources)) {
            if (typeof source === 'object' && source !== null) {
              const sourceObj = source as any;
              if (sourceObj.uri && sourceObj.manifest) {
                // Пропускаем виртуальные источники
                if (sourceObj.uri.startsWith('file:///$')) {
                  continue;
                }
                
                const fileName = sourceObj.uri.split('/').pop() || sourceObj.uri;
                const fileType = getFileType(fileName);
                
                files.push({
                  id: `import_${uri.replace(/[\/\\]/g, '_')}`,
                  title: fileName,
                  path: sourceObj.uri,
                  type: fileType
                });
              }
            }
          }
        }

        // Получаем список импортов из rootImports и imports
        const allImports = [
          ...(sourceData.rootImports || []),
          ...(sourceData.imports || [])
        ];

        // Добавляем файлы из списка импортов, если они еще не добавлены
        for (const importUri of allImports) {
          if (typeof importUri === 'string' && !importUri.startsWith('file:///$')) {
            const fileName = importUri.split('/').pop() || importUri;
            const fileId = `import_${importUri.replace(/[\/\\]/g, '_')}`;
            
            // Проверяем, что файл еще не добавлен
            if (!files.find(f => f.id === fileId)) {
              files.push({
                id: fileId,
                title: fileName,
                path: importUri,
                type: getFileType(fileName)
              });
            }
          }
        }

        logger.log(`Found ${files.length} importable files for chat`, LOGGER_NAME, 'debug');

        res.json({files: files.sort((a, b) => a.title.localeCompare(b.title))});
        return;
      } catch (error) {
        logger.error(`Error getting files list: ${error}`, LOGGER_NAME);
        res.status(500).json({error: 'Failed to get files list'});
        return;
      }
    });
  });

  // API для получения содержимого файла
  app.get('/new/chat/files/:fileId', async(req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async(req, res) => {
      try {
        const {fileId} = req.params;
        
        const fileContent = await getFileContent(app, fileId, req.userProfile?.roleId);
        
        // Получаем имя файла из ID
        let fileName = '';
        if (fileId.startsWith('import_')) {
          const cleanId = fileId.replace('import_', '');
          const originalPath = cleanId.replace(/_/g, '/');
          fileName = originalPath.split('/').pop() || originalPath;
        } else {
          fileName = fileId;
        }

        res.json({
          id: fileId,
          title: fileName,
          content: fileContent,
          type: typeof fileContent
        });
        return;
      } catch (error) {
        logger.error(`Error getting file content: ${error}`, LOGGER_NAME);
        res.status(500).json({error: 'Failed to get file content'});
        return;
      }
    });
  });

  // Endpoint для очистки файлов сессии
  app.post('/new/chat/cleanup-files', async (req: RequestWithBenefits, res: Response) => {
    await handleReq(app, req, res, async (req, res) => {
      try {
        const { sessionId } = req.body;
        if (!sessionId) {
          res.status(400).json({error: 'Session ID required'});
          return;
        }

        const deletedCount = await chat.cleanupSessionFiles(sessionId);
        res.json({ deletedCount });
      } catch (error) {
        logger.error(`Error cleaning up session files: ${error}`, LOGGER_NAME);
        res.status(500).json({error: 'Failed to cleanup session files'});
        return;
      }
    });
  });
};
