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
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2024
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
*/

import { createLogger, format, transports } from 'winston';
import colorspace from 'colorspace';
import '../../helpers/env.mjs';

//TODO выпилить вместе со временным импортом, когда colorspace или winston подтянуться по color без уязвимостей
await colorspace.initColor();

const loggingLevels = {
	levels: {
		alert: 0,
		error: 1,
		warn: 2,
		info: 3,
		verbose: 4,
		debug: 5
	}
};

const loggingTransports = [
	new transports.Console()
];

if (global.$logger.logfile) {
	loggingTransports.push(new transports.File({ filename: global.$logger.logfile }));
}

const loggingFormat = format.printf(({ level, message, timestamp }) => {
	return `${timestamp}: [${level}] ${message}`;
});

export const mainLogger = createLogger({
	levels: loggingLevels.levels,
	level: global.$logger.level,
	format: format.combine(
		format.timestamp(),
		format.splat(),
		loggingFormat
	),
	transports: loggingTransports,
	exceptionHandlers: loggingTransports
});

export default {
	log(text, tag = '', level = 'info') {
		mainLogger.log(level, `${tag}:${text}`);
	},
	info(text, tag = '') {
		mainLogger.info(`${tag}:${text}`);
	},
	error(text, tag = '') {
		mainLogger.error(`${tag}:${text}`);
	},
	level(level) {
		if (mainLogger.levels[level]) {
			mainLogger.level = level;
			return { message: `Уровень логирования успешно изменён на ${level}.` };
		} else return { error: `Уровень логирования ${level} не существует.` };
	},
	jsonataTrace(obj, result) {
		this.logger.log(JSON.stringify({
			name: `JSONata tracer expression (${obj.trace.exposition / 1000} seconds)`,
			statistics: obj.trace,
			query: obj.expression,
			result
		}), 'jsonata-tracer', 'debug');
	},
	groupCollapsed() {
		this.log(...arguments);
	},
	groupEnd() { return; }
};
