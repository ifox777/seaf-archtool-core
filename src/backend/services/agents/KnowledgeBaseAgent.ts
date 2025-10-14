import { IPredefinedAgent, PredefinedAgentConfig, PredefinedAgentInstance, PredefinedAgentContext, PredefinedAgentResponse } from './types/PredefinedAgentInterface';
import { StateGraph, END } from '@langchain/langgraph';
import { HumanMessage, SystemMessage, AIMessage, BaseMessage } from '@langchain/core/messages';
import { RAGApiClient, Category, Subcategory, SearchResult } from './types/RAGApiClient';
import { ConfigLoader } from './utils/ConfigLoader';
import {getLoggerWithTag} from '@global/logger/v2/logger';

const LOGGER_NAME = 'KnowledgeBaseAgent';
const logger = getLoggerWithTag(LOGGER_NAME);

// Типы для состояния графа
interface KBAgentState {
  messages: BaseMessage[];
  user_query: string;
  categories: Category[];
  subcategories: Subcategory[];
  selected_category?: {
    category_id: number;
    category_name: string;
    subcategory_id?: number;
    subcategory_name?: string;
    confidence: number;
    reasoning: string;
  };
  optimized_query?: string;
  search_results: SearchResult[];
  final_answer?: string;
  error?: string;
  thinking_updates: string[];
}

// Интерфейс для экземпляра агента
interface KBAgentInstance extends PredefinedAgentInstance {
  graph: StateGraph<KBAgentState>;
  ragClient: RAGApiClient;
  llm: any; // GigaChat LLM instance
  configLoader: ConfigLoader;
  chatHistory: BaseMessage[];
}

export class KnowledgeBaseAgent implements IPredefinedAgent {
  readonly key = 'kb';
  readonly displayName = 'База знаний';
  readonly description = 'Полноценный агент базы знаний с поддержкой RAG, классификации категорий и истории диалога через GigaChat';
  readonly version = '1.0.0';

  private configLoader: ConfigLoader;

  constructor() {
    this.configLoader = new ConfigLoader();
  }

  /**
   * Проверяет поддержку возможности агентом
   */
  supportsCapability(capability: string): boolean {
    const supportedCapabilities = [
      'basic-chat',
      'text-processing', 
      'knowledge-search',
      'document-retrieval',
      'category-classification',
      'rag-search'
    ];
    return supportedCapabilities.includes(capability);
  }

  async createInstance(config: PredefinedAgentConfig, sessionId: string): Promise<KBAgentInstance> {
    logger.info(() => `Creating KB agent instance for session ${sessionId}`);

    try {
      // Загружаем конфигурацию RAG API (с учетом env переменных)
      const ragApiConfig = await this.configLoader.getRAGApiConfig();
      
      // Создаем RAG API клиент
      const ragClient = new RAGApiClient({
        baseUrl: ragApiConfig.base_url,
        timeout: ragApiConfig.timeout,
        defaultSearchParams: ragApiConfig.search_defaults,
      });

      // Проверяем доступность RAG API
      const isHealthy = await ragClient.healthCheck();
      if (!isHealthy) {
        throw new Error('RAG API недоступен');
      }

      // Создаем GigaChat LLM клиент
      const { GigaChat } = await import('langchain-gigachat');
      const llmConfig = await this.configLoader.getLLMConfig();
      
      const llm = new GigaChat({
        credentials: process.env.VUE_APP_GIGACHAT_CREDENTIAL,
        model: llmConfig.model_name || process.env.VUE_APP_GIGACHAT_DEFAULT_MODEL || 'GigaChat',
        temperature: llmConfig.temperature,
        maxTokens: llmConfig.max_tokens,
      } as any);

      // Создаем граф обработки
      const graph = this.createProcessingGraph(ragClient, llm);

      const instance: KBAgentInstance = {
        sessionId,
        agentKey: this.key,
        config,
        graph,
        ragClient,
        llm,
        configLoader: this.configLoader,
        chatHistory: [],
      };

      logger.info(() => `KB agent instance created successfully for session ${sessionId}`);
      return instance;
    } catch (error) {
      logger.error(() => `Failed to create KB agent instance: ${error.message}`, error);
      throw error;
    }
  }

  async executeQuery(
    query: string,
    agentInstance: PredefinedAgentInstance,
    context: PredefinedAgentContext
  ): Promise<PredefinedAgentResponse> {
    const kbInstance = agentInstance as KBAgentInstance;
    logger.debug(() => `KB agent processing query: "${query.substring(0, 100)}..."`);

    try {
      // Подготавливаем начальное состояние
      const initialState: KBAgentState = {
        messages: [...kbInstance.chatHistory, new HumanMessage(query)],
        user_query: query,
        categories: [],
        subcategories: [],
        search_results: [],
        thinking_updates: [],
      };

      // Выполняем граф обработки
      const finalState = await kbInstance.graph.invoke(initialState);

      // Обновляем историю чата
      kbInstance.chatHistory.push(new HumanMessage(query));
      if (finalState.final_answer) {
        kbInstance.chatHistory.push(new AIMessage(finalState.final_answer));
      }

      // Ограничиваем размер истории
      const historyConfig = kbInstance.configLoader.getChatHistoryConfig();
      if (kbInstance.chatHistory.length > historyConfig.max_messages * 2) {
        kbInstance.chatHistory = kbInstance.chatHistory.slice(-historyConfig.max_messages * 2);
      }

      // Отправляем thinking updates
      if (context.thinking) {
        for (const update of finalState.thinking_updates) {
          context.thinking(update);
        }
      }

      if (finalState.error) {
        throw new Error(finalState.error);
      }

      logger.debug(() => `KB agent completed processing for query`);

      return {
        content: finalState.final_answer || 'Извините, не удалось обработать ваш запрос.',
        metadata: {
          tokensUsed: this.estimateTokensUsed(query, finalState.final_answer || ''),
        },
      };
    } catch (error) {
      logger.error(() => `KB agent execution failed: ${error.message}`, error);
      return {
        content: `Извините, произошла ошибка при обработке вашего запроса: ${error.message}`,
        metadata: {
          tokensUsed: 50,
        },
      };
    }
  }

  async destroyInstance(agentInstance: PredefinedAgentInstance): Promise<void> {
    const kbInstance = agentInstance as KBAgentInstance;
    logger.debug(() => `Destroying KB agent instance for session ${kbInstance.sessionId}`);
    // Очищаем историю чата
    kbInstance.chatHistory = [];
    // Очищаем кэш конфигурации если нужно
    kbInstance.configLoader.clearCache();
  }

  /**
   * Создание графа обработки запроса
   */
  private createProcessingGraph(ragClient: RAGApiClient, llm: any): StateGraph<KBAgentState> {
    const graph = new StateGraph<KBAgentState>({
      channels: {
        messages: [],
        user_query: '',
        categories: [],
        subcategories: [],
        selected_category: null,
        optimized_query: '',
        search_results: [],
        final_answer: '',
        error: '',
        thinking_updates: [],
      },
    });

    // Узел: Загрузка категорий и подкатегорий
    graph.addNode('load_categories', async (state) => {
      state.thinking_updates.push('Загружаю доступные категории и подкатегории...');
      
      try {
        const [categories, subcategories] = await Promise.all([
          ragClient.getCategories(),
          ragClient.getSubcategories(),
        ]);

        return {
          ...state,
          categories,
          subcategories,
          thinking_updates: [...state.thinking_updates, `Загружено ${categories.length} категорий и ${subcategories.length} подкатегорий`],
        };
      } catch (error) {
        return {
          ...state,
          error: `Ошибка загрузки категорий: ${error.message}`,
        };
      }
    });

    // Узел: Классификация запроса
    graph.addNode('classify_query', async (state) => {
      state.thinking_updates.push('Определяю наиболее подходящую категорию для вашего запроса...');

      try {
        const classifierPrompt = await this.configLoader.getPrompt('category_classifier');
        const llmConfig = await this.configLoader.getLLMConfig('category_classification');
        
        const categoriesText = ragClient.formatCategoriesForLLM(state.categories, state.subcategories);
        
        const systemPrompt = classifierPrompt.system_prompt;
        const userPrompt = this.configLoader.formatPrompt(classifierPrompt.user_prompt, {
          categories_list: categoriesText,
          user_query: state.user_query,
        });

        // Используем тот же экземпляр GigaChat LLM
        const classifierLLM = llm;

        const response = await classifierLLM.invoke([
          new SystemMessage(systemPrompt),
          new HumanMessage(userPrompt),
        ]);

        const classification = JSON.parse(response.content as string);
        
        return {
          ...state,
          selected_category: classification,
          thinking_updates: [...state.thinking_updates, `Выбрана категория: ${classification.category_name}${classification.subcategory_name ? ` → ${classification.subcategory_name}` : ''}`],
        };
      } catch (error) {
        logger.error(() => `Classification failed: ${error.message}`, error);
        return {
          ...state,
          error: `Ошибка классификации запроса: ${error.message}`,
        };
      }
    });

    // Узел: Оптимизация поискового запроса
    graph.addNode('optimize_query', async (state) => {
      state.thinking_updates.push('Оптимизирую поисковый запрос...');

      try {
        const optimizerPrompt = await this.configLoader.getPrompt('search_query_optimizer');
        const llmConfig = await this.configLoader.getLLMConfig('search_optimization');
        
        const chatHistoryText = this.formatChatHistory(state.messages.slice(0, -1)); // Исключаем текущий запрос
        
        const systemPrompt = optimizerPrompt.system_prompt;
        const userPrompt = this.configLoader.formatPrompt(optimizerPrompt.user_prompt, {
          original_query: state.user_query,
          category_name: state.selected_category?.category_name || '',
          subcategory_name: state.selected_category?.subcategory_name || '',
          chat_history: chatHistoryText,
        });

        // Используем тот же экземпляр GigaChat LLM
        const optimizerLLM = llm;

        const response = await optimizerLLM.invoke([
          new SystemMessage(systemPrompt),
          new HumanMessage(userPrompt),
        ]);

        const optimizedQuery = (response.content as string).trim();
        
        return {
          ...state,
          optimized_query: optimizedQuery,
          thinking_updates: [...state.thinking_updates, `Поисковый запрос: "${optimizedQuery}"`],
        };
      } catch (error) {
        logger.error(() => `Query optimization failed: ${error.message}`, error);
        return {
          ...state,
          optimized_query: state.user_query, // Fallback к оригинальному запросу
          thinking_updates: [...state.thinking_updates, 'Использую оригинальный запрос для поиска'],
        };
      }
    });

    // Узел: Поиск в RAG
    graph.addNode('search_documents', async (state) => {
      state.thinking_updates.push('Ищу релевантные документы в базе знаний...');

      try {
        const searchQuery = {
          text: state.optimized_query || state.user_query,
          category_filter: state.selected_category?.category_id,
          subcategory_filter: state.selected_category?.subcategory_id,
        };

        const searchResults = await ragClient.search(searchQuery);
        
        logger.info(() => `Search documents: query = ${JSON.stringify(searchQuery)}`);
        logger.info(() => `Search documents: results.length = ${searchResults.length}`);
        logger.info(() => `Search documents: results = ${JSON.stringify(searchResults, null, 2)}`);
        
        return {
          ...state,
          search_results: searchResults,
          thinking_updates: [...state.thinking_updates, `Найдено ${searchResults.length} релевантных документов`],
        };
      } catch (error) {
        logger.error(() => `Document search failed: ${error.message}`, error);
        return {
          ...state,
          error: `Ошибка поиска документов: ${error.message}`,
        };
      }
    });

    // Узел: Генерация ответа
    graph.addNode('generate_answer', async (state) => {
      state.thinking_updates.push('Формирую ответ на основе найденной информации...');

      try {
        // Проверяем есть ли результаты поиска
        logger.info(() => `Generate answer: search_results.length = ${state.search_results.length}`);
        logger.info(() => `Generate answer: search_results = ${JSON.stringify(state.search_results, null, 2)}`);
        
        if (state.search_results.length === 0) {
          const noResultsPrompt = await this.configLoader.getPrompt('no_results_response');
          const llmConfig = await this.configLoader.getLLMConfig('answer_generation');
          
          const userPrompt = this.configLoader.formatPrompt(noResultsPrompt.user_prompt, {
            user_query: state.user_query,
            category_name: state.selected_category?.category_name || 'Не определена',
          });

          // Используем тот же экземпляр GigaChat LLM
          const noResultsLLM = llm;

          const response = await noResultsLLM.invoke([
            new SystemMessage(noResultsPrompt.system_prompt),
            new HumanMessage(userPrompt),
          ]);

          return {
            ...state,
            final_answer: response.content as string,
            thinking_updates: [...state.thinking_updates, 'Релевантные документы не найдены, предложены альтернативы'],
          };
        }

        // Генерируем ответ на основе найденных документов
        const answerPrompt = await this.configLoader.getPrompt('answer_generator');
        const llmConfig = await this.configLoader.getLLMConfig('answer_generation');
        
        const chatHistoryText = this.formatChatHistory(state.messages.slice(0, -1));
        const searchResultsText = ragClient.formatSearchResultsForLLM(state.search_results);
        
        const systemPrompt = answerPrompt.system_prompt;
        const userPrompt = this.configLoader.formatPrompt(answerPrompt.user_prompt, {
          user_question: state.user_query,
          chat_history: chatHistoryText,
          search_results: searchResultsText,
        });

        // Используем тот же экземпляр GigaChat LLM
        const answerLLM = llm;

        const response = await answerLLM.invoke([
          new SystemMessage(systemPrompt),
          new HumanMessage(userPrompt),
        ]);

        return {
          ...state,
          final_answer: response.content as string,
          thinking_updates: [...state.thinking_updates, 'Ответ сформирован на основе найденных документов'],
        };
      } catch (error) {
        logger.error(() => `Answer generation failed: ${error.message}`, error);
        return {
          ...state,
          error: `Ошибка генерации ответа: ${error.message}`,
        };
      }
    });

    // Настройка переходов между узлами
    graph.addEdge('load_categories', 'classify_query');
    graph.addEdge('classify_query', 'optimize_query');
    graph.addEdge('optimize_query', 'search_documents');
    graph.addEdge('search_documents', 'generate_answer');
    graph.addEdge('generate_answer', END);

    // Устанавливаем начальный узел
    graph.setEntryPoint('load_categories');

    return graph.compile();
  }

  /**
   * Форматирование истории чата для LLM
   */
  private formatChatHistory(messages: BaseMessage[]): string {
    if (messages.length === 0) {
      return 'Это первое сообщение в диалоге.';
    }

    const historyConfig = this.configLoader.getChatHistoryConfig();
    const relevantMessages = messages.slice(-historyConfig.max_messages);

    return relevantMessages
      .filter(msg => historyConfig.include_system_messages || !(msg instanceof SystemMessage))
      .map(msg => {
        const role = msg instanceof HumanMessage ? 'Пользователь' : 'Ассистент';
        return `${role}: ${msg.content}`;
      })
      .join('\n');
  }

  /**
   * Примерная оценка использованных токенов
   */
  private estimateTokensUsed(query: string, answer: string): number {
    // Примерная оценка: 4 символа = 1 токен
    const queryTokens = Math.ceil(query.length / 4);
    const answerTokens = Math.ceil(answer.length / 4);
    return queryTokens + answerTokens + 100; // +100 для системных промптов
  }
}
