import { createConfig, createStorage, http } from "@wagmi/vue";
import { metaMask } from "@wagmi/vue/connectors";
// 先导入所有可能需要的链
import { bscTestnet, bsc } from "@wagmi/vue/chains";

// 根据环境变量决定使用的链
let chains;
let transports;
if (import.meta.env.MODE == "production") {
  // 生产环境使用主网链
  chains = [bsc];
  transports = {
    [bsc.id]: http(),
  };
} else {
  // 开发环境只使用测试链
  chains = [bscTestnet];
  transports = {
    [bscTestnet.id]: http(),
  };
}

export const config = createConfig({
  chains,
  connectors: [metaMask()],
  storage: createStorage({ storage: localStorage, key: "vite-vue" }),
  transports,
});
