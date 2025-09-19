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
import colorspace from 'colorspace';

//TODO выпилить вместе со временным импортом, когда colorspace или winston подтянуться по color без уязвимостей
await colorspace.initColor();

const loggingLevels = {
	levels: {
		verbose: 0,
		debug: 1
	}
};

const loggingTransports = [];

if (global.$logger.perfLogfile) {
	loggingTransports.push(new transports.File({ filename: global.$logger.perfLogfile }));
}

if (process.env.VUE_APP_DOCHUB_PERF_TO_CONSOLE === 'on') {
	loggingTransports.push(new transports.Console());
}

const loggingFormat = format.printf(({ level, message, timestamp }) => {
	return `${timestamp}: [${level}] ${message}`;
});

const perfLogger = createLogger({
	levels: loggingLevels.levels,
	level: global.$logger.level,
	format: format.combine(
		format.timestamp(),
		format.splat(),
		loggingFormat
	),
	transports: loggingTransports
});

export default {
	log(text, tag = '', level = 'debug') {
		perfLogger.log(level, `${tag}: ${text}`);
	}
};
