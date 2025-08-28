/*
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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2024
*/

export const SELECT_ROW_WIDTH = '45px';

export const HEADER_TYPES = [
  'text',
  'select',
  'multiple-select',
  'checkbox',
  'link',
  'fn',
  'upload'
];

export const DEFAULT_HEADER_ITEM_OPTIONS = {
  optionsListSize: 16,
  type: 'text',
  width: 'auto'
};

// export const FILTER_EMPTY_VALUE = Symbol('empty');
// export const FILTER_EMPTY_VALUE = '__$$empty$$__';

export const FILTRATION_MODES = {
  empty: 'empty',
  notEmpty: 'notEmpty',
  correspondsPartially: 'correspondsPartially',
  correspondsFully: 'correspondsFully'
};

export const FILTRATION_MODES_NAMES = {
  [FILTRATION_MODES.empty]: 'Только незаполненные',
  [FILTRATION_MODES.notEmpty]: 'Только заполненные',
  [FILTRATION_MODES.correspondsPartially]: 'Частичное соответсвие',
  [FILTRATION_MODES.correspondsFully]: 'Полное соответсвие'
};

export const HEADER_TYPES_FILTRATION_MODES = {
  text: {
    availableValues: Object.values(FILTRATION_MODES),
    default: FILTRATION_MODES.correspondsPartially
  },
  select: {
    availableValues: Object.values(FILTRATION_MODES),
    default: FILTRATION_MODES.correspondsFully
  },
  'multiple-select': {
    availableValues: Object.values(FILTRATION_MODES),
    default: FILTRATION_MODES.correspondsPartially
  },
  checkbox: {
    availableValues: [FILTRATION_MODES.correspondsFully],
    default: FILTRATION_MODES.correspondsFully
  },
  link: {
    availableValues: Object.values(FILTRATION_MODES).filter(
      (value) => value !== FILTRATION_MODES.correspondsFully
    ),
    default: FILTRATION_MODES.correspondsPartially
  },
  fn: {
    availableValues: Object.values(FILTRATION_MODES),
    default: FILTRATION_MODES.correspondsPartially
  },
  upload: {
    availableValues: Object.values(FILTRATION_MODES),
    default: FILTRATION_MODES.correspondsPartially
  }
};
