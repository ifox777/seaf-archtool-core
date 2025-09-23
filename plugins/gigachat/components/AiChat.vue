<template>
  <div class="message-page">
    <!-- Контейнер для отображения сообщений -->
    <div class="chat-container">
      <!-- Добавляем кнопку очистки -->
      <button class="clear-button" title="Очистить чат" v-on:click="clearChat">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="clear-icon">
          <path
            d="M8.34 4.77a1.5 1.5 0 0 1 2.12 0l8.77 8.77a1.5 1.5 0 0 1 0 2.12l-5.3 5.3a1.5 1.5 0 0 1-2.12 0l-8.77-8.77a1.5 1.5 0 0 1 0-2.12l5.3-5.3Zm1.06 1.06-5.3 5.3 8.77 8.77 5.3-5.3-8.77-8.77Z M18.5 15.5l-8.8-8.8" />
        </svg>
      </button>
      <!-- Перебираем сообщения и выводим их -->
      <div
        v-for="(msg, index) in visibleMessages"
        v-bind:key="index"
        class="message-wrapper"
        v-bind:class="{ 'my-message-wrapper': msg.mine }">
        <div class="chat-message" v-bind:class="{ 'my-message': msg.mine }">
          <div v-if="!msg.mine && !msg.thinking" class="ai-icon">
            <svg
              id="conversation-alt"
              fill="#000000"
              viewBox="0 0 24 24"
              data-name="Flat Line"
              xmlns="http://www.w3.org/2000/svg"
              class="icon flat-line">
              <path
                id="secondary"
                d="M17,4v8a1,1,0,0,1-1,1H7L3,17V4A1,1,0,0,1,4,3H16A1,1,0,0,1,17,4Z"
                style="fill: rgb(44, 169, 188); stroke-width: 2;" />
              <path
                id="primary"
                d="M8,17h9l4,4V7a1,1,0,0,0-1-1H17"
                style="fill: none; stroke: rgb(0, 0, 0); stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;" />
              <path
                id="primary-2"
                data-name="primary"
                d="M17,4v8a1,1,0,0,1-1,1H7L3,17V4A1,1,0,0,1,4,3H16A1,1,0,0,1,17,4Z"
                style="fill: none; stroke: rgb(0, 0, 0); stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;" />
            </svg>
          </div>
          <div v-if="msg.text" class="message-content">
            <div v-html="renderMarkdown(msg.text, msg.attachedFiles)" />
            <!-- Отображение токенов если включен счетчик -->
            <div v-if="showTokenCounter && msg.tokens" class="token-counter">
              <span class="token-info">
                <span class="token-label">Токены:</span>
                <span class="token-total">{{ msg.tokens.total || 0 }}</span>
                <span class="token-details">
                  (запрос: {{ msg.tokens.prompt || 0 }}, ответ: {{ msg.tokens.completion || 0 }})
                </span>
              </span>
            </div>
            <!-- Отладочная информация -->
            <div v-if="showTokenCounter" class="token-counter" style="background: #fff3cd; border-color: #ffeaa7;">
              <span class="token-info">
                <span class="token-label">🔧 Debug:</span>
                <span class="token-total">showTokenCounter: {{ showTokenCounter }}</span>
                <span class="token-details">
                  (msg.tokens: {{ msg.tokens ? 'есть' : 'нет' }})
                </span>
              </span>
            </div>
          </div>
          <div v-else-if="msg.thinking" class="thinking-message">
            <div class="thinking-header" v-on:click="toggleThinking(index)">
              Анализ запроса пользователя
              <span class="toggle-thinking-icon">{{ thinkingCollapsed[index] ? '▼' : '▲' }}</span>
            </div>
            <div v-if="!thinkingCollapsed[index]" class="thinking-content" v-html="renderMarkdown(msg.thinking, msg.attachedFiles)" />
          </div>
          <div v-else class="loading-message">
            <div class="loading-spinner" />
            <span>Думаю...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Контейнер для ввода сообщения -->
    <div class="input-container">
      <!-- Лента прикрепленных файлов -->
      <div v-if="attachedFiles.length > 0" class="attached-files-ribbon">
        <div class="attached-files-header">
          <span class="attached-files-title">Прикрепленные файлы:</span>
          <button class="clear-all-files" title="Удалить все файлы" v-on:click="clearAllAttachedFiles">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>
        <div class="attached-files-list">
          <div 
            v-for="file in attachedFiles" 
            v-bind:key="file.id"
            class="attached-file-item">
            <div class="attached-file-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
              </svg>
            </div>
            <div class="attached-file-info">
              <span class="attached-file-name">{{ file.title }}</span>
              <span class="attached-file-type">{{ getFileExtension(file.title) || file.type }}</span>
            </div>
            <button class="remove-attached-file" title="Удалить файл" v-on:click="removeAttachedFile(file)">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <!-- Автодополнение файлов (показывается только если allowFileUpload = true) -->
      <div v-if="activeToggle && activeToggle.allowFileUpload && showFileAutocomplete" class="file-autocomplete">
        <div class="file-search">
          <div class="search-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27A6.51 6.51 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
          </div>
          <input 
            ref="fileSearchInput"
            v-model="fileSearchQuery"
            class="file-search-input"
            placeholder="Поиск файлов..."
            v-on:input="filterFiles"
            v-on:keydown.enter.prevent="selectFirstFile"
            v-on:keydown.escape="hideFileAutocomplete"
            v-on:keydown.up.prevent="navigateFiles(-1)"
            v-on:keydown.down.prevent="navigateFiles(1)">
          <button class="search-close" v-on:click="hideFileAutocomplete">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>
        <div class="file-results">
          <div v-if="loadingFiles" class="file-loading">
            <div class="loading-spinner" />
            <span>Загрузка файлов...</span>
          </div>
          <div v-else-if="filteredFiles.length === 0" class="file-empty">
            <div class="empty-icon">📄</div>
            <span>{{ fileSearchQuery ? 'Файлы не найдены' : 'Начните вводить название файла' }}</span>
          </div>
          <div v-else class="file-list">
            <div 
              v-for="(file, index) in filteredFiles.slice(0, 8)" 
              v-bind:key="file.id"
              class="file-item"
              v-bind:class="{ 
                'highlighted': highlightedFileIndex === index
              }"
              v-on:click="selectFile(file)"
              v-on:mouseenter="highlightedFileIndex = index">
              <div class="file-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                </svg>
              </div>
              <div class="file-info">
                <div class="file-name">{{ file.title }}</div>
                <div class="file-path">{{ file.path }}</div>
              </div>
              <div class="file-type-badge">{{ getFileExtension(file.title) || file.type }}</div>
            </div>
            <div v-if="filteredFiles.length > 8" class="more-results">
              и еще {{ filteredFiles.length - 8 }} файл(ов)...
            </div>
          </div>
        </div>
      </div>
      
      <div class="input-row">
        <textarea
          ref="messageInput"
          v-model="message"
          class="message-input"
          placeholder="Введите сообщение..."
          v-on:input="resizeInput"
          v-on:keydown.enter.exact.prevent="sendMessage"
          v-on:keydown.enter.shift.exact.prevent="newLine"
          v-on:keyup="checkForAtSymbol" />
        <button class="send-button" v-on:click="sendMessage">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            class="send-icon">
            <path
              d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
          </svg>
        </button>
      </div>
      <div class="toggle-container">
        <button
          v-for="(toggle, index) in toggles"
          v-bind:key="index"
          class="toggle-button"
          v-bind:class="{ active: toggle.active }"
          v-on:click="toggleOption(index)">
          {{ toggle.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
  import {marked} from 'marked';
  import {chatService} from '@front/helpers/gigachat/ChatServiceConfigurer';
  import datasets from '@front/helpers/datasets';

  export default {
    name: 'AiChat',
    props: {
      params: {
        type: Object,
        default: null
      },
      profile: {
        type: Object,
        required: true
      },
      pullData: {
        type: Function,
        required: true
      }
    },
    data() {
      return {
        message: '',
        toggles: [],
        chatService: null,
        storageKeyPrefix: 'augmented-chat-new-data',
        thinkingCollapsed: {},
        // Поддержка файлов
        showFileAutocomplete: false,
        availableFiles: [],
        filteredFiles: [],
        selectedFile: null,
        selectedFiles: [],
        attachedFiles: [], // Файлы, прикрепленные к текущей сессии
        loadingFiles: false,
        fileSearchQuery: '',
        selectedFileIndex: -1,
        highlightedFileIndex: 0,
        atPosition: -1
      };
    },
    computed: {
      visibleMessages() {
        const activeToggle = this.toggles.find(t => t.active);
        return activeToggle?.messagesList?.filter(msg => msg.role !== 'system');
      },
      activeToggle() {
        return this.toggles.find(t => t.active);
      },
      
      showTokenCounter() {
        const result = process.env.VUE_APP_DOCHUB_LLM_COUNTER === 'y';
        console.log('🔧 showTokenCounter check:', {
          envVar: process.env.VUE_APP_DOCHUB_LLM_COUNTER,
          result: result,
          allEnvVars: Object.keys(process.env).filter(key => key.startsWith('VUE_APP_DOCHUB'))
        });
        return result;
      }
    },
    async created() {
      console.log('Profile данные:', this.profile);
      this.chatService = chatService();

      if (this.profile?.scenarios) {
        console.log('Scenarios:', this.profile.scenarios);

        try {
          const agents = await this.chatService.getAgentsList();
          console.log('Получены подключенные агенты:', agents);
          const agentKeys = new Set(agents.map((v) => v.type));
          this.toggles = Object.entries(this.profile.scenarios)
            .filter(([key, scenario]) => {
              // Для predefined сценариев проверяем особым образом
              if (key === 'predefined') {
                return agentKeys.has('predefined');
              }
              return agentKeys.has(scenario.type);
            })
            .map(([key, scenario]) => {
              // Для predefined агентов создаем отдельные тогглы для каждого агента
              if (key === 'predefined') {
                return Object.entries(scenario).map(([agentKey, agentName]) => ({
                  key: agentKey,
                  label: agentName, // Название тоггла из значения
                  active: false,
                  systemPrompt: scenario.system_prompt || this.profile.system_prompt,
                  source: scenario.source,
                  origin: scenario.origin,
                  type: 'predefined',
                  query: scenario.query,
                  tools: scenario.tools,
                  supervisor: scenario.supervisor,
                  agents: scenario.agents,
                  model: scenario.model,
                  allowFileUpload: scenario.allowFileUpload || false,
                  profanityCheck: scenario.profanity_check,
                  temperature: scenario.temperature,
                  topP: scenario.top_p,
                  maxTokens: scenario.max_tokens,
                  n: scenario.n,
                  repetitionPenalty: scenario.repetition_penalty,
                  predefinedAgents: { [agentKey]: agentName }, // Один агент на тоггл
                  sessionId: null,
                  messagesList: null
                }));
              }
              
              // Для обычных сценариев
              return [{
                key,
                label: scenario.title,
                active: false,
                systemPrompt: scenario.system_prompt || this.profile.system_prompt,
                source: scenario.source,
                origin: scenario.origin,
                type: scenario.type,
                query: scenario.query,
                tools: scenario.tools,
                supervisor: scenario.supervisor,
                agents: scenario.agents,
                model: scenario.model,
                allowFileUpload: scenario.allowFileUpload || false,
                profanityCheck: scenario.profanity_check,
                temperature: scenario.temperature,
                topP: scenario.top_p,
                maxTokens: scenario.max_tokens,
                n: scenario.n,
                repetitionPenalty: scenario.repetition_penalty,
                predefinedAgents: null,
                sessionId: null,
                messagesList: null
              }];
            })
            .flat(); // Flatten массив тогглов
        } catch (error) {
          console.error('Ошибка при инициализации списка агентов:', error);
        }

        const activeToggle = this.toggles[0];
        activeToggle.active = true;
        this.openSession(activeToggle);
        
        // Загружаем файлы если поддерживается загрузка файлов
        if (activeToggle.allowFileUpload) {
          await this.loadFiles();
        }

        console.log('Initialized toggles:', this.toggles);
      }
    },
    methods: {
      // Метод для подсвечивания файловых ссылок в тексте сообщений
      highlightFileReferences(text, attachedFiles = []) {
        if (!text || typeof text !== 'string') return text;
        
        // Заменяем @filename на стилизованные теги
        return text.replace(/@([^\s]+)/g, (match, filename) => {
          // Проверяем, есть ли такой файл в списке прикрепленных к сообщению
          const file = attachedFiles.find(f => f.title === filename);
          if (file) {
            return `<span class="file-reference-in-message" data-file-id="${file.id}" data-file-title="${file.title}">${match}</span>`;
          }
          return match;
        });
      },
      
      toggleThinking(index) {
        if (this.thinkingCollapsed[index] === undefined) {
          this.$set(this.thinkingCollapsed, index, true);
        } else {
          this.$set(this.thinkingCollapsed, index, !this.thinkingCollapsed[index]);
        }
      },
      scrollToBottom() {
        this.$nextTick(() => {
          const container = document.querySelector('.chat-container');
          if (container) {
            container.scrollTop = container.scrollHeight;
          }
        });
      },
      async sendMessage() {
        const userMessage = this.message.trim();
        if (!userMessage) return;
        const activeToggle = this.toggles.find(t => t.active);
        if (!activeToggle || !activeToggle.sessionId) return;

        // Отправляем ВСЕ файлы из ленты прикрепленных файлов (только метаданные)
        const files = this.attachedFiles.map(file => ({
          id: file.id,
          title: file.title,
          type: file.type
        }));

        activeToggle.messagesList.push({
          text: userMessage,
          role: 'user',
          mine: true,
          attachedFiles: [...this.attachedFiles] // Сохраняем копию прикрепленных файлов
        });
        this.saveToStorage(activeToggle);
        this.scrollToBottom();
        this.message = '';
        this.selectedFiles = [];
        this.attachedFiles = []; // Очищаем ленту файлов после отправки
        
        // Очищаем файлы в GigaChat API
        try {
          await this.chatService.cleanupSessionFiles(activeToggle.sessionId);
        } catch (error) {
          console.warn('Не удалось очистить файлы в GigaChat:', error);
        }
        this.$nextTick(() => {
          if (this.$refs.messageInput) {
            this.$refs.messageInput.style.height = 'auto';
          }
        });
        let assistantMessageIndex = activeToggle.messagesList.length;
        activeToggle.messagesList.push({
          text: '',
          role: 'assistant',
          mine: false
        });

        let thinkingMessageIndex;

        try {
          const stream = this.chatService.message(userMessage, activeToggle.sessionId, files);
          for await (const chunk of stream) {
            if (chunk.content) {
              activeToggle.messagesList[assistantMessageIndex].text =
                (activeToggle.messagesList[assistantMessageIndex].text || '') + chunk.content;
              this.saveToStorage(activeToggle);
              this.scrollToBottom();
            } else if (chunk.thinking) {
              console.log('Получен результат анализа запроса:', chunk.thinking.substring(0, 100) + '...');
              thinkingMessageIndex = activeToggle.messagesList.length;
              if (!activeToggle.messagesList[thinkingMessageIndex].thinking) {
                console.log('Добавляем новое сообщение с мышлением');
                activeToggle.messagesList.push({
                  thinking: chunk.thinking,
                  role: 'assistant',
                  mine: false
                });
                this.$set(this.thinkingCollapsed, thinkingMessageIndex, true);
              } else {
                console.log('Обновляем существующее сообщение с мышлением');
                activeToggle.messagesList[thinkingMessageIndex - 1].thinking = chunk.thinking;
              }
              this.saveToStorage(activeToggle);
              this.scrollToBottom();
            }
            
            // Обрабатываем токены отдельно
            if (chunk.tokens) {
              console.log('🔧 Получены токены:', chunk.tokens);
              this.$set(activeToggle.messagesList[assistantMessageIndex], 'tokens', chunk.tokens);
              this.saveToStorage(activeToggle);
              this.scrollToBottom();
              
              // Принудительно обновляем Vue для отображения токенов
              this.$nextTick(() => {
                this.$forceUpdate();
              });
            }
            
            // Обрабатываем логи JSONata
            if (chunk.logs && Array.isArray(chunk.logs)) {
              chunk.logs.forEach((logEntry) => {
                console.log(`[gigachat-log]${logEntry.tag ? `[${logEntry.tag}]` : ''}:`, logEntry.content);
              });
            }
          }
        } catch (error) {
          console.error('Ошибка при отправке сообщения:', error);
          const lastMessage = activeToggle.messagesList[activeToggle.messagesList.length - 1];
          if (lastMessage && lastMessage.role === 'assistant' && !lastMessage.text) {
            lastMessage.text = 'Произошла ошибка при отправке сообщения. Пожалуйста, попробуйте еще раз.';
            this.saveToStorage(activeToggle);
            this.scrollToBottom();
          }
        }
      },
      newLine() {
        this.message += '\n';
      },
      resizeInput(event) {
        const textarea = event.target;
        textarea.style.height = 'auto';
        const maxHeight = 120;
        const newHeight = textarea.scrollHeight;
        textarea.style.height = (newHeight < maxHeight ? newHeight : maxHeight) + 'px';
      },
      async toggleOption(index) {
        const currentToggle = this.toggles.find(t => t.active);
        if (currentToggle) {
          this.saveToStorage(currentToggle);
        }
        this.toggles.forEach((t, i) => {
          t.active = i === index;
        });
        const selectedToggle = this.toggles[index];
        this.openSession(selectedToggle);
      },
      currentStorageKey(activeToggle) {
        const agent = activeToggle ? activeToggle.key : 'default';
        return `${this.storageKeyPrefix}-${agent}`;
      },
      saveToStorage(activeToggle) {
        sessionStorage.setItem(
          this.currentStorageKey(activeToggle),
          JSON.stringify({
            messages: activeToggle.messagesList,
            sessionId: activeToggle.sessionId
          })
        );
      },
      loadFromStorage(activeToggle) {
        const savedState = sessionStorage.getItem(this.currentStorageKey(activeToggle));
        if (savedState) {
          const {messages, sessionId} = JSON.parse(savedState);
          activeToggle.messagesList = messages;
          activeToggle.sessionId = sessionId;
        }
      },
      async clearChat() {
        const activeToggle = this.toggles.find(t => t.active);
        try {
          if (activeToggle.sessionId) {
            try {
              this.chatService.endChat(activeToggle.sessionId);
              sessionStorage.removeItem(this.currentStorageKey(activeToggle));
              activeToggle.sessionId = null;
              activeToggle.messagesList = null;
            } catch (error) {
              console.error('Ошибка при завершении сессии чата:', error);
            }
          }
          await this.openSession(activeToggle);
          this.scrollToBottom();
        } catch (error) {
          console.error('Ошибка при очистке чата:', error);
          activeToggle.messagesList = [
            {
              text: 'Произошла ошибка при очистке чата. Пожалуйста, попробуйте еще раз.',
              role: 'system',
              mine: false
            }
          ];
          this.saveToStorage(activeToggle);
        }
      },
      renderMarkdown(text, attachedFiles = []) {
        // Если текст начинается и заканчивается тройными обратными кавычками,
        // извлекаем содержимое и обрабатываем его отдельно
        const codeBlockRegex = /^```[\s\S]*?\n([\s\S]*?)```$/;
        const match = text.match(codeBlockRegex);

        if (match) {
          text = match[1]; // Извлекаем содержимое между маркерами ```
        }

        marked.setOptions({
          breaks: true,
          gfm: true,
          tables: true,
          headerIds: true,
          mangle: false,
          pedantic: false,
          sanitize: false,
          smartLists: true,
          smartypants: true,
          xhtml: false
        });

        // Добавляем обработку случая, когда таблица находится внутри pre>code
        const preCodeRegex = /<pre><code>([\s\S]*?)<\/code><\/pre>/g;
        let rendered = marked(text);
        rendered = rendered.replace(preCodeRegex, (_, content) => {
          return marked(content);
        });

        // Подсвечиваем файловые ссылки с учетом прикрепленных файлов
        rendered = this.highlightFileReferences(rendered, attachedFiles);

        return rendered;
      },
      async openSession(activeToggle) {
        this.loadFromStorage(activeToggle);
        if (!activeToggle.sessionId) {
          activeToggle.messagesList = [];
        }
        const agentConfig = {
          jsonataQuery: activeToggle.query,
          pullDataTool: this.createPullDataToolWrapper(activeToggle),
          jsonataParams: this.params || (this.$route && this.$route.query) || null,
          jsonataOrigin: activeToggle.origin || null,
          model: activeToggle.model,
          profanityCheck: activeToggle.profanityCheck,
          temperature: activeToggle.temperature,
          topP: activeToggle.topP,
          maxTokens: activeToggle.maxTokens,
          n: activeToggle.n,
          repetitionPenalty: activeToggle.repetitionPenalty
        };
        // Для react-агента добавляем инструменты и те же параметры
        if (activeToggle.type === 'react' && Array.isArray(activeToggle.tools)) {
          agentConfig.tools = activeToggle.tools;
        }
        
        // Для predefined-агента добавляем предопределённых агентов
        if (activeToggle.type === 'predefined' && activeToggle.predefinedAgents) {
          agentConfig.predefinedAgents = activeToggle.predefinedAgents;
        }
        activeToggle.sessionId = await this.chatService.startChat(activeToggle.systemPrompt, activeToggle.type, agentConfig, activeToggle.sessionId);
        this.saveToStorage(activeToggle);
      },
      
      // Методы для работы с автодополнением файлов
      checkForAtSymbol() {
        // Показываем автодополнение только если разрешена загрузка файлов
        if (!this.activeToggle?.allowFileUpload) {
          return;
        }
        
        const cursorPos = this.$refs.messageInput?.selectionStart || 0;
        const textBeforeCursor = this.message.substring(0, cursorPos);
        const lastAtPos = textBeforeCursor.lastIndexOf('@');
        
        if (lastAtPos !== -1) {
          // Проверяем, что после @ нет пробела (значит это начало автодополнения)
          const textAfterAt = textBeforeCursor.substring(lastAtPos + 1);
          if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
            this.atPosition = lastAtPos;
            this.fileSearchQuery = textAfterAt;
            this.showFileAutocomplete = true;
            this.highlightedFileIndex = 0;
            this.filterFiles();
            return;
          }
        }
        
        this.hideFileAutocomplete();
      },
      
      hideFileAutocomplete() {
        this.showFileAutocomplete = false;
        this.fileSearchQuery = '';
        this.selectedFileIndex = -1;
        this.highlightedFileIndex = 0;
        this.atPosition = -1;
        this.$refs.messageInput?.focus();
      },
      
      async loadFiles() {
        this.loadingFiles = true;
        try {
          const response = await fetch('/new/chat/files');
          if (response.ok) {
            const data = await response.json();
            this.availableFiles = data.files || [];
            this.filteredFiles = [...this.availableFiles];
          } else {
            console.error('Ошибка загрузки файлов:', response.statusText);
            this.availableFiles = [];
            this.filteredFiles = [];
          }
        } catch (error) {
          console.error('Ошибка загрузки файлов:', error);
          this.availableFiles = [];
          this.filteredFiles = [];
        } finally {
          this.loadingFiles = false;
        }
      },
      
      filterFiles() {
        if (!this.fileSearchQuery) {
          this.filteredFiles = [...this.availableFiles];
        } else {
          const query = this.fileSearchQuery.toLowerCase();
          this.filteredFiles = this.availableFiles.filter(file => 
            file.title.toLowerCase().includes(query) || 
            file.path.toLowerCase().includes(query)
          );
        }
        this.highlightedFileIndex = 0;
      },
      
      navigateFiles(direction) {
        if (this.filteredFiles.length === 0) return;
        
        this.highlightedFileIndex += direction;
        if (this.highlightedFileIndex < 0) {
          this.highlightedFileIndex = this.filteredFiles.length - 1;
        } else if (this.highlightedFileIndex >= this.filteredFiles.length) {
          this.highlightedFileIndex = 0;
        }
      },
      
      selectFirstFile() {
        if (this.filteredFiles.length > 0) {
          this.selectFile(this.filteredFiles[this.highlightedFileIndex]);
        }
      },
      
      selectFile(file) {
        this.selectedFile = file;
        this.insertFileReference(file);
        this.addAttachedFile(file);
        this.hideFileAutocomplete();
      },
      
      insertFileReference(file) {
        const beforeAt = this.message.substring(0, this.atPosition);
        const afterAt = this.message.substring(this.atPosition + 1 + this.fileSearchQuery.length);
        const fileRef = `@${file.title}`;
        
        this.message = beforeAt + fileRef + afterAt;
        
        // Добавляем файл в список выбранных для визуального выделения
        this.selectedFiles = this.selectedFiles || [];
        if (!this.selectedFiles.find(f => f.id === file.id)) {
          this.selectedFiles.push(file);
        }
        
        // Устанавливаем курсор после вставленной ссылки
        this.$nextTick(() => {
          const newCursorPos = beforeAt.length + fileRef.length;
          this.$refs.messageInput?.setSelectionRange(newCursorPos, newCursorPos);
          this.$refs.messageInput?.focus();
        });
      },
      
      removeFile() {
        this.selectedFile = null;
      },
      
      extractFileReferences(message) {
        const fileRefs = [];
        const atRegex = /@([^\s]+)/g;
        let match;
        
        while ((match = atRegex.exec(message)) !== null) {
          const fileName = match[1];
          const file = this.availableFiles.find(f => f.title === fileName);
          if (file) {
            fileRefs.push(file);
          }
        }
        
        return fileRefs;
      },
      
      getFileExtension(fileName) {
        if (!fileName) return '';
        const parts = fileName.split('.');
        if (parts.length > 1) {
          return parts[parts.length - 1].toUpperCase();
        }
        return '';
      },
      
      
      // Методы для управления прикрепленными файлами
      addAttachedFile(file) {
        if (!this.attachedFiles.find(f => f.id === file.id)) {
          this.attachedFiles.push(file);
        }
      },
      
      removeAttachedFile(file) {
        const index = this.attachedFiles.findIndex(f => f.id === file.id);
        if (index !== -1) {
          this.attachedFiles.splice(index, 1);
        }
        
        // Удаляем ссылку на файл из сообщения
        const fileRef = `@${file.title}`;
        this.message = this.message.replace(new RegExp(fileRef.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '');
        
        // Фокусируем текстовое поле
        this.$nextTick(() => {
          this.$refs.messageInput?.focus();
        });
      },
      
      clearAllAttachedFiles() {
        // Удаляем все ссылки на файлы из сообщения
        for (const file of this.attachedFiles) {
          const fileRef = `@${file.title}`;
          this.message = this.message.replace(new RegExp(fileRef.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '');
        }
        
        this.attachedFiles = [];
        
        // Фокусируем текстовое поле
        this.$nextTick(() => {
          this.$refs.messageInput?.focus();
        });
      },

      // Создает wrapper для pullDataTool, который поддерживает origin и логи в режиме плагина
      createPullDataToolWrapper(activeToggle) {
        return async(query, params, originArg) => {
          // Определяем origin - приоритет: tool-origin, затем конфигурационный
          const origin = originArg || activeToggle.origin;
          
          // Если есть origin с датасетами, пробуем использовать backend API в плагине
          if (origin && typeof origin === 'string' && !origin.startsWith('(') && !origin.startsWith('$')) {
            // Это идентификатор датасета, проверяем доступность через backend
            try {
              console.log('Trying backend API for dataset:', origin);
              const env = this.$root.$env || window.env;
              if (env && env.backendURL && env.backendURL !== window.origin) {
                // Пробуем получить данные через backend API
                const datasetResponse = await fetch(`${env.backendURL}/core/storage/jsonata/datasets."${origin}"`, {
                  headers: {
                    'Accept': 'application/json'
                  }
                });
                
                if (datasetResponse.ok) {
                  console.log('Backend dataset available, using backend API');
                  const originData = await datasetResponse.json();
                  
                  // Выполняем основной запрос через backend
                  const queryResponse = await fetch(`${env.backendURL}/core/storage/jsonata/${encodeURIComponent(`(${query})`)}?params=${encodeURIComponent(JSON.stringify(params || {}))}`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(originData)
                  });
                  
                  if (queryResponse.ok) {
                    const result = await queryResponse.json();
                    console.log('Backend query executed successfully');
                    // Backend пока не возвращает логи, но вернем в правильном формате
                    return { result, logs: [] };
                  }
                }
                console.log('Backend API failed, falling back to local execution');
              }
            } catch (error) {
              console.warn('Backend API error, falling back to local execution:', error);
            }
          }
          
          // Fallback: локальное выполнение
          console.log('Using local execution for pullDataTool');
          
          // Создаем массив для сбора логов
          const logEntries = [];
          
          // Создаем кастомную функцию log для сбора логов
          const logFunction = (content, tag) => {
            const logEntry = {
              content: content,
              tag: tag,
              timestamp: Date.now()
            };
            // Добавляем в массив логов
            logEntries.push(logEntry);
            // Выводим лог в консоль браузера
            console.log(`[gigachat-log]${tag ? `[${tag}]` : ''}:`, content);
            // Возвращаем значение как обычно для JSONata
            return content;
          };

          try {
            
            if (origin) {
              // Используем datasets().getData() как в DevTool для корректной обработки origin
              const datasetDriver = datasets();
              const manifest = this.$store.state.manifest;
              
              console.log('Using datasets().getData() with origin for query:', query);
              console.log('Origin:', origin);
              
              const result = await datasetDriver.getData(manifest, {
                origin: origin,
                source: `(${query})`,
                separateDatasets: true
              }, params);
              
              // Возвращаем результат с логами (пока пустыми, так как getData не поддерживает логи)
              return { result, logs: logEntries };
            }
            
            // Обычный JSONata запрос без origin, но с поддержкой $log()
            const datasetDriver = datasets();
            const queryDriver = datasetDriver.jsonataDriver.expression(
              `(${query})`, 
              null, 
              params, 
              false, 
              { log: logFunction }
            );
            const manifest = this.$store.state.manifest;
            const result = await queryDriver.evaluate(manifest);
            
            // Возвращаем результат с логами
            return { result, logs: logEntries };
          } catch (error) {
            console.error('Error in pullDataToolWrapper:', error);
            // В случае ошибки возвращаем оригинальный результат от pullData
            const result = await this.pullData(query, null, params);
            return { result, logs: logEntries };
          }
        };
      }
    }
  };
</script>

<style scoped>
.message-page {
  height: calc(100vh - 64px);
  background-color: white;
  display: flex;
  flex-direction: column;
  width: 100%;
  position: relative;
  overflow: hidden;
  margin-left: auto;
  flex: 1;
}

.chat-container {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 0;
}

.message-wrapper {
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: flex-start;
  margin-bottom: 16px;
}

.my-message-wrapper {
  justify-content: flex-end;
}

.chat-message {
  display: flex;
  align-items: flex-start;
  width: 90%;
  padding: 8px 12px;
  margin-bottom: 0;
  word-wrap: break-word;
  overflow-wrap: break-word;
  min-width: 50px;
}

.my-message {
  width: auto;
  max-width: 60%;
  background-color: #dcf8c6;
  border-radius: 8px;
}

.ai-icon {
  width: 24px;
  height: 24px;
  margin-right: 12px;
  flex-shrink: 0;
}

.message-content {
  width: 100%;
}

.message-content :deep(p) {
  margin: 0 0 8px 0;
}

.message-content :deep(p:last-child) {
  margin-bottom: 0;
}

.message-content :deep(h1),
.message-content :deep(h2),
.message-content :deep(h3),
.message-content :deep(h4),
.message-content :deep(h5),
.message-content :deep(h6) {
  margin: 16px 0 8px 0;
  line-height: 1.2;
}

.message-content :deep(h1) {
  font-size: 2em;
}

.message-content :deep(h2) {
  font-size: 1.5em;
}

.message-content :deep(h3) {
  font-size: 1.17em;
}

.message-content :deep(h4) {
  font-size: 1em;
}

.message-content :deep(h5) {
  font-size: 0.83em;
}

.message-content :deep(h6) {
  font-size: 0.67em;
}

.message-content :deep(ul),
.message-content :deep(ol) {
  margin: 8px 0;
  padding-left: 24px;
}

.message-content :deep(li) {
  margin: 4px 0;
}

.message-content :deep(blockquote) {
  margin: 8px 0;
  padding: 8px 16px;
  border-left: 4px solid #2196f3;
  background-color: #f8f8f8;
  color: #666;
}

.message-content :deep(hr) {
  margin: 16px 0;
  border: none;
  border-top: 1px solid #e0e0e0;
}

.message-content :deep(a) {
  color: #2196f3;
  text-decoration: none;
}

.message-content :deep(a:hover) {
  text-decoration: underline;
}

.message-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  margin: 8px 0;
}

.message-content :deep(code):not(pre code) {
  background-color: #f8f8f8;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9em;
  color: #e91e63;
}

.message-content :deep(pre) {
  background-color: #f8f8f8;
  padding: 16px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 8px 0;
}

.message-content :deep(pre code) {
  background: none;
  padding: 0;
  font-size: 0.9em;
  color: #333;
}

.message-content :deep(kbd) {
  background-color: #f8f8f8;
  border: 1px solid #e0e0e0;
  border-radius: 3px;
  padding: 2px 4px;
  font-size: 0.9em;
}

.message-content :deep(mark) {
  background-color: #fff176;
  padding: 2px 4px;
  border-radius: 2px;
}

.message-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 8px 0;
}

.message-content :deep(th),
.message-content :deep(td) {
  border: 1px solid #e0e0e0;
  padding: 8px;
  text-align: left;
}

.message-content :deep(th) {
  background-color: #f8f8f8;
  font-weight: bold;
}

.message-content :deep(tr:nth-child(even)) {
  background-color: #f8f8f8;
}

.message-content :deep(tr:hover) {
  background-color: #f0f0f0;
}

.input-container {
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: white;
  border-top: 1px solid #e0e0e0;
  box-sizing: border-box;
  width: 100%;
  position: sticky;
  bottom: 0;
  z-index: 998;
}

.input-row {
  display: flex;
  align-items: flex-end;
  margin-bottom: 8px;
}

.toggle-container {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  padding-left: 10px;
  gap: 8px;
}

.toggle-button {
  background-color: #ffffff;
  border-radius: 20px;
  border: 1px solid #f0f0f0;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.toggle-button.active {
  background-color: #4285f4;
  color: white;
  border-color: rgb(31, 113, 244);
}

.message-input {
  flex: 1;
  min-height: 40px;
  max-height: 120px;
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  resize: none;
  outline: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
  margin-right: 8px;
  overflow-y: hidden;
}

.send-button {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-button:hover {
  opacity: 0.7;
}

.send-icon {
  width: 24px;
  height: 24px;
  color: #2196f3;
}

.clear-button {
  width: 32px;
  height: 32px;
  background-color: white;
  border-radius: 50%;
  position: fixed;
  top: 80px;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 1;
  transition: opacity 0.2s, background-color 0.2s;
  z-index: 998;
}

.clear-button:hover {
  opacity: 1;
  background-color: #f0f0f0;
}

.clear-icon {
  width: 20px;
  height: 20px;
  color: #666;
}

.loading-message {
  display: flex;
  align-items: center;
  gap: 8px;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.thinking-message {
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 12px;
  margin-top: 8px;
  border-left: 3px solid #2ca9bc;
  width: 100%;
}

.thinking-header {
  font-weight: bold;
  margin-bottom: 8px;
  color: #2ca9bc;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toggle-thinking-icon {
  font-size: 12px;
  margin-left: 8px;
}

.thinking-content {
  font-size: 0.9em;
  color: #555;
  line-height: 1.4;
}

/* Стили для автодополнения файлов - красивый интерфейс как в Cursor */
.file-autocomplete {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 1000;
  margin-bottom: 8px;
  overflow: hidden;
  backdrop-filter: blur(8px);
}

.file-search {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e4e8;
  gap: 12px;
}

.search-icon {
  color: #6a737d;
  flex-shrink: 0;
}

.search-icon svg {
  width: 18px;
  height: 18px;
}

.file-search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #24292e;
  outline: none;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.file-search-input::placeholder {
  color: #6a737d;
}

.search-close {
  background: none;
  border: none;
  color: #6a737d;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.search-close:hover {
  background: #e1e4e8;
  color: #586069;
}

.search-close svg {
  width: 16px;
  height: 16px;
}

.file-results {
  max-height: 320px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #d1d5da transparent;
}

.file-results::-webkit-scrollbar {
  width: 6px;
}

.file-results::-webkit-scrollbar-track {
  background: transparent;
}

.file-results::-webkit-scrollbar-thumb {
  background: #d1d5da;
  border-radius: 3px;
}

.file-results::-webkit-scrollbar-thumb:hover {
  background: #b1b5ba;
}

.file-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px 20px;
  color: #6a737d;
  font-size: 14px;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #e1e4e8;
  border-top: 2px solid #2ca9bc;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.file-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 20px;
  color: #6a737d;
  font-size: 14px;
}

.empty-icon {
  font-size: 24px;
  opacity: 0.6;
}

.file-list {
  padding: 8px 0;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  cursor: pointer;
  transition: all 0.15s ease;
  gap: 12px;
  border-left: 3px solid transparent;
}

.file-item:hover {
  background-color: #f1f8ff;
}

.file-item.highlighted {
  background-color: #0366d6;
  color: white;
  border-left-color: #0366d6;
}

.file-item.highlighted .file-name {
  color: white;
}

.file-item.highlighted .file-path {
  color: rgba(255, 255, 255, 0.8);
}

.file-item.highlighted .file-type-badge {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.file-item.highlighted .file-icon {
  color: rgba(255, 255, 255, 0.9);
}

.file-icon {
  color: #6a737d;
  flex-shrink: 0;
}

.file-icon svg {
  width: 18px;
  height: 18px;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-weight: 500;
  color: #24292e;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.file-path {
  font-size: 12px;
  color: #6a737d;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.file-type-badge {
  background: #f1f3f4;
  color: #5f6368;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  flex-shrink: 0;
  line-height: 1.4;
}

.more-results {
  padding: 8px 16px;
  font-size: 12px;
  color: #6a737d;
  text-align: center;
  border-top: 1px solid #e1e4e8;
  background: #f8f9fa;
  font-style: italic;
}

/* Стили для ленты прикрепленных файлов */
.attached-files-ribbon {
  background: #f8f9fa;
  border: 1px solid #e1e4e8;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.attached-files-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.attached-files-title {
  font-size: 12px;
  font-weight: 600;
  color: #586069;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.clear-all-files {
  background: none;
  border: none;
  color: #6a737d;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.15s ease;
}

.clear-all-files:hover {
  background: #e1e4e8;
  color: #d73a49;
}

.clear-all-files svg {
  width: 14px;
  height: 14px;
}

.attached-files-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.attached-file-item {
  display: flex;
  align-items: center;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 16px;
  padding: 6px 8px 6px 10px;
  gap: 6px;
  transition: all 0.15s ease;
  max-width: 200px;
}

.attached-file-item:hover {
  border-color: #0366d6;
  box-shadow: 0 1px 3px rgba(3, 102, 214, 0.1);
}

.attached-file-icon {
  color: #6a737d;
  flex-shrink: 0;
}

.attached-file-icon svg {
  width: 14px;
  height: 14px;
}

.attached-file-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.attached-file-name {
  font-size: 11px;
  font-weight: 500;
  color: #24292e;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.2;
}

.attached-file-type {
  font-size: 9px;
  color: #6a737d;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  line-height: 1;
}

.remove-attached-file {
  background: none;
  border: none;
  color: #6a737d;
  cursor: pointer;
  padding: 2px;
  border-radius: 50%;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.remove-attached-file:hover {
  background: #d73a49;
  color: white;
}

.remove-attached-file svg {
  width: 12px;
  height: 12px;
}

/* Стили для файловых ссылок в сообщениях чата */
.message-content :deep(.file-reference-in-message) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
  margin: 0 2px;
  box-shadow: 0 1px 3px rgba(102, 126, 234, 0.3);
  white-space: nowrap;
}

.message-content :deep(.file-reference-in-message)::before {
  content: '📎';
  margin-right: 3px;
}

/* Стили для счетчика токенов */
.token-counter {
  margin-top: 8px;
  padding: 6px 12px;
  background: #f8f9fa;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  font-size: 11px;
  color: #586069;
}

.token-info {
  display: flex;
  align-items: center;
  gap: 6px;
}

.token-label {
  font-weight: 600;
  color: #24292e;
}

.token-total {
  font-weight: 700;
  color: #0366d6;
  background: #e3f2fd;
  padding: 2px 6px;
  border-radius: 4px;
}

.token-details {
  color: #6a737d;
  font-size: 10px;
}

</style>
