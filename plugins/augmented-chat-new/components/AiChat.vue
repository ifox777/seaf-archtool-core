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
            <svg id="conversation-alt" fill="#000000" viewBox="0 0 24 24" data-name="Flat Line" xmlns="http://www.w3.org/2000/svg" class="icon flat-line">
              <path id="secondary" d="M17,4v8a1,1,0,0,1-1,1H7L3,17V4A1,1,0,0,1,4,3H16A1,1,0,0,1,17,4Z" style="fill: rgb(44, 169, 188); stroke-width: 2;" />
              <path id="primary" d="M8,17h9l4,4V7a1,1,0,0,0-1-1H17" style="fill: none; stroke: rgb(0, 0, 0); stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;" />
              <path id="primary-2" data-name="primary" d="M17,4v8a1,1,0,0,1-1,1H7L3,17V4A1,1,0,0,1,4,3H16A1,1,0,0,1,17,4Z" style="fill: none; stroke: rgb(0, 0, 0); stroke-linecap: round; stroke-linejoin: round; stroke-width: 2;" />
            </svg>
          </div>
          <div v-if="msg.text" class="message-content">
            <div v-html="renderMarkdown(msg.text)" />
          </div>
          <div v-else-if="msg.thinking" class="thinking-message">
            <div class="thinking-header" v-on:click="toggleThinking(index)">
              Анализ запроса пользователя
              <span class="toggle-thinking-icon">{{ thinkingCollapsed[index] ? '▼' : '▲' }}</span>
            </div>
            <div v-if="!thinkingCollapsed[index]" class="thinking-content" v-html="renderMarkdown(msg.thinking)" />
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
      <div class="input-row">
        <textarea
          ref="messageInput"
          v-model="message"
          class="message-input"
          placeholder="Введите сообщение..."
          v-on:input="resizeInput"
          v-on:keydown.enter.exact.prevent="sendMessage"
          v-on:keydown.enter.shift.exact.prevent="newLine" />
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
  import ChatAPI from './chatApi.js';
  import { marked } from 'marked';

  export default {
    name: 'AiChat',
    props: {
      systemPrompt: {
        type: String,
        default: ''
      },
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
        messagesList: [],
        toggles: [],
        chatApiInstance: null,
        sessionId: null,
        storageKey: 'augmented-chat-new-data',
        currentSystemPrompt: '',
        chatStates: {},
        thinkingCollapsed: {}
      };
    },
    computed: {
      currentStorageKey() {
        const activeToggle = this.toggles.find(t => t.active);
        const context = activeToggle ? activeToggle.label : 'default';
        const agentType = activeToggle?.type || 'default';
        return `${this.storageKey}-${context}-${agentType}`;
      },
      visibleMessages() {
        return this.messagesList.filter(msg => msg.role !== 'system');
      }
    },
    async created() {
      console.log('Profile данные:', this.profile);
      this.chatApiInstance = new ChatAPI();

      // Инициализируем toggles на основе scenarios
      if (this.profile?.scenarios) {
        console.log('Scenarios:', this.profile.scenarios);
        
        // Проверяем наличие предопределенных сценариев
        if (this.profile.scenarios.predefined) {
          // Получаем список предопределенных агентов с сервера
          try {
            const { agents } = await this.chatApiInstance.getPredefinedAgents();
            console.log('Получены предопределенные агенты:', agents);
            
            // Создаем toggles для предопределенных агентов
            const predefinedToggles = agents.map(agent => ({
              label: agent.description,
              active: false,
              type: 'predefined',
              predefinedAgentName: agent.name
            }));
            
            // Добавляем остальные сценарии
            const regularToggles = Object.entries(this.profile.scenarios)
              .filter(([key]) => key !== 'predefined')
              .map(([, scenario]) => ({
                label: scenario.title,
                active: false,
                systemPrompt: scenario.system_prompt,
                source: scenario.source,
                type: scenario.type,
                query: scenario.query,
                tools: scenario.type === 'react' ? scenario.tools : undefined,
                supervisor: scenario.supervisor,
                agents: scenario.agents
              }));
            
            this.toggles = [...predefinedToggles, ...regularToggles];
          } catch (error) {
            console.error('Ошибка при получении предопределенных агентов:', error);
            
            // Если не удалось получить предопределенные агенты, инициализируем только обычные сценарии
            this.toggles = Object.entries(this.profile.scenarios)
              .filter(([key]) => key !== 'predefined')
              .map(([, scenario]) => ({
                label: scenario.title,
                active: false,
                systemPrompt: scenario.system_prompt,
                source: scenario.source,
                type: scenario.type,
                query: scenario.query,
                tools: scenario.type === 'react' ? scenario.tools : undefined,
                supervisor: scenario.supervisor,
                agents: scenario.agents
              }));
          }
        } else {
          // Если нет предопределенных сценариев, инициализируем обычные сценарии
          this.toggles = Object.entries(this.profile.scenarios).map(
            ([, scenario]) => ({
              label: scenario.title,
              active: false,
              systemPrompt: scenario.system_prompt,
              source: scenario.source,
              type: scenario.type,
              query: scenario.query,
              tools: scenario.type === 'react' ? scenario.tools : undefined,
              supervisor: scenario.supervisor,
              agents: scenario.agents
            })
          );
        }
        
        console.log('Initialized toggles:', this.toggles);
      }

      // Используем системный промпт из конфигурации
      this.currentSystemPrompt = this.profile?.system_prompt || '';
      await this.initChat();
    },
    beforeDestroy() {
      // Сохраняем все состояния чатов перед уничтожением компонента
      Object.values(this.chatStates).forEach(state => {
        if (state.sessionId) {
          try {
            this.chatApiInstance.endChat(state.sessionId).catch(error => {
              console.error('Ошибка при завершении сессии чата:', error);
            });
          } catch (error) {
            console.error('Ошибка при завершении сессии чата:', error);
          }
        }
      });
    },
    methods: {
      toggleThinking(index) {
        // Если свойство не существует, создаем его и устанавливаем в true (свернуто)
        if (this.thinkingCollapsed[index] === undefined) {
          this.$set(this.thinkingCollapsed, index, true);
        } else {
          // Иначе инвертируем текущее значение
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
        if (!this.message.trim()) return;

        const activeToggle = this.toggles.find(t => t.active);

        try {
          const userMessage = this.message.trim();

          // Добавляем сообщение пользователя
          this.messagesList.push({
            text: userMessage,
            role: 'user',
            mine: true
          });
          this.saveToStorage();
          this.scrollToBottom();

          this.message = '';
          this.$nextTick(() => {
            if (this.$refs.messageInput) {
              this.$refs.messageInput.style.height = 'auto';
            }
          });

          // Добавляем пустое сообщение для ответа ассистента
          let assistantMessageIndex = this.messagesList.length;
          this.messagesList.push({
            text: '',
            role: 'assistant',
            mine: false
          });

          // Определяем тип агента и отправляем сообщение
          if (activeToggle?.type === 'graph' || activeToggle?.type === 'react' || activeToggle?.type === 'predefined') {
            const stream = await this.chatApiInstance.sendAgentMessage(
              userMessage,
              this.sessionId,
              activeToggle.type
            );

            for await (const chunk of stream) {
              if (chunk.content) {
                // Обновляем текст сообщения ассистента по мере поступления чанков
                this.messagesList[assistantMessageIndex].text = 
                  (this.messagesList[assistantMessageIndex].text || '') + chunk.content;
                this.saveToStorage();
                this.scrollToBottom();
              } else if (chunk.thinking) {
                // Если получили результат анализа запроса, отображаем его в отдельном блоке
                console.log('Получен результат анализа запроса:', chunk.thinking.substring(0, 100) + '...');
                if (!this.messagesList[assistantMessageIndex].thinking) {
                  console.log('Добавляем новое сообщение с мышлением');
                  this.messagesList.splice(assistantMessageIndex, 0, {
                    thinking: chunk.thinking,
                    role: 'assistant',
                    mine: false
                  });
                  // Устанавливаем состояние "свернуто" для нового блока мышления
                  this.$set(this.thinkingCollapsed, assistantMessageIndex, true);
                  assistantMessageIndex++;
                } else {
                  console.log('Обновляем существующее сообщение с мышлением');
                  this.messagesList[assistantMessageIndex - 1].thinking = chunk.thinking;
                }
                this.saveToStorage();
                this.scrollToBottom();
              } else if (chunk.messages) {
                // Если получили обновленный список сообщений
                const systemMessage = this.messagesList[0];
                this.messagesList = [systemMessage, ...chunk.messages.slice(1)];
                this.saveToStorage();
                this.scrollToBottom();
              }
            }
          } else {
            try {
              const stream = await this.chatApiInstance.sendMessage({
                message: userMessage,
                sessionId: this.sessionId,
                jsonataQuery: activeToggle?.query
              });

              for await (const chunk of stream) {
                if (chunk.content) {
                  // Обновляем текст сообщения ассистента по мере поступления чанков
                  this.messagesList[assistantMessageIndex].text = 
                    (this.messagesList[assistantMessageIndex].text || '') + chunk.content;
                  this.saveToStorage();
                  this.scrollToBottom();
                } else if (chunk.thinking) {
                  // Если получили результат анализа запроса, отображаем его в отдельном блоке
                  console.log('Получен результат анализа запроса:', chunk.thinking.substring(0, 100) + '...');
                  if (!this.messagesList[assistantMessageIndex].thinking) {
                    console.log('Добавляем новое сообщение с мышлением');
                    this.messagesList.splice(assistantMessageIndex, 0, {
                      thinking: chunk.thinking,
                      role: 'assistant',
                      mine: false
                    });
                    // Устанавливаем состояние "свернуто" для нового блока мышления
                    this.$set(this.thinkingCollapsed, assistantMessageIndex, true);
                    assistantMessageIndex++;
                  } else {
                    console.log('Обновляем существующее сообщение с мышлением');
                    this.messagesList[assistantMessageIndex - 1].thinking = chunk.thinking;
                  }
                  this.saveToStorage();
                  this.scrollToBottom();
                } else if (chunk.messages) {
                  // Если получили обновленный список сообщений
                  const systemMessage = this.messagesList[0];
                  this.messagesList = [systemMessage, ...chunk.messages.slice(1)];
                  this.saveToStorage();
                  this.scrollToBottom();
                }
              }
            } catch (error) {
              console.error('Ошибка при отправке сообщения:', error);
              this.messagesList[assistantMessageIndex].text = 'Произошла ошибка при отправке сообщения. Пожалуйста, попробуйте еще раз.';
              this.saveToStorage();
              this.scrollToBottom();
            }
          }
        } catch (error) {
          console.error('Ошибка при отправке сообщения:', error);
          const lastMessage = this.messagesList[this.messagesList.length - 1];
          if (lastMessage && lastMessage.role === 'assistant' && !lastMessage.text) {
            lastMessage.text = 'Произошла ошибка при отправке сообщения. Пожалуйста, попробуйте еще раз.';
            this.saveToStorage();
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
        if (newHeight < maxHeight) {
          textarea.style.height = newHeight + 'px';
        } else {
          textarea.style.height = maxHeight + 'px';
        }
      },
      async toggleOption(index) {
        // Сохраняем текущее состояние чата перед переключением
        if (this.sessionId) {
          const currentToggle = this.toggles.find(t => t.active);
          const stateKey = currentToggle ? currentToggle.label : 'default';
          this.chatStates[stateKey] = {
            sessionId: this.sessionId,
            messages: [...this.messagesList],
            systemPrompt: this.currentSystemPrompt
          };
        }

        // Если кликнули на уже активный тоггл, деактивируем его
        if (this.toggles[index].active) {
          this.toggles[index].active = false;
          // Восстанавливаем дефолтное состояние
          if (this.chatStates['default']) {
            const state = this.chatStates['default'];
            this.sessionId = state.sessionId;
            this.messagesList = [...state.messages];
            this.currentSystemPrompt = this.profile?.system_prompt || '';
          } else {
            this.currentSystemPrompt = this.profile?.system_prompt || '';
            await this.createNewSession();
          }
        } else {
          // Деактивируем все toggles и активируем выбранный
          this.toggles.forEach((t, i) => {
            t.active = i === index;
          });

          const selectedToggle = this.toggles[index];
          
          // Проверяем, есть ли сохраненное состояние для выбранного режима
          if (this.chatStates[selectedToggle.label]) {
            // Восстанавливаем сохраненное состояние
            const state = this.chatStates[selectedToggle.label];
            this.sessionId = state.sessionId;
            this.messagesList = [...state.messages];
            this.currentSystemPrompt = selectedToggle.systemPrompt;
          } else {
            // Инициализируем новый чат для выбранного режима
            this.currentSystemPrompt = selectedToggle.systemPrompt;
            await this.createNewSession();
          }
        }

        // Сохраняем в локальное хранилище
        this.saveToStorage();
      },
      saveToStorage() {
        localStorage.setItem(
          this.currentStorageKey,
          JSON.stringify({
            messages: this.messagesList,
            sessionId: this.sessionId
          })
        );
      },
      loadFromStorage() {
        const savedMessages = localStorage.getItem(this.currentStorageKey);
        if (savedMessages) {
          this.messagesList = JSON.parse(savedMessages);
        } else {
          this.messagesList = this.currentSystemPrompt ? [
            {
              text: this.currentSystemPrompt,
              role: 'system',
              mine: false
            }
          ] : [];
        }
      },
      async clearChat() {
        try {
          // Если есть активная сессия, завершаем ее
          if (this.sessionId) {
            try {
              await this.chatApiInstance.endChat(this.sessionId);
              this.sessionId = null;
            } catch (error) {
              console.error('Ошибка при завершении сессии чата:', error);
            }
          }

          // Очищаем сохраненное состояние для текущего режима
          const activeToggle = this.toggles.find(t => t.active);
          const stateKey = activeToggle ? activeToggle.label : 'default';
          if (this.chatStates[stateKey]) {
            delete this.chatStates[stateKey];
          }

          // Создаем новую сессию
          await this.createNewSession();
          
          // Прокручиваем чат вверх
          this.scrollToBottom();
        } catch (error) {
          console.error('Ошибка при очистке чата:', error);
          this.messagesList = [
            {
              text: 'Произошла ошибка при очистке чата. Пожалуйста, попробуйте еще раз.',
              role: 'system',
              mine: false
            }
          ];
          this.saveToStorage();
        }
      },
      renderMarkdown(text) {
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

        return rendered;
      },
      async createNewSession(systemPrompt = null) {
        const activeToggle = this.toggles.find(t => t.active);
        
        // Определяем системный промпт для новой сессии
        const finalPrompt = systemPrompt ?? (activeToggle
          ? activeToggle.systemPrompt
          : this.currentSystemPrompt);

        // Определяем конфигурацию агента
        let agentConfig;
        
        if (activeToggle?.type === 'predefined') {
          // Для предопределенных агентов
          agentConfig = {
            type: 'predefined',
            predefinedAgentName: activeToggle.predefinedAgentName
          };
        } else if (activeToggle) {
          // Для обычных агентов
          agentConfig = {
            type: activeToggle.type || 'simple',
            tools: activeToggle.tools,
            supervisor: activeToggle.supervisor,
            agents: activeToggle.agents
          };
        } else {
          // По умолчанию
          agentConfig = { type: 'simple' };
        }

        // Инициализируем новую сессию
        const { sessionId, messages } = await this.chatApiInstance.startChat(
          finalPrompt || null,
          activeToggle?.source,
          agentConfig,
          activeToggle?.query
        );

        // Обновляем состояние
        this.sessionId = sessionId;
        this.messagesList = messages || (finalPrompt ? [
          {
            text: finalPrompt,
            role: 'system',
            mine: false
          }
        ] : []);

        // Сохраняем новое состояние
        this.saveToStorage();
      },
      async initChat() {
        try {
          // Проверяем наличие сохраненного состояния в localStorage
          const savedState = localStorage.getItem(this.currentStorageKey);
          if (savedState) {
            const parsedState = JSON.parse(savedState);
            if (parsedState.messages && parsedState.sessionId) {
              this.messagesList = parsedState.messages;
              this.sessionId = parsedState.sessionId;
              return;
            }
          }

          // Создаем новую сессию
          await this.createNewSession();
        } catch (error) {
          console.error('Ошибка при инициализации чата:', error);
          this.messagesList = [
            {
              text: 'Произошла ошибка при инициализации чата. Пожалуйста, обновите страницу.',
              role: 'system',
              mine: false
            }
          ];
        }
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

  .message-content :deep(h1) { font-size: 2em; }
  .message-content :deep(h2) { font-size: 1.5em; }
  .message-content :deep(h3) { font-size: 1.17em; }
  .message-content :deep(h4) { font-size: 1em; }
  .message-content :deep(h5) { font-size: 0.83em; }
  .message-content :deep(h6) { font-size: 0.67em; }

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
</style>
