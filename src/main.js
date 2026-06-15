import "./utils/polyfills.js";
import { bootstrapInviterFromUrl } from "./utils/inviter.js";
import { createApp } from "vue";

// 尽早从邀请链接写入 inviter，避免登录/切链清空 session 后的竞态
bootstrapInviterFromUrl();
window.addEventListener("hashchange", bootstrapInviterFromUrl);
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { i18n } from "./lang/index.js";
import { Buffer } from "buffer";
import store from "./store/index.js";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { WagmiPlugin } from "@wagmi/vue";
import "./assets/main.css";
import { config } from "./utils/config";

// Toast
import "vant/es/toast/style";
// Dialog
import "vant/es/dialog/style";

globalThis.Buffer = Buffer;
const app = createApp(App);
app.use(createPinia());
app.use(WagmiPlugin, { config }).use(VueQueryPlugin, {});
app.use(store);
app.use(router);
app.use(i18n);
app.mount("#app");
