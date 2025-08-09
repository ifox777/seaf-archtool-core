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
    <div ref="content" class="content">
      <slot />
    </div>
    <div class="scroll-bar" v-on:scroll="onScroll">
      <div ref="content-shadow" class="content-shadow" />
    </div>
  </div>
</template>

<script>
  export default {
    mounted() {
      this.resize();
    },
    updated() {
      this.resize();
    },
    methods: {
      onScroll(e) {
        this.$refs.content.scrollLeft = e.target.scrollLeft;
      },
      resize() {
        const { scrollWidth } = this.$refs.content;
        const contentShadow = this.$refs['content-shadow'];
        contentShadow.style.width = `${scrollWidth}px`;
      }
    }
  };
</script>

<style scoped>
.content {
  overflow: hidden;
}

.scroll-bar {
  width: content;
  overflow: auto;

  position: sticky;
  bottom: 0;
  z-index: 8;
}

.content-shadow {
  height: 1px;
  visibility: hidden;
}

.scroll-bar::-webkit-scrollbar-track {
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  background-color: #F5F5F5;
}

.scroll-bar::-webkit-scrollbar {
  width: 12px;
  height: 16px;
  background-color: #F5F5F5;
}

.scroll-bar::-webkit-scrollbar-thumb {
  border-radius: 8px;
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, .3);
  background-color: #8b8b8b;
} 
</style>
