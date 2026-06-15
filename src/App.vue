<script setup>
import { addressSelf, addressInfo } from "@/api/request.js";
import watchAccount from "@/components/watchAccount.vue";
import { onMounted, onUnmounted, ref, reactive, watch } from "vue";
import { RouterView } from "vue-router";
import { useRoute } from "vue-router";
import AppLayout from "@/components/AppLayout.vue";
import { useWalletStore } from "@/stores/wallet";
import login from "@/components/login/index.vue";
import bind from "@/components/bind/index.vue";
import { useUserInfoStorage } from "@/utils/auth";
import {
  bootstrapInviterFromUrl,
  persistInviterFromUrl,
  readStoredInviter,
} from "@/utils/inviter";
import contractStore from "@/store/modules/contract.js";
import userInfoStore from "@/store/modules/userInfo.js";
import emitter from "@/utils/bus.js";

const wallet = useWalletStore();
let unbind;
const appStore = contractStore();
const userStore = userInfoStore();
const route = useRoute();
const loginShow = ref(false);
const inviterShow = ref(false);
const inviterAddress = ref("");
const includeList = reactive([]);
const { getLocalData, loadUserInfo, setLocalDataAsync, deleteLocalData } = useUserInfoStorage();

function resolveInviterAddress() {
  bootstrapInviterFromUrl();
  const fromRoute = route.query.inviter || route.query.address;
  if (typeof fromRoute === "string" && fromRoute.startsWith("0x")) {
    return fromRoute.toLowerCase();
  }
  return readStoredInviter();
}

/** URL → localStorage → 内存，登录/绑定时统一读 */
async function syncInviterFromUrl() {
  bootstrapInviterFromUrl();
  const fromRoute = route.query.inviter || route.query.address;
  if (typeof fromRoute === "string" && fromRoute.startsWith("0x")) {
    await setLocalDataAsync("inviter", fromRoute.toLowerCase());
  } else {
    await persistInviterFromUrl(setLocalDataAsync);
  }
  loadUserInfo();
  return resolveInviterAddress();
}

function openBindOverlay(inviter) {
  inviterAddress.value = inviter || resolveInviterAddress();
  inviterShow.value = true;
}

onMounted(() => {
  unbind = wallet.bindEvents();
  if (window.ethereum) void wallet.refreshChain();
  bootstrapInviterFromUrl();
  loadUserInfo();
});

onUnmounted(() => {
  unbind?.();
});

watch(
  () => route.fullPath,
  async () => {
    await syncInviterFromUrl();
    if (!getLocalData("token")) {
      loginShow.value = true;
      return;
    }
    await getSelfData();   // 有 token 就会调后端
  },
  { immediate: true }
);

// watch(
//   () => route.fullPath,
//   async () => {
//     await syncInviterFromUrl();
//     if (route.meta.keepAlive && includeList.indexOf(route.name) === -1) {
//       includeList.push(route.name);
//     }
//     if (!getLocalData("token")) {
//       inviterShow.value = false;
//       loginShow.value = true;
//       return;
//     }
//     await getSelfData();
//   },
//   { immediate: true },
// );

const getSelfData = async () => {
  const inviter = await syncInviterFromUrl();
  const ret = await addressSelf();
  if (ret.status == 200) {
    appStore.SET_selfData(ret.data);
    if (!ret.data.parent) {
      openBindOverlay(inviter);
    } else {
      deleteLocalData("inviter");
      inviterShow.value = false;
    }
    getUserInfo();
  }
};
const getUserInfo = async () => {
  addressInfo().then((ret) => {
    if (ret.status == 200) {
      userStore.SET_selfInfo(ret.data);
    }
  });
};
const closeLogin = async () => {
  loginShow.value = false;
  await syncInviterFromUrl();
  await getSelfData();
};
const closeBind = () => {
  inviterShow.value = false;
};
const showLogin = () => {
  inviterShow.value = false;
  loginShow.value = true;
};
emitter.on("activeLogin", () => {
  showLogin();
});
emitter.on("upLoadUserInfo", () => {
  getUserInfo();
});
emitter.on("activeInvite", async () => {
  const inviter = await syncInviterFromUrl();
  loginShow.value = false;
  openBindOverlay(inviter);
});
</script>

<template>
  <AppLayout>
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" :key="route.name" />
      </Transition>
    </RouterView>
  </AppLayout>
  <login :loginShow="loginShow" @closeLogin="closeLogin"></login>
  <bind
    :inviterShow="inviterShow"
    :inviterAddress="inviterAddress"
    @close="closeBind"
  ></bind>
  <watchAccount @showLogin="showLogin"></watchAccount>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
