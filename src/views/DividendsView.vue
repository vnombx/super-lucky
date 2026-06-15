<script setup>
import { useI18n } from 'vue-i18n'
import { useDemoProfileStore } from '@/stores/demoProfile'

const { t } = useI18n()
const demo = useDemoProfileStore()
</script>

<template>
  <div class="page-wrap">
    <h2 class="page-title">{{ t('nav.dividends') }}</h2>

    <section class="glass-card block">
      <div class="stat-row">
        <span class="stat-label">{{ t('dividends.personalPower') }}</span>
        <span class="stat-value">{{ demo.hashPower }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">{{ t('dividends.globalPower') }}</span>
        <span class="stat-value">{{ demo.globalHashPower.toLocaleString() }}</span>
      </div>
    </section>

    <section class="glass-card block">
      <h3 class="sub">{{ t('dividends.pending') }}</h3>
      <div class="big">{{ demo.pendingDividend }} USDT</div>
    </section>

    <section class="glass-card block">
      <h3 class="sub">{{ t('dividends.history') }}</h3>
      <ul v-if="demo.dividendHistory.length" class="list">
        <li v-for="(r, i) in demo.dividendHistory" :key="i">
          <span>{{ r.at }}</span>
          <span class="amt">{{ r.amount }} USDT</span>
        </li>
      </ul>
      <p v-else class="empty">{{ t('upgrade.noClaimed') }}</p>
    </section>
  </div>
</template>

<style scoped>
.block {
  padding: 1rem 1.1rem;
  margin-bottom: 1rem;
}

.sub {
  margin: 0 0 0.65rem;
  font-size: 0.95rem;
}

.big {
  font-size: 1.5rem;
  font-weight: 700;
  background: var(--gradient-text);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.list li {
  display: flex;
  justify-content: space-between;
  padding: 0.55rem 0;
  border-bottom: 1px solid var(--border-light);
  font-size: 0.85rem;
  color: var(--text-muted);
}

.amt {
  color: var(--accent-blue);
  font-weight: 600;
}

.empty {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.88rem;
}
</style>
