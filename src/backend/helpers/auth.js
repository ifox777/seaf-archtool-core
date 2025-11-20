/*
  Copyright (C) 2025 Sber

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
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber

  Contributors:
      Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
*/

import {findAnyY, JUST_ENABLE_AUTH_VALUE} from '@back/helpers/env.mjs';

/**
 * Вычисляем включить ли авторизацию, на основе параметров, который включают ролевую модель любого варианта,
 * в том числе и просто авторизацию без ролевой модели.
 *
 * Среди всех параметров отвечающих за ролевую модель ищем хотя бы 1 'Y' и его возвращаем, иначе 'N'
 * @type {string|string} - 'Y' или 'N' в том регистре, в котором нашли
 */
export const authEnabledValue = findAnyY([
    global.$roles.MODE,
    JUST_ENABLE_AUTH_VALUE
]);

/**
 * На основе authEnabledValue возвращаем true/false включена ли авторизация
 */
export const isAuthNeeded = authEnabledValue.toUpperCase() === 'Y';
