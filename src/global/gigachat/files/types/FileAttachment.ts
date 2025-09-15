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

/**
 * Вложение файла от frontend
 */
export interface FileAttachment {
  /** Локальный идентификатор файла */
  id: string;
  /** Название файла */
  title: string;
  /** Содержимое файла (опционально - может загружаться позже) */
  content?: any;
  /** Тип файла */
  type: string;
  /** Путь к файлу в манифесте */
  path?: string;
}

/**
 * Обработанное вложение с GigaChat file ID
 */
export interface ProcessedAttachment {
  /** Локальный идентификатор файла */
  localId: string;
  /** Идентификатор файла в GigaChat */
  gigaChatFileId: string;
  /** Название файла */
  filename: string;
  /** MIME-тип файла */
  mimeType: string;
  /** Размер файла в байтах */
  size: number;
}

/**
 * Результат обработки файлов
 */
export interface FileProcessingResult {
  /** Успешно обработанные файлы */
  processed: ProcessedAttachment[];
  /** Файлы с ошибками */
  failed: Array<{
    localId: string;
    filename: string;
    error: string;
  }>;
  /** GigaChat file IDs для передачи в API */
  attachmentIds: string[];
}

/**
 * Кэшированная информация о файле
 */
export interface CachedFileInfo {
  /** Идентификатор файла в GigaChat */
  gigaChatFileId: string;
  /** ID сессии, в которой был загружен файл */
  sessionId: string;
  /** Время загрузки (Unix timestamp) */
  uploadedAt: number;
  /** Хэш содержимого файла для проверки актуальности */
  contentHash: string;
  /** Размер файла в байтах */
  size: number;
}
