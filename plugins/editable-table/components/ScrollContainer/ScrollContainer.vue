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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber

  Contributors:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
-->


<template>
  <div class="scroll-container">
    <div ref="content" class="content" v-on:scroll="onScroll">
      <div ref="content-body">
        <slot />
      </div>
    </div>
    <div ref="scroll-bar" class="scroll-bar" v-on:scroll="onScroll">
      <div ref="content-shadow" class="content-shadow" />
    </div>
  </div>
</template>

<script>
  export default {
    data() {
      return {
        observer: new ResizeObserver((entries) => {
          for(let i = 0; i < entries.length; i++) {
            const contentShadow = this.$refs['content-shadow'];

            if(contentShadow instanceof HTMLElement) {
              const { scrollWidth } = entries[i].target;
              contentShadow.style.width = `${scrollWidth}px`;
            }
          }
        })
      };
    },
    mounted() {
      this.observer.observe(this.$refs['content-body']);
    },
    methods: {
      onScroll(e) {
        const { scrollLeft } = e.target;

        const element = e.target === this.$refs.content
          ? this.$refs['scroll-bar']
          : this.$refs.content;
        
        if(element.scrollLeft !== scrollLeft) {
          element.scrollLeft = e.target.scrollLeft;
        }
      }
    }
  };
</script>

<style scoped>
.content {
  overflow: hidden;
}

.scroll-bar {
  padding-top: 4px;
  width: content;
  overflow: auto;

  position: sticky;
  bottom: 2px;
  z-index: 10;
}

.content-shadow {
  height: 1px;
  visibility: hidden;
}
</style>
