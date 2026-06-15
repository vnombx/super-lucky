<template>
  <div class="page-wrap">
    <section class="glass-card block">
      <h2 class="page-title">{{ $t("yuezhe-he") }}</h2>
      <div class="big-stat">
        <span class="stat-value">{{ KeepDecimal(totalUsdt) }} USDT</span>
      </div>
    </section>

    <div class="list">
      <section
        v-for="item in list"
        :key="item.title"
        class="glass-card block"
        @click="toDesc($event, `/record`, { type: item.title })"
      >
        <h3 class="sub">
          <span>{{ item.title }}</span>
          <span>{{ $t("xiang-qing") }}</span>
        </h3>
        <div class="stat-row">
          <span class="stat-label">{{ $t("yu-e") }}</span>
          <span class="stat-value">{{ KeepDecimal(item.blc) }}</span>
        </div>
        <div class="btn-container" v-if="item.withdrawal !== false">
          <button
            type="button"
            class="btn-primary full"
            @click="
              toDesc($event, `/withdrawal`, {
                type: item.title,
                tokenType: item.title,
              })
            "
          >
            {{ $t("withdrawal") }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
<script setup>
import { reactive, onMounted, ref, computed } from "vue";
import { useRouter } from "vue-router";
import { access, conf } from "@/api/request";
import { KeepDecimal } from "@/utils/common";
import { useUserInfoStorage } from "@/utils/auth";

const router = useRouter();
const { getLocalData } = useUserInfoStorage();
const hasToken = computed(() => getLocalData("token"));
const list = reactive([
  {
    title: "USDT",
    blc: "0",
  },
  {
    title: "USDT_LOCK",
    blc: "0",
    withdrawal: false,
  },
  {
    title: "SKP",
    blc: "0",
  },
  {
    title: "SKP_LOCK",
    blc: "0",
    withdrawal: false,
  },
  {
    title: "TLK",
    blc: "0",
  },
]);
const totalUsdt = ref("0");

const toDesc = (e, url, params) => {
  e.stopPropagation();
  router.push({
    path: url,
    query: params,
  });
};

onMounted(async () => {
  if (!hasToken.value) return;
  let res = await access();
  if (res.status == 200) {
    list[0].blc = res.data.usdtBalance;
    list[1].blc = res.data.lockUsdtBalance;
    list[2].blc = res.data.tokenBalance;
    list[3].blc = res.data.lockTokenBalance;
    list[4].blc = res.data.tlkBalance;

    let { data, status } = await conf();
    if (status == 200) {
      totalUsdt.value = KeepDecimal(
        list[0].blc +
          list[1].blc +
          list[2].blc * data.tokenPrice +
          list[3].blc * data.tokenPrice +
          list[4].blc * data.tlkPrice,
      );
    }
  }
});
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  span:nth-child(2) {
    font-size: 0.85rem;
    color: var(--accent-blue);
    font-weight: normal;
  }
}

.big-stat {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.stat-value {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.btn-container {
  margin-top: 0.75rem;
}

.full {
  width: 100%;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.8rem 1.35rem;
  border: none;
  border-radius: 999px;
  background: var(--gradient-cta);
  color: #ffffff;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 8px 28px rgba(37, 99, 235, 0.28);
}

.btn-primary:hover {
  background: var(--gradient-cta-hover);
  transform: translateY(-2px);
  box-shadow: 0 12px 32px rgba(37, 99, 235, 0.35);
}

.btn-primary:active {
  transform: translateY(0);
}

.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--glass-shadow);
}

.list {
  margin-top: 0.5rem;
}
</style>
