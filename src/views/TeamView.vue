<script setup>
import { useI18n } from "vue-i18n";
import { useWalletStore } from "@/stores/wallet";
import { useDemoProfileStore } from "@/stores/demoProfile";
import friends from "@/components/friends";
import { childrenPage, addressPublicRel, count9 } from "@/api/request";
import { ref, onMounted, computed } from "vue";
import { useAccount } from "@wagmi/vue";
import { plusXing } from "@/utils/common";
import { useUserInfoStorage } from "@/utils/auth";

const { address } = useAccount();
const { getLocalData } = useUserInfoStorage();
const hasToken = computed(() => getLocalData("token"));
const { t } = useI18n();
const child = ref([]);
const wallet = useWalletStore();
const teamLevelCounts = ref([]);
const teamCount = ref([0, 0]);
const list = ref([]);
const loading = ref(false);
const finished = ref(false);
const page = ref(1);
const onLoad = async () => {
  if (!hasToken.value) {
    loading.value = false;
    finished.value = true;
    return;
  }
  let res = await childrenPage();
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
onMounted(() => {
  if (!hasToken.value) return;
  addressPublicRel().then((res) => {
    teamCount.value = res.data;
  });
  count9().then((res) => {
    teamLevelCounts.value = res.data;
  });
});
</script>

<template>
  <div class="page-wrap">
    <h2 class="page-title">{{ t("team.title") }}</h2>
    <p class="tagline">{{ t("team.matrixHint") }}</p>

    <section class="glass-card block">
      <div class="stat-row">
        <span class="stat-label">{{ t("team.direct") }}</span>
        <span class="stat-value">{{ teamCount[0] }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">{{ t("team.total") }}</span>
        <span class="stat-value">{{ teamCount[1] }}</span>
      </div>
    </section>
    <section class="glass-card team-card">
      <h3 class="sub-title" style="margin-top: 0">
        {{ $t("yong-hu-9-dai-ren-shu") }}
      </h3>
      <p class="section-sub">L1–L9</p>
      <ul class="level-grid">
        <li v-for="(count, i) in teamLevelCounts" :key="i" class="level-cell">
          <span class="lv">L{{ i + 1 }}</span>
          <span class="num">{{ count }}</span>
        </li>
      </ul>
    </section>
    <section class="glass-card tree">
      <div class="tree-title">
        {{ t("team.title") }}
      </div>
      <div class="matrix">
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
                      <div class="val">
                        {{ plusXing(item.address, 4) }}
                      </div>
                      <van-tag
                        type="primary"
                        size="medium"
                        class="level-tag"
                        @click="copy(item.level)"
                      >
                        L{{ item.level }}
                      </van-tag>
                    </div>
                    <div class="infoDown">
                      <div class="time">{{ item.createdTime }}</div>
                      <van-tag
                        :type="item.activate ? 'success' : 'danger'"
                        size="medium"
                      >
                        {{ item.activate ? t("activate") : t("notActivate") }}
                      </van-tag>
                    </div>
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
      </div>
    </section>
  </div>
</template>

<style scoped lang="less">
.tagline {
  margin: -0.5rem 0 1rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.block {
  padding: 1rem;
  margin-bottom: 1rem;
  .stat-row:nth-child(1) {
    padding-top: 0;
  }
  .stat-row:nth-child(2) {
    padding-bottom: 0;
  }
}

.tree {
  padding: 1rem;
}
.sub-title {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
}
.tree-title {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}
.team-card {
  padding: 1rem 1.15rem;
  margin-bottom: 1rem;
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
.matrix {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  :deep(.van-list) {
    width: 100%;
  }
}

.cell.tx-cell {
  width: 100%;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.9),
    rgba(248, 250, 252, 0.95)
  );
  border-radius: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(226, 232, 240, 0.8);
  transition: all 0.25s ease;

  &:active {
    transform: scale(0.98);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  }
}

.info {
  padding: 4px 0;
}

.values {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.infoUp {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.infoDown {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.val {
  font-family: "SF Mono", Monaco, "Cascadia Code", monospace;
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  letter-spacing: -0.3px;
  word-break: break-all;
  line-height: 1.4;
  flex: 1;
  min-width: 0;
}

.time {
  font-size: 13px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 6px;

  &::before {
    content: "🕐";
    font-size: 12px;
  }
}

.level-tag {
  cursor: pointer;

  &:active {
    opacity: 0.8;
  }
}

.node {
  min-width: 72px;
  padding: 0.6rem 0.75rem;
  border-radius: 12px;
  border: 1px solid var(--border-light);
  background: rgba(255, 255, 255, 0.72);
  text-align: center;
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--text-primary);
}

.node.root {
  background: linear-gradient(
    135deg,
    rgba(219, 234, 254, 0.95),
    rgba(254, 226, 226, 0.75)
  );
  border-color: rgba(37, 99, 235, 0.2);
}

.node.small {
  min-width: 52px;
  font-size: 0.75rem;
  opacity: 0.9;
}

.row {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}

.r2 {
  gap: 0.4rem;
  flex-wrap: wrap;
  max-width: 280px;
}

.placeholder {
  margin: 1rem 0 0;
  font-size: 0.75rem;
  color: var(--text-muted);
  line-height: 1.5;
  text-align: center;
}
</style>
