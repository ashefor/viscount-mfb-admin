/**
* Copyright (c) 2024 Princeps Credit Systems Limited
*
* This code is the property of Princeps Credit Systems Limited. Unauthorized copying,
* sharing, or use of this code, via any medium, is strictly prohibited
* without express permission from Princeps Credit Systems Limited.
*
* @author     Michael Ashefor
* @license    Proprietary
* @version    1.0.0
* @link       https://www.princepscreditsystemslimited.com
*/


import { isObject, isArray, empty } from "./check-types";
import { DynamicObjectType } from "./types";

/**
 * Counts all elements in an array, or something in an object.
 * @param {array|Countable} value — The array or the object.
 * @param {number} $mode [optional] If the optional mode parameter is set to COUNT_RECURSIVE (or 1), count will recursively count the array. This is particularly useful for counting all the elements of a multidimensional array. count does not detect infinite recursion.
 * @returns {number} the number of elements in var, which is typically an array, since anything else will have one element.
 * If var is not an array or an object with implemented Countable interface, 1 will be returned. There is one exception, if var is null, 0 will be returned.
 * Caution: count may return 0 for a variable that isn't set, but it may also return 0 for a variable that has been initialized with an empty array. Use isset to test if a variable is set.
 * count( any array_or_countable [, int $mode = COUNT_NORMAL ]): int
 *
 * @param {*} value
 */
export const count = (value: DynamicObjectType): number => {
  if (!value) return 0;
  if (typeof value === "string" || Array.isArray(value)) {
    return value.length;
  }
  if (typeof value === "object") {
    return Object.keys(value).length;
  }
  return 0;
};

/**
 * Helper function to check if a needle/string/value is an element of an array
 * Usage examples:
 *   example 1: inArray('van', ['Kevin', 'van', 'Zonneveld'])
 *   returns 1: true
 *   example 2: inArray('vlado', {0: 'Kevin', vlado: 'van', 1: 'Zonneveld'})
 *   returns 2: false
 *   example 3: inArray(1, ['1', '2', '3'])
 *   example 3: inArray(1, ['1', '2', '3'], false)
 *   returns 3: true
 *   returns 3: true
 *   example 4: inArray(1, ['1', '2', '3'], true)
 *   returns 4: false
 * @param needle
 * @param haystack
 * @param argStrict
 * @returns {boolean}
 */
export let inArray = (
  needle: DynamicObjectType,
  haystack: DynamicObjectType,
  argStrict = false
): boolean => {
  let key = "";
  const strict = !!argStrict;
  if (strict) {
    for (key in haystack) {
      if (haystack[key] === needle) {
        return true;
      }
    }
  } else {
    for (key in haystack) {
      if (haystack[key] == needle) {
        return true;
      }
    }
  }
  return false;
};

/**
 * Reindex a result set/array by a given key
 * @param {array} array Array to be searched
 * @param {string} key Field to search
 * Useful for taking database result sets and indexing them by id or unique_hash
 *
 */
export const reIndex = (array: Array<DynamicObjectType>, key: string = "id") => {
  let indexedArray: DynamicObjectType = {};
  if (isArray(array) && !empty(array)) {
    for (let item of array) {
      if (isObject(item) && item.hasOwnProperty(key)) {
        indexedArray[item[key]] = item;
      }
    }
  }
  return indexedArray;
};

/**
 * Computes the difference of arrays
 * @param {array} value
 * @param {array} options
 * @return {array} an array containing all the entries from value that are not present in any of the other arrays (options).
 */
export const arrayDifference = (value: Array<unknown> = [], options: Array<unknown> = []): Array<unknown> => {
  return value.filter((v) => !options.includes(v));
};

/**
 * Computes the difference of two objects
 * @param {object} object1
 * @param {object} object2
 * @returns {object} an object containing all the entries from object1 that are not present in object2
 */

export const objectDifference = (object1: DynamicObjectType, object2: DynamicObjectType) => {
  let difference: DynamicObjectType = {};

  // for (let key in obj1) {
  //   if (obj1.hasOwnProperty(key)) {
  //     if (!obj2.hasOwnProperty(key)) {
  //       diff[key] = obj1[key]; // Property exists in obj1 but not in obj2
  //     } else if (obj1[key] !== obj2[key]) {
  //       diff[key] = obj1[key]; // Property value is different in obj1
  //     }
  //   }
  // }

  for (let key in object1) {
    if (object1.hasOwnProperty(key) && !object2.hasOwnProperty(key)) {
      difference[key] = object2[key]; // Property exists in object2 but not in obj1
    }
  }

  return difference;
}

