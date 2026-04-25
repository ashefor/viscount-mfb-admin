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


import { empty, isString, isNumber } from "./check-types";

/**
 * Get the integer value of a variable
 * @param {*} value The scalar value being converted to an integer
 * @param {number} base [optional] The base for the conversion
 * @returns {number} The integer value of var on success, or 0 on failure. Empty arrays and objects return 0, non-empty arrays and objects return 1.
 * Strings will most likely return 0 although this depends on the leftmost characters of the string. The common rules of integer casting apply.
 */
export const integerValue = (value: string | number, base = 10) => {
  try {
    if (isString(value) || isNumber(value)) {
      value = parseInt(value as string, base);
      if (isNaN(value)) return 0;
    } else if (!empty(value)) {
      value = 1;
    } else value = 0;

    return value;
  } catch (e) {
    return 0;
  }
};
/**
 * Get the Floating value of a variable
 * @param {*} value The scalar value being converted to an integer
 * @returns {number} The integer value of var on success, or 0 on failure. Empty arrays and objects return 0, non-empty arrays and objects return 1.
 * Strings will most likely return 0 although this depends on the leftmost characters of the string. The common rules of integer casting apply.
 */
export const getFloatValue = (value: string | number) => {
  try {
    if (isString(value) || isNumber(value)) {
      value = parseFloat(value as string);
      if (isNaN(value)) return 0;
    } else if (!empty(value)) {
      value = 1;
    } else value = 0;

    return value;
  } catch (e) {
    return 0;
  }
};

/*** Function to format Numbers decimals, etc,  ****/
export const numberFormat = (
  number: string,
  decimals: number,
  decimal_point?: string,
  thousands_separator?: string
) => {
  // Strip all characters but numerical ones.
  number = (number + "").replace(/[^0-9+\-Ee.]/g, "");
  let newNumber = !isFinite(+number) ? 0 : +number,
    precision = !isFinite(+decimals) ? 0 : Math.abs(decimals),
    sep = typeof thousands_separator === "undefined" ? "," : thousands_separator,
    decimal = typeof decimal_point === "undefined" ? "." : decimal_point,
    toFixedFix = function (n: any, prec: any) {
      var k = Math.pow(10, prec);
      return "" + Math.round(n * k) / k;
    };
  // Fix for IE parseFloat(0.55).toFixed(0) = 0;
  const arrayAsString = (precision ? toFixedFix(newNumber, precision) : "" + Math.round(newNumber)).split(".");
  if (arrayAsString[0].length > 3) {
    arrayAsString[0] = arrayAsString[0].replace(/\B(?=(?:\d{3})+(?!\d))/g, sep);
  }
  if ((arrayAsString[1] || "").length < precision) {
    arrayAsString[1] = arrayAsString[1] || "";
    arrayAsString[1] += new Array(precision - arrayAsString[1].length + 1).join("0");
  }
  return arrayAsString.join(decimal);
};

/**
 * Formats a given number into a string with thousand separators.
 *
 * @param {number} value - The number to be formatted.
 * @return {string} The formatted number as a string.
 */
export const formatNumberAsCurrency = (value: number): string => {
  const stringValue = `${value}`;
  const list = stringValue.split('.');
  const prefix = list[0].charAt(0) === '-' ? '-' : '';
  let numberAsString = prefix ? list[0].slice(1) : list[0];
  let result = '';
  while (numberAsString.length > 3) {
    result = `,${numberAsString.slice(-3)}${result}`;
    numberAsString = numberAsString.slice(0, numberAsString.length - 3);
  }
  if (numberAsString) {
    result = numberAsString + result;
  }
  return `${prefix}${result}${list[1] ? `.${list[1]}` : ''}`;
};
