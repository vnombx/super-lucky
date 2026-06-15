import axios, { AxiosResponse } from "axios";
import { Toast, Dialog } from "vant";
import { useUserInfoStorage } from "@/utils/auth";
import { i18nText as t } from "@/lang/index.js";
import emitter from "@/utils/bus.js";
import { bootstrapInviterFromUrl } from "@/utils/inviter.js";

const { getLocalData, deleteLocalDataAsync, loadUserInfo } =
  useUserInfoStorage();
let loadingInstance = null; //这里是loading
let isResetting = false; // 401 自动登出锁，防止多个接口同时触发循环
//使用create方法创建axios实例

export const Service = axios.create({
  timeout: 0, // 请求超时时间
  baseURL: import.meta.env.VITE_APP_SERVER_URL,
  headers: {
    "Content-Type": "application/json",
  },
});
// 添加请求拦截器
Service.interceptors.request.use((config) => {
  if (config && config.loading) {
    loadingInstance = Toast.loading({
      duration: 0,
      message: t("loading"),
      forbidClick: true,
    });
  }
  config.headers["Authorization"] = getLocalData("token");
  config.headers["Accept-Language"] = generateAcceptLanguage(
    localStorage.getItem("language") || "zh",
  );
  return config;
});
function generateAcceptLanguage(language) {
  switch (language) {
    case "zh":
      return "zh-TW";
    case "vi":
      return "vi";
    case "ko":
      return "ko";
    case "en":
      return "en-US";
    case "jp":
      return "ja";
    default:
      return "zh-TW";
  }
}
// 添加响应拦截器
Service.interceptors.response.use(
  (response) => {
    if (loadingInstance) loadingInstance.clear();
    let data = response.data;
    if (data.status === 200) {
      return data;
    } else if (data.status === 401) {
      import("@/router").then(({ default: router }) => {
        setTimeout(() => {
          reset(router);
        }, 500);
      });
      return data;
    } else {
      Toast(data.message || t("SystemError"));
      return data;
    }
  },
  (error) => {
    console.log("Api请求错误", error);
    const msg = error.message !== undefined ? error.message : "";
    if (msg.indexOf("401") > -1) {
      import("@/router").then(({ default: router }) => {
        setTimeout(() => {
          reset(router);
        }, 500);
      });
    }
    return Promise.reject(error);
  },
);
async function reset(router) {
  if (isResetting) return;
  isResetting = true;
  try {
    await deleteLocalDataAsync();
    bootstrapInviterFromUrl();
    loadUserInfo();
    router.push("/");
    setTimeout(() => {
      emitter.emit("activeLogin", true);
      isResetting = false;
    }, 1000);
  } catch (e) {
    isResetting = false;
    console.error("reset session failed", e);
  }
}
