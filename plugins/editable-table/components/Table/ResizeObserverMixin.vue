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
  export default {
    data() {
      return {
        observer: this.tableOptions.pinned 
          ? new ResizeObserver(this.observerCallback)
          : null
      };
    },
    methods: {
      observerCallback(entries) {
        const BORDER_SIZE = 2;
        let leftMarginCount = 0 + BORDER_SIZE;

        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const { offsetLeft, offsetWidth } = entry.target;

          if(offsetLeft) {
            const isPinned = entry.target.classList.contains('cell_pinned');
            if(isPinned) {
              entry.target.style.setProperty('left', `${leftMarginCount}px`);
              leftMarginCount += offsetWidth + BORDER_SIZE;
            } 

            const isRowOver = ((i + 1) % this.headers.length) === 0;
            if(isRowOver) {
              leftMarginCount = 0 + BORDER_SIZE;
            }

            this.observer.unobserve(entry.target);
          } else {
            break;
          }
        }
      },
      resizeObserve(el) {
        if (this.tableOptions.pinned && el?.$el) {
          this.observer.observe(el?.$el);
        } 
      }
    }

  };
</script>
