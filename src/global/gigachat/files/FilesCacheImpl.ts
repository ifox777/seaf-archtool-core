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

import {FilesCache} from './FilesCache';
import {CachedFileInfo} from './types/FileAttachment';

/**
 * Реализация кэша файлов GigaChat в памяти
 */
export class FilesCacheImpl implements FilesCache {
  private cache = new Map<string, CachedFileInfo>();
  private sessionFiles = new Map<string, Set<string>>();

  get(localFileId: string, contentHash: string): CachedFileInfo | null {
    const cached = this.cache.get(localFileId);
    
    if (!cached) {
      return null;
    }

    // Проверяем актуальность по хэшу содержимого
    if (cached.contentHash !== contentHash) {
      this.remove(localFileId);
      return null;
    }

    return cached;
  }

  set(
    localFileId: string, 
    gigaChatFileId: string, 
    sessionId: string, 
    contentHash: string, 
    size: number
  ): void {
    const fileInfo: CachedFileInfo = {
      gigaChatFileId,
      sessionId,
      uploadedAt: Date.now(),
      contentHash,
      size
    };

    this.cache.set(localFileId, fileInfo);

    // Добавляем файл в список файлов сессии
    if (!this.sessionFiles.has(sessionId)) {
      this.sessionFiles.set(sessionId, new Set());
    }
    this.sessionFiles.get(sessionId)!.add(gigaChatFileId);
  }

  remove(localFileId: string): void {
    const cached = this.cache.get(localFileId);
    if (!cached) {
      return;
    }

    this.cache.delete(localFileId);

    // Удаляем из списка файлов сессии
    const sessionFileSet = this.sessionFiles.get(cached.sessionId);
    if (sessionFileSet) {
      sessionFileSet.delete(cached.gigaChatFileId);
      if (sessionFileSet.size === 0) {
        this.sessionFiles.delete(cached.sessionId);
      }
    }
  }

  getSessionFiles(sessionId: string): string[] {
    const sessionFileSet = this.sessionFiles.get(sessionId);
    return sessionFileSet ? Array.from(sessionFileSet) : [];
  }

  clearSession(sessionId: string): string[] {
    const sessionFileSet = this.sessionFiles.get(sessionId);
    if (!sessionFileSet) {
      return [];
    }

    const fileIds = Array.from(sessionFileSet);
    
    // Удаляем все файлы сессии из основного кэша
    for (const [localFileId, fileInfo] of this.cache) {
      if (fileInfo.sessionId === sessionId) {
        this.cache.delete(localFileId);
      }
    }

    // Удаляем сессию
    this.sessionFiles.delete(sessionId);

    return fileIds;
  }

  cleanupExpired(maxAge: number): string[] {
    const now = Date.now();
    const expiredFileIds: string[] = [];
    const expiredLocalIds: string[] = [];

    // Находим устаревшие файлы
    for (const [localFileId, fileInfo] of this.cache) {
      if (now - fileInfo.uploadedAt > maxAge) {
        expiredFileIds.push(fileInfo.gigaChatFileId);
        expiredLocalIds.push(localFileId);
      }
    }

    // Удаляем устаревшие файлы
    for (const localFileId of expiredLocalIds) {
      this.remove(localFileId);
    }

    return expiredFileIds;
  }

  getStats(): {
    totalFiles: number;
    totalSessions: number;
    oldestFile: number | null;
    newestFile: number | null;
  } {
    const files = Array.from(this.cache.values());
    
    let oldestFile: number | null = null;
    let newestFile: number | null = null;

    if (files.length > 0) {
      const timestamps = files.map(f => f.uploadedAt);
      oldestFile = Math.min(...timestamps);
      newestFile = Math.max(...timestamps);
    }

    return {
      totalFiles: this.cache.size,
      totalSessions: this.sessionFiles.size,
      oldestFile,
      newestFile
    };
  }

  clear(): string[] {
    const fileIds: string[] = [];
    
    for (const fileInfo of this.cache.values()) {
      fileIds.push(fileInfo.gigaChatFileId);
    }

    this.cache.clear();
    this.sessionFiles.clear();

    return fileIds;
  }

  has(localFileId: string): boolean {
    return this.cache.has(localFileId);
  }

  size(): number {
    return this.cache.size;
  }

  /**
   * Получить все файлы с дополнительной информацией
   * @returns Map с локальными ID и информацией о файлах
   */
  getAllFiles(): Map<string, CachedFileInfo> {
    return new Map(this.cache);
  }

  /**
   * Получить файлы сессии с подробностями
   * @param sessionId ID сессии
   * @returns Массив с информацией о файлах сессии
   */
  getSessionFilesDetails(sessionId: string): CachedFileInfo[] {
    const result: CachedFileInfo[] = [];
    
    for (const fileInfo of this.cache.values()) {
      if (fileInfo.sessionId === sessionId) {
        result.push(fileInfo);
      }
    }

    return result;
  }

  /**
   * Получить общий размер кэшированных файлов
   * @returns Размер в байтах
   */
  getTotalSize(): number {
    let totalSize = 0;
    for (const fileInfo of this.cache.values()) {
      totalSize += fileInfo.size;
    }
    return totalSize;
  }

  /**
   * Получить общий размер файлов сессии
   * @param sessionId ID сессии
   * @returns Размер в байтах
   */
  getSessionSize(sessionId: string): number {
    let sessionSize = 0;
    for (const fileInfo of this.cache.values()) {
      if (fileInfo.sessionId === sessionId) {
        sessionSize += fileInfo.size;
      }
    }
    return sessionSize;
  }
}
