<script setup>
import { computed, ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { Toast } from "vant";
import { useAccount } from "@wagmi/vue";
import userInfoStore from "@/store/modules/userInfo.js";
import { copy, plusXing } from "@/utils/common";
import { childPage } from "@/api/request.js";

const userStore = userInfoStore();
const { t } = useI18n();
const { address } = useAccount();
const inviteLink = computed(
  () => location.origin + "/#/?inviter=" + address.value
);
const userInfo = computed(() => userStore.userInfo);

const list = ref([]);
const page = ref(1);
const loading = ref(false);
const finished = ref(false);

const onLoad = async () => {
  try {
    let res = await childPage({ page: page.value });
    if (res.status == 200) {
      let data = res.data;
      if (page.value == 1) {
        list.value = [];
      }
      list.value = list.value.concat(data.records);
      if (data.records.length < 20) {
        finished.value = true;
      } else {
        page.value++;
      }
    } else {
      Toast(res.message || t("shi-bai"));
    }
  } catch (error) {
    console.error("加载邀请列表失败:", error);
    Toast(t("SystemError"));
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page-wrap">
    <p class="page-title">{{ $t("wo-de-yao-qing") }}</p>
    <section class="glass-card block info-section">
      <div class="row-head">
        <span>{{ $t("tui-jian-ren") }}</span>
      </div>
      <div class="input-wrapper" @click="copy(userInfo.parent)">
        <div :value="userInfo.parent" type="text" readonly class="invite-input">
          {{ userInfo.parent }}
        </div>
      </div>

      <div class="divider"></div>

      <div class="row-head">
        <span>{{ $t("wo-de-tui-jian-lian-jie") }}</span>
      </div>
      <div class="input-wrapper">
        <input :value="inviteLink" type="text" readonly class="invite-input" />
        <button type="button" class="btn-primary" @click="copy(inviteLink)">
          {{ $t("common.copy") }}
        </button>
      </div>
      <p v-if="!address" class="warn">
        {{ $t("lian-jie-qian-bao-hou-jiang-xian-shi-ni-") }}
      </p>
    </section>

    <!-- <section class="glass-card block list-section">
      <div class="row-head">
        <span>{{ $t("yao-qing-lie-biao") }}</span>
      </div>
      <van-list v-model:loading="loading" :finished="finished" @load="onLoad">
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
                    <div class="val">{{ plusXing(item.address, 7, 7) }}</div>
                  </div>
                  <div class="time">{{ item.createdTime }}</div>
                </div>
                <div
                  class="type-label"
                  :class="item.valid ? 'valid' : 'invalid'"
                >
                  {{ item.valid ? $t("you-xiao") : $t("wu-xiao") }}
                </div>
              </div>
            </template>
          </van-cell>
          <van-empty
            v-if="list.length == 0 && finished"
            image-size="6rem"
            :description="$t('noData')"
          />
        </van-cell-group>
      </van-list>
    </section> -->
  </div>
</template>

<style scoped lang="less">
.hero-section .body {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.65;
  font-size: 0.92rem;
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
  font-size: 0.95rem;
}

.input-wrapper {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  position: relative;
}
.invite-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-light);
  border-radius: 12px;
  font-size: 0.9rem;
  background: rgba(255, 255, 255, 0.7);
  outline: none;
  color: var(--text-primary);
  transition: all 0.2s ease;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.invite-input:focus {
  border-color: rgba(37, 99, 235, 0.35);
  background: rgba(255, 255, 255, 0.85);
}

.copy-hint {
  position: absolute;
  right: 1rem;
  font-size: 0.8rem;
  color: var(--text-muted);
  pointer-events: none;
}

.divider {
  height: 1px;
  background: var(--border-light);
  margin: 1.25rem 0;
}

.warn {
  margin: 0.85rem 0 0;
  font-size: 0.78rem;
  color: #64748b;
  line-height: 1.5;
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
    padding: 0;
    background: transparent;
    margin-bottom: 0.75rem;

    &:not(:last-child) {
      border-bottom: none;
    }
    &:last-child {
      margin-bottom: 0;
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
  padding: 0.55rem 0.8rem;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.8);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
  }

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
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0.3rem 0.6rem;
    border-radius: 999px;
    &.valid {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }
    &.invalid {
      background: rgba(156, 163, 175, 0.1);
      color: #9ca3af;
    }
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
</style>
