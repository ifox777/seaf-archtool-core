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

<script>
  const CACHE_TIMEOUT = 2000;
  const OPTION_KEY = 'editableTableOptions';

  export default {
    data() {
      return {
        optionStorageKey:  this.createStorageKey(OPTION_KEY),
        debounceTimeout: null
      };
    },

    methods: {
      createStorageKey(key) {
        const basePath = this.$parent.profile.$base;
        const hash = window.location.hash.endsWith('#/root/')
          ? window.location.hash.split('#/root/')[0]
          : window.location.hash;

        return `${key}:${basePath}/${hash}`;
      },

      getOptionsCache() {
        const storageKey = this.createStorageKey(OPTION_KEY);
        const cache = sessionStorage.getItem(storageKey);
        return cache ? JSON.parse(cache) : {};
      },

      updateOptionsCache() {
        clearTimeout(this.debounceTimeout);
        this.debounceTimeout = setTimeout(() => {
          const data = {
            filters: this.filters,
            page: this.currentPage,
            sortList: this.sortList
          };
          sessionStorage.setItem(this.optionStorageKey, JSON.stringify(data));
        }, CACHE_TIMEOUT);
      }
    }
  };
</script>
