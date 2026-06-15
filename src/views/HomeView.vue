<script setup>
import { useI18n } from "vue-i18n";
import { i18n } from "@/lang"; 
import { useWalletStore } from "@/stores/wallet";
import { useDemoProfileStore } from "@/stores/demoProfile";
import { useAccount, useDisconnect } from "@wagmi/vue";
import { persistInviterFromUrl } from "@/utils/inviter";
import { useUserInfoStorage } from "@/utils/auth";
import bus from "@/utils/bus.js";
import userInfoStore from "@/store/modules/userInfo.js";
import { computed, ref, watch, watchEffect, onMounted } from "vue";
import { useBlockchain } from "@/utils/useBlockchain";
import { mainContract, usdtTokenContract } from "@/utils/casinoContract";
import { formatUnits, parseUnits } from "viem";
import { Toast } from "vant";
import * as BigToSmall from "@/utils/BNUtils.js";
import { useWaitForTransactionReceipt } from "@wagmi/vue";
import { totalClaim, levelUpRewardRecord, claimAll, noticeList } from "@/api/request.js";
import { plusXing } from "@/utils/common";

const userStore = userInfoStore();
const { getLocalData, loadUserInfo, setLocalDataAsync } = useUserInfoStorage();
const { address, chainId, status: accountStatus } = useAccount();
const { t } = useI18n();
const total = ref(0);
const rewardRecords = ref([]);
// 公告列表数据（从后端 /notice/list 接口获取）
const noticeListData = ref([]);
const showNoticePopup = ref(false);
const latestNotice = computed(() => noticeListData.value[0] || null);
const wallet = useWalletStore();
const demo = useDemoProfileStore();
const userInfo = computed(() => userStore.userInfo);
const hasToken = computed(() => getLocalData("token"));
const { getTokenAllowance, levelUp, getTokenBalance, approveToken, activate } =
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
const isUpgrading = ref(false);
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
      Toast.success(t("cheng-gong"));
    }, 5000);
  } else if (isError.value) {
    console.error("交易失败:", txError);
    Toast(t("shi-bai"));
  }
});
const needUpgradeBlc = computed(() => (userInfo.value.level + 1) * 100);
async function onActivate() {
  if (!userInfo.value.parent) {
    bus.emit("activeInvite");
    return;
  }
  if (isUpgrading.value) return;
  isUpgrading.value = true;
  try {
    const blc = formatUnits(tokenBalanceDataUsdt.value, 18);
    console.log(blc);
    let allowance = formatUnits(usdtAllowanceData.value, 18);
    console.log(allowance);
    if (blc < needUpgradeBlc.value) {
      Toast(t("yuebu-zu"));
      return;
    }
    Toast.loading({
      forbidClick: true,
      duration: 0,
      message: t("ji-huo-zhong"),
    });
    if (allowance >= needUpgradeBlc.value) {
      activateFn();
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
          activateFn();
        } else {
          Toast(t("ji-huo-shi-bai"));
        }
      } catch (error) {
        Toast.clear();
        console.log(error);
      }
    }
  } finally {
    isUpgrading.value = false;
  }
}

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
    currentTxHash.value = await levelUp(
      address.value,
      userInfo.value.level + 1,
    );
    bus.emit("upLoadUserInfo");
  } catch (error) {
    console.log("hehcnegF_error", error);
    Toast.clear();
  }
};
const activateFn = async () => {
  try {
    currentTxHash.value = await activate();
    bus.emit("upLoadUserInfo");
  } catch (error) {
    console.log("hehcnegF_error", error);
    Toast.clear();
  }
};
bus.on("activeLogin", () => {
  // 没有有效 token 时不请求需要登录的接口，避免 401 自循环
  if (!hasToken.value) return;
  getTotalClaim();
  getLevelUpRewardRecord();
});
onMounted(async () => {
  await persistInviterFromUrl(setLocalDataAsync);
  loadUserInfo();
  if (hasToken.value) {
    getTotalClaim();
    getLevelUpRewardRecord();
  }
  // 获取最新公告列表
  getNoticeList();
});
// 从后端获取公告列表
const getNoticeList = async () => {
  try {
    let res = await noticeList({ en: i18n.global.locale.value, size: 5 });
    if (res.status == 200) {
      noticeListData.value = res.data || [];
    }
  } catch (e) {
    console.log("getNoticeList error", e);
  }
};

// 切换语言时重新获取公告
watch(() => i18n.global.locale.value, () => {
  getNoticeList();
});

const openNoticePopup = () => {
  if (latestNotice.value) {
    showNoticePopup.value = true;
  }
};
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
  if (res.code == 200) {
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
    <section class="glass-card block">
      <h2 class="page-title">
        {{ $t("quan-qiu-dian-dui-dian-zhi-fu-xie-yi") }}
      </h2>
      <p class="body">{{ $t("an-quan-qu-zhong-xin-hua-quan-qiu-fu-neng") }}</p>
    </section>

    <section class="glass-card block notice-bar" v-if="latestNotice" @click="openNoticePopup">
      <div class="notice-header">
        <van-icon name="volume-o" class="notice-icon" />
        <span class="notice-title">{{ t("home.notice") }}</span>
        <van-icon name="arrow" class="notice-arrow" />
      </div>
      <div class="notice-body">
        <div class="notice-item-title">{{ latestNotice.title }}</div>
        <div class="notice-item-content" v-html="latestNotice.content"></div>
      </div>
    </section>

    <van-popup
      v-model:show="showNoticePopup"
      round
      closeable
      close-icon="cross"
      position="center"
      class="notice-popup"
    >
      <div class="notice-popup-content">
        <h3 class="notice-popup-title">{{ latestNotice?.title }}</h3>
        <div class="notice-popup-body" v-html="latestNotice?.content"></div>
        <div class="notice-popup-time">{{ latestNotice?.createdTime || "2024-06-01" }}</div>
      </div>
    </van-popup>

    <section class="glass-card block">
      <div class="row-head" v-if="!userInfo.activate">
        <span>{{ t("home.activate") }}</span>
        <span class="hint" v-if="userInfo.level < 9">{{
          t("home.activateHint", [needUpgradeBlc])
        }}</span>
      </div>
      <div class="row-head" v-else>
        <span>{{ $t("zhang-hu-yi-ji-huo") }}</span>
      </div>
      <button
        type="button"
        class="btn-primary full"
        v-if="!userInfo.activate"
        @click="onActivate"
      >
        {{ t("home.activate") }}
      </button>
      <button type="button" class="btn-primary full" v-else disabled>
        {{ $t("home.activated") }}
      </button>
      <p v-if="!(accountStatus == 'connected' && hasToken)" class="warn">
        {{ t("common.notConnected") }}
      </p>
      <!-- <p v-else-if="!wallet.isBsc" class="warn">{{ t("common.bscOnly") }}</p> -->
    </section>

    <section class="glass-card block">
      <h3 class="sub">
        <span>{{ t("home.level") }}</span>
        <van-tag class="node" type="primary" plain v-if="userInfo.node == 1">{{
          $t("jie_dian")
        }}</van-tag>
      </h3>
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
      <h3 class="sub">{{ t("home.partners") }}</h3>
      <div class="partners">
        <div
          v-for="(name, i) in partners"
          :key="name"
          class="partner"
          :class="`p${(i % 6) + 1}`"
        >
          {{ name }}
        </div>
      </div>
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

.block:first-child {
  position: relative;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 24px;
  padding: 2.5rem 1.5rem;
  text-align: center;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.35);
}

.block:first-child::before {
  content: "";
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.15) 0%,
    transparent 70%
  );
  animation: pulse 8s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

.page-title {
  position: relative;
  font-size: 1.75rem;
  font-weight: 900;
  color: #ffffff;
  margin-bottom: 1rem;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.body {
  position: relative;
  color: rgba(255, 255, 255, 0.92);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.body::before,
.body::after {
  content: "";
  display: block;
  width: 40px;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.6),
    transparent
  );
  border-radius: 2px;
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
  display: flex;
  align-items: center;
  .node {
    margin-left: 20px;
  }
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

.notice-bar {
  background: linear-gradient(145deg, rgba(254, 243, 199, 0.6), rgba(255, 255, 255, 0.8));
  border: 1px solid rgba(245, 158, 11, 0.2);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.notice-bar:active {
  transform: scale(0.99);
}

.notice-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
  font-weight: 700;
  color: var(--accent-dark);
}

.notice-icon {
  font-size: 1.1rem;
}

.notice-title {
  font-size: 0.9rem;
}

.notice-arrow {
  margin-left: auto;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.notice-body {
  pointer-events: none;
}

.notice-item-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notice-item-content {
  font-size: 0.78rem;
  color: var(--text-secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notice-item-content :deep(p) {
  margin: 0;
}

.notice-popup {
  width: 86vw;
  max-width: 380px;
  max-height: 70vh;
}

.notice-popup-content {
  padding: 1.25rem;
  max-height: 60vh;
  overflow-y: auto;
}

.notice-popup-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.notice-popup-body {
  font-size: 0.88rem;
  color: var(--text-secondary);
  line-height: 1.7;
}

.notice-popup-body :deep(p) {
  margin: 0 0 0.5rem;
}

.notice-popup-body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 0.5rem 0;
}

.notice-popup-time {
  margin-top: 1rem;
  font-size: 0.75rem;
  color: var(--text-muted);
  text-align: right;
}
</style>
