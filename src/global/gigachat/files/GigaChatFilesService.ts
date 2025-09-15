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

import {GigaChatFile, LocalFileData, GigaChatFileUploadResponse, GigaChatFilesListResponse} from './types/GigaChatFile';
import {FileAttachment, FileProcessingResult} from './types/FileAttachment';
import {FilesConfig} from './FilesConfig';

/**
 * Сервис для работы с файлами GigaChat
 */
export interface GigaChatFilesService {
  /**
   * Загрузить файл в хранилище GigaChat
   * @param content Содержимое файла
   * @param filename Имя файла
   * @param mimeType MIME-тип файла
   * @returns Promise с идентификатором файла в GigaChat
   */
  uploadFile(content: any, filename: string, mimeType: string): Promise<string>;

  /**
   * Загрузить файл в хранилище GigaChat с подробной информацией
   * @param fileData Данные файла
   * @returns Promise с ответом от GigaChat API
   */
  uploadFileDetailed(fileData: LocalFileData): Promise<GigaChatFileUploadResponse>;

  /**
   * Удалить файл из хранилища GigaChat
   * @param fileId Идентификатор файла в GigaChat
   * @returns Promise завершения операции
   */
  deleteFile(fileId: string): Promise<void>;

  /**
   * Получить список всех файлов в хранилище
   * @returns Promise со списком файлов
   */
  getFilesList(): Promise<GigaChatFile[]>;

  /**
   * Получить информацию о конкретном файле
   * @param fileId Идентификатор файла в GigaChat
   * @returns Promise с информацией о файле
   */
  getFileInfo(fileId: string): Promise<GigaChatFile>;

  /**
   * Обработать массив файловых вложений
   * @param attachments Массив файловых вложений
   * @param sessionId ID сессии для кэширования
   * @returns Promise с результатом обработки
   */
  processAttachments(attachments: FileAttachment[], sessionId: string): Promise<FileProcessingResult>;

  /**
   * Очистить файлы сессии
   * @param sessionId ID сессии
   * @returns Promise с количеством удаленных файлов
   */
  cleanupSessionFiles(sessionId: string): Promise<number>;

  /**
   * Очистить устаревшие файлы
   * @returns Promise с количеством удаленных файлов
   */
  cleanupExpiredFiles(): Promise<number>;

  /**
   * Получить конфигурацию файлового сервиса
   */
  getConfig(): FilesConfig;

  /**
   * Обновить конфигурацию файлового сервиса
   * @param config Новая конфигурация (частичная)
   */
  updateConfig(config: Partial<FilesConfig>): void;

  /**
   * Проверить, поддерживается ли файл
   * @param filename Имя файла
   * @param size Размер файла в байтах
   * @param mimeType MIME-тип файла
   * @returns Результат проверки
   */
  validateFile(filename: string, size: number, mimeType: string): {
    valid: boolean;
    errors: string[];
  };

  /**
   * Получить статистику использования файлов
   */
  getStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    cacheHitRate: number;
    activeSessions: number;
  }>;

  /**
   * Инициализировать сервис
   * @returns Promise завершения инициализации
   */
  initialize(): Promise<void>;

  /**
   * Остановить сервис и очистить ресурсы
   * @returns Promise завершения остановки
   */
  shutdown(): Promise<void>;
}
