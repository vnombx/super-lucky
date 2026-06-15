<template>
  <div class="page-wrap">
    <section class="glass-card block">
      <h2 class="page-title">{{ $t("dai-bi-ming-cheng") }}</h2>
      <van-field
        class="field"
        v-model="nowItem.name"
        :label="$t('dai-bi-ming-cheng')"
        clearable
        readonly
        input-align="right"
        @click="show = true"
      >
        <template #right-icon>
          <van-icon name="arrow-down" />
        </template>
      </van-field>
    </section>

    <section class="glass-card block">
      <h3 class="sub">{{ $t("tix-xian-shu-liang") }}</h3>
      <van-field
        class="field"
        v-model="number"
        type="number"
        :label="$t('tix-xian-shu-liang')"
        clearable
        readonly=""
        input-align="right"
      />
    </section>

    <section class="glass-card block">
      <div class="tips">
        <div class="line">
          <span>{{ $t("zui-xiao-ti-xian-shu-liang") }}</span>
          <span
            >＞{{ KeepDecimal(+nowItem.min || 0, 4) }} {{ nowItem.name }}</span
          >
        </div>
        <div class="line">
          <span>{{ $t("yu-e") }}</span>
          <span
            >{{ KeepDecimal(+nowItem.blc || 0, 4) }} {{ nowItem.name }}</span
          >
        </div>
      </div>
      <div class="btn-container">
        <button type="button" class="btn-primary full" @click="handleSubmit">
          {{ $t("que-ren-ti-xian") }}
        </button>
      </div>
    </section>

    <section class="glass-card block">
      <div class="record-link" @click="nextPage('/record?type=withdrawal')">
        <span>{{ $t("ti-xian-ji-lu") || "提现记录" }}</span>
        <van-icon name="arrow" />
      </div>
    </section>
    <van-action-sheet
      v-model:show="show"
      :actions="actions"
      @select="onSelect"
      :cancel-text="$t('cancel')"
      close-on-click-action
      safe-area-inset-bottom
    />
  </div>
</template>
<script setup>
import {
  ref,
  onMounted,
  computed,
  getCurrentInstance,
  onUnmounted,
  reactive,
  watchEffect,
} from "vue";
import { useRouter, useRoute } from "vue-router";
import { i18nText as t } from "@/lang";
import contractStore from "@/store/modules/contract";
import {
  mainContract,
  usdtTokenContract,
  tokenContract,
  pairContract,
  wrapperPairContract,
} from "@/utils/casinoContract";
import { access, conf, claim } from "@/api/request";
import { KeepDecimal, plusXing } from "@/utils/common";
import { Toast } from "vant";
import bus from "@/utils/bus.js";
import { useUserInfoStorage } from "@/utils/auth";
import { useBlockchain } from "@/utils/useBlockchain";
import { useWaitForTransactionReceipt } from "@wagmi/vue";

const { claimToken } = useBlockchain();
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
const tokenType = ref("");
const type = ref("");
const router = useRouter();
const route = useRoute();
const { getLocalData } = useUserInfoStorage();
const hasToken = computed(() => getLocalData("token"));
const show = ref(false);
const number = ref("");
const config = ref({
  claim_mts_min_amount: 0,
  claim_gold_min_amount: 0,
});
const actions = reactive([
  {
    name: "USDT",
    // address: usdtTokenContract,
    blc: 0,
    min: computed(() => config.value.usdtClaimMin),
    max: computed(() => config.value.usdtClaimMax),
  },
  {
    name: "SKP",
    // address: tokenContract,
    blc: 0,
    min: computed(() => config.value.tokenClaimMin),
    max: computed(() => config.value.tokenClaimMax),
  },
  {
    name: "TLK",
    // address: tlkContract,
    blc: 0,
    min: computed(() => config.value.tlkClaimMin),
    max: computed(() => config.value.tlkClaimMax),
  },
]);
const nowItem = ref(actions[0]);
const onSelect = (item) => {
  nowItem.value = item;
};
const handleSubmit = () => {
  if (!number.value) {
    return;
  }
  if (+number.value > nowItem.value.blc) {
    Toast(t("yuebu-zu"));
    return;
  }
  if (+number.value < nowItem.value.min) {
    Toast(
      t("zui-xiao-ti-xian-shu-liang") +
        KeepDecimal(+nowItem.value.min, 6) +
        nowItem.value.name,
    );
    return;
  }
  if (+number.value > nowItem.value.max) {
    Toast(
      t("zui-dao-ti-xian-shu-liang") +
        KeepDecimal(+nowItem.value.max, 6) +
        nowItem.value.name,
    );
    return;
  }
  submitWithdrawal();
};
const submitWithdrawal = async () => {
  try {
    let res = await claim({
      amount: number.value,
      tokenType:
        nowItem.value.name == "USDT"
          ? nowItem.value.name
          : nowItem.value.name == "SKP"
            ? "TOKEN"
            : "TLK",
    });
    Toast({
      type: "loading",
      duration: 0,
      message: t("ti-xian-zhong"),
      forbidClick: true,
    });
    if (res.status == 200) {
      Reward(res.data);
    } else {
      Toast(res.message || t("ti-xian-shi-bai"));
      setTimeout(() => {
        getBlc();
      }, 1500);
    }
  } catch (error) {
    console.error("提现失败:", error);
    setTimeout(() => {
      getBlc();
    }, 1500);
    Toast(t("ti-xian-shi-bai"));
  }
};
const Reward = async (val) => {
  console.log(
    "提现参数",
    val.tokenAddress,
    val.address,
    val.amount,
    val.salt,
    val.sign,
  );
  try {
    currentTxHash.value = await claimToken(
      val.tokenAddress,
      val.address,
      val.amount,
      val.salt,
      val.sign,
    );
  } catch (error) {
    Toast.fail(t("ti-xian-shi-bai"));
    setTimeout(() => {
      getBlc();
    }, 1500);
  }
};
watchEffect(() => {
  if (isSuccess.value) {
    console.log("交易确认成功！", txReceipt.value);
    number.value = "";
    Toast.success(t("ti-xian-cheng-gong"));
    setTimeout(() => {
      getBlc();
    }, 1500);
  } else if (isError.value) {
    console.error("交易失败:", txError.value);
    Toast.fail(t("ti-xian-shi-bai"));
    setTimeout(() => {
      getBlc();
    }, 1500);
  }
});
const onClickLeft = () => {
  router.go(-1);
};
const nextPage = (url) => {
  router.push(url);
};
onMounted(() => {
  tokenType.value = route.query.tokenType || "";
  type.value = route.query.type || "";
  nowItem.value = actions.find((item) => item.name == tokenType.value);
  if (!hasToken.value) return;
  getBlc();
  getConfig();
});
const getConfig = async () => {
  const res = await conf();
  if (res.status == 200) {
    config.value = res.data;
  }
};
const getBlc = async () => {
  let { data, status } = await access();
  if (status === 200) {
    actions[0].blc = KeepDecimal(data.usdtBalance, 6);
    actions[1].blc = KeepDecimal(data.tokenBalance, 6);
    actions[2].blc = KeepDecimal(data.tlkBalance, 6);
    if (tokenType.value == "USDT") {
      number.value = data.usdtBalance;
    } else if (tokenType.value == "SKP") {
      number.value = data.tokenBalance;
    } else {
      number.value = data.tlkBalance;
    }
  }
};
</script>
<style scoped>
.page-wrap {
  padding: 1rem;
}

.block {
  margin-top: 1rem;
  padding: 1rem 1.1rem;
}

.page-title {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.sub {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
}

.glass-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  border: 1px solid var(--border-light);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.tips {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 1rem;
}

.line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.line span:last-child {
  color: var(--text-primary);
  font-weight: 500;
}

.btn-container {
  margin-top: 0.75rem;
}

.full {
  width: 100%;
}

.btn-primary {
  padding: 0.85rem 1rem;
  border: none;
  border-radius: 14px;
  background: linear-gradient(145deg, #3b82f6, #2563eb);
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  position: relative;
  overflow: hidden;
  z-index: 1;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2);
  background: linear-gradient(145deg, #2563eb, #1d4ed8);
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.record-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  cursor: pointer;
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 500;
}

.record-link:active {
  opacity: 0.7;
}

:deep(.van-cell) {
  background: transparent;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-light);
}

:deep(.van-cell::after) {
  content: none;
}

:deep(.van-field__label) {
  font-size: 0.9rem;
  color: var(--text-primary);
  font-weight: 500;
  width: auto;
  margin-right: 0.5rem;
}

:deep(.van-field__body) {
  font-size: 0.9rem;
}

:deep(.van-field__control) {
  color: var(--text-primary);
}

:deep(.van-icon-arrow-down) {
  color: var(--text-muted);
}
</style>
