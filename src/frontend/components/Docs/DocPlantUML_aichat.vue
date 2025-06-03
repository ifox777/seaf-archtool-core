<template>
  <box>
    <div class="plantuml-container">
      <plantuml v-if="uml" v-bind:uml="uml" v-bind:context-menu="contextMenu" />
      <div v-if="gigachatEnabled">
        <!-- Логотип и плашка -->
        <div
          ref="logo"
          class="gigachat-anchor-logo"
          v-bind:class="{ hidden: !collapsed, small: collapsed }"
          v-on:click="expandFromLogo">
          <svg class="gigachat-logo" v-bind:class="{ spinning: sending }" width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M 27.0762 11.1506 L 27.0605 11.1467 L 27.0496 11.1599 C 26.7902 19.6756 16.323 25.5044 8.78088 25.0255 C 4.65735 24.7639 2.19177 21.842 1.77307 17.8575 C 1.71838 17.3459 1.68237 16.8326 1.6637 16.3185 C 1.41516 9.20056 6.72766 2.92633 13.6824 1.8537 C 16.7839 1.37634 19.7574 1.8537 22.6027 3.2865 C 22.6105 3.2912 22.6184 3.29742 22.6246 3.30524 C 22.6309 3.31305 22.6355 3.32245 22.6371 3.33258 C 22.6387 3.34198 22.6387 3.35211 22.6355 3.36151 C 22.6324 3.37164 22.6277 3.38025 22.6213 3.38806 C 22.6027 3.40839 22.548 3.41541 22.5183 3.40521 C 16.4496 1.3576 9.39807 3.19037 6.1012 8.93646 C 5.17297 10.556 4.72766 12.5435 5.61206 14.2592 C 7.7511 18.4052 12.7496 16.6935 15.6996 14.7826 C 17.4121 13.6732 22.473 10.1177 21.6511 7.61853 C 21.6387 7.58099 21.6151 7.57086 21.5793 7.58807 C 19.0682 8.80365 16.6902 10.2427 14.448 11.9045 C 14.423 11.9224 14.4011 11.9193 14.3824 11.8951 C 13.3278 10.524 12.2308 9.18884 11.0918 7.88885 C 11.084 7.88104 11.0792 7.87244 11.0762 7.86224 C 11.073 7.85291 11.073 7.84271 11.073 7.83258 C 11.0746 7.82245 11.0778 7.81305 11.0824 7.80365 C 11.087 7.7951 11.0948 7.78729 11.1027 7.78101 C 13.8136 5.71692 17.1699 4.04901 20.559 3.84119 C 22.4434 3.72479 24.3075 4.1521 25.701 5.47321 C 29.0682 8.66302 30.6105 13.0342 30.134 17.638 C 30.1324 17.6537 30.1277 17.6686 30.1167 17.681 C 30.1074 17.6935 30.0948 17.7037 30.0809 17.7092 C 30.0652 17.7146 30.0496 17.7162 30.0341 17.713 C 30.0183 17.7106 30.0043 17.7037 29.9934 17.6927 C 29.9617 17.6644 29.9619 17.5867 29.9622 17.529 C 29.9623 17.507 29.9623 17.4879 29.9606 17.4756 C 29.6403 15.0701 28.6793 12.9615 27.0762 11.1506 Z M 5.16211 25.4561 C 9.55115 30.5209 16.9965 31.8764 22.8292 28.5951 C 26.2262 26.6841 28.923 23.3639 29.823 19.4583 C 29.8262 19.4521 29.8262 19.445 29.823 19.4396 C 29.8199 19.4333 29.8152 19.4295 29.809 19.4271 C 29.8026 19.4247 29.7964 19.4247 29.7902 19.4279 C 29.7855 19.4303 29.7809 19.4357 29.7777 19.4412 C 29.2402 20.4396 28.7026 21.2794 28.1682 21.9631 C 22.6669 28.9959 12.5808 30.513 5.19336 25.42 C 5.1886 25.4163 5.18237 25.4146 5.17773 25.4154 C 5.17139 25.4163 5.16516 25.4193 5.16211 25.4233 C 5.15735 25.4279 5.15588 25.4341 5.15588 25.4396 C 5.15588 25.4458 5.15894 25.4513 5.16211 25.4561 Z" fill="#6B6BD6" />
          </svg>
        </div>
        <!-- Плашка появляется рядом с логотипом, логотип в плашке тоже есть -->
        <div v-if="!collapsed">
          <div class="gigachat-overlay" v-on:click="toggleCollapse">
            <div
              class="gigachat-card overlay"
              v-bind:style="overlayStyle"
              v-on:click.stop>
              <div class="gigachat-header">
                <svg class="gigachat-logo" v-bind:class="{ spinning: sending }" width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 27.0762 11.1506 L 27.0605 11.1467 L 27.0496 11.1599 C 26.7902 19.6756 16.323 25.5044 8.78088 25.0255 C 4.65735 24.7639 2.19177 21.842 1.77307 17.8575 C 1.71838 17.3459 1.68237 16.8326 1.6637 16.3185 C 1.41516 9.20056 6.72766 2.92633 13.6824 1.8537 C 16.7839 1.37634 19.7574 1.8537 22.6027 3.2865 C 22.6105 3.2912 22.6184 3.29742 22.6246 3.30524 C 22.6309 3.31305 22.6355 3.32245 22.6371 3.33258 C 22.6387 3.34198 22.6387 3.35211 22.6355 3.36151 C 22.6324 3.37164 22.6277 3.38025 22.6213 3.38806 C 22.6027 3.40839 22.548 3.41541 22.5183 3.40521 C 16.4496 1.3576 9.39807 3.19037 6.1012 8.93646 C 5.17297 10.556 4.72766 12.5435 5.61206 14.2592 C 7.7511 18.4052 12.7496 16.6935 15.6996 14.7826 C 17.4121 13.6732 22.473 10.1177 21.6511 7.61853 C 21.6387 7.58099 21.6151 7.57086 21.5793 7.58807 C 19.0682 8.80365 16.6902 10.2427 14.448 11.9045 C 14.423 11.9224 14.4011 11.9193 14.3824 11.8951 C 13.3278 10.524 12.2308 9.18884 11.0918 7.88885 C 11.084 7.88104 11.0792 7.87244 11.0762 7.86224 C 11.073 7.85291 11.073 7.84271 11.073 7.83258 C 11.0746 7.82245 11.0778 7.81305 11.0824 7.80365 C 11.087 7.7951 11.0948 7.78729 11.1027 7.78101 C 13.8136 5.71692 17.1699 4.04901 20.559 3.84119 C 22.4434 3.72479 24.3075 4.1521 25.701 5.47321 C 29.0682 8.66302 30.6105 13.0342 30.134 17.638 C 30.1324 17.6537 30.1277 17.6686 30.1167 17.681 C 30.1074 17.6935 30.0948 17.7037 30.0809 17.7092 C 30.0652 17.7146 30.0496 17.7162 30.0341 17.713 C 30.0183 17.7106 30.0043 17.7037 29.9934 17.6927 C 29.9617 17.6644 29.9619 17.5867 29.9622 17.529 C 29.9623 17.507 29.9623 17.4879 29.9606 17.4756 C 29.6403 15.0701 28.6793 12.9615 27.0762 11.1506 Z M 5.16211 25.4561 C 9.55115 30.5209 16.9965 31.8764 22.8292 28.5951 C 26.2262 26.6841 28.923 23.3639 29.823 19.4583 C 29.8262 19.4521 29.8262 19.445 29.823 19.4396 C 29.8199 19.4333 29.8152 19.4295 29.809 19.4271 C 29.8026 19.4247 29.7964 19.4247 29.7902 19.4279 C 29.7855 19.4303 29.7809 19.4357 29.7777 19.4412 C 29.2402 20.4396 28.7026 21.2794 28.1682 21.9631 C 22.6669 28.9959 12.5808 30.513 5.19336 25.42 C 5.1886 25.4163 5.18237 25.4146 5.17773 25.4154 C 5.17139 25.4163 5.16516 25.4193 5.16211 25.4233 C 5.15735 25.4279 5.15588 25.4341 5.15588 25.4396 C 5.15588 25.4458 5.15894 25.4513 5.16211 25.4561 Z" fill="#6B6BD6" />
                </svg>
                <div>
                  <div class="gigachat-title">GigaChat</div>
                  <div class="gigachat-subtitle">Суперинтеллект от Сбера</div>
                </div>
              </div>
              <div class="gigachat-content">
                <div v-if="sending" class="gigachat-llm-loading">GigaChat думает...</div>
                <div v-else-if="llmResponse" class="gigachat-llm-response" v-html="llmResponseHtml" />
                <div v-else class="gigachat-llm-loading">GigaChat ждёт вопрос...</div>
              </div>
              <div class="gigachat-footer">
                <div class="gigachat-actions">
                  <button class="gigachat-btn" v-on:click.stop="like"><span>👍</span></button>
                  <button class="gigachat-btn" v-on:click.stop="dislike"><span>👎</span></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </box>
</template>

<script>
  import mustache from 'mustache';
  import Plantuml from '@front/components/Schema/PlantUML.vue';
  import requests from '@front/helpers/requests';
  import { marked } from 'marked';
  import ChatAPI from './chatApi.js';

  import DocMixin from './DocMixin';

  export default {
    name: 'DocPlantUML',
    components: {
      Plantuml
    },
    mixins: [DocMixin],
    data() {
      return {
        content: '',
        collapsed: true,
        chatApiInstance: null,
        sessionId: null,
        llmResponse: null,
        sending: false,
        overlayCoords: { top: 0, left: 0, width: 0, height: 0 },
        gigaChatProfile: {
          system_prompt: '',
          prompt: ''
        },
        gigachatEnabled: false
      };
    },
    computed: {
      llmResponseHtml() {
        if (!this.llmResponse) return '';
        return marked.parse(this.llmResponse);
      },
      overlayStyle() {
        return {
          position: 'fixed',
          top: this.overlayCoords.top + 'px',
          left: this.overlayCoords.left + 'px',
          width: 'auto',
          minWidth: '400px',
          maxWidth: '800px',
          maxHeight: '80vh',
          zIndex: 10000
        };
      }
    },
    asyncComputed: {
      async uml() {
        let result = '';
        if (this.isTemplate) {
          this.source.dataset && (result = mustache.render(this.content, this.source.dataset));
        } else result = this.content;
        return result;
      }
    },
    watch: {
      collapsed(val) {
        if (!val && this.llmResponse === null) {
          this.sendToLLM();
        }
      }
    },
    methods: {
      refresh() {
        this.content = '';
        requests.request(this.url).then((response) => {
          this.content = response.data.toString();
          // Получаем параметры из profile (yaml-конфиг)
          const sysPrompt = this.profile?.system_prompt || '';
          const prompt = this.profile?.prompt || '';
          this.gigaChatProfile.system_prompt = sysPrompt;
          this.gigaChatProfile.prompt = `${prompt}\n\n${this.content}`;
          this.gigachatEnabled = !!this.profile?.gigachat_enabled;
        }).catch((e) => this.error = e);
        this.sourceRefresh();
      },
      like() {
        alert('Спасибо за оценку!');
      },
      dislike() {
        alert('Спасибо за обратную связь!');
      },
      toggleCollapse() {
        this.collapsed = !this.collapsed;
      },
      expandFromLogo() {
        const rect = this.$refs.logo.getBoundingClientRect();
        // Размеры плашки
        const popupMaxWidth = 800; // Используем максимальную ширину плашки для расчета
        const popupHeight = 320; // примерная высота, можно скорректировать
        const margin = 16;

        let top = rect.top;
        let left = rect.left;

        // Проверяем, помещается ли плашка справа от логотипа
        const fitsRight = rect.left + popupMaxWidth + margin < window.innerWidth;

        if (!fitsRight) {
          // Если не помещается справа, пробуем разместить слева от логотипа
          const leftPositionIfLeft = rect.left - popupMaxWidth - margin;
          if (leftPositionIfLeft > margin) { // Проверяем, помещается ли слева с отступом
            // Если помещается слева, ставим ее слева
            left = leftPositionIfLeft;
          } else {
            // Если не помещается ни справа, ни слева, центрируем по горизонтали
            left = (window.innerWidth - popupMaxWidth) / 2;
            // Гарантируем отступ слева, если окно очень узкое
            if (left < margin) left = margin;
          }
        }

        // Корректируем вертикальную позицию, если не помещается снизу
        if (top + popupHeight + margin > window.innerHeight) {
          top = window.innerHeight - popupHeight - margin;
        }
        // Гарантируем, что верхний край не уходит за верхний край окна
        if (top < margin) top = margin;

        // Финальная проверка и корректировка горизонтальной позиции на случай очень узкого окна
        if (left + popupMaxWidth > window.innerWidth - margin) {
          left = window.innerWidth - popupMaxWidth - margin;
          // В крайнем случае, если popupMaxWidth больше ширины окна, ставим слева с отступом
          if (left < margin) left = margin;
        }


        this.overlayCoords = {
          top,
          left,
          width: rect.width, // Ширина логотипа, не плашки
          height: rect.height // Высота логотипа, не плашки
        };
        this.collapsed = false;
      },
      async sendToLLM() {
        this.sending = true;
        if (!this.chatApiInstance) {
          this.chatApiInstance = new ChatAPI();
        }
        try {
          // 1. Инициализация чата с system_prompt
          const systemPrompt = this.gigaChatProfile.system_prompt;
          if (!this.sessionId) {
            const response = await this.chatApiInstance.startChat(systemPrompt);
            this.sessionId = response.sessionId;
          }
          // 2. Отправляем сообщение
          const stream = await this.chatApiInstance.sendMessage(
            this.gigaChatProfile.prompt,
            [],
            this.sessionId
          );
          let result = '';
          for await (const content of stream) {
            if (typeof content === 'string') {
              result += content;
            }
          }
          this.llmResponse = result;
        } catch (e) {
          this.llmResponse = 'Ошибка: ' + e.message;
        }
        this.sending = false;
      }
    }
  };
</script>

<style scoped>
.plantuml-container {
  position: relative;
  display: inline-block;
  width: 100%;
}

.gigachat-anchor-logo {
  position: absolute;
  top: 0;
  left: 0;
  cursor: pointer;
  z-index: 10001;
  border-radius: 50%;
  padding: 0;
  transition: width 0.2s, height 0.2s;
}
.gigachat-anchor-logo.small {
  width: 32px;
  height: 32px;
}
.gigachat-logo {
  width: 36px;
  height: 36px;
  margin-right: 12px;
  transition: width 0.2s, height 0.2s;
}
.gigachat-anchor-logo.small .gigachat-logo {
  width: 28px;
  height: 28px;
  margin-right: 0;
}
.gigachat-anchor-logo.hidden {
  visibility: hidden;
}
.gigachat-overlay {
  position: fixed;
  left: 0;
  top: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.1);
}
.gigachat-card.overlay {
  position: fixed;
  margin: 0;
  box-shadow: 0 4px 32px 0 #b6b6e4;
  border-radius: 24px;
  background: #fff;
  pointer-events: auto;
  transition: all 0.2s ease;
  width: auto;
  min-width: 400px;
  max-width: 800px;
  max-height: 80vh;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  padding: 20px 24px 12px 24px;
}
.gigachat-card {
  border: 1.5px solid #b6b6e4;
  border-radius: 18px;
  padding: 20px 24px 12px 24px;
  background: #fff;
  max-width: 480px;
  margin: 24px 0 24px 0;
  box-shadow: 0 2px 8px 0 #eaeaf7;
  font-family: 'Segoe UI', 'Arial', sans-serif;
  text-align: left;
  transition: max-width 0.2s, min-width 0.2s, padding 0.2s, border-radius 0.2s;
}
.gigachat-card.collapsed {
  max-width: 60px;
  min-width: 60px;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin: 24px 0 24px 0;
  border: none;
  box-shadow: none;
  background: transparent;
  transition: max-width 0.2s, min-width 0.2s, padding 0.2s, border-radius 0.2s;
}
.gigachat-collapsed svg {
  margin: 0;
}
.gigachat-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}
.gigachat-logo {
  width: 36px;
  height: 36px;
  margin-right: 12px;
}
.gigachat-title {
  font-weight: bold;
  font-size: 1.1rem;
}
.gigachat-subtitle {
  font-size: 0.9rem;
  color: #888;
}
.gigachat-content {
  font-size: 1.08rem;
  margin-bottom: 16px;
  color: #222;
  flex: 1;
  overflow-y: auto;
}
.gigachat-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.95rem;
  color: #444;
  border-top: 1px solid #eaeaf7;
  padding-top: 8px;
}
.gigachat-source {
  font-size: 0.95rem;
}
.gigachat-actions {
  display: flex;
  gap: 8px;
}
.gigachat-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 2px 6px;
  border-radius: 6px;
  transition: background 0.2s;
}
.gigachat-btn:hover {
  background: #f0f0fa;
}
.gigachat-logo.spinning {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.gigachat-llm-loading {
  margin-top: 12px;
  color: #888;
  font-style: italic;
}
.gigachat-llm-response {
  margin-top: 12px;
  background: #f8f8ff;
  border-radius: 8px;
  padding: 10px;
  font-size: 12px;
  color: #222;
  line-height: 1.5;
}
</style>
