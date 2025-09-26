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
        Sergeev Viktor <sergeevviktor017@gmail.com>, Sber

      Contributors:
        Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
 */

import {ChangeLevelResult, ILogger, LogMessageFn} from '@global/logger/v2/logger.types';
import {logMessageToStringArray} from '@global/logger/v2/logMessageToStringArray';
import { changeLoggerImpl } from '@global/logger/v2/logger';
import { initSeafLoggerAPI } from '@front/logger/windowLoggerApi';

enum LogLevel {
  off =  0,
  error =  1,
  warn =  2,
  info =  3,
  verbose =  4,
  debug =  5
}

// Тип для строкового представления уровней
type LogLevelName = keyof typeof LogLevel;

/**
 * Логгер для UI
 */
class PluginLogger implements ILogger {
  private currentLevel: LogLevel = LogLevel.debug;

  debug(tag: string, msgFn: LogMessageFn, error?: unknown): void {
    this.log(LogLevel.debug, tag, msgFn, error);
  }

  error(tag: string, msgFn: LogMessageFn, error?: unknown): void {
    this.log(LogLevel.error, tag, msgFn, error);
  }

  info(tag: string, msgFn: LogMessageFn, error?: unknown): void {
    this.log(LogLevel.info, tag, msgFn, error);
  }

  verbose(tag: string, msgFn: LogMessageFn, error?: unknown): void {
    this.log(LogLevel.verbose, tag, msgFn, error);
  }

  warn(tag: string, msgFn: LogMessageFn, error?: unknown): void {
    this.log(LogLevel.warn, tag, msgFn, error);
  }

  getLevelName(): string {
    return LogLevel[this.currentLevel];
  }

  setLevel(level: string): ChangeLevelResult {
    const normalizedLevel = LogLevel[level.toLowerCase() as LogLevelName];
    if (!normalizedLevel) {
      return {
        isSuccess: false,
        message: `Unknown log level: ${level}. Available levels: ${Object.keys(LogLevel)}`
      };
    }
    this.currentLevel = normalizedLevel;
    // тут оставляем просто console.log, чтобы информация вывелась в любом случае
    // eslint-disable-next-line no-console
    console.log(`seaf.log: logger.ts: setLevel Log level changed to: ${LogLevel[normalizedLevel]}`);
    return {
      isSuccess: true,
      message: `log level changed to ${normalizedLevel}`
    };
  }

  private log(level: LogLevel, tag: string, msgFn: LogMessageFn, error?: unknown) {
    if (this.currentLevel >= level) {
      const message = (logMessageToStringArray(msgFn) || [])
          .join('\n');
      let errorStack: string = undefined;
      if(error instanceof Error){
        errorStack = `| errorStack: ${JSON.stringify(error.stack)}`;
      }
      if (window.$PAPI) {
        window.$PAPI.sendLog({
          level: level,
          tag: tag,
          message: message,
          errorStack: errorStack
        });
      }
    }
  }
}

export function initPluginLogger() { changeLoggerImpl(new PluginLogger()); }
