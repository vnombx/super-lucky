<script setup>
import { ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import { plusXing } from "@/utils/common";
import { rank } from "@/api/request";
import { useUserInfoStorage } from "@/utils/auth";

const { t } = useI18n();
const { getLocalData } = useUserInfoStorage();
const hasToken = computed(() => getLocalData("token"));

const weekList = ref({ rank: [] });
const monthList = ref({ rank: [] });

const weekRange = computed(() => {
  const { startTime, endTime } = weekList.value;
  return `${startTime} ~ ${endTime}`;
});

const monthRange = computed(() => {
  const { startTime, endTime } = monthList.value;
  return `${startTime} ~ ${endTime}`;
});

const fetchWeekRanking = async () => {
  try {
    const res = await rank();
    if (res.status === 200) {
      weekList.value = res.data[0];
      monthList.value = res.data[1];
    }
  } catch (error) {
    console.error("获取排行榜失败:", error);
  }
};

onMounted(() => {
  if (!hasToken.value) return;
  fetchWeekRanking();
});
</script>

<template>
  <div class="page-wrap">
    <p class="page-title">{{ t("ranking") }}</p>

    <section class="glass-card rank-section">
      <div class="rank-header">
        <h3 class="rank-title">{{ t("ranking.week") }}</h3>
        <span class="rank-range">{{ weekRange }}</span>
      </div>
      <div class="rank-table">
        <div class="rank-table-head">
          <span class="col-rank">#</span>
          <span class="col-addr">{{ t("ranking.address") }}</span>
          <span class="col-count">{{ t("ranking.directCount") }}</span>
        </div>
        <div v-if="weekList.rank.length === 0" class="rank-empty">
          <van-empty image-size="5rem" :description="$t('noData')" />
        </div>
        <div
          v-for="(item, index) in weekList.rank"
          :key="'w' + index"
          class="rank-row"
          :class="{ top: index < 3 }"
        >
          <span class="col-rank">
            <span v-if="index < 3" class="medal">{{
              ["🥇", "🥈", "🥉"][index]
            }}</span>
            <span v-else class="rank-num">{{ index + 1 }}</span>
          </span>
          <span class="col-addr">{{ plusXing(item.address, 4) }}</span>
          <span class="col-count">{{ item.count }}</span>
        </div>
      </div>
    </section>

    <section class="glass-card rank-section">
      <div class="rank-header">
        <h3 class="rank-title">{{ t("ranking.month") }}</h3>
        <span class="rank-range">{{ monthRange }}</span>
      </div>
      <div class="rank-table">
        <div class="rank-table-head">
          <span class="col-rank">#</span>
          <span class="col-addr">{{ t("ranking.address") }}</span>
          <span class="col-count">{{ t("ranking.directCount") }}</span>
        </div>
        <div v-if="monthList.rank.length === 0" class="rank-empty">
          <van-empty image-size="5rem" :description="$t('noData')" />
        </div>
        <div
          v-for="(item, index) in monthList.rank"
          :key="'m' + index"
          class="rank-row"
          :class="{ top: index < 3 }"
        >
          <span class="col-rank">
            <span v-if="index < 3" class="medal">{{
              ["🥇", "🥈", "🥉"][index]
            }}</span>
            <span v-else class="rank-num">{{ index + 1 }}</span>
          </span>
          <span class="col-addr">{{ plusXing(item.address, 4) }}</span>
          <span class="col-count">{{ item.count }}</span>
        </div>
      </div>
    </section>

    <p class="rank-tip">{{ t("ranking.tip") }}</p>
  </div>
</template>

<style scoped lang="less">
.rank-section {
  padding: 1rem 1.15rem;
  margin-bottom: 1rem;
}

.rank-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 0.85rem;
}

.rank-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
}

.rank-range {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.rank-table {
  width: 100%;
}

.rank-table-head {
  display: flex;
  align-items: center;
  padding: 0.6rem 0.75rem;
  background: rgba(99, 102, 241, 0.06);
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 0.4rem;
}

.rank-row {
  display: flex;
  align-items: center;
  padding: 0.7rem 0.75rem;
  border-radius: 10px;
  font-size: 0.85rem;
  transition: background 0.2s;

  &:not(:last-child) {
    border-bottom: 1px solid var(--border-light);
  }

  &.top {
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.9),
      rgba(248, 250, 252, 0.95)
    );
    border: 1px solid rgba(99, 102, 241, 0.12);
    border-bottom: 1px solid rgba(99, 102, 241, 0.12);
    margin-bottom: 0.35rem;
  }
}

.col-rank {
  width: 40px;
  text-align: center;
  flex-shrink: 0;
}

.medal {
  font-size: 1.1rem;
}

.rank-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(148, 163, 184, 0.15);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-muted);
}

.col-addr {
  flex: 1;
  font-family: "SF Mono", Monaco, "Cascadia Code", monospace;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
  word-break: break-all;
  min-width: 0;
}

.col-count {
  width: 70px;
  text-align: right;
  flex-shrink: 0;
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--accent-blue, #2563eb);
}

.rank-empty {
  padding: 1rem 0;
}

.rank-tip {
  margin: 0.5rem 0 2rem;
  padding: 0.85rem 1rem;
  font-size: 0.75rem;
  line-height: 1.65;
  color: var(--text-muted);
}
</style>
