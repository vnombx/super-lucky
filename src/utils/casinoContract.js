let NODE_ENV = import.meta.env.MODE == "production" ? true : false;

import portalAbi from "./portalAbi.json";

// 测试
let mainContract = "0x0e6d6CeeB3E7151c33C66735422F4f78f9006835";
let usdtTokenContract = "0xC5A25d89470e873E8f37eA2B2E8d2e66181DDEF8";
let tokenContract = "0x3f955A899b51A83E25bac982Ec2B1f1D097cC4cD";
let pairContract = "0xadd04BabAd3769dC6713ac4F37A07a90308894De";
let wrapperPairContract = "0x6979303433c325241bEb43f0597adcE79c9D84B8";
// 正式
if (NODE_ENV) {
  console.log = function () {};
  mainContract = "0x6EEb95D2b41c59FC4bC5342bcDbC427C8c9d2d5E";
  usdtTokenContract = "0x55d398326f99059fF775485246999027B3197955";
  tokenContract = "0x448E4aAd34dd7EB15E8f83Bba061410D409a6666";
  pairContract = "0xfFBC60EA383912224E2C1FD13A1F1E7ddef8E81f";
  wrapperPairContract = "0x75199635db6F03C797aD2162A07F818fe53bCe56";
}

export {
  mainContract,
  portalAbi,
  usdtTokenContract,
  tokenContract,
  pairContract,
  wrapperPairContract,
};
