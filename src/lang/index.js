import { createI18n } from "vue-i18n";
import { Locale } from "vant";
import enUS from "vant/lib/locale/lang/en-US"; // 英文
import zhHK from "vant/lib/locale/lang/zh-HK"; // 繁体
import zhCN from "vant/lib/locale/lang/zh-CN"; // 简体
import viVN from "vant/lib/locale/lang/vi-VN"; // 越南
import koKR from "vant/lib/locale/lang/ko-KR"; // 韩语
import jaJP from "vant/lib/locale/lang/ja-JP"; // 日语

import enLocale from "./en_us"; // 英文
// import zhLocale from './zh-TW' // 繁体
import zhLocale from "./zh-CN"; // 简体
import viLocale from "./vi_vn"; // 越南
import koLocale from "./ko_kr"; // 韩语
import jpLocale from "./ja_jp"; // 日语

const messages = {
  en: {
    ...enUS,
    ...enLocale,
  },
  zh: {
    ...zhCN,
    ...zhLocale,
  },
  vi: {
    ...viVN,
    ...viLocale,
  },
  ko: {
    ...koKR,
    ...koLocale,
  },
  jp: {
    ...jaJP,
    ...jpLocale,
  },
};

let nowSettingLanguage = "zh";
if (localStorage.getItem("language")) {
  nowSettingLanguage = localStorage.getItem("language");
}
vantLocales(nowSettingLanguage);
export const i18n = createI18n({
  legacy: false, // 让 setup 函数可以通过 t 访问
  globalInjection: true, // 让 template 可以像 vue2 那样使用 $t 来访问
  locale: nowSettingLanguage, // 设置默认语言
  messages: messages, // 设置资源文件对象
  fallbackLocale: "zh", // 没有其他语言的情况下默认中文
});

// 更新vant组件库本身的语言变化，支持国际化
export function vantLocales(lang) {
  if (lang === "en") {
    Locale.use(lang, enUS);
  } else if (lang === "zh") {
    Locale.use(lang, zhCN);
  } else if (lang === "vi") {
    Locale.use(lang, viVN);
  } else if (lang === "ko") {
    Locale.use(lang, koKR);
  } else if (lang === "jp") {
    Locale.use(lang, jaJP);
  }
}

export function i18nText(val, obj) {
  try {
    const { t } = i18n.global;
    return t(val, obj);
  } catch (error) {
    console.log(error);
  }
}
