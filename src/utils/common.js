import { i18nText } from "@/lang";
import { Toast } from "vant";

/**
 * 方法说明
 * @method 地址格式化
 * @param {str, frontLen, endLen, cha, chaNum} 字符串 起始 结束 标识 标识长度
 * @return {返回值类型} String
 */
export function plusXing(str, frontLen = 4, endLen = 4, cha = ".", chaNum = 3) {
  if (!str) return;
  var len = chaNum || str.length - frontLen - endLen;
  var xing = "";
  for (var i = 0; i < len; i++) {
    xing += cha;
  }
  return str.substring(0, frontLen) + xing + str.substring(str.length - endLen);
}
export function plusXing2(str, frontLen = 6) {
  return str.substring(0, frontLen);
}
/**
 * 方法说明
 * @method 复制
 * @param {val} String 要复制的字符串
 * @return {void}
 */
export function copy(val) {
  let domInput = document.createElement("input");
  domInput.value = val;
  document.body.appendChild(domInput);
  domInput.select();
  document.execCommand("Copy");
  Toast(i18nText("copySuccess"));
  domInput.remove();
}
export function KeepDecimal(num, decimal = 2) {
  if (!Number(num)) return 0;
  num = Number(num);
  return parseFloat(num.toFixed(decimal));
}
export function getImageUrls(name) {
  return new URL(`../assets/${name}.png`, import.meta.url).href;
}
export function getImageUrls2(name) {
  return new URL(`../assets/farm/${name}.png`, import.meta.url).href;
}
