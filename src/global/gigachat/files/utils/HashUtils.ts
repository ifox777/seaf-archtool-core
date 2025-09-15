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
 * Простая функция хэширования для содержимого файлов
 * Используется для определения, изменилось ли содержимое файла
 */
export function hashContent(content: any): string {
  const str = typeof content === 'string' ? content : JSON.stringify(content);
  
  // Простой хэш-алгоритм (djb2)
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  
  return Math.abs(hash).toString(36);
}

/**
 * Получить размер содержимого в байтах
 */
export function getContentSize(content: any): number {
  const str = typeof content === 'string' ? content : JSON.stringify(content);
  return new Blob([str]).size;
}

/**
 * Создать уникальный локальный ID файла на основе пути и содержимого
 */
export function createLocalFileId(path: string, content: any): string {
  const contentHash = hashContent(content);
  const pathHash = hashContent(path);
  return `${pathHash}_${contentHash}`;
}

/**
 * Проверить, что содержимое не пустое
 */
export function isValidContent(content: any): boolean {
  if (content === null || content === undefined) {
    return false;
  }
  
  if (typeof content === 'string') {
    return content.trim().length > 0;
  }
  
  if (typeof content === 'object') {
    return Object.keys(content).length > 0;
  }
  
  return true;
}
