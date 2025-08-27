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
    computed: {
      headerRowSize() {
        return this.headers.length + +Boolean(this.tableOptions.selection);
      },
      // filterRowSize() {
      //   return +Boolean(!this.isFiltersRowHidden || this.isFilterActive) * this.headerRowSize;
      // },
      elementsStartIndex() {
        // const filterRowSize = +Boolean(!this.isFiltersRowHidden || this.isFilterActive) * this.rowSize;
        // return filterRowSize + this.rowSize;

        return this.rowSize;
      }
    },

    methods: {
      handleTableKeydown(e) {
        const currentElementIndex= +e?.currentTarget?.getAttribute('data-index');
        if(!currentElementIndex) return;
        
        let nextIndex;
        if(e.key ==='ArrowUp') {
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromAbove(currentElementIndex)
            : this.getElementIndexFromLeft(currentElementIndex);
          
        } else if(e.key === 'ArrowRight') {
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromRight(currentElementIndex)
            : this.getElementIndexFromBottom(currentElementIndex);

        } else if(e.key === 'ArrowDown') {
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromBottom(currentElementIndex)
            : this.getElementIndexFromRight(currentElementIndex);

        } else if(e.key === 'ArrowLeft') {
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromLeft(currentElementIndex)
            : this.getElementIndexFromAbove(currentElementIndex);
         

        } else if(e.key === 'Home') {
          // первая ячейка в СТРОКЕ
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromStartOfRow(currentElementIndex)
            : this.getElementIndexFromFirstRow(currentElementIndex);

        } else if(e.key === 'End') {
          // последняя ячейка в СТРОКЕ
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromEndOfRow(currentElementIndex)
            : this.getElementIndexFromLastRow(currentElementIndex);

        } else if(e.key === 'PageUp') {
          // первая ячейка в СТОЛБЦЕ
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromFirstRow(currentElementIndex)
            : this.getElementIndexFromStartOfRow(currentElementIndex);

        } else if(e.key === 'PageDown') {
          // последняя ячейка в СТОЛБЦЕ
          nextIndex = this.tableOptions.direction === 'ltr'
            ? this.getElementIndexFromLastRow(currentElementIndex)
            : this.getElementIndexFromEndOfRow(currentElementIndex);
        }

        if(!nextIndex) return;

        const nextElement = this.$refs.table.children[nextIndex];

        if(!nextElement) return;

        const isEditable = nextElement.classList.contains('cell_editable');
        
        if(!isEditable) {
          return nextElement.focus();
        }

        const inputElement = this.findInnerInputElement(nextElement);

        if(inputElement.disabled) nextElement.focus();

        inputElement && inputElement.focus();

      },
      
      findInnerInputElement(element) {
        return element.querySelector('.focus-element');
      },

      getElementIndex(rowIndex, colunIndex) {
        const currentIndex = colunIndex + +Boolean(this.tableOptions.selection);
        // return this.headerRowSize + this.filterRowSize + currentIndex + (this.headerRowSize * rowIndex);
        return this.headerRowSize + currentIndex + (this.headerRowSize * rowIndex);
      },

      getElementIndexFromAbove(currentIndex) {
        // const isFirstRow = ((this.headerRowSize * 2) + this.filterRowSize) > currentIndex;
        const isFirstRow = (this.headerRowSize * 2) > currentIndex;
        return isFirstRow ? null : currentIndex - this.headerRowSize;
      },

      getElementIndexFromRight(currentIndex) {
        const isLastColumn = ((currentIndex + 1) % this.headerRowSize) === 0; 
        return isLastColumn ? null : currentIndex + 1;
      },

      getElementIndexFromBottom(currentIndex) {
        // const lastIndex = this.headerRowSize + this.filterRowSize + (this.filteredAndSortedItemsSlice.length * this.headerRowSize) - 1;
        const lastIndex = this.headerRowSize + (this.filteredAndSortedItemsSlice.length * this.headerRowSize) - 1;
        const result = currentIndex + this.headerRowSize;
        return result > lastIndex ? null : result;
      },

      getElementIndexFromLeft(currentIndex) {
        const isFirstColumn = ((currentIndex + 1 - +Boolean(this.tableOptions.selection)) % this.headerRowSize) === 1;
        return isFirstColumn ? null : currentIndex - 1;
      },

      getElementIndexFromFirstRow(currentIndex) {
        const columnIndex = currentIndex % this.headerRowSize;
        // const result = this.headerRowSize + this.filterRowSize + columnIndex;
        const result = this.headerRowSize + columnIndex;
        return currentIndex === result ? null : result;
      },

      getElementIndexFromEndOfRow(currentIndex) {
        const currentRow = Math.floor(currentIndex / this.headerRowSize) + 1;
        return (currentRow * this.headerRowSize) - 1;
      },

      getElementIndexFromLastRow(currentIndex) {
        const columnIndex = currentIndex % this.headerRowSize;
        // const result = ((this.filteredAndSortedItemsSlice.length - 1) * this.headerRowSize) + this.headerRowSize + this.filterRowSize + columnIndex;
        const result = ((this.filteredAndSortedItemsSlice.length - 1) * this.headerRowSize) + this.headerRowSize + columnIndex;
        return currentIndex === result ? null : result;
      },

      getElementIndexFromStartOfRow(currentIndex) {
        return (Math.ceil(currentIndex / this.headerRowSize) * this.headerRowSize) - this.headerRowSize + +Boolean(this.tableOptions.selection);
      }
    } 
  };
</script>
