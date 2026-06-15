import { defineStore } from "pinia";
const contractStore = defineStore("contract", {
  state: () => ({
    selfData: {},
    goodslist: [],
  }),
  actions: {
    SET_selfData(payload) {
      this.selfData = payload;
    },
    SET_goodslist(payload) {
      this.goodslist = payload;
    },
  },
});

export default contractStore;
