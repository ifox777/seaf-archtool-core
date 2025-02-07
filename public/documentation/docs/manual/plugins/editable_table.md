# Редактируемая таблица

# Описание

| Значение            | Описание                             | Обязательное | Допустимые значения                       | Значение по умолчанию |
| ------------------- | ------------------------------------ | ------------ | ----------------------------------------- | --------------------- |
| type                | Тип документа                        | +            | editable-table                            |                       |
| page_size           | Количество строк на странице         |              | Положительные целые числа                 | 20                    |
| selection           | Отражение чекбоксов для выбора строк |              | false / true                              | false                 |
| filtration          | Глобальное отключение фильтров       |              | true / false                              | true                  |
| direction           | Направление таблицы                  |              | ltr (left to right) / ttb (top to bottom) | ltr                   |
| [headers](#headers) | Массив заголовков                    | +            |                                           |                       |
| [format](#format)   | Форматирование данных при сохранении |              |                                           |                       |
| source              | JSONata запрос                       | +            |                                           |                       |

## format

| Значение | Описание               | Обязательное | Допустимые значения                 |
| -------- | ---------------------- | ------------ | ----------------------------------- |
| path     | Пусть к файлу          | +            |                                     |
| entities | Массив идентификаторов | +            | Существующий идентификатор сущности |
| source   | JSONata запрос         | +            |                                     |

Пример заполнения описан в п. "Пример: Мутация данных перед сохранением"

## headers

| Значение            | Описание                                               | Обязательное | Допустимые значения                                    | Значение по умолчанию      |
| ------------------- | ------------------------------------------------------ | ------------ | ------------------------------------------------------ | -------------------------- |
| value               | Идентификатор поля для вывода в колонке                | +            |                                                        |                            |
| text                | Отображаемый заголовок                                 |              |                                                        | value (идентификатор поля) |
| width               | Ширина колонки (px) (100px, 200px, ...)                | +/-          |                                                        |                            |
| filterable          | Позволяет отключить фильтрацию                         |              | true / false                                           | true                       |
| sortable            | Позволяет запретить сортировку                         |              | true / false                                           | true                       |
| [type](#type)       | Тип ячеек для указанной колонки                        |              | text / select / multiple-select / checkbox / link / fn | text                       |
| [pinned](#pinned)   | Закрепить колонку при горизонтальном скроле            |              | true / false                                           | false                      |
| style               | Позволяет установить css-inline стили для колонки      |              |                                                        |                            |
| styles              | Позволяет установить css-inline и применить по условию |              |                                                        |                            |
| [options](#options) | Опции для типа "select" и "multiple-select"            | +/-          |                                                        |                            |
| editable            | Возможность редактирования ячеек                       |              | true / false                                           | false                      |
| [save](#save)       | Опции сохранения данных из колонки                     |              |                                                        |                            |

### type

| Имя                                 | Описание                              | Дополнительные поля          |
| ----------------------------------- | ------------------------------------- | ---------------------------- |
| [text](#text)                       | Текстовое поле                        |                              |
| [select](#select)                   | Поле с одиночным выбором значения     | Трубуется значение "options" |
| [multiple-select](#multiple-select) | Поле с множественным выбором значения | Трубуется значение "options" |
| [checkbox](#checkbox)               | Чекбокс                               |                              |
| [link](#link)                       | Ссылка                                |                              |
| [fn](#fn)                           | Вычисляемое значение                  |                              |

#### text

Строка или другое приводимое значение

#### select

Строка или другое приводимое значение

В `options` ожидает массив объектов, с обязательным полем `value` (идентфикатор) и опциональным `text` (значение отражаемое в таблице).

Пример:

```JSON
[
  {"value": "red", "text": "красный"},
  {"value": "green", "text": "зеленый"},
  {"value": "blue"}
]
```

#### multiple-select

Массив строк или других приводимых значений.

В `options` ожидает массив объектов, с обязательным полем `value` (идентфикатор) и опциональным `text` (значение отражаемое в таблице).

Пример:

```JSON
[
  {"value": "red", "text": "красный"},
  {"value": "green", "text": "зеленый"},
  {"value": "blue"}
]
```

#### checkbox

Булевое значение

#### link

1. Текст:

`https://www.google.ru/`

2. Объект:

```JSON
  {
    "href": "/architect/components/system.auth",
    "text": "Авторизация"
  }
```

3. Массив объектов:

```JSON
  [
      {
          "href": "https://www.google.ru/",
          "text": "google"
      },
      {
          "href": "/docs/example",
          "text": "Пример документа"
      }
  ]
```

#### fn

Ожидает JSONata выражение. Ячейка является НЕ редактируемым, значение вычисляется по переданному выражению.

Пример выражения:

```
  (
      $sum := $number(row.'column_1') + $number(row.'column_2');
      $sum * multiplication.num
  )
```

Параметром (`$`) для JSONata выражения является объект с обязательным полем `row` и другими указанными в таблице origin

Зарезервированное имя `row` является дополнительным origin-значением. Содержит данные из текущей строки.
`multiplication` - origin описанный в таблице

### pinned

При "pinned: true" необходимо явно установить значение `width`

### save

| Значение | Описание                                                                                           | Обязательное |
| -------- | -------------------------------------------------------------------------------------------------- | ------------ |
| path     | Путь к файлу для сохранения. при указании одинаковых значений в разных колонках - данные смержатся | +            |
| entity   | Идентификатор (ключ) под которым будет осуществлено сохранение в файл                              | +            |

# Пример заполнения

```yaml
docs:
  dochub.editable-table.base:
    type: editable-table
    # type - Тип документа

    origin:
      # Может быть использовано любое JSONata выражение для получение данных из архитектурного озера
      # Для ознакомления с ожидаемой структурой данных выражение возращает готовые данные
      body: >
        ({
          "row_1": {
            "ID": 1,
            "name": "Иванов Иван Иванович",
            "age": 10,
            "ice_cream": "vanilla",
            "smile": true,
            "color": ["blue", "white"],
            "link": {
              "href": "/",
              "text": "Home"
            }
          },
          "row_2": {
            "ID": 2,
            "name": "Семенов Семен Семенович",
            "age": 20,
            "smile": false,
            "color": ["red"],
            "link": [
              {
                "href": "https://www.google.ru/",
                "text": "Google"
              },
              {
                "href": "https://ya.ru/",
                "text": "Яндекс"
              }
            ]
          },
          "row_3": {
            "ID": 3,
            "name": "Петров Петр Петрович",
            "age": 80,
            "ice_cream": "chocolate",
            "smile": true
          },
          "row_4": {
            "ID": 4,
            "name": "Александров Александр Александрович",
            "age": 30,
            "color": ["green"],
            "link": "https://www.google.ru/"
          }
        })
      color_options: >
        ([
          {"value": "red", "text": "Красный"},
          {"value": "green", "text": "Зеленый"},
          {"value": "blue", "text": "Синий"},
          {"value": "white", "text": "Белый"}
        ])

    page_size: 5
    # page_size - Количество строк на странице
    # Дефолтное значение:  20
    # Допустимые значения: положительные целый числа
    selection: false
    # selection - Отражение чекбоксов для выбора строк
    # Дефолтное значение:  false
    # Допустимые значения: false / true
    filtration: false
    # filtration - Флаг позволяющий глобально отключить отображение фильтров в каждой колонке
    # Дефолтное значение:  true
    # Допустимые значения: true / false
    direction: ltr
    # direction - Направление таблицы
    # Дефолтное значение:  ltr
    # Допустимые значения: ltr (left to right) / ttb (top to bottom)

    headers:
      # headers - Массив заголовков
      # Обязательное

      - value: ID
        # value - Идентификатор поля для вывода в колонке
        # Обязательное
        width: 100px
        # width - Ширина колонки (px)
        # Обязательное значение при указании "pinned: true"
        filterable: false
        # filterable - Флаг, позволяет отключить фильтрацию в колонке
        # Дефолтное значение:  true
        # Допустимые значения: true / false
        sortable: false
        # sortable - Флаг позволяет запретить сортировку по колонке
        # Дефолтное значение:  true
        # Допустимые значения: true / false
        type: text
        # type - Тип вывода ячеек для указанной колонки
        # Дефолтное значение:  text
        # Допустимые значения: text / select / multiple-select / checkbox / link / fn

      - value: name
        text: Имя
        # text - Отображаемый заголовок
        # Дефолтное значение: подставляется из значения value
        pinned: true
        # pinned - Позволяет закрепить колонку при горизонтальном скроле
        # Дефолтное значение:  false
        # Допустимые значения: true / false
        # При "pinned: true" необходимо явно установить значение для "width"
        width: 250px
        style:
          # style - Позволяет установить css-inline стили для колонки
          # Допустимые значения: допустимые css-inline в camelCase нотации
          fontWeight: 800 # Пример (насыщенность шрифта)
          fontStyle: italic # Пример (стиль шрифта)

        styles:
          # styles - Позволяет указать как дефолтные так и css-inline стили применяемые по условию (conditions).
          # Важно: Перечисляется в порядке увеличения приоритета (при установки одинаковых стилей, первое будет перетерто послудующим)
          gray-background-for-ivan-and-petr:
            # Наименование группы css-правил (любой текст в качестве имени)
            backgroundColor: gray # Пример css-inline (цвет фона)
            conditions:
              # conditions - условия для применения стиля (массив)
              # При отсутсвии условия группа css-правил применяется по дефолту
              - condition_type: equal
                # condition_type - Тип условия
                # Допустимые значения:
                # equal - сравнение
                # includes - проверка наличия подстроки
                # match - регулярное выражения
                # '>'   - Больше (Обязательно в ковычках)
                # '>='  - Больше или равно (Обязательно в ковычках)
                # '<'   - Меньше (Обязательно в ковычках)
                # '<='  - Меньше или равно (Обязательно в ковычках)
                value: Петров Петр Петрович
                # value - Значение условия (текст, число, regExp)
              - condition_type: includes
                value: Иванович

      - value: age
        text: Возраст
        width: 100px
        styles:
          adult:
            backgroundColor: blue
            color: white
          old:
            backgroundColor: green
            conditions:
              - condition_type: ">"
                value: 70
          child:
            backgroundColor: orange
            conditions:
              - condition_type: "<"
                value: 18

      - value: ice_cream
        text: Любимое мороженное
        width: 200px
        type: select

        options:
          # options - опции для типа "select" и "multiple-select"
          # Обязательное для "select" и "multiple-select"
          # Допустимые значения: массив объектов, с обязательным полем `value` (идентфикатор) и опциональным `text` (значение отражаемое в таблице)
          # Допустимые значения: так же значением может быть JSONata выражение (или origin), выполненеи которого вернет аналогичную структуру
          - value: vanilla
            text: ванильное
          - value: chocolate
            text: шоколадное

        styles:
          chocolate:
            backgroundColor: chocolate
            conditions:
              - condition_type: equal
                value: chocolate
          vanilla:
            backgroundColor: pink
            conditions:
              - condition_type: equal
                value: vanilla

      - value: color
        text: Цвет
        width: 200px
        type: multiple-select
        options: >
          (color_options)

      - value: smile
        text: Улыбнулся
        width: 150px
        type: checkbox

      - value: link
        width: 150px
        text: Ссылки
        type: link
        # Допустимые значения для ссылок:
        # 1. Текст:
        #   https://www.google.ru/
        # 2. Объект:
        #   {
        #     "href": "/architect/components/system.auth",
        #     "text": "Авторизация"
        #   }
        # 3. Массив объектов:
        #   [
        #       {
        #           "href": "https://www.google.ru/",
        #           "text": "google"
        #       },
        #       {
        #           "href": "/docs/example",
        #           "text": "Пример документа"
        #       }
        #   ]

    # Результатом выполнения выражения в source ожидается объект с обязательным полем body и опциональным headers
    # См. origin/body
    source: >
      (
        {"body": body}
      )
```

## Результат

![Предопределенная таблица](@document/dochub.editable-table.base)

# Редактируемые поля

Редактируемые значения в таблице устанавливаются при помощи флага **editable** и опций **save** в **headers**

```yaml
---
headers:
  - value: name
    text: Имя
    editable: true
    # editable - Возможность редактирования
    # Дефолтное значение:  true
    # Допустимые значения: true / false
    # При "editable: true" так же необходимо заполнить опции для сохранения (save)
    save:
      # save - опции для сохранения данных из данной колонки
      path: favorite.yaml
      # path - путь к файлу для сохранения
      # Важно: при указании одинаковых значений в разных колонках - данные смержатся
      entity: favorite-ice-cream.yaml
      # entity - Идентификатор (ключ) под которым будет осуществлено сохранение в файл

  - value: smile
    text: Улыбнулся
    width: 100px
    type: checkbox
    editable: true
    save:
      path: favorite.yaml
      entity: favorite-ice-cream.yaml
---
```

**Важно: При сохранении будет создан файл `favorite-ice-cream.yaml`. Если файл уже существует - он будет перезаписан, а все коментарии - удалены.**

# Мутация заголовков в source

В качестве входных данных таблица (поле `source`) ожидает объект c полями.
Такая структура позволяет динамически описывать, использовать JSONata-выражения для построения и параметризовать значения для заголовков.

| ключ    | обязательное | описание                                                                              |
| ------- | ------------ | ------------------------------------------------------------------------------------- |
| body    | да           | Содержит данные для построения таблицы                                                |
| headers | нет          | Содержит данные для заголовков. Значение мержится с заголовками, описанными в таблице |

## Описание:

```yaml
dochub.editable-table.example-1:
  type: editable-table
  filtration: false
  headers:
    - value: column_1
      text: Колонка 1
      width: 150px
    - value: column_2
      text: Колонка 2
      width: 150px
      style:
        color: red
  source: >
    ( 
      $headers := [
        {
          "value": "column_2",
          "style": {
            "backgroundColor": "gray"
          }
        },
        { "value": "column_3", "width": "250px", "text": "Новая колонка" }
      ];

      $body := {
        "row_1": {"column_1": "11", "column_2": "12", "column_3": "13"},
        "row_2": {"column_1": "21", "column_2": "22", "column_3": "23"}
      };
      
      {
        "headers": $headers,
        "body": $body
      }
    )
```

## Результат

В результате была изменена колонка **column_2** и добавлена новая колонка **column_3**

![Предопределенная таблица](@document/dochub.editable-table.example-1)

# Пример: Вычисляемые значения

```yaml
docs:
  editable-table.calculating-cells:
    type: editable-table
    filtration: false

    origin:
      body: >
        (
            {
                "row_1": {
                  "column_1": 1,
                  "column_2": 2
                },
                "row_2": {
                  "column_1": 10,
                  "column_2": 20
                },
                "row_3": {
                  "column_1": 100,
                  "column_2": 200
                }
            };
        )
      multiplication: >
        (
            { "num": 3 }
        )

    headers:
      - value: column_1
        width: 150px

      - value: column_2
        width: 150px
        editable: true
        save:
          path: calculations.yaml
          entity: calculations

      - value: column_3
        width: 150px
        type: fn
        save:
          path: calculations.yaml
          entity: calculations

        fn: >
          (
              $sum := $number(row.'column_1') + $number(row.'column_2');
              $sum * multiplication.num
          )

        # В примере - сумируются значения полученные из row
        # далее полученное значение умножается на значение полученное из origin multiplication

        # Зарезервированное имя `row` является дополнительным origin-значением. Содержит данные из текущей строки

        # Параметром для JSONata выражения является объект с обязательным полем `row` и другими указанными в таблице origin
        # {
        #   row: {
        #          "column-id_1": ...,
        #          "column-id_2": ...,
        #   },
        #   multiplication: { "num": 3 },
        #   body: { ... },
        # }

    source: >
      (
          { "body": body }
      )
```

# Пример: Мутация данных перед сохранением

```yaml
docs:
  editable-table.saving:
    type: editable-table
    filtration: false

    format:
      - path: output-example-3.yaml
        entities:
          - transformedData
        source: >
          (
            transformedData.* ~> | * | {"price": **.price * 2} |;
          )
        # Производит изменение данных сохраняемых по пути "output-example-3.yaml" под идентификатор(-ом/-ами) "transformedData"
        # Перед изменением и сохранением данных осуществлятся загрузка данных по указанному пути:
        # Из файла "output-example-3.yaml" по ключу "transformedData"
        # Параметром для JSONata выражения является объект с данными указанными в таблице (origin) и указанным идентификатором (entity)
        # Параметры для текущего примера:
        #   $ = {
        #         transformedData: {...},    # Слайс данных из таблицы (entity: transformedData)
        #         body: {...},               # origin: multiplication
        #         multiplication: {...}      # origin: body
        #       }

    origin:
      multiplication: >
        (
            { "num": 3 }
        )
      body: >
        (
            {
                "row_1": {
                  "fruit": "Бананы",
                  "count": 2,
                  "price": 120
                },
                "row_2": {
                  "fruit": "Апельсины",
                  "count": 20,
                  "price": 170
                }
            };
        )
    headers:
      - value: fruit
        text: Фрукт
        width: 150px
        editable: true
        save:
          path: output-example-3.yaml
          entity: originData

      - value: count
        text: Количество
        width: 150px
        editable: true
        save:
          path: output-example-3.yaml
          entity: originData

      - value: price
        text: Цена
        width: 150px
        editable: true
        save:
          path: output-example-3.yaml
          entity: transformedData

    source: >
      (
          { "body": body }
      )
```
