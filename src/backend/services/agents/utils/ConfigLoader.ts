import YAML from 'yaml';
import * as fs from 'fs';
import * as path from 'path';
import logger from '@global/logger/logger.mjs';

const LOGGER_NAME = 'ConfigLoader';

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
    
    if (externalConfigPath) {
      // Если путь относительный, резолвим от process.cwd() (корень проекта в runtime)
      if (path.isAbsolute(externalConfigPath)) {
        this.configPath = externalConfigPath;
      } else {
        this.configPath = path.resolve(process.cwd(), externalConfigPath);
      }
      logger.log(`Using external KB agent config: ${this.configPath}`, 'ConfigLoader');
      logger.log(`Process CWD: ${process.cwd()}`, 'ConfigLoader', 'debug');
    } else if (configPath) {
      this.configPath = configPath;
    } else {
      // Fallback к встроенной конфигурации
      this.configPath = path.join(__dirname, '../config/kb-agent-prompts.yaml');
      logger.log(`Using built-in KB agent config: ${this.configPath}`, 'ConfigLoader');
    }
  }

  /**
   * Загрузить конфигурацию из YAML файла
   */
  loadConfig(): KBAgentConfig {
    try {
      if (!fs.existsSync(this.configPath)) {
        throw new Error(`Файл конфигурации KB агента не найден: ${this.configPath}. Проверьте переменную KB_AGENT_CONFIG_PATH.`);
      }

      // Проверяем, изменился ли файл
      const stats = fs.statSync(this.configPath);
      const currentModified = stats.mtimeMs;
      
      if (this.config && this.lastModified === currentModified && this.watchEnabled) {
        return this.config;
      }

      const configFile = fs.readFileSync(this.configPath, 'utf8');
      this.config = YAML.parse(configFile) as KBAgentConfig;
      this.lastModified = currentModified;

      logger.log(`Configuration loaded from ${this.configPath}`, LOGGER_NAME);
      this.validateConfig(this.config);
      
      return this.config;
    } catch (error) {
      logger.error(`Failed to load KB agent configuration from ${this.configPath}: ${error.message}`, LOGGER_NAME);
      logger.error(`Process CWD: ${process.cwd()}`, LOGGER_NAME);
      logger.error(`Environment KB_AGENT_CONFIG_PATH: ${process.env.KB_AGENT_CONFIG_PATH || 'не установлена'}`, LOGGER_NAME);
      throw new Error(`Ошибка загрузки конфигурации: ${error.message}`);
    }
  }

  /**
   * Получить промпт для определенного этапа
   */
  getPrompt(stage: keyof KBAgentConfig['kb_agent']): PromptConfig {
    const config = this.loadConfig();
    return config.kb_agent[stage];
  }

  /**
   * Получить настройки LLM для определенного этапа
   */
  getLLMConfig(stage?: keyof KBAgentConfig['llm_settings']): LLMConfig {
    const config = this.loadConfig();
    
    if (stage && config.llm_settings[stage] && typeof config.llm_settings[stage] === 'object') {
      return config.llm_settings[stage] as LLMConfig;
    }
    
    return {
      model_name: config.llm_settings.model_name,
      temperature: config.llm_settings.temperature,
      max_tokens: config.llm_settings.max_tokens,
    };
  }

  /**
   * Получить настройки RAG API с поддержкой переопределения через env переменные
   */
  getRAGApiConfig(): RAGApiConfigData {
    const config = this.loadConfig();
    
    // Переопределяем настройки через environment variables если они заданы
    const ragConfig = { ...config.rag_api };
    
    if (process.env.RAG_API_BASE_URL) {
      ragConfig.base_url = process.env.RAG_API_BASE_URL;
      logger.log(`RAG API base URL overridden by environment: ${ragConfig.base_url}`, LOGGER_NAME, 'debug');
    }
    
    if (process.env.RAG_API_TIMEOUT) {
      ragConfig.timeout = parseInt(process.env.RAG_API_TIMEOUT, 10);
      logger.log(`RAG API timeout overridden by environment: ${ragConfig.timeout}ms`, LOGGER_NAME, 'debug');
    }
    
    return ragConfig;
  }

  /**
   * Получить настройки истории чата
   */
  getChatHistoryConfig(): ChatHistoryConfig {
    const config = this.loadConfig();
    return config.chat_history;
  }

  /**
   * Обновить конфигурацию (для тестирования)
   */
  updateConfig(newConfig: Partial<KBAgentConfig>): void {
    if (this.config) {
      this.config = { ...this.config, ...newConfig };
    }
  }

  /**
   * Очистить кэш конфигурации
   */
  clearCache(): void {
    this.config = null;
    this.lastModified = 0;
  }

  /**
   * Включить/выключить отслеживание изменений файла
   */
  setWatchEnabled(enabled: boolean): void {
    this.watchEnabled = enabled;
    if (!enabled) {
      this.config = null; // Принудительно перезагрузить при следующем вызове
    }
  }

  /**
   * Получить путь к файлу конфигурации
   */
  getConfigPath(): string {
    return this.configPath;
  }

  /**
   * Валидация конфигурации
   */
  private validateConfig(config: any): void {
    // Проверяем обязательные секции
    const requiredSections = ['kb_agent', 'rag_api', 'llm_settings', 'chat_history'];
    for (const section of requiredSections) {
      if (!config[section]) {
        throw new Error(`Missing required configuration section: ${section}`);
      }
    }

    // Проверяем промпты
    const requiredPrompts = ['category_classifier', 'search_query_optimizer', 'answer_generator', 'no_results_response'];
    for (const prompt of requiredPrompts) {
      if (!config.kb_agent[prompt] || !config.kb_agent[prompt].system_prompt || !config.kb_agent[prompt].user_prompt) {
        throw new Error(`Missing or incomplete prompt configuration: ${prompt}`);
      }
    }

    // Проверяем настройки RAG API
    if (!config.rag_api.base_url) {
      throw new Error('Missing RAG API base URL');
    }

    // Проверяем настройки LLM
    if (!config.llm_settings.model_name) {
      throw new Error('Missing LLM model name');
    }

    logger.log('Configuration validation passed', LOGGER_NAME, 'debug');
  }

  /**
   * Форматировать промпт с подстановкой переменных
   */
  formatPrompt(template: string, variables: Record<string, any>): string {
    let formattedPrompt = template;
    
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{${key}}`;
      formattedPrompt = formattedPrompt.replace(new RegExp(placeholder, 'g'), String(value));
    }
    
    return formattedPrompt;
  }
}
