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
        Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025

      Contributors:
        Sergeev Viktor <sergeevviktor017@gmail.com>, Sber - 2025
 */

/**
 * Метод выводит в лог последовательность отрисованных компонентов, по сути дерево вложенности относительно переданного компонента
 * @param positionName - место откуда вызывается метод, какая-то пометка, чтобы отличать записи в логе, контекст
 * @param comp - сам компонент, который сейчас отрисовывается
 */
// eslint-disable-next-line no-unused-vars
export const logComponentTree = (positionName: string, comp: any) => {
  return;
  // TODO: вернуть лог с уровнем дебаг после доработки ERA-1219 пока сделаю просто return и надо убрать eslint-disable
  // const path = [];
  // let current = comp;
  // while (current) {
  //   path.unshift(current.$options.name + ':' + current._uid || 'anonymous');
  //   current = current.$parent;
  // }
  // console.log(name, ': ', path.join(' -> '));
};
