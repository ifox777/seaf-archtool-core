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
      Marat Niyazmatov, Sber

  Contributors:
      Marat Niyazmatov, Sber - 2025
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
-->

<script>
  const GIGA_CHAT_EMPTY_RESPONSE = 'None';

  export default {
    data() {
      return {
        chatService: null
      };
    },
    methods: {
      async handleFillColumnWithAI(headerID) {
        this.activeDialog = 'loading';

        const header = this.tableHeaders[headerID];

        const agentConfig = header.agent;
        console.log('Конфигурация агента:', agentConfig);

        const agentPath = Object.keys(agentConfig)[0];
        console.log('Идентификатор (путь) агента', agentPath);

        const [docId, , scenarioId] = agentPath.split('.');
        if (docId && scenarioId) {
          console.log('Parsed docId:', docId, 'scenarioId:', scenarioId);
        } else {
          return console.warn('Не удалось получить идентификатор документа или сценария в конфигурации агента');
        }

        const agentSettings = agentConfig[agentPath];
        const { params = [], input_headers = [], request } = agentSettings;

        const urlParams = this.$attrs.params || {};
        const agentParams = params.reduce((acc, param) => {
          return Object.assign(acc, typeof param === 'object' ? param : null);
        }, {});

        params.forEach(param => {
          if (urlParams[param] && !agentParams[param]) {
            agentParams[param] = urlParams[param];
          }
        });

        let sessionId;
        try {
          sessionId = await this.initializeAgent(docId, scenarioId, agentParams);
        } catch (e) {
          this.activeDialog = null;
          return console.warn('Инициализация агента прошла не успешно:', e);
        }

        const rows = Object.entries(this.tableData);
        let processedCount = 0;
        console.log(`Начинаем обработку ${rows.length} строк с агентом в сессии ${sessionId}`);

        try {
          for (let i = 0; i < rows.length; i++) {
            const [rowId, rowData] = rows[i];
            try {
              console.log(`Обрабатываем строку ${i + 1}/${rows.length}: ${rowId}`);

              // Формируем запрос с подстановками
              let formattedRequest = request;
              input_headers.forEach(inputHeader => {
                const value = rowData[inputHeader] || '';
                formattedRequest = formattedRequest.replace(
                  new RegExp(`\\[${inputHeader}\\]`, 'g'),
                  value
                );
              });

              console.log(`Отправляем запрос агенту для строки ${rowId}:\n${formattedRequest}`);

              // Отправляем запрос агенту и ждем полного ответа
              const response = await this.sendMessageToAgent(sessionId, formattedRequest);

              if (response && response.trim() !== GIGA_CHAT_EMPTY_RESPONSE) {
                let cleanResponse = response.trim();
                if (
                  (cleanResponse.startsWith('"') && cleanResponse.endsWith('"')) ||
                  (cleanResponse.startsWith('\'') && cleanResponse.endsWith('\''))
                ) {
                  cleanResponse = cleanResponse.slice(1, -1);
                }

                this.$set(this.tableData[rowId], headerID, cleanResponse);
                processedCount++;
                console.log(`Записан результат в строку ${rowId}: ${cleanResponse}`);

              } else {
                console.log(`Пропускаем строку ${rowId}, ответ пустой или ${GIGA_CHAT_EMPTY_RESPONSE}`);

              }
            } catch (error) {
              console.error(`Ошибка при обработке строки ${rowId}:`, error);
            }
          }

          console.log(`Обработано строк: ${processedCount} из ${rows.length}`);
          this.activeDialog = null;

          await this.chatService.endChat(sessionId);
        } catch (error) {
          console.error('Ошибка при заполнении колонки с помощью AI:', error);

        }
      },

      async initializeAgent(docId, scenarioId, params) {
        const expression = `($.docs."${docId}".scenarios."${scenarioId}")`;
        let agentData;
        try {
          console.log('Поиск агента:', `${docId}.scenarios.${scenarioId}`);
          agentData = await this.pullData(expression, null, params);
        } catch (error) {
          console.warn('Ошибка при поиске агента:', error);
        }

        if (!agentData) {
          throw new Error(`Агент "${docId}.scenarios.${scenarioId}" не найден`);
        }

        const agentConfig = {
          jsonataParams: params,
          model: agentData.model,
          temperature: agentData.temperature,
          topP: agentData.top_p,
          maxTokens: agentData.max_tokens,
          repetitionPenalty: agentData.repetition_penalty
        };

        // Получаем системный промпт и контекст
        const systemPrompt = agentData.system_prompt;

        const bindedPullData = this.pullData.bind(this);
        const pullDataTool = (...args) => {
          const [query, params, origin] = args;
          return bindedPullData({source: query, origin}, null, params ?? {});
        };

        // Если есть query, настраиваем контекстные данные
        if (agentData.query) {
          try {
            agentConfig.jsonataQuery = agentData.query;
            agentConfig.pullDataTool = pullDataTool;
            agentConfig.jsonataOrigin = agentData.origin;
          } catch (error) {
            console.warn('Не удалось настроить контекстные данные для агента:', error);
          }
        }

        return await this.chatService.startChat(systemPrompt, agentData.type, agentConfig);
      },

      async sendMessageToAgent(sessionId, message) {
        let responseChunks = [];
        try {
          const stream = this.chatService.message(message, sessionId);

          for await (const chunk of stream) {
            if (chunk.content) {
              responseChunks.push(chunk.content);
            }
          }

          const fullResponse = responseChunks.join('').trim();
          return fullResponse;

        } catch (error) {
          console.error('Ошибка при отправке сообщения агенту:', error);
          throw error;
        }
      }
    }
  };
</script>
