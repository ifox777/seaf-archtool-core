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
      Vladislav Markin, Sber

  Contributors:
      Vladislav Markin, Sber - 2025
-->

<template>
  <div id="react-container" />
</template>

<script>
  import { ReactConnector } from './ReactConnector/ReactConnector';
  import { parseDBMLToJSON } from './libCode/libCode';
  import './libCode/libCode.css';

  export default {
    name: 'DbmlDocument',
    props: {
      profile: {
        type: Object,
        required: true
      },
      getContent: {
        type: Function,
        required: true
      }
    },
    data() {
      return {
        refresher: null
      };
    },

    watch: {
      profile() {
        this.onRefresh();
      }
    },
    mounted() {
      this.onRefresh();
    },
    methods: {
      doRefresh() {
        if (this.profile) {
          const reactContainer = new ReactConnector(document.getElementById('react-container'));
          this.getContent(this.profile.source)
            .then((response) => {
              reactContainer.render(parseDBMLToJSON(response.data));
            })
            .catch((error) => {
              reactContainer.renderError(error);
            });
        }
      },

      onRefresh() {
        if (this.refresher) clearTimeout(this.refresher);
        this.refresher = setTimeout(this.doRefresh, 50);
      }
    }
  };
</script>

<style scoped>
#react-container {
  height: 100%;
  border-top: 1px solid #d1d5dc;
  border-bottom: 1px solid #d1d5dc;
}
</style>
