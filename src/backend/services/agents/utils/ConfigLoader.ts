import YAML from 'yaml';
import * as fs from 'fs';
import * as path from 'path';
import {getLoggerWithTag} from '@global/logger/v2/logger';
import request from '../../../helpers/request.mjs';

const LOGGER_NAME = 'ConfigLoader';
const logger = getLoggerWithTag(LOGGER_NAME);

export interface PromptConfig {
  system_prompt: string;
  user_prompt: string;
}

export interface LLMConfig {
  model_name: string;
  temperature: number;
  max_tokens: number;
}

export interface RAGApiConfigData {
  base_url: string;
  search_endpoint: string;
  categories_endpoint: string;
  subcategories_endpoint: string;
  timeout?: number;              // Таймаут в миллисекундах
  search_defaults: {
    k: number;
    search_type: string;
    similarity_threshold: number;
    text_weight: number;
    vector_weight: number;
  };
}

export interface ChatHistoryConfig {
  max_messages: number;
  include_system_messages: boolean;
}

export interface KBAgentConfig {
  kb_agent: {
    category_classifier: PromptConfig;
    search_query_optimizer: PromptConfig;
    answer_generator: PromptConfig;
    no_results_response: PromptConfig;
  };
  rag_api: RAGApiConfigData;
  llm_settings: {
    model_name: string;
    temperature: number;
    max_tokens: number;
    category_classification: LLMConfig;
    search_optimization: LLMConfig;
    answer_generation: LLMConfig;
  };
  chat_history: ChatHistoryConfig;
}

export class ConfigLoader {
  private configPath: string;
  private config: KBAgentConfig | null = null;
  private lastModified: number = 0;
  private watchEnabled: boolean = true;

  constructor(configPath?: string) {
    // Проверяем переменную окружения для внешнего файла конфигурации
    const externalConfigPath = process.env.KB_AGENT_CONFIG_PATH;
    
    logger.debug(() => `ConfigLoader constructor: externalConfigPath=${externalConfigPath}, configPath=${configPath}`);
    
    if (externalConfigPath) {
      // Для cache.request используем file:// протокол с относительным путем от public/
      if (!externalConfigPath.startsWith('file://') && !externalConfigPath.startsWith('http')) {
        this.configPath = `file://${externalConfigPath}`;
      } else {
        this.configPath = externalConfigPath;
      }
      logger.info(() => `Using external KB agent config: ${this.configPath}`);
    } else if (configPath) {
      this.configPath = configPath;
      logger.info(() => `Using provided KB agent config: ${this.configPath}`);
    } else {
      // Fallback к встроенной конфигурации - используем file:// протокол с полным путем
      this.configPath = 'file:///workspace/configs/kb-agent-prompts.yaml';
      logger.info(() => `Using built-in KB agent config: ${this.configPath}`);
    }
  }

  /**
   * Загрузить конфигурацию из YAML файла
   */
  async loadConfig(): Promise<KBAgentConfig> {
    try {
      logger.debug(() => `ConfigLoader.loadConfig: attempting to load from ${this.configPath}`);
      // Используем request напрямую для загрузки файла с базовым URI как в системе манифестов
      const response = await request(this.configPath, '/');
      
      if (!response || !response.data) {
        throw new Error(`Файл конфигурации KB агента не найден: ${this.configPath}. Проверьте переменную KB_AGENT_CONFIG_PATH.`);
      }

      // request автоматически парсит YAML файлы
      this.config = response.data as KBAgentConfig;

      logger.debug(() => `KB agent config loaded from: ${this.configPath}`);
      return this.config;
    } catch (error) {
      logger.error(() => `Failed to load KB agent config: ${error.message}`, error);
      throw new Error(`Не удалось загрузить конфигурацию KB агента: ${error.message}`);
    }
  }

  /**
   * Получить промпт по ключу
   */
  async getPrompt(promptKey: keyof KBAgentConfig['kb_agent']): Promise<PromptConfig> {
    const config = await this.loadConfig();
    const prompt = config.kb_agent[promptKey];
    if (!prompt) {
      throw new Error(`Промпт '${promptKey}' не найден в конфигурации`);
    }
    return prompt;
  }

  /**
   * Получить настройки LLM
   */
  async getLLMConfig(configKey?: keyof KBAgentConfig['llm_settings']): Promise<LLMConfig> {
    const config = await this.loadConfig();
    
    if (configKey && configKey !== 'model_name' && configKey !== 'temperature' && configKey !== 'max_tokens') {
      const llmConfig = config.llm_settings[configKey];
      if (llmConfig && typeof llmConfig === 'object') {
        return llmConfig as LLMConfig;
      }
    }
    
    // Fallback к основным настройкам
    return {
      model_name: config.llm_settings.model_name,
      temperature: config.llm_settings.temperature,
      max_tokens: config.llm_settings.max_tokens,
    };
  }

  /**
   * Получить конфигурацию RAG API
   */
  async getRAGApiConfig(): Promise<RAGApiConfigData> {
    const config = await this.loadConfig();
    
    // Переопределяем base_url из переменной окружения если указана
    const ragConfig = { ...config.rag_api };
    if (process.env.RAG_API_BASE_URL) {
      ragConfig.base_url = process.env.RAG_API_BASE_URL;
      logger.debug(() => `Using RAG API base URL from env: ${ragConfig.base_url}`);
    }
    
    return ragConfig;
  }

  /**
   * Получить конфигурацию истории чата
   */
  async getChatHistoryConfig(): Promise<ChatHistoryConfig> {
    const config = await this.loadConfig();
    return config.chat_history;
  }

  /**
   * Форматировать промпт с подстановкой переменных
   */
  formatPrompt(template: string, variables: Record<string, string>): string {
    let formatted = template;
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{${key}}`;
      formatted = formatted.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value);
    }
    return formatted;
  }

  /**
   * Очистить кэшированную конфигурацию
   */
  clearCache(): void {
    this.config = null;
    this.lastModified = 0;
    logger.debug(() => 'Config cache cleared');
  }

  /**
   * Включить/выключить отслеживание изменений файла
   */
  setWatchEnabled(enabled: boolean): void {
    this.watchEnabled = enabled;
    logger.debug(() => `Config file watching ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Проверить существование файла конфигурации
   */
  configExists(): boolean {
    return fs.existsSync(this.configPath);
  }

  /**
   * Получить путь к файлу конфигурации
   */
  getConfigPath(): string {
    return this.configPath;
  }

  /**
   * Получить время последнего изменения конфигурации
   */
  getLastModified(): number {
    return this.lastModified;
  }

  /**
   * Валидация конфигурации
   */
  async validateConfig(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    try {
      const config = await this.loadConfig();
      
      // Проверяем обязательные секции
      if (!config.kb_agent) {
        errors.push('Секция kb_agent отсутствует');
      } else {
        const requiredPrompts = ['category_classifier', 'search_query_optimizer', 'answer_generator', 'no_results_response'];
        for (const promptKey of requiredPrompts) {
          if (!config.kb_agent[promptKey as keyof typeof config.kb_agent]) {
            errors.push(`Промпт '${promptKey}' отсутствует в секции kb_agent`);
          }
        }
      }

      if (!config.rag_api) {
        errors.push('Секция rag_api отсутствует');
      } else {
        if (!config.rag_api.base_url) {
          errors.push('base_url не указан в секции rag_api');
        }
        if (!config.rag_api.search_defaults) {
          errors.push('search_defaults не указаны в секции rag_api');
        }
      }

      if (!config.llm_settings) {
        errors.push('Секция llm_settings отсутствует');
      }

      if (!config.chat_history) {
        errors.push('Секция chat_history отсутствует');
      }

    } catch (error) {
      errors.push(`Ошибка загрузки конфигурации: ${error.message}`);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
