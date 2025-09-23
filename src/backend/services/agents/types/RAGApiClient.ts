import axios, { AxiosInstance } from 'axios';
import logger from '@global/logger/logger.mjs';

const LOGGER_NAME = 'RAGApiClient';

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
        logger.log(`RAG API request: ${config.method?.toUpperCase()} ${config.url}`, LOGGER_NAME, 'debug');
        return config;
      },
      (error) => {
        logger.error(`RAG API request error: ${error.message}`, LOGGER_NAME);
        return Promise.reject(error);
      }
    );

    // Логирование ответов
    this.client.interceptors.response.use(
      (response) => {
        logger.log(`RAG API response: ${response.status} ${response.config.url}`, LOGGER_NAME, 'debug');
        return response;
      },
      (error) => {
        logger.error(`RAG API response error: ${error.response?.status} ${error.message}`, LOGGER_NAME);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Получить список всех категорий
   */
  async getCategories(): Promise<Category[]> {
    try {
      const response = await this.client.get<Category[]>('/categories');
      logger.log(`Retrieved ${response.data.length} categories`, LOGGER_NAME, 'debug');
      return response.data;
    } catch (error) {
      logger.error(`Failed to fetch categories: ${error.message}`, LOGGER_NAME);
      throw new Error(`Ошибка получения категорий: ${error.message}`);
    }
  }

  /**
   * Получить список подкатегорий (опционально для конкретной категории)
   */
  async getSubcategories(categoryId?: number): Promise<Subcategory[]> {
    try {
      const params = categoryId ? { category_id: categoryId } : {};
      const response = await this.client.get<Subcategory[]>('/subcategories', { params });
      logger.log(`Retrieved ${response.data.length} subcategories${categoryId ? ` for category ${categoryId}` : ''}`, LOGGER_NAME, 'debug');
      return response.data;
    } catch (error) {
      logger.error(`Failed to fetch subcategories: ${error.message}`, LOGGER_NAME);
      throw new Error(`Ошибка получения подкатегорий: ${error.message}`);
    }
  }

  /**
   * Выполнить поиск документов
   */
  async search(query: SearchQuery): Promise<SearchResult[]> {
    try {
      // Объединяем с параметрами по умолчанию
      const searchQuery: SearchQuery = {
        ...this.config.defaultSearchParams,
        ...query,
      };

      logger.log(`Searching with query: "${searchQuery.text}"`, LOGGER_NAME);
      
      const response = await this.client.post<SearchResult[]>('/search', searchQuery);
      
      logger.log(`Search returned ${response.data.length} results`, LOGGER_NAME);
      return response.data;
    } catch (error) {
      logger.error(`Search failed: ${error.message}`, LOGGER_NAME);
      throw new Error(`Ошибка поиска: ${error.message}`);
    }
  }

  /**
   * Проверить состояние RAG API
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      const isHealthy = response.data.status === 'healthy';
      logger.log(`RAG API health check: ${isHealthy ? 'OK' : 'FAILED'}`, LOGGER_NAME);
      return isHealthy;
    } catch (error) {
      logger.error(`RAG API health check failed: ${error.message}`, LOGGER_NAME);
      return false;
    }
  }

  /**
   * Форматировать категории и подкатегории для LLM
   */
  formatCategoriesForLLM(categories: Category[], subcategories: Subcategory[]): string {
    const categoriesWithSubs = categories.map(category => {
      const categorySubcategories = subcategories.filter(sub => sub.category_id === category.id);
      
      const subsFormatted = categorySubcategories.length > 0
        ? categorySubcategories.map(sub => `    - ${sub.name} (ID: ${sub.id})`).join('\n')
        : '    - (без подкатегорий)';
      
      return `${category.name} (ID: ${category.id}):\n${subsFormatted}`;
    });

    return categoriesWithSubs.join('\n\n');
  }

  /**
   * Форматировать результаты поиска для LLM
   */
  formatSearchResultsForLLM(results: SearchResult[]): string {
    if (results.length === 0) {
      return 'Релевантные документы не найдены.';
    }

    return results.map((result, index) => {
      const chunks = result.relevant_chunks
        .map(chunk => `   "${chunk.content}"`)
        .join('\n');

      return `Документ ${index + 1}: ${result.title}
Категория: ${result.category_name || 'Не указана'}
Подкатегория: ${result.subcategory_name || 'Не указана'}
Релевантность: ${(result.combined_score * 100).toFixed(1)}%
Источник: ${result.url || 'Не указан'}

Релевантные фрагменты:
${chunks}

---`;
    }).join('\n\n');
  }
}
