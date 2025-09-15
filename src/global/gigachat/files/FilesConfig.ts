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
 * Конфигурация для работы с файлами GigaChat
 */
export interface FilesConfig {
  /** Максимальный размер файла в байтах (по умолчанию 40MB для текстовых) */
  maxFileSize: number;
  /** Максимальный размер изображения в байтах (по умолчанию 15MB) */
  maxImageSize: number;
  /** Максимальный размер аудио в байтах (по умолчанию 35MB) */
  maxAudioSize: number;
  /** Максимальный общий размер запроса в байтах (по умолчанию 80MB) */
  maxRequestSize: number;
  /** Поддерживаемые MIME-типы */
  supportedMimeTypes: string[];
  /** Время жизни кэша в миллисекундах (по умолчанию 1 час) */
  cacheTimeout: number;
  /** Интервал очистки кэша в миллисекундах (по умолчанию 30 минут) */
  cleanupInterval: number;
  /** Максимальное количество файлов в одном запросе */
  maxFilesPerRequest: number;
  /** Включить автоматическую очистку файлов при завершении сессии */
  autoCleanupOnSessionEnd: boolean;
}

/**
 * Конфигурация по умолчанию
 */
export const DEFAULT_FILES_CONFIG: FilesConfig = {
  maxFileSize: 40 * 1024 * 1024, // 40MB
  maxImageSize: 15 * 1024 * 1024, // 15MB
  maxAudioSize: 35 * 1024 * 1024, // 35MB
  maxRequestSize: 80 * 1024 * 1024, // 80MB
  supportedMimeTypes: [
    // Текстовые документы
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/pdf',
    'application/epub+zip',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    // Изображения
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/bmp',
    'image/tiff',
    // Аудио
    'audio/mpeg',
    'audio/wav',
    'audio/mp4',
    'audio/aac',
    'audio/ogg',
    'audio/webm',
    // Дополнительные текстовые форматы
    'application/json',
    'text/yaml',
    'text/x-yaml',
    'application/yaml',
    'application/x-yaml'
  ],
  cacheTimeout: 60 * 60 * 1000, // 1 час
  cleanupInterval: 30 * 60 * 1000, // 30 минут
  maxFilesPerRequest: 10,
  autoCleanupOnSessionEnd: true
};

/**
 * Получить MIME-тип по расширению файла
 */
export function getMimeTypeByExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  
  switch (ext) {
    case 'txt':
      return 'text/plain';
    case 'doc':
      return 'application/msword';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'pdf':
      return 'application/pdf';
    case 'epub':
      return 'application/epub+zip';
    case 'ppt':
      return 'application/vnd.ms-powerpoint';
    case 'pptx':
      return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'gif':
      return 'image/gif';
    case 'webp':
      return 'image/webp';
    case 'bmp':
      return 'image/bmp';
    case 'tiff':
    case 'tif':
      return 'image/tiff';
    case 'mp3':
      return 'audio/mpeg';
    case 'wav':
      return 'audio/wav';
    case 'mp4':
    case 'm4a':
      return 'audio/mp4';
    case 'aac':
      return 'audio/aac';
    case 'ogg':
      return 'audio/ogg';
    case 'webm':
      return 'audio/webm';
    case 'json':
      return 'application/json';
    case 'yaml':
    case 'yml':
      return 'application/yaml';
    default:
      return 'text/plain';
  }
}

/**
 * Проверить, поддерживается ли MIME-тип
 */
export function isSupportedMimeType(mimeType: string, config: FilesConfig = DEFAULT_FILES_CONFIG): boolean {
  return config.supportedMimeTypes.includes(mimeType);
}

/**
 * Получить максимальный размер файла для данного MIME-типа
 */
export function getMaxFileSizeForMimeType(mimeType: string, config: FilesConfig = DEFAULT_FILES_CONFIG): number {
  if (mimeType.startsWith('image/')) {
    return config.maxImageSize;
  }
  if (mimeType.startsWith('audio/')) {
    return config.maxAudioSize;
  }
  return config.maxFileSize;
}
