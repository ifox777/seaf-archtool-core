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
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
*/

// import { FILTER_EMPTY_VALUE } from './const';
import { createInvalidOptionListError } from './tableDataValidate';
import { FILTRATION_MODES } from './const';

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

export function formatHeaderSelectorOptionList(optionList, headerID) {
  let formatedOptions;
  if (Array.isArray(optionList)) {
    formatedOptions = optionList
      .filter(({ value }) => typeof value === 'boolean' ? true : Boolean(value))
      .map((item) => (item.text ? item : { ...item, text: item.value }));
  } else if (optionList && typeof optionList === 'object') {
    formatedOptions = {};

    for (let key in optionList) {
      if (Array.isArray(optionList[key])) {
        formatedOptions[key] = formatHeaderSelectorOptionList(optionList[key]);
      } else {
        createInvalidOptionListError(headerID);
      }
    }
  } else {
    createInvalidOptionListError(headerID);
  }

  return formatedOptions;
}

export function filterValuesByOptions(value, options) {
  const getValuesProps = (list) => list.map(({ value }) => value);

  const optionValues = Array.isArray(options)
    ? getValuesProps(options)
    : Object.values(options).reduce(
        (acc, value) => acc.concat(getValuesProps(value)),
        []
      );

  if (typeof value === 'string' || typeof value === 'boolean') {
    return optionValues.includes(value) ? value : null;
  } else if (Array.isArray(value)) {
    return value.filter((item) => optionValues.includes(item));
  }
  return null;
}

export function checkIsValueEmpty(value) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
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

// eslint-disable-next-line no-unused-vars
// export const getFilteredTableData = (items, filters, headers) => {
//   return items;
//   // eslint-disable-next-line no-unused-vars
//   // return items.filter(([_rowID, row]) => {
//   //   for (let i = 0; i < headers.length; i++) {
//   //     const { headerID, type } = headers[i];

//   //     const filterValue = filters[headerID];
//   //     const currentValue = row[headerID];

//   //     if (checkIsValueEmpty(filterValue)) {
//   //       continue;
//   //     } 
       
//   //     if (filterValue === FILTER_EMPTY_VALUE || (
//   //       Array.isArray(filterValue) && filterValue.includes(FILTER_EMPTY_VALUE)
//   //     )) {
//   //       if(checkIsValueEmpty(currentValue)) {
//   //         continue;
//   //       } else {
//   //         return false;
//   //       }
//   //     } 

//   //     let isPassed;
//   //     if (type === 'select') {
//   //       isPassed = filterValue === currentValue;
//   //     } else if (type === 'multiple-select') {
//   //       isPassed = filterValue.every((current) =>
//   //         currentValue.includes(current)
//   //       );
//   //     } else if (type === 'checkbox') {
//   //       isPassed = filterValue === currentValue;
//   //     } else if (type === 'link') {
//   //       const valueList = currentValue.map(({ text, href }) => text ?? href);
//   //       isPassed = valueList.some((valueItem) =>
//   //         checkString(valueItem, filterValue)
//   //       );
//   //     } else if (
//   //       checkIsStringOrNumber(currentValue) &&
//   //       checkIsStringOrNumber(filterValue)
//   //     ) {
//   //       isPassed = checkString(currentValue, filterValue);
//   //     }

//   //     if (!isPassed) {
//   //       return false;
//   //     }
//   //   }

//   //   return true;
//   // });
// };

// const checkString = (currentValue, filterValue) => {
//   const lowerCaseValue =
//     typeof currentValue === 'string'
//       ? currentValue.toLowerCase()
//       : String(currentValue);

//   const lowerCaseFilterValue =
//     typeof filterValue === 'string'
//       ? filterValue.toLowerCase()
//       : String(filterValue);

//   return lowerCaseValue.includes(lowerCaseFilterValue);
// };

// const checkIsStringOrNumber = (value) => {
//   return typeof value === 'string' || typeof value === 'number';
// };


export const getFilteredTableData = (items, filters, headers) => {
  // eslint-disable-next-line no-unused-vars
  return items.filter(([_rowID, row]) => {
    for (let i = 0; i < headers.length; i++) {
      const { headerID, filterable, type } = headers[i];

      const filter = filters[headerID];
      if (!filter || !filterable) continue;

      const currentValue = row[headerID];
      const { value: filterValue, filtrationMode } = filter;

      if (filtrationMode === FILTRATION_MODES.empty) {
        if (checkIsValueEmpty(currentValue)) {
          continue;
        } else {
          return false;
        }
      } else if (filtrationMode === FILTRATION_MODES.notEmpty) {
        if (checkIsValueEmpty(currentValue)) {
          return false;
        } else {
          continue;
        }
      } else if (checkIsValueEmpty(currentValue)) {
        return false;
      } else if (checkIsValueEmpty(filter?.value)) {
        continue;
      } else if (filtrationMode === FILTRATION_MODES.correspondsPartially) {
        if (type === 'multiple-select') {
          if (filterValue.every((current) => currentValue.includes(current))) {
            continue;
          } else {
            return false;
          }
        }

        let value = currentValue;
        if (type === 'link') {
          value = currentValue
            .map(({ text, href }) => text ?? href)
            .join(' ')
            .trim();
        }

        if (`${value}`.toLowerCase().includes(`${filterValue}`.toLowerCase())) {
          continue;
        } else {
          return false;
        }
      } else if (filtrationMode === FILTRATION_MODES.correspondsFully) {
        if (type === 'multiple-select') {
          if (
            filterValue.length === currentValue.length &&
            filterValue.every((current) => currentValue.includes(current))
          ) {
            continue;
          } else {
            return false;
          }
        } else if (type === 'checkbox') {
          return filterValue === currentValue;
        } else {
          return (
            `${filterValue}`.toLocaleLowerCase() ===
            `${currentValue}`.toLocaleLowerCase()
          );
        }
      } else if (filtrationMode === FILTRATION_MODES.regExp) {
        if(type !== 'text') continue;
        try {
          if(checkByRegExp(currentValue, filterValue)) {
            continue;
          } else {
            return false;
          }
        } catch(e) {
          continue;
        }
      } else if (filtrationMode === FILTRATION_MODES.oneOfMany) {
        if(currentValue.some(el => filterValue.includes(el))) {
          continue;
        } else {
          return false;
        }
      }
    }
    return true;
  });
};
