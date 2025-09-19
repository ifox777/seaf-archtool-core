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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber

  Contributors:
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
*/

import { createLogger, format, transports } from 'winston';
import '../../helpers/env.mjs';
import colorspace from 'colorspace';

//TODO выпилить вместе со временным импортом, когда colorspace или winston подтянуться по color без уязвимостей
await colorspace.initColor();

const loggingLevels = {
	levels: {
        error: 0,
		verbose: 1,
		debug: 2
	}
};

const loggingTransports = [
	new transports.Console({ level: 'error' })
];

if (global.$logger.jsonataLogfile) {
	loggingTransports.push(new transports.File({ filename: global.$logger.jsonataLogfile }));
}

const loggingFormat = format.printf(({ level, message, timestamp }) => {
	return `${timestamp}: [${level}] ${message}`;
});

export const jsonataLogger = createLogger({
	levels: loggingLevels.levels,
	level: 'debug',
	format: format.combine(
		format.timestamp(),
		loggingFormat
	),
	transports: loggingTransports
});

export default {
	log(text, tag = '', level = 'verbose') {
		jsonataLogger.log(level, `${tag}:${text}`);
	},
	traceJsonataFunction(functionId, stats) {
        this.log(`JSONata function: ${functionId}`, 'jsonata-perf', 'debug');
		this.log(`Execution time: ${(stats.endTime - stats.startTime).toFixed(2)} ms`, 'jsonata-perf', 'debug');
		this.log(`Heap usage change: ${((stats.endMemory - stats.startMemory) / 1024).toFixed(2)} KB`, 'jsonata-perf', 'debug');
		this.log(`Current heap usage: ${((stats.endMemory / 1024 / 1024).toFixed(2))} MB`, 'jsonata-perf', 'debug');
	},
	jsonataError(err, expression) {
		this.error(`JSONata error: ${JSON.stringify(err)}; expression: ${expression}`, 'jsonata-trace-error');
	},
	error(text, tag = '') {
		jsonataLogger.error(`${tag}:${text}`);
	}
};

