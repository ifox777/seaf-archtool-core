# KB агент (База знаний) - Полное руководство

Полная документация по настройке, развертыванию и использованию агента базы знаний с поддержкой RAG (Retrieval-Augmented Generation).

## 📋 Содержание

- [🏗️ Архитектура](#️-архитектура)
- [⚙️ Настройка](#️-настройка)
- [🎯 Использование](#-использование)
- [🚀 Развертывание в продакшене](#-развертывание-в-продакшене)
- [🔧 Управление конфигурацией](#-управление-конфигурацией)
- [📊 Мониторинг](#-мониторинг)
- [🔍 Troubleshooting](#-troubleshooting)
- [🎯 Примеры кастомизации](#-примеры-кастомизации)

## 🏗️ Архитектура

### Технологии

KB агент использует следующие технологии:

- **LangChain** - для работы с LLM
- **LangGraph** - для создания графа обработки запросов  
- **GigaChat** - языковая модель от Сбера
- **RAG API** - для поиска документов
- **YAML** - для конфигурации промптов

### Процесс работы

1. **Загрузка категорий** - получение списка категорий и подкатегорий из RAG API
2. **Классификация запроса** - определение подходящей категории с помощью LLM
3. **Оптимизация запроса** - улучшение поискового запроса для RAG
4. **Поиск документов** - поиск релевантных документов в базе знаний
5. **Генерация ответа** - формирование финального ответа на основе найденных документов

### LangGraph workflow

```
Запрос пользователя
       ↓
1. Загрузка категорий ← RAG API
       ↓
2. Классификация запроса ← GigaChat
       ↓
3. Оптимизация запроса ← GigaChat
       ↓
4. Поиск документов ← RAG API
       ↓
5. Генерация ответа ← GigaChat
       ↓
Финальный ответ
```

### Возможности

- 🔍 **RAG поиск** - интеграция с внешней системой поиска документов
- 📊 **Классификация категорий** - автоматическое определение категории запроса через LLM
- 🤖 **LangGraph workflow** - структурированный граф обработки
- 💭 **История диалога** - сохранение контекста беседы
- ⚙️ **Настраиваемые промпты** - все промпты вынесены в YAML конфигурацию
- 🔄 **Thinking процесс** - отправка промежуточных обновлений пользователю
- 🔥 **Горячая перезагрузка** - изменения промптов без перезапуска сервера

## ⚙️ Настройка

### 1. Переменные окружения

Добавьте в `.env` файл:

```bash
# GigaChat credentials (обязательно)
VUE_APP_GIGACHAT_CREDENTIAL=your_gigachat_credential_here
VUE_APP_GIGACHAT_DEFAULT_MODEL=GigaChat

# RAG API сервис
RAG_API_BASE_URL=http://localhost:8000

# Путь к внешнему файлу конфигурации KB агента (необязательно)
# Если не указан, используется встроенная конфигурация
KB_AGENT_CONFIG_PATH=/path/to/your/kb-agent-prompts.yaml

# Или относительный путь от корня проекта
# KB_AGENT_CONFIG_PATH=./configs/kb-agent-prompts.yaml
```

### 2. Конфигурация RAG API

Убедитесь, что RAG API сервис доступен и имеет следующие эндпоинты:

- `GET /categories` - получение категорий
- `GET /subcategories` - получение подкатегорий  
- `POST /search` - поиск документов
- `GET /health` - проверка состояния

### 3. YAML конфигурация

KB агент поддерживает два режима конфигурации:

#### A. Внешний файл конфигурации (рекомендуется для продакшена)

```bash
# В .env укажите путь к внешнему файлу конфигурации
KB_AGENT_CONFIG_PATH=/path/to/your/kb-agent-prompts.yaml

# Или относительный путь от корня проекта  
KB_AGENT_CONFIG_PATH=./configs/kb-agent-prompts.yaml
```

Скопируйте пример конфигурации:
```bash
cp configs/kb-agent-prompts.yaml /your/config/path/kb-agent-prompts.yaml
```

#### B. Встроенная конфигурация (для разработки)

Если `KB_AGENT_CONFIG_PATH` не указан, используется встроенная конфигурация:
`src/backend/services/agents/config/kb-agent-prompts.yaml`

#### Основные секции конфигурации:
- `kb_agent.category_classifier` - промпт для классификации
- `kb_agent.search_query_optimizer` - промпт для оптимизации запроса
- `kb_agent.answer_generator` - промпт для генерации ответа
- `rag_api` - настройки RAG API
- `llm_settings` - настройки языковой модели

## 🎯 Использование

### В YAML конфигурации документа

```yaml
docs:
  aichat:
    type: ai-chat
    location: GigaChat
    scenarios:
      predefined:
        kb: "База знаний"  # KB агент будет доступен как тоггл "База знаний"
        
      # Другие сценарии...
      simple:
        title: Обычный чат
        type: simple
```

### Примеры запросов к KB агенту

```
"Какие есть корпоративные политики безопасности?"
"Как настроить API аутентификацию JWT?"
"Найди информацию про архитектуру микросервисов"
"Покажи документацию по REST API эндпоинтам"
"Какие процедуры разработки ПО используются?"
```

### Кастомизация промптов

#### Промпт классификации

```yaml
kb_agent:
  category_classifier:
    system_prompt: |
      Ты эксперт по классификации документов...
    user_prompt: |
      Доступные категории: {categories_list}
      Запрос: "{user_query}"
```

#### Промпт генерации ответа

```yaml
kb_agent:
  answer_generator:
    system_prompt: |
      Ты эксперт-консультант по базе знаний...
    user_prompt: |
      Вопрос: "{user_question}"
      Найденные документы: {search_results}
```

## 🚀 Развертывание в продакшене

## 📁 Структура файлов

### Рекомендуемая структура для продакшена:

```
/opt/dochub/
├── app/                          # Скомпилированное приложение
│   └── dist/
├── configs/                      # Внешние конфигурации
│   ├── kb-agent-prompts.yaml     # Конфигурация KB агента
│   ├── rag-api-settings.yaml     # Настройки RAG API (если нужно)
│   └── logging.yaml              # Настройки логирования
├── data/                         # Данные приложения
└── logs/                         # Логи
```

## 🚀 Пошаговое развертывание

### 1. Подготовка конфигурации

```bash
# Создаем директорию для конфигураций
mkdir -p /opt/dochub/configs

# Копируем примеры конфигураций из проекта
cp configs/kb-agent-prompts.yaml /opt/dochub/configs/

# Устанавливаем права доступа
chmod 644 /opt/dochub/configs/kb-agent-prompts.yaml
chown dochub:dochub /opt/dochub/configs/kb-agent-prompts.yaml
```

### 2. Настройка переменных окружения

Создайте файл `/opt/dochub/.env`:

```bash
# GigaChat credentials
VUE_APP_GIGACHAT_CREDENTIAL=YOUR_PRODUCTION_CREDENTIAL
VUE_APP_GIGACHAT_DEFAULT_MODEL=GigaChat

# RAG API
RAG_API_BASE_URL=http://your-rag-api:8000

# KB Agent внешняя конфигурация
KB_AGENT_CONFIG_PATH=/opt/dochub/configs/kb-agent-prompts.yaml

# Другие настройки...
NODE_ENV=production
```

### 3. Настройка промптов под ваш домен

Отредактируйте `/opt/dochub/configs/kb-agent-prompts.yaml`:

```yaml
kb_agent:
  category_classifier:
    system_prompt: |
      Ты эксперт по классификации документов нашей компании ИТ-Консалтинг.
      
      Специализируешься на следующих областях:
      - Техническая документация и API
      - Корпоративные политики и процедуры  
      - Архитектурные решения
      - Процессы разработки ПО
      
      # Остальной промпт...

  answer_generator:
    system_prompt: |
      Ты эксперт-консультант по корпоративной базе знаний компании ИТ-Консалтинг.
      
      Когда отвечаешь на вопросы:
      1. Ссылайся на наши внутренние документы и политики
      2. Используй терминологию принятую в компании
      3. При необходимости направляй к профильным специалистам
      
      # Остальной промпт...

# Настройки RAG API под ваше развертывание
rag_api:
  base_url: "http://your-rag-api:8000"
  search_defaults:
    k: 10                         # Увеличиваем для продакшена
    similarity_threshold: 0.8     # Более строгий порог
```

### 4. Systemd сервис

Создайте `/etc/systemd/system/dochub.service`:

```ini
[Unit]
Description=DocHub with KB Agent
After=network.target

[Service]
Type=simple
User=dochub
Group=dochub
WorkingDirectory=/opt/dochub/app
Environment=NODE_ENV=production
EnvironmentFile=/opt/dochub/.env
ExecStart=/usr/bin/node dist/backend/main.mjs
Restart=always
RestartSec=10

# Логирование
StandardOutput=journal
StandardError=journal
SyslogIdentifier=dochub

[Install]
WantedBy=multi-user.target
```

### 5. Запуск сервиса

```bash
# Перезагружаем systemd
systemctl daemon-reload

# Включаем автозапуск
systemctl enable dochub

# Запускаем сервис
systemctl start dochub

# Проверяем статус
systemctl status dochub
```

## 🔧 Управление конфигурацией

### Обновление промптов без перезапуска

```bash
# Редактируем промпты
nano /opt/dochub/configs/kb-agent-prompts.yaml

# Сохраняем файл - изменения применятся автоматически!
# Никакого перезапуска не требуется
```

### Проверка применения изменений

```bash
# Смотрим логи приложения
journalctl -u dochub -f

# Должны увидеть сообщение:
# [ConfigLoader] Configuration loaded from /opt/dochub/configs/kb-agent-prompts.yaml
```

### Валидация конфигурации

```bash
# Проверяем YAML синтаксис
python3 -c "import yaml; yaml.safe_load(open('/opt/dochub/configs/kb-agent-prompts.yaml'))"

# Или используя yq
yq eval '/opt/dochub/configs/kb-agent-prompts.yaml' > /dev/null
```

## 📊 Мониторинг

### Логи KB агента

```bash
# Смотрим только логи KB агента
journalctl -u dochub -f | grep "KnowledgeBaseAgent\\|ConfigLoader"

# Логи загрузки конфигурации
journalctl -u dochub -f | grep "Configuration loaded"

# Логи обработки запросов
journalctl -u dochub -f | grep "KB agent processing query"
```

### Метрики

KB агент логирует следующие события:
- Загрузка конфигурации
- Создание экземпляров агента
- Обработка запросов пользователей
- Ошибки классификации/поиска/генерации

## 🔍 Troubleshooting

### RAG API недоступен

```
Error: RAG API недоступен
```

**Решение**: Проверьте доступность RAG API:
```bash
curl http://localhost:8000/health
```

### Ошибки GigaChat API

```
Error: GigaChat authentication failed
```

**Решение**: Проверьте credentials GigaChat:
- Убедитесь, что `VUE_APP_GIGACHAT_CREDENTIAL` установлен корректно
- Проверьте валидность токена GigaChat

### Ошибки конфигурации

```
Error: Missing required configuration section: kb_agent
```

**Решение**: Проверьте YAML файл конфигурации:
- Убедитесь, что все обязательные секции присутствуют
- Проверьте синтаксис YAML

### Пустые результаты поиска

```
Релевантные документы не найдены
```

**Возможные причины**:
- В RAG API нет документов по данной теме
- Неточная классификация категории
- Слишком высокий порог схожести

**Решения**:
- Добавьте больше документов в RAG API
- Настройте промпт классификации
- Уменьшите `similarity_threshold` в конфигурации

### Производительность

#### Кэширование
- Результаты поиска кэшируются на уровне сессии
- Категории кэшируются при инициализации агента

#### Ограничение ресурсов
```yaml
chat_history:
  max_messages: 10  # Ограничение истории чата
  
llm_settings:
  max_tokens: 2000  # Ограничение токенов
```

### Метрики

KB агент возвращает метаданные с каждым ответом:

```json
{
  "content": "Ответ агента...",
  "metadata": {
    "tokensUsed": 150
  }
}
```

## 🔒 Безопасность

### Права доступа к файлам

```bash
# Конфигурация доступна только приложению
chmod 600 /opt/dochub/configs/kb-agent-prompts.yaml
chown dochub:dochub /opt/dochub/configs/kb-agent-prompts.yaml

# .env с credentials
chmod 600 /opt/dochub/.env
chown dochub:dochub /opt/dochub/.env
```

### Ротация конфигурации

```bash
# Создаем резервную копию перед изменениями
cp /opt/dochub/configs/kb-agent-prompts.yaml \
   /opt/dochub/configs/kb-agent-prompts.yaml.backup.$(date +%Y%m%d_%H%M%S)

# Ограничиваем количество резервных копий
find /opt/dochub/configs -name "kb-agent-prompts.yaml.backup.*" -mtime +30 -delete
```

## 🔄 Обновления

### Обновление приложения

```bash
# Останавливаем сервис
systemctl stop dochub

# Обновляем приложение
# (заменяем файлы в /opt/dochub/app)

# Конфигурация остается без изменений!
# Промпты сохраняются между обновлениями

# Запускаем сервис
systemctl start dochub
```

### Миграция конфигурации

При обновлении KB агента может потребоваться обновить структуру конфигурации:

```bash
# Проверяем совместимость
/opt/dochub/app/dist/tools/config-validator.js \
  /opt/dochub/configs/kb-agent-prompts.yaml

# При необходимости обновляем конфигурацию
cp /opt/dochub/app/configs/kb-agent-prompts.yaml.new \
   /opt/dochub/configs/kb-agent-prompts.yaml
```

## 🎯 Примеры кастомизации

### Промпт для финансовой компании

```yaml
kb_agent:
  answer_generator:
    system_prompt: |
      Ты эксперт-консультант по нормативным документам и процедурам финансовой компании "ФинКорп".
      
      При ответах учитывай:
      1. Требования ЦБ РФ и финансового законодательства
      2. Внутренние политики риск-менеджмента
      3. Процедуры compliance и AML
      4. Регламенты работы с клиентами
      
      Всегда указывай источники и актуальность информации.
      При неточности направляй к юридическому департаменту.
```

### Промпт для IT-компании

```yaml
kb_agent:
  answer_generator:
    system_prompt: |
      Ты техэксперт по документации IT-продуктов компании "ТехИнновации".
      
      Специализируешься на:
      1. API документации и технических спецификациях
      2. Архитектурных паттернах и best practices
      3. DevOps процессах и CI/CD
      4. Процедурах code review и тестирования
      
      Приводи примеры кода и ссылки на confluence/jira.
      При сложных вопросах направляй к тех.лидам команд.
```
