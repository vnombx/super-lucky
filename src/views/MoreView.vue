<script setup>
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <div class="page-wrap center">
    <div class="glass-card teaser">
      <h2 class="page-title">{{ t("more.title") }}</h2>
      <p class="big">{{ t("more.teaser") }}</p>
      <p class="desc">{{ t("more.desc") }}</p>
    </div>
  </div>
</template>

<style scoped>
.center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60dvh;
}

.teaser {
  padding: 2rem 1.5rem;
  text-align: center;
  max-width: 360px;
}

.big {
  font-size: 1.75rem;
  font-weight: 800;
  background: linear-gradient(90deg, #2563eb 0%, #dc2626 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin: 0.5rem 0 1rem;
}

.desc {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.6;
}
</style>
