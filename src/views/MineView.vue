<script setup>
import { ref, computed, watchEffect, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useDemoProfileStore } from "@/stores/demoProfile";
import { useBlockchain } from "@/utils/useBlockchain";
import { useUserInfoStorage } from "@/utils/auth";
import { wrapperPairContract } from "@/utils/casinoContract";
import { formatUnits, parseUnits } from "viem";
import { useWaitForTransactionReceipt } from "@wagmi/vue";
import * as BigToSmall from "@/utils/BNUtils.js";
import { Toast } from "vant";
import { useAccount } from "@wagmi/vue";
import { statementPage } from "@/api/request.js";

const { address } = useAccount();
const { getLocalData } = useUserInfoStorage();
const hasToken = computed(() => getLocalData("token"));
const { t } = useI18n();
const {
  getTokenBalance,
  stakingAmounts,
  stakeLP,
  sellWrapperPair,
  stakingTimes,
  unstakeLP,
} = useBlockchain();
const rewardRecords = ref([]);
const sellRatio = ref(0.5);
const finished = ref(false);
const loading = ref(false);
const ratioOptions = [0.25, 0.5, 0.75, 1];
const { data: tokenBalanceDataLp, refetch: fetchTokenBalanceLp } =
  getTokenBalance(wrapperPairContract);
const { data: stakingAmountsData, refetch: fetchStakingAmounts } =
  stakingAmounts(address.value);
const { data: stakingTimesData, refetch: fetchStakingTimes } = stakingTimes(
  address.value,
);
const lpStaked = computed(() =>
  BigToSmall.chufa(stakingAmountsData.value ? stakingAmountsData.value : 0, 18),
);
const lpBalance = computed(() =>
  BigToSmall.chufa(tokenBalanceDataLp.value ? tokenBalanceDataLp.value : 0, 18),
);
const stakingTime = computed(() =>
  stakingTimesData.value ? stakingTimesData.value : 0,
);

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
      fetchStakingAmounts();
      fetchTokenBalanceLp();
      fetchStakingTimes();
      onLoad();
      Toast.success(t("cheng-gong"));
    }, 5000);
  } else if (isError.value) {
    console.error("交易失败:", txError);
    Toast(t("shi-bai"));
  }
});

async function onSell() {
  if (lpBalance.value <= 0) return;
  try {
    Toast.loading({
      forbidClick: true,
      duration: 0,
      message: t("zhi-ya-zhong"),
    });
    console.log(lpBalance.value, sellRatio.value, stakingTime.value);
    // 当 sellRatio 为 1（100%）时，直接使用全部余额，避免浮点数乘法精度问题
    const amount =
      sellRatio.value === 1
        ? lpBalance.value
        : lpBalance.value * sellRatio.value;
    const lpAmount = BigToSmall.pow(amount, 18);
    console.log(1111, lpAmount, amount);
    currentTxHash.value = await sellWrapperPair(lpAmount);
  } catch (error) {
    console.log("hehcnegF_error", error);
    Toast.clear();
  }
}

async function onStake() {
  if (lpBalance.value <= 0) return;
  try {
    Toast.loading({
      forbidClick: true,
      duration: 0,
      message: t("zhi-ya-zhong"),
    });
    console.log(lpBalance.value, sellRatio.value);
    // 当 sellRatio 为 1（100%）时，直接使用全部余额，避免浮点数乘法精度问题
    const amount =
      sellRatio.value === 1
        ? lpBalance.value
        : lpBalance.value * sellRatio.value;
    const lpAmount = BigToSmall.pow(amount, 18);
    currentTxHash.value = await stakeLP(lpAmount);
  } catch (error) {
    console.log("hehcnegF_error", error);
    Toast.clear();
  }
}

async function onUnstake() {
  // 质押时间必须在24小时后才能赎回
  let timeEvn =
    import.meta.env.VITE_APP_ENV == "production"
      ? 24 * 60 * 60 * 1000
      : 10 * 60 * 1000;
  console.log(stakingTime.value);
  const lockEndTime = Number(stakingTime.value) + timeEvn / 1000;
  const currentTime = Date.now() / 1000;
  if (currentTime < lockEndTime) {
    Toast(
      import.meta.env.VITE_APP_ENV == "production"
        ? t("stakingTimeHint")
        : t("stakingTimeHintTest"),
    );
    return;
  } else {
    try {
      Toast.loading({
        forbidClick: true,
        duration: 0,
        message: t("zhi-ya-zhong"),
      });
      console.log(lpStaked.value, sellRatio.value);
      // 当 sellRatio 为 1（100%）时，直接使用全部质押数量，避免浮点数乘法精度问题
      const amount =
        sellRatio.value === 1
          ? lpStaked.value
          : lpStaked.value * sellRatio.value;
      const lpAmount = BigToSmall.pow(amount, 18);
      currentTxHash.value = await unstakeLP(lpAmount);
    } catch (error) {
      console.log("hehcnegF_error", error);
      Toast.clear();
    }
  }
}
const onLoad = async () => {
  if (!hasToken.value) {
    loading.value = false;
    finished.value = true;
    return;
  }
  loading.value = true;
  let res = await statementPage({
    page: 1,
    size: 1000,
    type: 5,
  });
  loading.value = false;
  finished.value = true;
  rewardRecords.value = res.data.records;
};
function toFixed(num, precision = 2) {
  return Number(num.toFixed(precision));
}
const usdtType = (val) => {
  switch (val) {
    // case 1:
    //   return t('zhuan-ru')
    //   break;
    case 2:
      return t("ti-xian");
      break;
    // case 3:
    //   return t('sheng-ji-kou-chu');
    //   break;
    case 4:
      return t("jie-suo");
      break;
    case 5:
      return t("lp-fen-hong");
      break;
    case 6:
      return t("tuan-dui-jiang-li");
      break;
    case 7:
      return t("suan-li-fen-hong");
      break;
    case 8:
      return t("jie-dian-fen-hong");
      break;
    // case 9:
    //   return t('di-yi-ci-sheng-ji-jiang-li-ix');
    //   break;
    // case 10:
    //   return t('ti-xian-zhi-tui-jiang-li');
    //   break;
    case 12:
      return t("guan-li-jiang");
      break;
    // case 700:
    //   return t('hou-tai-xiu-gai');
    //   break;
  }
};
</script>

<template>
  <div class="page-wrap">
    <p class="page-title">{{ t("mine.pageTitle") }}</p>

    <section class="glass-card lp-card">
      <div class="lp-grid">
        <div>
          <div class="label">{{ t("mine.lpBalance") }}</div>
          <div class="value">{{ toFixed(lpBalance || 0) }}</div>
        </div>
        <div>
          <div class="label">{{ t("mine.lpStaked") }}</div>
          <div class="value staked">{{ toFixed(lpStaked || 0) }}</div>
        </div>
      </div>
      <div class="ratio-block">
        <div class="ratio-head">
          <span class="ratio-label">{{ t("mine.sellRatio") }}</span>
          <span class="ratio-pct">{{ Math.round(sellRatio * 100) }}%</span>
        </div>
        <p class="ratio-hint">{{ t("mine.sellRatioHint") }}</p>
        <div class="ratio-btns" role="group" :aria-label="t('mine.sellRatio')">
          <button
            v-for="r in ratioOptions"
            :key="r"
            type="button"
            class="ratio-chip"
            :class="{ on: sellRatio === r }"
            @click="sellRatio = r"
          >
            {{ Math.round(r * 100) }}%
          </button>
        </div>
      </div>
      <div class="actions">
        <button type="button" class="btn-primary full" @click="onSell">
          {{ t("mine.sellLp") }}
        </button>
        <button type="button" class="btn-primary full" @click="onStake">
          {{ t("mine.stakeLp") }}
        </button>
        <button type="button" class="btn-outline full" @click="onUnstake">
          {{ t("mine.unstakeLp") }}
        </button>
      </div>
    </section>

    <section class="glass-card team-card">
      <h3 class="section-title">{{ t("mine.teamLevels") }}</h3>
      <!-- <p class="section-sub">L1–L9</p> -->
      <van-list v-model:loading="loading" :finished="finished" @load="onLoad">
        <div
          class="record-item"
          v-for="(item, index) in rewardRecords"
          :key="index"
        >
          <div class="record-main">
            <div class="record-left">
              <div class="amount">
                {{ item.amount }}
                <span class="token">{{
                  item.tokenType == "TOKEN" ? "SKP" : "USDT"
                }}</span>
              </div>
              <div class="time">{{ item.createdTime }}</div>
            </div>
            <div class="record-right">
              <div class="type-label">{{ usdtType(item.type) }}</div>
            </div>
          </div>
        </div>
        <van-empty
          v-if="rewardRecords.length == 0 && finished"
          image-size="6rem"
          :description="$t('noData')"
        />
      </van-list>
    </section>

    <section class="glass-card rules-card">
      <h3 class="rules-title">{{ t("mine.rulesTitle") }}</h3>
      <p class="rule-body">{{ t("mine.ruleWithdraw") }}</p>
      <p class="rule-body">{{ t("mine.ruleLpOptions") }}</p>
      <p class="rule-body">{{ t("mine.ruleStakeSlippage") }}</p>
    </section>
  </div>
</template>

<style scoped lang="less">
.eyebrow {
  margin: 0 0 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}

.lp-card {
  padding: 1.15rem 1.2rem;
  margin-bottom: 1rem;
}

.lp-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.label {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 0.35rem;
}

.value {
  font-size: 1.55rem;
  font-weight: 800;
  background: var(--gradient-text);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.value.staked {
  background: linear-gradient(90deg, #2563eb 0%, #dc2626 100%);
  -webkit-background-clip: text;
  background-clip: text;
}

.demo-hint {
  margin: 0.85rem 0 0;
  font-size: 0.72rem;
  color: var(--text-faint);
  line-height: 1.45;
}

.ratio-block {
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border-light);
}

.ratio-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.35rem;
}

.ratio-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
}

.ratio-pct {
  font-size: 0.9rem;
  font-weight: 800;
  background: linear-gradient(90deg, #2563eb 0%, #dc2626 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.ratio-hint {
  margin: 0 0 0.6rem;
  font-size: 0.7rem;
  color: var(--text-muted);
  line-height: 1.45;
}

.ratio-btns {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.4rem;
}

.ratio-chip {
  padding: 0.45rem 0.25rem;
  border-radius: 12px;
  border: 1px solid var(--border-light);
  background: rgba(255, 255, 255, 0.65);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.ratio-chip.on {
  border-color: rgba(37, 99, 235, 0.45);
  background: rgba(37, 99, 235, 0.1);
  color: var(--accent-blue);
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin-top: 1rem;
}

.full {
  width: 100%;
}

.warn {
  margin: 0.75rem 0 0;
  font-size: 0.78rem;
  color: #b91c1c;
  background: rgba(254, 226, 226, 0.65);
  padding: 0.45rem 0.65rem;
  border-radius: 12px;
}

.team-card {
  padding: 1rem 1.15rem;
  margin-bottom: 1rem;
}

.section-title {
  margin: 0;
  margin-bottom: 10px;
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
}

.section-sub {
  margin: 0.2rem 0 0.75rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.level-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}

.level-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.55rem 0.35rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--border-light);
}

.lv {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-bottom: 0.2rem;
}

.num {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
}

.rules-card {
  padding: 1rem 1.1rem;
}

.rules-title {
  margin: 0 0 0.75rem;
  font-size: 1rem;
  font-weight: 700;
}

.rule-body {
  margin: 0 0 0.85rem;
  font-size: 0.78rem;
  line-height: 1.65;
  color: var(--text-secondary);
  white-space: pre-line;
}

.rule-body:last-child {
  margin-bottom: 0;
}
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--glass-shadow);
}

.list-card {
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  box-shadow: var(--glass-shadow);
  padding: 0.85rem 1rem;
  margin-bottom: 0.75rem;
}

.record-item {
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  box-shadow: var(--glass-shadow);
  padding: 0.85rem 1rem;
  margin-bottom: 0.75rem;

  .record-main {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .record-left {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      flex: 1;
      overflow: hidden;

      .amount {
        font-weight: 600;
        font-size: 0.95rem;
        color: var(--text-primary);

        .token {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-left: 0.25rem;
        }
      }

      .time {
        font-size: 0.75rem;
        color: var(--text-muted);
      }
    }

    .record-right {
      display: flex;
      align-items: center;
      gap: 0.75rem;

      .type-label {
        font-size: 0.9rem;
        color: var(--text-primary);
      }

      .chongshi-btn {
        border: none;
        background: var(--gradient-cta);
        color: #ffffff;
        font-weight: 600;
        box-shadow: 0 4px 14px rgba(37, 99, 235, 0.25);
        padding: 0.4rem 0.85rem;
        border-radius: 999px;
        font-size: 0.8rem;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: var(--gradient-cta-hover);
          transform: translateY(-1px);
        }
      }
    }
  }
}

:deep(.van-empty) {
  padding: 2rem 0;
}
</style>
