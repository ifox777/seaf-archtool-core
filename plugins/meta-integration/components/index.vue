<template>
  <div class="wrapper">
    <div class="step step_1">
      <h3>STEP 1: Получить куки из META в браузер</h3>
      <a href="https://meta.sberbank.ru">Ссылка на META</a>
    </div>

    <div class="step step_2">
      <h3>STEP 2: Инициализация запроса архитектуры</h3>
      <v-text-field v-model="inputValue" label="GUID" />
      <v-btn v-on:click="onGetData">Запросить данные</v-btn>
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
        imports: []
      };
    },

    methods: {
      async getMockYamlData() {   // WIP
        const { data } = await this.getContent('mock/mock_arch.yaml');

        this.guid = this.inputValue;
        this.inputValue = '';

        const yamledData = yaml.stringify(data);
        return yamledData;
      },

      // запрос к papi за архитектурой полученной с МЕТА - WIP
      onGetData() {
        // window.$PAPI.getMetaIntegrationData(`${this.profile.url}/yaml?guid=${this.inputValue}`)
        //   .then(res => this.rawData = res);

        this.getMockYamlData()
          .then(rawYaml => {
            this.imports.push(`${this.guid}.yaml`);
            this.putContent(`${this.guid}.yaml`, rawYaml);
            return rawYaml;
          })
          .then(rawYaml => {
            const rawData = yaml.parse(rawYaml);

            this.profile.components.forEach(({ source, id }) => {
              const fileName = `${id}.yaml`;
              this.imports.push(fileName);

              this.pullDataFromContext(source, rawData).then(res => {
                const yamledData = yaml.stringify({ [id]: res });
                this.putContent(fileName, yamledData);
              });

            });
            this.updateImport(this.imports);
          });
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
