import { Agent } from 'node:https';
import fs from 'fs';

// Создаем HTTPS агент с отключенной проверкой сертификатов для разработки
const getHttpsAgent = (ca_bundle_file, cert_file, key_file) => {
  const options = {
    rejectUnauthorized: false
  };

  if (ca_bundle_file && fs.existsSync(ca_bundle_file)) {
    options.ca = fs.readFileSync(ca_bundle_file);
  }
  
  if (cert_file && key_file && fs.existsSync(cert_file) && fs.existsSync(key_file)) {
    options.cert = fs.readFileSync(cert_file);
    options.key = fs.readFileSync(key_file);
  }

  return new Agent(options);
};

/**
 * Инициализирует модель GigaChat из библиотеки gigachat
 * @param {Object} customOptions - Пользовательские опции для инициализации модели
 * @returns {Object} Экземпляр модели GigaChat
 */
export const initializeGigaChat = async (customOptions = {}) => {
  // Динамический импорт вместо require
  const { GigaChat } = await import('gigachat');
  
  // Базовые параметры
  const options = {
    credentials: process.env.VUE_APP_GIGACHAT_CREDENTIAL,
    timeout: 600,
    model: 'GigaChat'
  };

  // Добавляем HTTPS агента
  const ca_bundle_file = process.env.VUE_APP_GIGACHAT_CA_BUNDLE_FILE;
  const cert_file = process.env.VUE_APP_GIGACHAT_CERT_FILE;
  const key_file = process.env.VUE_APP_GIGACHAT_KEY_FILE;
  
  // Если указаны параметры сертификатов и нет credentials, используем их
  if (!process.env.VUE_APP_GIGACHAT_CREDENTIAL && (ca_bundle_file || cert_file || key_file)) {
    options.httpsAgent = getHttpsAgent(ca_bundle_file, cert_file, key_file);
  } else {
    // В противном случае используем агент без проверки сертификатов
    options.httpsAgent = new Agent({ rejectUnauthorized: false });
  }

  // Добавляем base_url, если он задан
  if (process.env.VUE_APP_GIGACHAT_BASE_URL) {
    options.base_url = process.env.VUE_APP_GIGACHAT_BASE_URL;
  }

  // Объединяем с пользовательскими опциями
  const finalOptions = { ...options, ...customOptions };

  return new GigaChat(finalOptions);
};

/**
 * Инициализирует модель GigaChat из библиотеки langchain-gigachat
 * @param {Object} customOptions - Пользовательские опции для инициализации модели
 * @returns {Object} Экземпляр модели GigaChat для Langchain
 */
export const initializeLangchainGigaChat = async (customOptions = {}) => {
  // Динамический импорт вместо require
  const { GigaChat } = await import('langchain-gigachat');
  
  // Базовые параметры
  const options = {
    credentials: process.env.VUE_APP_GIGACHAT_CREDENTIAL,
    temperature: 0,
    model: 'GigaChat'
  };

  // Добавляем HTTPS агента
  const ca_bundle_file = process.env.VUE_APP_GIGACHAT_CA_BUNDLE_FILE;
  const cert_file = process.env.VUE_APP_GIGACHAT_CERT_FILE;
  const key_file = process.env.VUE_APP_GIGACHAT_KEY_FILE;
  
  // Если указаны параметры сертификатов и нет credentials, используем их
  if (!process.env.VUE_APP_GIGACHAT_CREDENTIAL && (ca_bundle_file || cert_file || key_file)) {
    options.httpsAgent = getHttpsAgent(ca_bundle_file, cert_file, key_file);
  } else {
    // В противном случае используем агент без проверки сертификатов
    options.httpsAgent = new Agent({ rejectUnauthorized: false });
  }

  // Добавляем base_url, если он задан
  if (process.env.VUE_APP_GIGACHAT_BASE_URL) {
    options.base_url = process.env.VUE_APP_GIGACHAT_BASE_URL;
  }

  // Объединяем с пользовательскими опциями
  const finalOptions = { ...options, ...customOptions };

  return new GigaChat(finalOptions);
}; 