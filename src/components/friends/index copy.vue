<template>
  <van-collapse
    v-model="activeNames"
    class="boxs"
    v-for="(item, index) in data"
    :key="index"
  >
    <van-collapse-item :name="item.address" @click="handleClick(item)">
      <template #title>
        <div class="title f-r-b-c">
          <div class="f-r-c-c">
            <div class="address">{{ plusXing(item.address, 7, 5) }}</div>
            <img class="lv" src="@/assets/F0.png" alt="" />
            <div v-if="item.valid" class="show">{{ $t("you-xiao") }}</div>
            <div v-else class="hide">{{ $t("wu-xiao") }}</div>
          </div>
        </div>
      </template>
      <div class="content">
        <div class="item f-r-c-s">
          <img class="icon" src="@/assets/yeji.png" alt="" />
          <div class="right f-c-c-s">
            <div class="label">{{ $t("yeji") }}</div>
            <div class="val">{{ item.allPerformance }}</div>
          </div>
        </div>
        <div class="item f-r-c-s">
          <img class="icon" src="@/assets/shequ.png" alt="" />
          <div class="right f-c-c-s">
            <div class="label">{{ $t("she-qu-ren-shu") }}</div>
            <div class="val">{{ item.childCount }}</div>
          </div>
        </div>
        <div class="item f-r-c-s">
          <img class="icon" src="@/assets/daqu.png" alt="" />
          <div class="right f-c-c-s">
            <div class="label">{{ $t("da-qu-ye-ji") }}</div>
            <div class="val">{{ item.bigRegionPerformance }}</div>
          </div>
        </div>
        <div class="item f-r-c-s">
          <img class="icon" src="@/assets/daqu.png" alt="" />
          <div class="right f-c-c-s">
            <div class="label">{{ $t("xiao-qu-ye-ji") }}</div>
            <div class="val">{{ item.minRegionPerformance }}</div>
          </div>
        </div>
      </div>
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
  padding: 0.9375rem 0.625rem;
  border-radius: 0.3125rem;
  border: 0.03125rem solid #1dfff3;
  margin-bottom: 0.78125rem;

  :deep(.van-cell) {
    background: transparent;
    padding: 0;

    &::after {
      content: none;
    }
  }

  :deep(.van-collapse-item__content) {
    background: transparent;
    padding: 0;
  }

  .content {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    margin-top: 0.9375rem;

    .item {
      width: 50%;
      display: flex;
      align-items: center;
      margin-bottom: 0.78125rem;

      .icon {
        width: 1.4375rem;
        height: 1.3125rem;
      }

      .right {
        margin-left: 0.3125rem;
        font-size: 0.6875rem;

        .label {
          color: #fff;
        }

        .val {
          color: #fff;
          font-size: 0.8125rem;
        }
      }
    }
  }

  .address {
    color: #fff;
    font-size: 1rem;
    min-width: 8.125rem;
  }

  .lv {
    width: 1.25rem;
    height: 1.25rem;
    margin-left: 0.3125rem;
  }

  .show {
    color: #000;
    padding: 0.0625rem 0.25rem;
    border-radius: 0.25rem;
    background: #f5de12;
    font-size: 0.75rem;
    margin-left: 0.625rem;
  }

  .hide {
    color: #000;
    padding: 0.0625rem 0.25rem;
    border-radius: 0.25rem;
    background: #ccc;
    font-size: 0.75rem;
    margin-left: 0.625rem;
    width: fit-content;
  }

  .select {
    transition: all 0.5s ease;
  }

  .select-on {
    transform: rotate(90deg);
  }
}
</style>