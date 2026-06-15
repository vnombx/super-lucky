<script setup>
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(["close"]);

const router = useRouter();
const route = useRoute();
const { t } = useI18n();

const links = computed(() => [
  { path: "/", label: t("nav.home") },
  { path: "/mine", label: t("nav.mine") },
  { path: "/upgrade", label: t("nav.upgrade") },
  { path: "/assets", label: t("nav.assets") },
  // { path: "/dividends", label: t("nav.dividends") },
  { path: "/team", label: t("nav.team") },
  { path: "/invite", label: t("nav.invite") },
  { path: "/ranking", label: t("ranking") },
  { path: "/more", label: t("nav.more") },
]);

function go(path) {
  router.push(path);
  emit("close");
}

function onBackdrop() {
  emit("close");
}

function goAssets() {
  router.push("/assets");
  emit("close");
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div v-if="open" class="drawer-root" @keydown.escape="$emit('close')">
        <div class="backdrop" @click="onBackdrop" />
        <aside class="panel" aria-label="Menu">
          <div class="panel-head">
            <div class="brand-mini">
              <span class="logo-w" aria-hidden="true">S</span>
              <span class="brand-txt">{{ t("app.name") }}</span>
            </div>
            <div class="cta-row">
              <button type="button" class="pill-btn" @click="goAssets">
                {{ t("nav.assets") }}
              </button>
              <button type="button" class="pill-btn ghost" @click="onBackdrop">
                BSC
              </button>
            </div>
          </div>
          <nav class="nav-list">
            <button
              v-for="item in links"
              :key="item.path"
              type="button"
              class="nav-link"
              :class="{ active: route.path === item.path }"
              @click="go(item.path)"
            >
              <span class="nav-label">{{ item.label }}</span>
            </button>
          </nav>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-root {
  position: fixed;
  inset: 0;
  z-index: 200;
  pointer-events: none;
}

.drawer-root > * {
  pointer-events: auto;
}

.backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.25);
  backdrop-filter: blur(2px);
}

.panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(86vw, 300px);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-radius: 24px 0 0 24px;
  box-shadow: -8px 0 48px rgba(15, 23, 42, 0.12);
  padding: 1.25rem 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
}

.brand-mini {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-w {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 1.1rem;
  color: #fff;
  background: linear-gradient(135deg, #2563eb 0%, #ec4899 55%, #dc2626 100%);
}

.brand-txt {
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text-primary);
}

.cta-row {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.pill-btn {
  flex: 1;
  text-align: center;
  padding: 0.55rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #fff;
  border: none;
  cursor: pointer;
  background: linear-gradient(90deg, #2563eb 0%, #dc2626 100%);
}

.pill-btn.ghost {
  background: rgba(37, 99, 235, 0.12);
  color: var(--accent-blue);
}

.panel-head {
  border-bottom: 1px solid var(--border-light);
  padding-bottom: 1rem;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-link {
  display: block;
  width: 100%;
  text-align: left;
  padding: 0.75rem 0.65rem;
  border: none;
  border-radius: 14px;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.nav-link.active {
  background: rgba(37, 99, 235, 0.08);
  color: var(--accent-blue);
}

.nav-label {
  color: var(--text-secondary);
  font-weight: 500;
}

.nav-link.active .nav-label {
  font-weight: 700;
  background: linear-gradient(90deg, #2563eb, #dc2626);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.25s ease;
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-fade-enter-active .panel,
.drawer-fade-leave-active .panel {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-fade-enter-from .panel,
.drawer-fade-leave-to .panel {
  transform: translateX(100%);
}
</style>
