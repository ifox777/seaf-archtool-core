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
 * Файл в хранилище GigaChat
 */
export interface GigaChatFile {
  /** Идентификатор файла в GigaChat */
  id: string;
  /** Имя файла */
  filename: string;
  /** Размер файла в байтах */
  bytes: number;
  /** Время создания (Unix timestamp) */
  created_at: number;
  /** Тип объекта (всегда "file") */
  object: string;
  /** Назначение файла (обычно "general") */
  purpose: string;
  /** Политика доступа (обычно "private") */
  access_policy: string;
}

/**
 * Ответ от GigaChat API при загрузке файла
 */
export interface GigaChatFileUploadResponse extends GigaChatFile {}

/**
 * Ответ от GigaChat API при получении списка файлов
 */
export interface GigaChatFilesListResponse {
  object: string;
  data: GigaChatFile[];
}

/**
 * Локальный файл для загрузки
 */
export interface LocalFileData {
  /** Локальный идентификатор файла */
  localId: string;
  /** Имя файла */
  filename: string;
  /** Содержимое файла */
  content: any;
  /** MIME-тип файла */
  mimeType: string;
  /** Размер файла в байтах */
  size?: number;
}

/**
 * Ошибка при работе с файлами GigaChat
 */
export class GigaChatFileError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'GigaChatFileError';
  }
}
