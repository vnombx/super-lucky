import { defineStore } from "pinia";
const userInfoStore = defineStore("userInfo", {
  state: () => ({
    userInfo: {},
  }),
  actions: {
    SET_selfInfo(payload) {
      this.userInfo = payload;
    },
  },
});

export default userInfoStore;
