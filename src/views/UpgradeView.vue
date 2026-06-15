<script setup>
import { useI18n } from "vue-i18n";
import { useWalletStore } from "@/stores/wallet";
import { useDemoProfileStore } from "@/stores/demoProfile";
import { useAccount, useDisconnect } from "@wagmi/vue";
import { useUserInfoStorage } from "@/utils/auth";
import bus from "@/utils/bus.js";
import userInfoStore from "@/store/modules/userInfo.js";
import { computed, ref, watchEffect, onMounted } from "vue";
import { useBlockchain } from "@/utils/useBlockchain";
import { mainContract, usdtTokenContract } from "@/utils/casinoContract";
import { formatUnits, parseUnits } from "viem";
import { Toast } from "vant";
import * as BigToSmall from "@/utils/BNUtils.js";
import { useWaitForTransactionReceipt } from "@wagmi/vue";
import { totalClaim, levelUpRewardRecord, claimAll } from "@/api/request.js";
import { plusXing } from "@/utils/common";
import { useRouter } from "vue-router";

const router = useRouter();
const userStore = userInfoStore();
const { getLocalData, loadUserInfo } = useUserInfoStorage();
const { address, chainId, status: accountStatus } = useAccount();
const { t } = useI18n();
const total = ref(0);
const rewardRecords = ref([]);
const wallet = useWalletStore();
const demo = useDemoProfileStore();
const userInfo = computed(() => userStore.userInfo);
const hasToken = computed(() => getLocalData("token"));
const { getTokenAllowance, levelUp, getTokenBalance, approveToken } =
  useBlockchain();
const { data: usdtAllowanceData, refetch: fetchUsdtTokenAllowance } =
  getTokenAllowance(usdtTokenContract, mainContract);
const { data: tokenBalanceDataUsdt, refetch: fetchTokenBalanceUsdt } =
  getTokenBalance(usdtTokenContract);
const partners = [
  "BNB Chain",
  "Ethereum",
  "PancakeSwap",
  "Chainlink",
  "CoinMarketCap",
  "CoinGecko",
  "CertiK",
  "SlowMist",
  "Binance Web3",
  "MetaMask",
  "Trust Wallet",
  "WalletConnect",
];
const currentTxHash = ref("");
const {
  data: txReceipt,
  isSuccess,
  isError,
  error: txError,
} = useWaitForTransactionReceipt({
  hash: currentTxHash,
  enabled: computed(() => !!currentTxHash.value),
});
watchEffect(() => {
  if (isSuccess.value) {
    console.log("交易确认成功！", txReceipt.value);
    setTimeout(() => {
      fetchTokenBalanceUsdt();
      fetchUsdtTokenAllowance();
      bus.emit("upLoadUserInfo");
      Toast.success(t("sheng-ji-cheng-gong"));
    }, 5000);
  } else if (isError.value) {
    console.error("交易失败:", txError);
    Toast(t("sheng-ji-shi-bai"));
  }
});
// const needUpgradeBlc = computed(() => (userInfo.value.level + 1) * 100);
const needUpgradeBlc = ref(100);
async function onActivate() {
  router.push({ name: "home" });
}
const isUpgrading = ref(false);
const onUpgrade = async () => {
  if (isUpgrading.value) return;
  isUpgrading.value = true;
  try {
    console.log(1111, needUpgradeBlc.value);
    Toast.loading({
      forbidClick: true,
      duration: 0,
      message: t("sheng-ji-zhong"),
    });
    const blc = formatUnits(tokenBalanceDataUsdt.value, 18);
    console.log(blc);
    let allowance = formatUnits(usdtAllowanceData.value, 18);
    console.log(allowance);
    if (blc < needUpgradeBlc.value) {
      Toast(t("yuebu-zu"));
      return;
    }
    if (allowance >= needUpgradeBlc.value) {
      buyCoinFn();
    } else {
      try {
        let res = await approveToken(
          usdtTokenContract,
          mainContract,
          BigToSmall.pow(needUpgradeBlc.value, 18),
        );
        console.log("已授权", res);
        await new Promise((resolve) => setTimeout(resolve, 2000));
        await fetchUsdtTokenAllowance();
        await new Promise((resolve) => setTimeout(resolve, 1000));
        allowance = formatUnits(usdtAllowanceData.value, 18);
        console.log("刷新后allowance", allowance);
        if (allowance >= needUpgradeBlc.value) {
          buyCoinFn();
        } else {
          Toast(t("sheng-ji-shi-bai"));
        }
      } catch (error) {
        Toast.clear();
        console.log(error);
      }
    }
  } finally {
    isUpgrading.value = false;
  }
};
const buyCoinFn = async () => {
  try {
    console.log(address.value, userInfo.value.level + 1);
    currentTxHash.value = await levelUp(userInfo.value.level + 1);
    bus.emit("upLoadUserInfo");
  } catch (error) {
    console.log("hehcnegF_error", error);
    Toast.clear();
  }
};
bus.on("activeLogin", () => {
  getTotalClaim();
  getLevelUpRewardRecord();
});
onMounted(async () => {
  if (hasToken.value) {
    getTotalClaim();
    getLevelUpRewardRecord();
  }
});
const claimPending = async (item) => {
  getTotalClaim();
  getLevelUpRewardRecord();
};
const getTotalClaim = async () => {
  let res = await totalClaim();
  total.value = res.data;
};
const getLevelUpRewardRecord = async () => {
  let res = await levelUpRewardRecord({
    page: 1,
    size: 1000,
  });
  rewardRecords.value = res.data.records;
};
// 时间字符串转时间戳
const convertTime = (time) => {
  return new Date(time).getTime();
};

const isCountdown = (item) => {
  let now = new Date().getTime();
  let endTime = convertTime(item.createdTime) + 48 * 60 * 60 * 1000;
  if (userInfo.value.level > item.levelAfter && endTime > now) {
    return {
      countdown: endTime - now,
      status: true,
    };
  }
  return {
    countdown: 0,
    status: false,
  };
};
const receive = async () => {
  let res = await claimAll();
  if (res.status == 200) {
    getTotalClaim();
    getLevelUpRewardRecord();
    Toast.success(t("commoneng-gong"));
  } else {
    Toast(t("commonsheng-bai"));
  }
};
</script>

<template>
  <div class="page-wrap">
    <p data-v-7429c297="" class="page-title">{{ t("nav.upgrade") }}</p>
    <section class="glass-card block">
      <div class="row-head" v-if="userInfo.activate">
        <span>{{ $t("sheng-ji-zhang-hu") }}</span>
        <span class="hint" v-if="userInfo.level < 9">{{
          t("home.activateHintUp", [needUpgradeBlc])
        }}</span>
      </div>
      <div class="row-head" v-else>
        <span>{{ $t("home.activate") }}</span>
        <span class="hint" v-if="userInfo.level < 9">{{
          t("home.activateHint", [needUpgradeBlc])
        }}</span>
      </div>
      <template
        v-if="
          accountStatus == 'connected' &&
          getLocalData('token') &&
          userInfo.activate
        "
      >
        <button
          type="button"
          class="btn-primary full"
          @click="onUpgrade"
          v-if="userInfo.level >= 0 && userInfo.level < 9 && userInfo.activate"
        >
          {{ $t("nav.upgrade") }}
        </button>
        <button
          type="button"
          class="btn-primary full"
          v-if="userInfo.level >= 9 && userInfo.activate"
        >
          {{ $t("zui-da-deng-ji") }}
        </button>
      </template>
      <button type="button" class="btn-primary full" @click="onActivate" v-else>
        {{ t("home.activate") }}
      </button>
      <p v-if="!(accountStatus == 'connected' && hasToken)" class="warn">
        {{ t("common.notConnected") }}
      </p>
    </section>

    <section class="glass-card block">
      <h3 class="sub">{{ t("home.level") }}</h3>
      <div class="big-stat">
        <span class="lvl">L{{ userInfo.level }}</span>
        <span class="hp">{{ userInfo.power }} {{ t("home.hashPower") }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">{{ t("home.estReward") }}</span>
        <span class="stat-value">≈ {{ userInfo.power }} USDT</span>
      </div>
      <p class="fine">{{ t("home.estRewardHint") }}</p>
    </section>

    <section class="glass-card block">
      <h3 class="sub">{{ t("upgrade.pendingTitle") }}</h3>
      <p class="fine">{{ t("upgrade.hours48") }}</p>
      <div v-if="total > 0" class="pending-card">
        <div class="stat-row">
          <span class="stat-label">USDT</span>
          <span class="stat-value">{{ total }}</span>
        </div>
        <button type="button" class="btn-outline small" @click="receive">
          {{ t("common.confirm") }}
        </button>
      </div>
      <p v-else class="empty">{{ t("upgrade.noPending") }}</p>
    </section>

    <section class="glass-card block">
      <h3 class="sub">{{ t("upgrade.claimedTitle") }}</h3>
      <ul v-if="rewardRecords.length" class="list">
        <li v-for="(r, i) in rewardRecords" :key="i">
          <div>L{{ r.levelAfter }}{{ $t("jiang_li") }}</div>
          <span class="amt">+{{ r.fee }} USDT</span>
          <template v-if="r.rewardStatus == 0">
            <span class="next muted" v-if="userInfo.level > r.levelAfter">{{
              $t("wei-ling-qu")
            }}</span>
            <span class="next muted" v-else>{{ r.createdTime }}</span>
          </template>
          <template v-else-if="r.rewardStatus == 1">
            <span class="amt">{{ $t("yi-ling-qu") }}</span>
          </template>
          <template v-else-if="r.rewardStatus == 2">
            <span class="amt">{{ $t("yi-chen-dian") }}</span>
          </template>
        </li>
      </ul>
      <p v-else class="empty">{{ t("upgrade.noClaimed") }}</p>
    </section>
  </div>
</template>

<style scoped>
.hero .body {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.65;
  font-size: 0.92rem;
  white-space: pre-line;
}

.block {
  margin-top: 1rem;
  padding: 1rem 1.1rem;
}

.row-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.75rem;
  font-weight: 600;
}

.hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 400;
}

.full {
  width: 100%;
}

.warn {
  margin: 0.65rem 0 0;
  font-size: 0.8rem;
  color: #b91c1c;
  background: rgba(254, 226, 226, 0.65);
  padding: 0.45rem 0.65rem;
  border-radius: 12px;
}

.sub {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
}

.big-stat {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.lvl {
  font-size: 2rem;
  font-weight: 800;
  background: var(--gradient-text);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hp {
  font-size: 0.95rem;
  color: var(--text-muted);
}

.fine {
  margin: 0.5rem 0 0;
  font-size: 0.72rem;
  color: var(--text-muted);
}

.partners {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
}

.partner {
  padding: 0.75rem 0.45rem;
  border-radius: 14px;
  text-align: center;
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1.25;
  border: 1px solid var(--border-light);
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.75);
}

.p1 {
  background: linear-gradient(
    145deg,
    rgba(219, 234, 254, 0.9),
    rgba(255, 255, 255, 0.72)
  );
}
.p2 {
  background: linear-gradient(
    145deg,
    rgba(254, 226, 226, 0.88),
    rgba(255, 255, 255, 0.72)
  );
}
.p3 {
  background: linear-gradient(
    145deg,
    rgba(233, 213, 255, 0.85),
    rgba(255, 255, 255, 0.72)
  );
}
.p4 {
  background: linear-gradient(
    145deg,
    rgba(226, 232, 240, 0.95),
    rgba(255, 255, 255, 0.75)
  );
}
.p5 {
  background: linear-gradient(
    145deg,
    rgba(204, 251, 241, 0.85),
    rgba(255, 255, 255, 0.75)
  );
}
.p6 {
  background: linear-gradient(
    145deg,
    rgba(254, 243, 199, 0.9),
    rgba(255, 255, 255, 0.75)
  );
}
.small {
  margin-top: 0.65rem;
  width: 100%;
  font-size: 0.85rem;
}
.sub {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.empty {
  margin: 0;
  margin-top: 10px;
  color: var(--text-muted);
  font-size: 0.88rem;
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.list li {
  display: flex;
  justify-content: space-between;
  padding: 0.55rem 0;
  border-bottom: 1px solid var(--border-light);
  font-size: 0.85rem;
  color: var(--text-muted);
}
.amt {
  color: var(--accent-blue);
  font-weight: 600;
}
</style>
