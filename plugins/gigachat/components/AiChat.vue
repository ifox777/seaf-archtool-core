<!--
  Copyright (C) 2023 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexander Romashin, Sber

  Contributors:
      Alexander Romashin, Sber - 2025
      Marat Niyazmatov, Sber - 2025
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
-->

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
            <div v-html="renderMarkdown(msg.text)" />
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
  import {marked} from 'marked';
  import {chatService} from '@front/helpers/gigachat/ChatServiceConfigurer';
  import {logger} from '../index';
  // import datasets from '@front/helpers/datasets';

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
        thinkingCollapsed: {}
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
        logger.debug(() => [
          '🔧 showTokenCounter check:',
          {title: 'envVar', obj: process.env.VUE_APP_DOCHUB_LLM_COUNTER},
          {title: 'result', obj: result},
          {title: 'allEnvVars', obj: Object.keys(process.env).filter(key => key.startsWith('VUE_APP_DOCHUB'))}
        ]);
        return result;
      }
    },
    async created() {
      logger.debug(() => [{title: 'Profile данные:', obj: this.profile}]);
      this.chatService = chatService();

      if (this.profile?.scenarios) {
        logger.debug(() => [{title: 'Scenarios:', obj: this.profile.scenarios}]);

        try {
          const agents = await this.chatService.getAgentsList();
          logger.info(() => `Получены подключенные агенты: ${JSON.stringify(agents)}`);
          const agentKeys = new Set(agents.map((v) => v.type));
          logger.info(() => `Доступные типы агентов: ${Array.from(agentKeys)}`);
          logger.info(() => `Сценарии из профиля: ${JSON.stringify(this.profile.scenarios)}`);
          this.toggles = Object.entries(this.profile.scenarios)
            .filter(([key, scenario]) => {
              // Для predefined сценариев проверяем особым образом
              if (key === 'predefined') {
                const hasPredefined = agentKeys.has('predefined');
                logger.info(() => `Проверка predefined сценария: ${hasPredefined}`);
                return hasPredefined;
              }
              const hasType = agentKeys.has(scenario.type);
              logger.info(() => `Проверка сценария ${key} с типом ${scenario.type}: ${hasType}`);
              return hasType;
            })
            .flatMap(([key, scenario]) => {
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
              } else {
                // Для обычных агентов (simple, react)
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
              }
            });
          logger.info(() => `Итоговые тогглы: ${JSON.stringify(this.toggles.map(t => ({key: t.key, label: t.label, type: t.type})))}`);
        } catch (error) {
          logger.error(() => 'Ошибка при инициализации списка агентов:', error);
        }

        const activeToggle = this.toggles[0];
        activeToggle.active = true;
        this.openSession(activeToggle);
        
        logger.debug(() => [{ title: 'Initialized toggles:', obj: this.toggles}]);
      }
    },
    methods: {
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

        activeToggle.messagesList.push({
          text: userMessage,
          role: 'user',
          mine: true
        });
        this.saveToStorage(activeToggle);
        this.scrollToBottom();
        this.message = '';
        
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
          const stream = this.chatService.message(userMessage, activeToggle.sessionId);
          for await (const chunk of stream) {
            if (chunk.content) {
              activeToggle.messagesList[assistantMessageIndex].text =
                (activeToggle.messagesList[assistantMessageIndex].text || '') + chunk.content;
              this.saveToStorage(activeToggle);
              this.scrollToBottom();
            } else if (chunk.thinking) {
              logger.debug(() => `Получен результат анализа запроса: ${chunk.thinking.substring(0, 100)}...`);
              thinkingMessageIndex = activeToggle.messagesList.length;
              if (!activeToggle.messagesList[thinkingMessageIndex].thinking) {
                logger.debug(() => 'Добавляем новое сообщение с мышлением');
                activeToggle.messagesList.push({
                  thinking: chunk.thinking,
                  role: 'assistant',
                  mine: false
                });
                this.$set(this.thinkingCollapsed, thinkingMessageIndex, true);
              } else {
                logger.debug(() => 'Обновляем существующее сообщение с мышлением');
                activeToggle.messagesList[thinkingMessageIndex - 1].thinking = chunk.thinking;
              }
              this.saveToStorage(activeToggle);
              this.scrollToBottom();
            }
            
            // Обрабатываем токены отдельно
            if (chunk.tokens) {
              logger.debug(() => [{title: '🔧 Получены токены:', obj: chunk.tokens}]);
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
                logger.debug(() => [{ title: `[gigachat-log]${logEntry.tag ? `[${logEntry.tag}]` : ''}:`, obj: logEntry.content}]);
              });
            }
          }
        } catch (error) {
          logger.error(() => 'Ошибка при отправке сообщения:', error);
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
              logger.error(() => 'Ошибка при завершении сессии чата:', error);
            }
          }
          await this.openSession(activeToggle);
          this.scrollToBottom();
        } catch (error) {
          logger.error(() => 'Ошибка при очистке чата:', error);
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
        // Для predefined агента добавляем predefinedAgents
        if (activeToggle.type === 'predefined' && activeToggle.predefinedAgents) {
          agentConfig.predefinedAgents = activeToggle.predefinedAgents;
        }
        activeToggle.sessionId = await this.chatService.startChat(activeToggle.systemPrompt, activeToggle.type, agentConfig, activeToggle.sessionId);
        this.saveToStorage(activeToggle);
      },
      
      // Создает wrapper для pullDataTool, который поддерживает origin и логи в режиме плагина
      createPullDataToolWrapper(activeToggle) {
        return async(query, params, originArg) => {
          const origin = originArg || activeToggle.origin;

          let result;
          try {
            logger.debug(() => 'Trying execute query');
            result = await this.pullData({source: `(${query})`, origin}, null, params ?? {});
            logger.debug(() => 'Query executed successfully');

          } catch (error) {
            logger.error(() => 'Query execution failed:', error);

          }
          return result;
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
</style>
