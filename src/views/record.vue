<template>
  <div class="page-wrap">
    <div class="box">
      <div class="glass-card">
        <van-list
          v-if="pageType == 'withdrawal'"
          v-model:loading="loading"
          :finished="finished"
          @load="onLoad"
        >
          <van-cell-group>
            <van-cell
              class="cell tx-cell"
              v-for="(item, index) in list"
              :key="index"
              :border="true"
            >
              <template #title>
                <div class="info">
                  <div class="values">
                    <div class="infoUp">
                      <div class="val">
                        {{ KeepDecimal(BigToSmall.chufa(item.amount, 18), 4) }}
                        {{
                          coinType.find((el) => el.value == item.tokenName)
                            ?.title
                        }}
                      </div>
                    </div>
                    <div class="time">{{ item.createdTime }}</div>
                    <div class="time hash" @click="copy(item.txHash)">
                      {{ $t("ha-xi-itemhash", [item.txHash || ""]) }}
                    </div>
                  </div>
                </div>
              </template>
              <template #right-icon>
                <van-button
                  class="chongshi"
                  v-if="item.unavailable == 0"
                  :loading="item.loading"
                  round
                  size="small"
                  @click="Reward(item)"
                  >{{ $t("chongshi") }}</van-button
                >
              </template>
            </van-cell>
            <van-empty
              v-if="list.length == 0 && finished"
              image-size="6rem"
              :description="$t('noData')"
            />
          </van-cell-group>
        </van-list>
        <van-list
          v-else
          v-model:loading="loading"
          :finished="finished"
          @load="onLoad"
        >
          <van-cell-group>
            <van-cell
              class="cell tx-cell"
              v-for="(item, index) in list"
              :key="index"
              :border="true"
            >
              <template #title>
                <div class="info">
                  <div class="values">
                    <div class="infoUp">
                      <div class="val">
                        {{ item.amount }}
                        {{
                          coinType.find((el) => el.value == item.tokenType)
                            ?.title
                        }}
                      </div>
                    </div>
                    <div class="time">{{ item.createdTime }}</div>
                  </div>
                  <div class="type-label">{{ usdtType(item.type) }}</div>
                </div>
              </template>
              <template #right-icon>
                <van-button
                  class="chongshi"
                  v-if="item.unavailable == 0"
                  :loading="item.loading"
                  round
                  size="small"
                  @click="Reward(item)"
                  >{{ $t("chongshi") }}</van-button
                >
              </template>
            </van-cell>
            <van-empty
              v-if="list.length == 0 && finished"
              image-size="6rem"
              :description="$t('noData')"
            />
          </van-cell-group>
        </van-list>
      </div>
    </div>
  </div>
</template>
<script name="Record" setup>
import {
  ref,
  onMounted,
  computed,
  getCurrentInstance,
  onUnmounted,
  watchEffect,
} from "vue";
import { i18nText as t } from "@/lang";
import { claimPage, statementPage } from "@/api/request";
import { useRouter, useRoute } from "vue-router";
import * as BigToSmall from "@/utils/BNUtils.js";
import { KeepDecimal, plusXing, copy } from "@/utils/common";
import contractStore from "@/store/modules/contract";
import { Toast } from "vant";
import { useUserInfoStorage } from "@/utils/auth";
import { useBlockchain } from "@/utils/useBlockchain";
import { useWaitForTransactionReceipt } from "@wagmi/vue";

const { claimToken, address } = useBlockchain();
const { getLocalData } = useUserInfoStorage();
const hasToken = computed(() => getLocalData("token"));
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
const max = 10;
const timer = ref();
const { proxy } = getCurrentInstance();
const appStore = contractStore();
const router = useRouter();
const route = useRoute();
const list = ref([]);
const title = ref("ming-xi");
const page = ref(1);
const loading = ref(false);
const finished = ref(false);
const pageType = ref("");
onUnmounted(() => {
  clearInterval(timer.value);
});
onMounted(() => {
  pageType.value = route.query.type;
});
const coinType = [
  {
    title: "USDT",
    value: "USDT",
  },
  {
    title: "USDT_LOCK",
    value: "USDT_LOCK",
  },
  {
    title: "SKP",
    value: "TOKEN",
  },
  {
    title: "SKP_LOCK",
    value: "TOKEN_LOCK",
  },
  {
    title: "TLK",
    value: "TLK",
  },
];
const usdtType = (val) => {
  switch (val) {
    case 1:
      return t("chong-zhi");
      break;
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
    case 9:
      return t("jie-dian-jiang-li");
      break;
    // case 10:
    //   return t('ti-xian-zhi-tui-jiang-li');
    //   break;
    case 12:
      return t("guan-li-jiang");
      break;
    case 13:
      return t("ji-huo-jiang-li");
      break;
    case 14:
      return t("sheng-ji-zeng-song");
      break;
    // case 700:
    //   return t('hou-tai-xiu-gai');
    //   break;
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
    Toast({
      type: "loading",
      duration: 0,
      message: t("ti-xian-zhong"),
      forbidClick: true,
    });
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
      page.value = 1;
      onLoad();
    }, 1500);
  }
};
watchEffect(() => {
  if (isSuccess.value) {
    console.log("交易确认成功！", txReceipt.value);
    Toast.success(t("ti-xian-cheng-gong"));
    setTimeout(() => {
      page.value = 1;
      onLoad();
    }, 1500);
  } else if (isError.value) {
    console.error("交易失败:", txError);
    Toast.fail(t("ti-xian-shi-bai"));
    setTimeout(() => {
      page.value = 1;
      onLoad();
    }, 1500);
  }
});
const onLoad = async () => {
  if (!hasToken.value) {
    loading.value = false;
    finished.value = true;
    return;
  }
  let fn = null;
  let tokenType = "";
  if (pageType.value == "withdrawal") {
    fn = claimPage;
  } else {
    fn = statementPage;
    tokenType = coinType.find((item) => item.title == pageType.value)?.value;
  }
  let pageData = { page: page.value, tokenType: tokenType };
  let res = await fn(pageData);
  let data = res.data;
  if (res.status == 200) {
    if (page.value == 1) {
      list.value = [];
    }
    loading.value = false;
    list.value = list.value.concat(data.records);
    if (data.records.length < 20) {
      finished.value = true;
    } else {
      page.value++;
    }
  }
};
const onClickLeft = () => {
  router.go(-1);
};
</script>
<style lang="less" scoped>
.page-wrap {
  padding: 1rem;

  .box {
    position: relative;
    z-index: 2;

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

    .van-cell-group {
      background: transparent;

      &::after {
        content: none;
      }
    }

    .cell {
      background: transparent;
      padding: 0;
      overflow: hidden;

      :deep(.van-cell__title) {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      &.tx-cell {
        padding: 0.85rem 1rem;
        background: transparent;
        align-items: center;

        &:not(:last-child) {
          border-bottom: 1px solid var(--border-light);
        }

        &::after {
          content: none;
        }
      }
    }

    .info {
      display: flex;
      align-items: center;
      overflow: hidden;
      justify-content: space-between;

      .values {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .type-label {
        font-size: 0.9rem;
        color: var(--text-primary);
      }

      .infoUp {
        display: flex;
        align-items: center;
      }
    }

    .val {
      font-family: inherit;
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--text-primary);
    }

    .time {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .hash {
      font-weight: 500;
      font-size: 0.72rem;
      color: var(--accent-blue);
      cursor: pointer;
      transition: opacity 0.2s;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      &:hover {
        opacity: 0.7;
      }
    }
  }

  .btn-outline {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.55rem 1.1rem;
    border: 1.5px solid var(--accent-blue);
    border-radius: 999px;
    background: transparent;
    color: var(--accent-blue);
    font-weight: 600;
    font-size: 0.85rem;
    transition: all 0.2s;

    &:hover {
      background: var(--accent-blue);
      color: #ffffff;
    }

    &.small {
      padding: 0.45rem 0.9rem;
      font-size: 0.8rem;
    }
  }

  .chongshi {
    border: none;
    background: var(--gradient-cta);
    color: #ffffff;
    font-weight: 600;
    box-shadow: 0 4px 14px rgba(37, 99, 235, 0.25);
    padding: 0.45rem 1rem;
    border-radius: 999px;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: var(--gradient-cta-hover);
      transform: translateY(-1px);
    }

    &::before {
      content: none;
    }
  }

  :deep(.van-tabs__line) {
    background: var(--accent-blue);
  }

  :deep(.van-tabs__wrap) {
    display: none;
  }

  :deep(.van-empty) {
    padding: 2rem 0;
  }
}
</style>
