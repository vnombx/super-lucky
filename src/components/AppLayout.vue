<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import WalletBar from "./WalletBar.vue";
import LanguageSwitcher from "./LanguageSwitcher.vue";
import SideDrawer from "./SideDrawer.vue";

const route = useRoute();
const { t } = useI18n();
const menuOpen = ref(false);

const pageTitle = computed(() => {
  const m = route.meta.tab as string | undefined;
  if (m === "home") return t("app.name");
  if (m === "upgrade") return t("nav.upgrade");
  if (m === "assets") return t("nav.assets");
  if (m === "dividends") return t("nav.dividends");
  if (m === "team") return t("nav.team");
  if (m === "more") return t("nav.more");
  if (m === "mine") return t("nav.mine");
  return "Super Lucky";
});
</script>

<template>
  <div class="layout">
    <header class="top-bar">
      <div class="brand">
        <div class="logo-mark" aria-hidden="true">
          <span class="logo-w">S</span>
        </div>
        <div class="brand-text">
          <span class="brand-name">{{ pageTitle }}</span>
          <span v-if="route.name === 'home'" class="brand-sub">{{
            t("app.tagline")
          }}</span>
        </div>
      </div>

      <div class="top-actions">
        <WalletBar />
        <LanguageSwitcher />
        <button
          type="button"
          class="menu-btn"
          aria-label="Menu"
          @click="menuOpen = true"
        >
          <span class="burger" />
        </button>
      </div>
    </header>

    <main class="main">
      <slot />
    </main>

    <SideDrawer :open="menuOpen" @close="menuOpen = false" />
  </div>
</template>

<style scoped>
.layout {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.top-bar {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 0.9rem 0.65rem;
  margin: 0.35rem 0.65rem 0;
  gap: 0.65rem;
  background: rgba(255, 255, 255, 0.42);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.06);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}

.logo-mark {
  flex-shrink: 0;
}

.logo-w {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 1.15rem;
  color: #fff;
  background: linear-gradient(145deg, #ec4899 0%, #a855f7 45%, #6366f1 100%);
  box-shadow: 0 6px 20px rgba(236, 72, 153, 0.3);
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-name {
  font-weight: 700;
  font-size: 1.02rem;
  letter-spacing: -0.03em;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-sub {
  font-size: 0.62rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
}

.menu-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.85);
  display: grid;
  place-items: center;
  padding: 0;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
}

.burger {
  width: 16px;
  height: 12px;
  background: linear-gradient(#0f172a, #0f172a) 0 0 / 16px 2px no-repeat,
    linear-gradient(#0f172a, #0f172a) 0 5px / 16px 2px no-repeat,
    linear-gradient(#0f172a, #0f172a) 0 10px / 16px 2px no-repeat;
  opacity: 0.75;
}

.main {
  flex: 1;
  padding-bottom: 0.5rem;
}
</style>
