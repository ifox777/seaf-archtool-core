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
  // const CACHE_INTERVAL_TIME = 2000;
  const CURRENT_PAGE_KEY = 'editableTableCurrentPage';
  const FILTER_KEY = 'editableTableFilter';

  export default {
    data() {
      return {
        currentPageStorageKey: this.createStorageKey(CURRENT_PAGE_KEY),
        filterStorageKey: this.createStorageKey(FILTER_KEY),
        debounceTimeout: null
      };
    },

    methods: {
      createStorageKey(key) {
        const hash = window.location.hash.endsWith('#/root/')
          ? window.location.hash.split('#/root/')[0]
          : window.location.hash;

        return `${key}:${hash}`;
      },

      getCachePage() {
        const key = this.createStorageKey(CURRENT_PAGE_KEY);
        const cache = sessionStorage.getItem(key);
        return +cache ? +cache : 1;
      },

      updateCurrentPageCache(page) {
        sessionStorage.setItem(this.currentPageStorageKey, page);
      }

      // getCacheFilter() {
      //   const key = this.createStorageKey(FILTER_KEY);
      //   const cache = sessionStorage.getItem(key);
      //   return cache ? JSON.parse(cache) : {};
      // },

      // updateFilterCache(filter) {
      //   clearTimeout(this.debounceTimeout);
      //   this.debounceTimeout = setTimeout(() => {
      //     sessionStorage.setItem(this.filterStorageKey, JSON.stringify(filter));
      //   }, CACHE_INTERVAL_TIME);
      // },

      // checkFiltersCache() {
      //   const key = this.createStorageKey(FILTER_KEY);
      //   const cache = sessionStorage.getItem(key);
      //   return Boolean(cache);
      // }
    }
  };
</script>
