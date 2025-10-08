/*
  Copyright (C) 2023 Sber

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
      Vladislav Markin <markinvy@yandex.ru>, Sber

  Contributors:
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2024
*/

import express from 'express';
import {changeLoggerImpl, getLoggerWithTag} from '@global/logger/v2/logger.mjs';
import { parentPort } from 'worker_threads';
import {mainLogger} from '@back/utils/logger/constLoggers.mjs';

changeLoggerImpl(mainLogger);

const LOG_TAG = 'liveness';
const logger = getLoggerWithTag(LOG_TAG);

logger.info(() => `Liveness process node params: ${process.execArgv}; and options: ${process.env.NODE_OPTIONS}`);

const livenessPort = process.env.VUE_APP_DOCHUB_LIVENESS_PORT || 8090;
const app = express();
let messageCurrent = 'The cluster is loading';
let status = 'loading';
let lastSuccessfulReloadTimestamp = null;
let lastReloadTimestamp = null;
let lastReloadSuccess = null;
let launchTimestamp = null;

parentPort.on('message', (message) => {
  ({ messageCurrent, status, launchTimestamp, lastSuccessfulReloadTimestamp, lastReloadTimestamp, lastReloadSuccess } = message);
});

function timeSince(timestamp) {
  if (!timestamp) return null;
  const uptimeSec = (Date.now() - timestamp) / 1000;
  const seconds = Math.floor(uptimeSec % 60);
  const minutes = Math.floor(uptimeSec / 60 % 60);
  const hours = Math.floor(uptimeSec / 3600);
  return `${hours}:${minutes}:${seconds}`;
}

function startLivenessWorker(app, serverPort) {
  app.get('/health/livez', async(_, res) => {
    return res.status(200).json({ status });
  });

  app.get('/health/info', async(_, res) => {
    const uptime = timeSince(launchTimestamp);
    const sinceLastSuccessfulReload = timeSince(lastSuccessfulReloadTimestamp);
    const sinceLastReload = timeSince(lastReloadTimestamp);
    return res.status(200).json({ status, messageCurrent, uptime, sinceLastSuccessfulReload, sinceLastReload, lastReloadSuccess });
  });

  app.listen(serverPort, () => logger.info(() => `Liveness worker ${process.pid} running on ${serverPort}`));
}

startLivenessWorker(app, livenessPort);
