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
  <div class="badge" v-bind:class="badgeClass">
    <div class="sorting-priority">{{ priority }}</div>
    <v-icon small color="white">
      {{ iconName }}
    </v-icon>
  </div>
</template>

<script>
  export default {
    props: {
      priority: {
        type: [String, Number],
        required: false,
        default: ''
      },
      direction: {
        type: String,
        required: true
      }
    },
    computed: {
      badgeClass() {
        return {
          'badge_increment': this.direction === 'inc',
          'badge_decrement': this.direction === 'dec'
        };
      },
      iconName() {
        return this.direction === 'inc' ? 'mdi-sort-reverse-variant' : 'mdi-sort-variant';
      }
    }
  };
</script>

<style scoped>
.badge {
  display: flex;
  border-radius: 6px;
  padding: 0 2px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.badge_increment {
  background-color: var(--color-primary-focus);
}

.badge_decrement {
  background-color: var(--color-warning);
}
</style>
