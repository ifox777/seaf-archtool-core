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

import {GigaChatFilesService} from './GigaChatFilesService';
import {FilesCache} from './FilesCache';
import {FilesCacheImpl} from './FilesCacheImpl';
import {GigaChatFile, LocalFileData, GigaChatFileUploadResponse, GigaChatFilesListResponse, GigaChatFileError} from './types/GigaChatFile';
import {FileAttachment, FileProcessingResult, ProcessedAttachment} from './types/FileAttachment';
import {FilesConfig, DEFAULT_FILES_CONFIG, getMimeTypeByExtension, isSupportedMimeType, getMaxFileSizeForMimeType} from './FilesConfig';
import {GigachatOptionsFn} from '../agent/type/GigachatOptionsFn';
import {hashContent, getContentSize, createLocalFileId, isValidContent} from './utils/HashUtils';

/**
 * Реализация сервиса для работы с файлами GigaChat
 */
export class GigaChatFilesServiceImpl implements GigaChatFilesService {
  private config: FilesConfig;
  private cache: FilesCache;
  private gigachatOptions: GigachatOptionsFn;
  private cleanupInterval?: NodeJS.Timeout;
  private stats = {
    uploadedFiles: 0,
    deletedFiles: 0,
    cacheHits: 0,
    cacheMisses: 0
  };

  constructor(
    gigachatOptions: GigachatOptionsFn,
    cache?: FilesCache,
    config?: Partial<FilesConfig>
  ) {
    this.gigachatOptions = gigachatOptions;
    this.cache = cache || new FilesCacheImpl();
    this.config = { ...DEFAULT_FILES_CONFIG, ...config };
  }

  async initialize(): Promise<void> {
    // Запускаем периодическую очистку устаревших файлов
    if (this.config.cleanupInterval > 0) {
      this.cleanupInterval = setInterval(
        () => this.cleanupExpiredFiles(),
        this.config.cleanupInterval
      );
    }
  }

  async shutdown(): Promise<void> {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = undefined;
    }

    // Очищаем все файлы при завершении работы
    if (this.config.autoCleanupOnSessionEnd) {
      await this.cleanupExpiredFiles();
    }
  }

  async uploadFile(content: any, filename: string, mimeType: string): Promise<string> {
    const fileData: LocalFileData = {
      localId: createLocalFileId(filename, content),
      filename,
      content,
      mimeType,
      size: getContentSize(content)
    };

    const response = await this.uploadFileDetailed(fileData);
    return response.id;
  }

  async uploadFileDetailed(fileData: LocalFileData): Promise<GigaChatFileUploadResponse> {
    // Валидация файла
    const validation = this.validateFile(fileData.filename, fileData.size || 0, fileData.mimeType);
    if (!validation.valid) {
      throw new GigaChatFileError(
        `File validation failed: ${validation.errors.join(', ')}`,
        'VALIDATION_ERROR',
        { errors: validation.errors }
      );
    }

    // Проверяем содержимое
    if (!isValidContent(fileData.content)) {
      throw new GigaChatFileError('File content is empty or invalid', 'INVALID_CONTENT');
    }

    const contentHash = hashContent(fileData.content);

    // Проверяем кэш
    const cached = this.cache.get(fileData.localId, contentHash);
    if (cached) {
      this.stats.cacheHits++;
      return {
        id: cached.gigaChatFileId,
        filename: fileData.filename,
        bytes: cached.size,
        created_at: Math.floor(cached.uploadedAt / 1000),
        object: 'file',
        purpose: 'general',
        access_policy: 'private'
      };
    }

    this.stats.cacheMisses++;

    try {
      // Загружаем файл в GigaChat
      const options = this.gigachatOptions();
      
      // Подготавливаем содержимое для отправки
      const contentStr = typeof fileData.content === 'string' 
        ? fileData.content 
        : JSON.stringify(fileData.content, null, 2);

      // Создаем FormData
      const formData = new FormData();
      const blob = new Blob([contentStr], { type: fileData.mimeType });
      formData.append('file', blob, fileData.filename);
      formData.append('purpose', 'general');

      const response = await fetch(`${options.url}/files`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${options.token}`,
        },
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new GigaChatFileError(
          `Failed to upload file to GigaChat: ${response.status} ${response.statusText}`,
          'UPLOAD_FAILED',
          { status: response.status, details: errorText }
        );
      }

      const uploadResponse: GigaChatFileUploadResponse = await response.json();

      // Кэшируем результат
      this.cache.set(
        fileData.localId,
        uploadResponse.id,
        'temp-session', // Будет обновлено при обработке вложений
        contentHash,
        uploadResponse.bytes
      );

      this.stats.uploadedFiles++;

      return uploadResponse;

    } catch (error) {
      if (error instanceof GigaChatFileError) {
        throw error;
      }
      throw new GigaChatFileError(
        `Upload failed: ${error.message}`,
        'UPLOAD_ERROR',
        { originalError: error }
      );
    }
  }

  async deleteFile(fileId: string): Promise<void> {
    try {
      const options = this.gigachatOptions();

      const response = await fetch(`${options.url}/files/${fileId}/delete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${options.token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new GigaChatFileError(
          `Failed to delete file from GigaChat: ${response.status} ${response.statusText}`,
          'DELETE_FAILED',
          { status: response.status, details: errorText }
        );
      }

      this.stats.deletedFiles++;

    } catch (error) {
      if (error instanceof GigaChatFileError) {
        throw error;
      }
      throw new GigaChatFileError(
        `Delete failed: ${error.message}`,
        'DELETE_ERROR',
        { originalError: error }
      );
    }
  }

  async getFilesList(): Promise<GigaChatFile[]> {
    try {
      const options = this.gigachatOptions();

      const response = await fetch(`${options.url}/files`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${options.token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new GigaChatFileError(
          `Failed to get files list from GigaChat: ${response.status} ${response.statusText}`,
          'LIST_FAILED',
          { status: response.status, details: errorText }
        );
      }

      const listResponse: GigaChatFilesListResponse = await response.json();
      return listResponse.data || [];

    } catch (error) {
      if (error instanceof GigaChatFileError) {
        throw error;
      }
      throw new GigaChatFileError(
        `Get files list failed: ${error.message}`,
        'LIST_ERROR',
        { originalError: error }
      );
    }
  }

  async getFileInfo(fileId: string): Promise<GigaChatFile> {
    try {
      const options = this.gigachatOptions();

      const response = await fetch(`${options.url}/files/${fileId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${options.token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new GigaChatFileError(
          `Failed to get file info from GigaChat: ${response.status} ${response.statusText}`,
          'INFO_FAILED',
          { status: response.status, details: errorText }
        );
      }

      return await response.json();

    } catch (error) {
      if (error instanceof GigaChatFileError) {
        throw error;
      }
      throw new GigaChatFileError(
        `Get file info failed: ${error.message}`,
        'INFO_ERROR',
        { originalError: error }
      );
    }
  }

  private async loadFileContent(fileId: string): Promise<any> {
    try {
      // Определяем базовый URL для запросов
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3030';
      
      // Делаем HTTP запрос к нашему API для загрузки содержимого
      const response = await fetch(`${baseUrl}/new/chat/files/${fileId}`);
      if (!response.ok) {
        throw new Error(`Failed to load file content: ${response.status}`);
      }
      
      const data = await response.json();
      return data.content;
    } catch (error) {
      throw new Error(`Failed to load file content for ${fileId}: ${error.message}`);
    }
  }

  async processAttachments(attachments: FileAttachment[], sessionId: string): Promise<FileProcessingResult> {
    const result: FileProcessingResult = {
      processed: [],
      failed: [],
      attachmentIds: []
    };

    if (!attachments || attachments.length === 0) {
      return result;
    }

    // Проверяем лимит количества файлов
    if (attachments.length > this.config.maxFilesPerRequest) {
      throw new GigaChatFileError(
        `Too many files: ${attachments.length}, maximum allowed: ${this.config.maxFilesPerRequest}`,
        'TOO_MANY_FILES'
      );
    }

    let totalSize = 0;

    for (const attachment of attachments) {
      try {
        // Загружаем содержимое файла, если его нет
        let content = attachment.content;
        if (!content) {
          content = await this.loadFileContent(attachment.id);
        }

        // Определяем MIME-тип
        const mimeType = getMimeTypeByExtension(attachment.title);
        const contentSize = getContentSize(content);
        
        // Проверяем общий размер запроса
        totalSize += contentSize;
        if (totalSize > this.config.maxRequestSize) {
          result.failed.push({
            localId: attachment.id,
            filename: attachment.title,
            error: `Total request size exceeded: ${totalSize} bytes, maximum: ${this.config.maxRequestSize} bytes`
          });
          continue;
        }

        // Создаем данные файла
        const fileData: LocalFileData = {
          localId: createLocalFileId(attachment.path || attachment.title, content),
          filename: attachment.title,
          content: content,
          mimeType,
          size: contentSize
        };

        // Загружаем файл
        const uploadResponse = await this.uploadFileDetailed(fileData);

        // Обновляем кэш с правильным sessionId
        const contentHash = hashContent(content);
        this.cache.set(
          fileData.localId,
          uploadResponse.id,
          sessionId,
          contentHash,
          uploadResponse.bytes
        );

        const processedAttachment: ProcessedAttachment = {
          localId: attachment.id,
          gigaChatFileId: uploadResponse.id,
          filename: attachment.title,
          mimeType,
          size: uploadResponse.bytes
        };

        result.processed.push(processedAttachment);
        result.attachmentIds.push(uploadResponse.id);

      } catch (error) {
        result.failed.push({
          localId: attachment.id,
          filename: attachment.title,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

    return result;
  }

  async cleanupSessionFiles(sessionId: string): Promise<number> {
    const fileIds = this.cache.clearSession(sessionId);
    let deletedCount = 0;

    for (const fileId of fileIds) {
      try {
        await this.deleteFile(fileId);
        deletedCount++;
      } catch (error) {
        // Логируем ошибку, но продолжаем удаление других файлов
        console.warn(`Failed to delete file ${fileId}:`, error);
      }
    }

    return deletedCount;
  }

  async cleanupExpiredFiles(): Promise<number> {
    const expiredFileIds = this.cache.cleanupExpired(this.config.cacheTimeout);
    let deletedCount = 0;

    for (const fileId of expiredFileIds) {
      try {
        await this.deleteFile(fileId);
        deletedCount++;
      } catch (error) {
        // Логируем ошибку, но продолжаем удаление других файлов
        console.warn(`Failed to delete expired file ${fileId}:`, error);
      }
    }

    return deletedCount;
  }

  getConfig(): FilesConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<FilesConfig>): void {
    this.config = { ...this.config, ...config };
  }

  validateFile(filename: string, size: number, mimeType: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Проверяем имя файла
    if (!filename || filename.trim().length === 0) {
      errors.push('Filename is required');
    }

    // Проверяем MIME-тип
    if (!isSupportedMimeType(mimeType, this.config)) {
      errors.push(`Unsupported file type: ${mimeType}`);
    }

    // Проверяем размер файла
    const maxSize = getMaxFileSizeForMimeType(mimeType, this.config);
    if (size > maxSize) {
      errors.push(`File too large: ${size} bytes, maximum allowed: ${maxSize} bytes`);
    }

    if (size <= 0) {
      errors.push('File is empty');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  async getStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    cacheHitRate: number;
    activeSessions: number;
  }> {
    const cacheStats = this.cache.getStats();
    const totalRequests = this.stats.cacheHits + this.stats.cacheMisses;
    const cacheHitRate = totalRequests > 0 ? this.stats.cacheHits / totalRequests : 0;

    return {
      totalFiles: cacheStats.totalFiles,
      totalSize: this.cache instanceof FilesCacheImpl ? this.cache.getTotalSize() : 0,
      cacheHitRate,
      activeSessions: cacheStats.totalSessions
    };
  }

  /**
   * Получить подробную статистику
   */
  getDetailedStats() {
    return {
      ...this.stats,
      cache: this.cache.getStats(),
      config: this.config
    };
  }
}
