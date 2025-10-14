import axios, { AxiosInstance } from 'axios';
import {getLoggerWithTag} from '@global/logger/v2/logger';

const LOGGER_NAME = 'RAGApiClient';
const logger = getLoggerWithTag(LOGGER_NAME);

// Типы для RAG API
export interface Category {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Subcategory {
  id: number;
  name: string;
  description?: string;
  category_id: number;
  created_at: string;
  updated_at: string;
}

export interface SearchQuery {
  text: string;
  k?: number;
  search_type?: 'hybrid' | 'vector' | 'fulltext';
  category_filter?: number;
  subcategory_filter?: number;
  category_name?: string;
  subcategory_name?: string;
  tag_filters?: number[];
  similarity_threshold?: number;
  text_weight?: number;
  vector_weight?: number;
}

export interface SearchChunk {
  chunk_id: number;
  content: string;
  chunk_index: number;
  text_score: number;
  vector_score: number;
  combined_score: number;
}

export interface SearchResult {
  document_id: number;
  title: string;
  summary?: string;
  url?: string;
  category_name?: string;
  subcategory_name?: string;
  tags: string[];
  text_score: number;
  vector_score: number;
  combined_score: number;
  match_type: string;
  relevant_chunks: SearchChunk[];
}

export interface RAGApiConfig {
  baseUrl: string;
  timeout?: number;
  defaultSearchParams?: Partial<SearchQuery>;
}

export class RAGApiClient {
  private client: AxiosInstance;
  private config: RAGApiConfig;

  constructor(config: RAGApiConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Логирование запросов
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(() => `RAG API request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error(() => `RAG API request error: ${error.message}`, error);
        return Promise.reject(error);
      }
    );

    // Логирование ответов
    this.client.interceptors.response.use(
      (response) => {
        logger.debug(() => `RAG API response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        if (error.response) {
          logger.error(() => `RAG API error: ${error.response.status} ${error.response.data?.message || error.message}`, error);
        } else {
          logger.error(() => `RAG API network error: ${error.message}`, error);
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Проверка здоровья RAG API
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch (error) {
      logger.error(() => `RAG API health check failed: ${error.message}`, error);
      return false;
    }
  }

  /**
   * Получение списка категорий
   */
  async getCategories(): Promise<Category[]> {
    try {
      const response = await this.client.get('/categories');
      return response.data;
    } catch (error) {
      logger.error(() => `Failed to get categories: ${error.message}`, error);
      throw new Error(`Не удалось получить категории: ${error.message}`);
    }
  }

  /**
   * Получение списка подкатегорий
   */
  async getSubcategories(): Promise<Subcategory[]> {
    try {
      const response = await this.client.get('/subcategories');
      return response.data;
    } catch (error) {
      logger.error(() => `Failed to get subcategories: ${error.message}`, error);
      throw new Error(`Не удалось получить подкатегории: ${error.message}`);
    }
  }

  /**
   * Поиск документов
   */
  async search(query: SearchQuery): Promise<SearchResult[]> {
    try {
      const searchParams = {
        ...this.config.defaultSearchParams,
        ...query,
      };

      const response = await this.client.post('/search', searchParams);
      
      logger.info(() => `RAG API response status: ${response.status}`);
      logger.info(() => `RAG API response data: ${JSON.stringify(response.data, null, 2)}`);
      
      const results = response.data.results || response.data || [];
      logger.info(() => `RAG API parsed results: ${JSON.stringify(results, null, 2)}`);
      logger.info(() => `RAG API results count: ${results.length}`);
      
      return results;
    } catch (error) {
      logger.error(() => `Search failed: ${error.message}`, error);
      throw new Error(`Ошибка поиска: ${error.message}`);
    }
  }

  /**
   * Форматирование категорий для LLM
   */
  formatCategoriesForLLM(categories: Category[], subcategories: Subcategory[]): string {
    return categories.map(cat => {
      const subs = subcategories
        .filter(sub => sub.category_id === cat.id)
        .map(sub => `  - ${sub.name} (ID: ${sub.id})`)
        .join('\n');
      
      return `${cat.name} (ID: ${cat.id})\n${subs}`;
    }).join('\n\n');
  }

  /**
   * Форматирование результатов поиска для LLM
   */
  formatSearchResultsForLLM(results: SearchResult[]): string {
    return results.map((result, index) => {
      const chunks = result.relevant_chunks
        .slice(0, 3) // Берем только первые 3 чанка
        .map(chunk => chunk.content)
        .join('\n\n');

      return `Документ ${index + 1}: ${result.title}
Категория: ${result.category_name || 'Не указана'}
Подкатегория: ${result.subcategory_name || 'Не указана'}
Релевантность: ${result.combined_score.toFixed(2)}
URL: ${result.url || 'Не указан'}

Содержимое:
${chunks}`;
    }).join('\n\n---\n\n');
  }
}
