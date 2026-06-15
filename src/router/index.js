import { createRouter, createWebHashHistory } from "vue-router";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("@/views/HomeView.vue"),
      meta: { tab: "home" },
    },
    {
      path: "/upgrade",
      name: "upgrade",
      component: () => import("@/views/UpgradeView.vue"),
      meta: { tab: "upgrade" },
    },
    {
      path: "/assets",
      name: "assets",
      component: () => import("@/views/AssetsView.vue"),
      meta: { tab: "assets" },
    },
    {
      path: "/dividends",
      name: "dividends",
      component: () => import("@/views/DividendsView.vue"),
      meta: { tab: "dividends" },
    },
    {
      path: "/team",
      name: "team",
      component: () => import("@/views/TeamView.vue"),
      meta: { tab: "team" },
    },
    {
      path: "/more",
      name: "more",
      component: () => import("@/views/MoreView.vue"),
      meta: { tab: "more" },
    },
    {
      path: "/record",
      name: "record",
      component: () => import("@/views/record.vue"),
      meta: { tab: "record" },
    },
    {
      path: "/mine",
      name: "mine",
      component: () => import("@/views/MineView.vue"),
      meta: { tab: "mine" },
    },
    {
      path: "/withdrawal",
      name: "withdrawal",
      component: () => import("@/views/withdrawal.vue"),
      meta: { tab: "withdrawal" },
    },
    {
      path: "/invite",
      name: "invite",
      component: () => import("@/views/InviteView.vue"),
      meta: { tab: "invite" },
    },
    {
      path: "/ranking",
      name: "ranking",
      component: () => import("@/views/RankingView.vue"),
      meta: { tab: "ranking" },
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

export default router;
