<template>
  <van-collapse
    v-model="activeNames"
    class="boxs"
    v-for="(item, index) in data"
    :key="index"
  >
    <van-collapse-item :name="item.address" @click="handleClick(item)">
      <template #title>
        <div class="title">
          <div class="user-info">
            <div class="address">{{ plusXing(item.address, 7, 5) }}</div>
            <svg
              class="lv"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                fill="#f5de12"
                stroke="#f5de12"
                stroke-width="1"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <div class="badge valid">LV{{ item.level }}</div>
          </div>
        </div>
      </template>
      <friends :data="item.children" @change="emitChange"></friends>
    </van-collapse-item>
  </van-collapse>
</template>
<script setup name="friends">
import { getCurrentInstance, ref } from "vue";
import contractStore from "@/store/modules/contract";
import { community } from "@/api/request";
import { plusXing } from "@/utils/common";

const emit = defineEmits(["change"]);
const activeNames = ref([]);
const appStore = contractStore();
const { proxy } = getCurrentInstance();
const props = defineProps({
  data: {
    type: Array,
    default: [],
  },
});
const handleClick = (item) => {
  emit("change", item);
};

const emitChange = (childItem) => {
  emit("change", childItem);
};
</script>
<style lang="less" scoped>
.boxs {
  width: 100%;
  box-sizing: border-box;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);

  :deep(.van-cell) {
    background: transparent;
    padding: 0;
    font-size: 0.9rem;
    color: var(--text-primary);

    &::after {
      content: none;
    }
  }

  :deep(.van-collapse-item__title) {
    background: transparent;
  }

  :deep(.van-collapse-item__content) {
    background: transparent;
    padding: 0;
  }

  :deep(.van-icon) {
    color: var(--text-muted);
  }

  .title {
    width: 100%;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .address {
    color: var(--text-primary);
    font-size: 1rem;
    font-weight: 500;
    font-family: inherit;
  }

  .lv {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
  }

  .badge {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    line-height: 1.2;

    &.valid {
      background: rgba(34, 197, 94, 0.15);
      color: #22c55e;
    }

    &.invalid {
      background: rgba(156, 163, 175, 0.15);
      color: var(--text-muted);
    }
  }

  .content {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border-light);

    .item {
      display: flex;
      align-items: center;
      gap: 0.6rem;

      .icon {
        width: 1.5rem;
        height: 1.5rem;
        color: var(--accent-blue);
        flex-shrink: 0;
      }

      .right {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;

        .label {
          color: var(--text-muted);
          font-size: 0.72rem;
        }

        .val {
          color: var(--text-primary);
          font-size: 0.9rem;
          font-weight: 600;
        }
      }
    }
  }
}
</style>
