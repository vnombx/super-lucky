<script setup>
import { computed, ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { i18nText as t } from "@/lang";
// import { setLocale, supportedLocales, type LocaleTag } from "@/i18n";

// const { locale, t } = useI18n()
const open = ref(false);
const useI18 = useI18n();
// const flag: Record<LocaleTag, string> = {
//   "zh-CN": "🇨🇳",
//   "zh-TW": "🇹🇼",
//   en: "🇬🇧",
// };
const actions = reactive([
  {
    name: "简体中文",
    value: "zh",
  },
  {
    name: "English",
    value: "en",
  },
  // {
  //   name: 'Tiếng Việt',
  //   value: 'vi',
  // },
  {
    name: '한국어',
    value: 'ko',
  },
  // {
  //   name: '日本語',
  //   value: 'jp',
  // },
]);
const emit = defineEmits(["changeLanguage"]);
let nowLanguage = ref("ZH");
// const currentFlag = computed(() => flag[locale.value as LocaleTag] ?? '🇨🇳')

function pick(l) {
  // setLocale(l)
  localStorage.setItem("language", l);
  nowLanguage.value = l.toUpperCase();
  useI18.locale.value = l;
  emit("changeLanguage", l);
  // htmlElement.lang = l
  open.value = false;
}
</script>

<template>
  <div class="lang">
    <button
      type="button"
      class="lang-btn"
      :aria-label="t('common.language')"
      @click="open = !open"
    >
      <span class="flag">{{ nowLanguage }}</span>
    </button>
    <Transition name="pop">
      <div v-if="open" class="menu glass-card" role="menu">
        <button
          v-for="l in actions"
          :key="l.value"
          type="button"
          class="menu-item"
          :class="{ on: locale === l.value }"
          @click="pick(l.value)"
        >
          <span class="fi">{{ l.name }}</span>
        </button>
      </div>
    </Transition>
    <div v-if="open" class="backdrop" @click="open = false" />
  </div>
</template>

<style scoped>
.lang {
  position: relative;
}

.lang-btn {
  width: 40px;
  height: 40px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
  display: grid;
  place-items: center;
}

.flag {
  font-size: 1.15rem;
  line-height: 1;
}

.menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  min-width: 150px;
  padding: 0.4rem;
  z-index: 60;
  box-shadow: var(--glass-shadow);
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  width: 100%;
  text-align: left;
  padding: 0.5rem 0.65rem;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
}

.menu-item.on {
  color: var(--accent-blue);
  background: rgba(37, 99, 235, 0.08);
  font-weight: 600;
}

.fi {
  font-size: 1rem;
}

.backdrop {
  position: fixed;
  inset: 0;
  z-index: 55;
}

.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
