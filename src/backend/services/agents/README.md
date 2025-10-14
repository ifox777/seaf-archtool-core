# Predefined Agents Architecture

Эта папка содержит backend инфраструктуру для predefined агентов - специализированных агентов ИИ для конкретных задач.

## Архитектура

### Основные компоненты

- **`PredefinedAgentRegistry`** - центральный реестр для регистрации и управления жизненным циклом агентов
- **`BasePredefinedAgent`** - абстрактный базовый класс для всех predefined агентов  
- **`KnowledgeBaseAgent`** - конкретная реализация агента для работы с базой знаний через RAG
- **Типы и интерфейсы** - в папке `types/`
- **Утилиты** - в папке `utils/`
- **Конфигурация** - в папке `config/`

### Структура

```
src/backend/services/agents/
├── index.ts                     # Главный экспорт
├── PredefinedAgentRegistry.ts   # Реестр агентов
├── BasePredefinedAgent.ts       # Базовый класс
├── KnowledgeBaseAgent.ts        # Агент базы знаний
├── README.md                    # Документация
├── types/
│   ├── PredefinedAgentInterface.ts  # Основные интерфейсы
│   └── RAGApiClient.ts             # Клиент для RAG API
├── utils/
│   └── ConfigLoader.ts             # Загрузчик конфигурации
└── config/
    └── kb-agent-prompts.yaml       # Промпты для KB агента
```

## Использование

### В портальном режиме

Predefined агенты автоматически инициализируются в `ChatServiceConfigurer.ts`:

```typescript
import { predefinedAgentRegistry } from '@back/services/agents';

const service = new ChatServiceImpl(sessionManager, gigachatOptions, ['simple', 'react', 'predefined']);
service.registerAgent(new PredefinedChatAgent(sessionManager, predefinedAgentRegistry));
```

### В конфигурации чата

```yaml
docs:
  aichat:
    type: ai-chat
    location: GigaChat
    scenarios:
      predefined:
        kb: База знаний  # Ключ агента -> Отображаемое имя
```

## Knowledge Base Agent

### Описание

Агент базы знаний использует:
- **LangGraph** для создания workflow обработки запросов
- **GigaChat** как основную LLM
- **RAG API** для поиска в базе знаний
- **Промпты из конфигурации** для различных задач

### Workflow обработки

1. **Загрузка категорий** - получение доступных категорий из RAG API
2. **Классификация запроса** - определение подходящей категории через LLM
3. **Оптимизация запроса** - улучшение поискового запроса с учетом контекста
4. **Поиск документов** - поиск релевантных документов в RAG API
5. **Генерация ответа** - формирование ответа на основе найденных документов

### Конфигурация

#### Переменные окружения

- `KB_AGENT_CONFIG_PATH` - путь к внешнему файлу конфигурации
- `RAG_API_BASE_URL` - базовый URL для RAG API  
- `VUE_APP_GIGACHAT_CREDENTIAL` - credentials для GigaChat
- `VUE_APP_GIGACHAT_DEFAULT_MODEL` - модель GigaChat по умолчанию

#### Структура конфигурации

```yaml
kb_agent:
  category_classifier:      # Промпт для классификации категорий
    system_prompt: "..."
    user_prompt: "..."
  search_query_optimizer:   # Промпт для оптимизации поиска
    system_prompt: "..."
    user_prompt: "..."
  answer_generator:         # Промпт для генерации ответа
    system_prompt: "..."
    user_prompt: "..."
  no_results_response:      # Промпт когда нет результатов
    system_prompt: "..."
    user_prompt: "..."

rag_api:                    # Настройки RAG API
  base_url: "http://localhost:8000"
  timeout: 30000
  search_defaults:
    k: 5
    search_type: "hybrid"
    similarity_threshold: 0.3

llm_settings:              # Настройки LLM
  model_name: "GigaChat"
  temperature: 0.2
  max_tokens: 2000
  category_classification:  # Специфичные настройки
    temperature: 0.1
    max_tokens: 500

chat_history:              # Настройки истории чата
  max_messages: 10
  include_system_messages: false
```

## Создание нового Predefined Agent

### 1. Создайте класс агента

```typescript
import { BasePredefinedAgent } from './BasePredefinedAgent';

export class MyCustomAgent extends BasePredefinedAgent {
  readonly key = 'my-agent';
  readonly displayName = 'Мой агент';
  readonly description = 'Описание агента';
  readonly version = '1.0.0';

  protected async processQuery(
    query: string,
    instance: PredefinedAgentInstance,
    context: PredefinedAgentContext
  ): Promise<PredefinedAgentResponse> {
    // Ваша логика обработки
    return {
      content: 'Ответ от агента',
      metadata: { tokensUsed: 10 }
    };
  }
}
```

### 2. Зарегистрируйте агента

```typescript
// В PredefinedAgentRegistry.ts
private registerBuiltInAgents(): void {
  this.registerAgent(new KnowledgeBaseAgent());
  this.registerAgent(new MyCustomAgent()); // Добавьте сюда
}
```

### 3. Добавьте в конфигурацию

```yaml
docs:
  aichat:
    scenarios:
      predefined:
        my-agent: Мой агент
```

## Особенности

### Доступность

- **Портальный режим**: все агенты доступны
- **Standalone режим**: predefined агенты недоступны (только simple)

### Управление жизненным циклом

- Экземпляры агентов создаются для каждой сессии
- Автоматическая очистка при завершении сессии
- Возможность кэширования состояния между запросами

### Обработка ошибок

- Graceful degradation при недоступности внешних сервисов
- Понятные сообщения об ошибках для пользователей
- Подробное логирование для отладки

## Мониторинг

Реестр агентов предоставляет методы для мониторинга:

```typescript
// Статистика использования
const stats = predefinedAgentRegistry.getUsageStatistics();
console.log(stats); // { totalAgents: 1, totalInstances: 5, sessionCount: 3 }

// Список доступных агентов
const agents = predefinedAgentRegistry.getAgentsList();

// Агенты с определенной возможностью
const searchAgents = predefinedAgentRegistry.getAgentsByCapability('knowledge-search');
```
