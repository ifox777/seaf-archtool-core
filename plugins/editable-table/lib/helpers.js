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

export function deepMerge(target, source) {
  for (let key in source) {
    const value = source[key];

    if (typeof value === 'object' && !Array.isArray(value)) {
      if (typeof target[key] === 'undefined') {
        target[key] = {};
      }
      const deepTarget = target[key];
      deepMerge(deepTarget, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

export function mergeHeaders(targetList, sourceList) {
  if (!targetList || !sourceList) {
    return targetList ?? sourceList;
  }

  const HEADER_INDEX_MAP = {};
  targetList.forEach((header, index) => {
    HEADER_INDEX_MAP[header.value] = index;
  });

  sourceList.forEach((header) => {
    let index = HEADER_INDEX_MAP[header.value];

    if (index === undefined) {
      targetList.push(header);
    } else {
      deepMerge(targetList[index], header);
    }
  });

  return targetList;
}

export function formatHeaderOptions(optionList) {
  let formatedOptions;
  if(Array.isArray(optionList)) {
    formatedOptions = [];
    for (let i = 0; i < optionList.length; i++) {
      const { value, text } = optionList[i];
      if (!value) return null;
      formatedOptions.push({ value, text: text ?? value });
    }
  } else if(optionList && typeof optionList === 'object') {
    formatedOptions = {};

    for(let key in optionList) {
      if(Array.isArray(optionList[key])) {
        formatedOptions[key] = formatHeaderOptions(optionList[key]);
      } else {
        return null;
      }
    }
  } 
  return formatedOptions;
}

export function checkIsValueEmpty(value) {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function getMultipleRowSorter(sortList) {
  return (rowA, rowB) => {
    const a = rowA[1];
    const b = rowB[1];

    for (let { value, direction } of sortList) {
      if (checkIsValueEmpty(a[value])) {
        return direction === 'inc' ? -1 : 1;
      }

      if (checkIsValueEmpty(b[value])) {
        return direction === 'inc' ? 1 : -1;
      }

      const isArray = Array.isArray(a[value]);
      const isNumber = !isNaN(Number(a[value]));
      const isBoolean = typeof a[value] === 'boolean';

      let first;
      let second;
      if (isArray) {
        first = a[value].length;
        second = b[value].length;
      } else if (isNumber || isBoolean) {
        first = Number(a[value]);
        second = Number(b[value]);
      } else {
        first = a[value].toLowerCase();
        second = b[value].toLowerCase();
      }

      if (first < second) return direction === 'inc' ? -1 : 1;
      if (first > second) return direction === 'inc' ? 1 : -1;
    }
  };
}

export function checkRowIsPassedFiltering(rowObject, filteres, headers) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const [_, row] = rowObject;
  for (let i = 0; i < headers.length; i++) {
    const { headerID, type } = headers[i];

    const filterValue = filteres[headerID];
    const currentValue = row[headerID];

    if (checkIsValueEmpty(filterValue)) {
      continue;
    }

    if (checkIsValueEmpty(currentValue)) {
      return false;
    }

    let isPassed;
    switch (type) {
      case 'text':
        isPassed = currentValue
          .toLowerCase()
          .includes(filterValue.toLowerCase());
        break;
      case 'select':
        isPassed = filterValue === currentValue;
        break;
      case 'multiple-select':
        isPassed = filterValue.every((current) =>
          currentValue.includes(current)
        );
        break;
      case 'checkbox':
        isPassed = filterValue === String(currentValue);
        break;
    }

    if (!isPassed) {
      return false;
    }
  }

  return true;
}

export function getStylesToApply(value, styles) {
  if (checkIsValueEmpty(value)) {
    return '';
  }

  let result = {};
  for (let key in styles) {
    const currentStyles = styles[key];

    if (currentStyles.conditions) {
      for (let i = 0; i < currentStyles.conditions.length; i++) {
        const { condition_type, value: checkValue } =
          currentStyles.conditions[i];
        if (checkIsConditionPassed(condition_type, value, checkValue)) {
          result = { ...result, ...currentStyles };
          delete result.conditions;
          break;
        }
      }
    } else {
      result = { ...result, ...currentStyles };
    }
  }
  return result;
}

function checkIsConditionPassed(type, value, checkValue) {
  switch (type) {
    case 'equal':
      return checkIsEqual(value, checkValue);
    case 'includes':
      return Array.isArray(checkValue)
        ? checkIsArrayIncludesValue(value, checkValue)
        : checkIsStringIncludesValue(value, checkValue);
    case 'match':
      return checkByRegExp(value, checkValue);
    case '>':
      return Number(value) > Number(checkValue);
    case '>=':
      return Number(value) >= Number(checkValue);
    case '<':
      return Number(value) < Number(checkValue);
    case '<=':
      return Number(value) <= Number(checkValue);
  }
}

function checkIsEqual(value, checkValue) {
  return value === checkValue;
}

function checkIsStringIncludesValue(value, checkValue) {
  return value.includes(checkValue);
}

function checkIsArrayIncludesValue(value, checkValue) {
  return checkValue.includes(value);
}

function parseRegExp(str) {
  const [pattern, flags] = str.split('/').slice(1);
  return new RegExp(pattern, flags);
}
function checkByRegExp(value, regExp) {
  return value.match(parseRegExp(regExp)) !== null;
}
