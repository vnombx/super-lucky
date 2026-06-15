<template>
  <van-overlay :show="inviterShow" :z-index="999" lock-scroll>
    <div class="mains">
      <!-- 有邀请地址时的新样式 -->
      <div v-if="displayAddress" class="invite-wrapper" @click.stop>
        <div class="invite-title">{{ $t("super-lucky-yao-qing") }}</div>
        <div class="invite-welcome">
          So, welcome to the world of super Lucky
        </div>
        <div class="invite-message">have a nice day</div>
        <div class="invite-address">{{ displayAddress }}</div>
        <button
          class="invite-button"
          :disabled="binding"
          @click="confirm"
        >
          {{ binding ? $t("loading") : $t("jia-ru") }}
        </button>
      </div>

      <!-- 无邀请地址时的原样式 -->
      <div v-else class="wrapper" @click.stop>
        <div class="title">{{ $t("bindAddress") }}</div>
        <van-cell-group class="field">
          <van-field
            v-model="manualAddress"
            :placeholder="$t('inputAddress')"
            clearable
          ></van-field>
        </van-cell-group>
        <div class="button" @click="confirm">{{ $t("bind") }}</div>
      </div>
    </div>
  </van-overlay>
</template>
<script name="" setup>
import { ref, computed, watch } from "vue";
import { isLoopInviter } from "@/api/request";
import { i18nText as t } from "@/lang";
import { Toast } from "vant";
import { useUserInfoStorage } from "@/utils/auth";
import { readStoredInviter } from "@/utils/inviter";

const { getLocalData } = useUserInfoStorage();
const props = defineProps({
  inviterShow: {
    type: Boolean,
    default: false,
  },
  inviterAddress: {
    type: String,
    default: "",
  },
});
const manualAddress = ref("");
const binding = ref(false);

const displayAddress = computed(() => {
  return (
    props.inviterAddress ||
    getLocalData("inviter") ||
    readStoredInviter() ||
    manualAddress.value ||
    ""
  );
});

async function confirm() {
  const target =
    displayAddress.value.trim() || manualAddress.value.trim();
  if (!target) {
    Toast(t("inputAddress"));
    return;
  }
  if (binding.value) {
    return;
  }
  binding.value = true;
  try {
    const res = await isLoopInviter(target);
    if (res.status == 200) {
      Toast(res.message || t("bindingSucceeded"));
      setTimeout(() => {
        location.reload();
      }, 1000);
    } else {
      Toast(res.message || t("bindingFailed"));
    }
  } finally {
    binding.value = false;
  }
}

watch(
  () => [props.inviterShow, props.inviterAddress],
  ([show, addr]) => {
    if (!show) {
      return;
    }
    const resolved =
      addr || getLocalData("inviter") || readStoredInviter() || "";
    if (resolved && !manualAddress.value) {
      manualAddress.value = resolved;
    }
  },
);
</script>
<style lang="less" scoped>
.mains {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

/* ================== 有邀请地址的新样式 ================== */
.invite-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 88vw;
  max-width: 400px;
  position: relative;
  z-index: 2;
  padding: 40px 24px 32px;
  box-sizing: border-box;
  background-color: #000000;
  border-radius: 20px;
  color: #ffffff;

  .invite-title {
    font-family: zihunxingmouhei_trial;
    font-size: 18px;
    font-weight: 600;
    color: #ffffff;
    text-align: center;
    margin-bottom: 12px;
  }

  .invite-welcome {
    font-size: 16px;
    font-weight: 500;
    color: #e5e7eb;
    text-align: center;
    margin-bottom: 6px;
  }

  .invite-message {
    font-size: 14px;
    color: #9ca3af;
    text-align: center;
    margin-bottom: 32px;
  }

  .invite-address {
    width: 100%;
    padding: 16px 20px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    text-align: center;
    font-size: 15px;
    color: #ffffff;
    word-break: break-all;
    margin-bottom: 28px;
    font-family: monospace;
    letter-spacing: 0.5px;
  }

  .invite-button {
    width: 100%;
    padding: 14px 0;
    background: linear-gradient(90deg, #ec4899, #8b5cf6);
    color: white;
    font-size: 18px;
    font-weight: 600;
    border: none;
    border-radius: 999px;
    cursor: pointer;
    box-shadow: 0 4px 20px rgba(139, 92, 246, 0.4);
    transition: all 0.2s;

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }
  }
}

/* ================== 无邀请地址的原样式 ================== */
.wrapper {
  display: flex;
  flex-direction: column;
  width: 90vw;
  position: relative;
  z-index: 2;
  padding-bottom: 20px;
  box-sizing: border-box;
  background-color: rgba(255, 255, 255);
  border-radius: 12px;

  .title {
    font-family: zihunxingmouhei_trial;
    font-weight: 400;
    font-size: 24px;
    color: #000;
    line-height: 60px;
    text-align: center;
  }

  .field {
    background: transparent;
    border: 1px solid rgba(75, 75, 75, 0.5);
    border-radius: 8px;
    margin: 0 20px;
    flex: 1;

    :deep(.van-cell) {
      background: transparent;
      height: 44px;

      .van-field__body {
        height: 100%;
      }

      input {
        color: #000;
        font-size: 16px;
        line-height: 1;
      }
    }
  }

  .button {
    color: #ffffff;
    background: linear-gradient(90deg, #2563eb 0%, #dc2626 100%);
    box-shadow: 0 4px 18px rgba(37, 99, 235, 0.28);
    border-radius: 999px;
    padding: 0 30px;
    font-family: zihunxingmouhei_trial;
    font-weight: 400;
    font-size: 18px;
    color: #ffffff;
    width: fit-content;
    min-height: 36px;
    line-height: 36px;
    margin: auto;
    margin-top: 20px;
    cursor: pointer;
  }
}
</style>
