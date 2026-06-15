<script setup>
import { useI18n } from "vue-i18n";
import { useWalletStore } from "@/stores/wallet";
import bus from "@/utils/bus.js";
import { useAccount, useDisconnect } from "@wagmi/vue";
import { useUserInfoStorage } from "@/utils/auth";
import { plusXing } from "@/utils/common";
import { computed } from "vue";

const { userInfo } = useUserInfoStorage();
const hasToken = computed(() => !!userInfo.value.token);
const { t } = useI18n();
const wallet = useWalletStore();
const { address, chainId, status: accountStatus } = useAccount();

const logins = async () => {
  bus.emit("activeLogin", true);
};
</script>

<template>
  <div class="wallet-bar">
    <div class="addr gradient-pill">
      {{
        accountStatus == "connected" && hasToken
          ? plusXing(address, 5, 5)
          : t("common.connect")
      }}
    </div>
  </div>
</template>

<style scoped>
.wallet-bar {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.gradient-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.45rem 0.9rem;
  border: none;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
  max-width: 132px;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #ffffff;
  background: linear-gradient(90deg, #2563eb 0%, #dc2626 100%);
  box-shadow: 0 4px 18px rgba(37, 99, 235, 0.28);
}

.connect {
  cursor: pointer;
}

.addr {
  cursor: default;
}

.warn-pill {
  padding: 0.42rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(220, 38, 38, 0.35);
  background: rgba(254, 226, 226, 0.9);
  color: #b91c1c;
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
}
</style>
