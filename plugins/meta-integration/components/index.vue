<template>
  <div class="wrapper">
    <v-btn color="red" v-on:click="getMockData">TEST</v-btn>

    <div class="step step_1">
      <h3>STEP 1: Получить куки из META в браузер</h3>
      <a href="https://meta.sberbank.ru">Ссылка на META</a>
    </div>

    <div class="step step_2">
      <h3>STEP 2: Инициализация запроса архитектуры</h3>
      <v-text-field v-model="inputValue" label="GUID" />
      <v-btn v-on:click="onGetData">get DATA from PAPI</v-btn>
    </div>

    <div class="step step_3">
      <h3>
        STEP 3:
        <br>
        - Выполнить JSONata запросы к сырым данным,
        <br>
        - Разделить на "кусочки", согласно заполненым components/source
        <br>
        - При переборе собираются данные для обновления импортов
        <br>
      </h3>
      <v-btn v-on:click="onStep3">Разделить на части</v-btn>
    </div>

    <div class="step step_4">
      <h3>
        STEP 4: Сохранить сырые данные, слайсы и новый файл с импортами
      </h3>
      <v-btn v-on:click="onStep4">Сохранить</v-btn>
    </div>
  </div>
</template>

<script>
  import yaml from 'yaml';

  export default {
    props: {
      profile: {
        type: Object,
        required: true
      },
      getContent: {
        type: Function,
        required: true
      },
      putContent: {
        type: Function,
        default: null,
        required: false
      },
      pullData: {
        type: Function,
        required: true
      }
    },

    data() {
      return {
        inputValue: '',
        guid: null,

        imports: [],
        rawData: null,
        dataSlices: {}
      };
    },


    methods: {
      async getMockData() {   // WIP
        const { data } = await this.getContent('mock/mock_arch.yaml');
        console.log(data);
        const yamledData = yaml.stringify(data);
        return yamledData;
      },

      // onStep1() {
      //   this.getCookies();
      // },
      // onStep2() {
      //   this.getMetaIntegrationData(this.inputValue);
      //   this.guid = this.inputValue;
      //   this.inputValue = '';
      // },
      onStep3() {
        this.profile.components.forEach(({ source, id }) => {
          const fileName = `${id}.yaml`;
          this.imports.push(fileName);

          this.pullDataFromContext(source, this.testData).then(res => {
            this.dataSlices[fileName] = res;
          });
        });
      },
      onStep4() {
        // Сохранение сырого файла
        const yaml = yaml.stringify(this.rawData);
        this.putContent(`${this.guid}.yaml`, yaml);
        // Сохранение слайсов
        for (let key in this.dataSlices) {
          const path = key;
          const slice = this.dataSlices[key];
          const yaml = yaml.stringify(slice);
          this.putContent(path, yaml);
        }
        // Обновить файл с испортами
        this.updateImport();
      },
      // no-cors GET-запрос на META в результате получает куки user_id и session_id 
      getCookies() {
        fetch('https://meta.sberbank.ru', {
          mode: 'no-cors'
        });
      },
      // запрос к papi за архитектурой полученной с МЕТА
      onGetData() {
        window.$PAPI.getMetaIntegrationData(`${this.profile.url}/yaml?guid=${this.inputValue}`)
          .then(res => this.rawData = res);
      },
      // Получить слайс из сырых данных полученных из МЕТА
      pullDataFromContext(source, context) {
        return this.pullData(source, this.profile, this.params, context);
      },
      // Добавляет новые импорты в root.yaml
      async updateImport(importList) {
        const { data } = await this.getContent('root.yaml');
        const newImportList = [...data.imports, ...importList];
        const uniqImports = new Set(newImportList);
        data.imports = [...uniqImports];
        const newRootData = yaml.stringify(data);
        this.putContent('root.yaml', newRootData);
      }
    }


  };
</script>

<style scoped>
.wrapper {
  padding: 8px 16px;

  display: flex;
  flex-direction: column;
  gap: 16px;
}

.step {
  border: 1px solid rgb(120, 118, 118);
  padding: 8px;
}
</style>
