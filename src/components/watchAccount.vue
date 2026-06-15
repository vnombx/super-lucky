<script setup>
import { watch, computed } from "vue";
import { useAccount, useChainId, useChains } from "@wagmi/vue";
import { useUserInfoStorage } from "@/utils/auth";
import { bootstrapInviterFromUrl } from "@/utils/inviter";
import router from "@/router";

const {
  setLocalData,
  setLocalDataAsync,
  deleteLocalData,
  loadUserInfo,
  getLocalData,
} = useUserInfoStorage();
// 账户信息
const { address, status, chainId } = useAccount();

// 监听账户切换
watch(
  address,
  async (newAddress, oldAddress) => {
    // setLocalDataAsync('address', newAddress)
    // console.log('newAddress', newAddress)
    if (newAddress && oldAddress && newAddress !== oldAddress) {
      console.log("账户已切换:", { old: oldAddress, new: newAddress });
      await deleteLocalData();
      bootstrapInviterFromUrl();
      loadUserInfo();
      router.push("/").then(() => {
        emit("showLogin");
      });
      // 处理账户切换逻辑
    } else if (!newAddress && oldAddress) {
      console.log("账户已断开连接");
      await deleteLocalData();
      bootstrapInviterFromUrl();
      loadUserInfo();
      router.push("/").then(() => {
        emit("showLogin");
      });
      // 处理断开连接逻辑
    }
  },
  { immediate: true }
);

// 监听链切换
watch(
  chainId,
  async (newChainId, oldChainId) => {
    setLocalData("chainId", newChainId);
    if (newChainId && oldChainId && newChainId !== oldChainId) {
      console.log(`链已切换: ${oldChainId} -> ${newChainId}`);

      // 获取新链的详细信息
      console.log("新链信息:", newChainId);
      await deleteLocalData();
      bootstrapInviterFromUrl();
      loadUserInfo();
      router.push("/").then(() => {
        emit("showLogin");
      });
    }
  },
  { immediate: true }
);
const emit = defineEmits(["showLogin"]);
</script>
<template></template>