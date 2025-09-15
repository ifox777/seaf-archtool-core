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

import {CachedFileInfo} from './types/FileAttachment';

/**
 * Кэш для файлов GigaChat
 */
export interface FilesCache {
  /**
   * Получить информацию о кэшированном файле
   * @param localFileId Локальный идентификатор файла
   * @param contentHash Хэш содержимого для проверки актуальности
   * @returns Информация о файле или null, если файл не найден или устарел
   */
  get(localFileId: string, contentHash: string): CachedFileInfo | null;

  /**
   * Сохранить информацию о файле в кэш
   * @param localFileId Локальный идентификатор файла
   * @param gigaChatFileId Идентификатор файла в GigaChat
   * @param sessionId ID сессии
   * @param contentHash Хэш содержимого файла
   * @param size Размер файла в байтах
   */
  set(
    localFileId: string, 
    gigaChatFileId: string, 
    sessionId: string, 
    contentHash: string, 
    size: number
  ): void;

  /**
   * Удалить файл из кэша
   * @param localFileId Локальный идентификатор файла
   */
  remove(localFileId: string): void;

  /**
   * Получить все файлы сессии
   * @param sessionId ID сессии
   * @returns Массив GigaChat file IDs
   */
  getSessionFiles(sessionId: string): string[];

  /**
   * Очистить все файлы сессии
   * @param sessionId ID сессии
   * @returns Массив удаленных GigaChat file IDs
   */
  clearSession(sessionId: string): string[];

  /**
   * Очистить устаревшие файлы
   * @param maxAge Максимальный возраст файла в миллисекундах
   * @returns Массив удаленных GigaChat file IDs
   */
  cleanupExpired(maxAge: number): string[];

  /**
   * Получить статистику кэша
   */
  getStats(): {
    totalFiles: number;
    totalSessions: number;
    oldestFile: number | null;
    newestFile: number | null;
  };

  /**
   * Очистить весь кэш
   * @returns Массив удаленных GigaChat file IDs
   */
  clear(): string[];

  /**
   * Проверить, существует ли файл в кэше
   * @param localFileId Локальный идентификатор файла
   */
  has(localFileId: string): boolean;

  /**
   * Получить размер кэша
   */
  size(): number;
}
