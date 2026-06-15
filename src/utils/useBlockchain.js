import { ref, computed } from "vue";
import {
  useAccount,
  useBalance,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "@wagmi/vue";
import { erc20Abi } from "viem"; // viem 库提供了标准的 ERC-20 ABI
import { portalAbi, mainContract } from "./casinoContract";

export function useBlockchain() {
  // 1. 获取当前账户信息
  const { address, isConnected, connector } = useAccount();

  // 2. 获取主币余额
  const { data: mainBalance, queryKey: mainBalanceQueryKey } = useBalance({
    address: address,
  });

  // 3. 获取代币余额的函数
  function getTokenBalance(tokenAddress) {
    return useReadContract({
      abi: erc20Abi,
      address: tokenAddress,
      functionName: "balanceOf",
      args: [address],
      // 只有当地址有效且已连接时才启用查询
      query: {
        enabled: computed(() => !!address && isConnected),
      },
    });
  }

  // 4. 获取授权额度的函数
  function getTokenAllowance(tokenAddress, spenderAddress) {
    return useReadContract({
      abi: erc20Abi,
      address: tokenAddress,
      functionName: "allowance",
      args: [address, spenderAddress],
      query: {
        enabled: computed(() => !!address && isConnected),
      },
    });
  }

  // 5. 通用的调用合约方法
  const {
    writeContractAsync: executeContract,
    data: writeHash,
    isPending: isWritePending,
    isSuccess: isWriteSuccess,
    isError: isWriteError,
    error: writeError,
  } = useWriteContract();

  // 7. 代币授权
  async function approveToken(tokenAddress, spenderAddress, amount) {
    return await executeContract({
      abi: erc20Abi,
      address: tokenAddress,
      functionName: "approve",
      args: [spenderAddress, amount],
    });
  }
  // 8. 充值方法
  async function rechargeToken(
    isMainToken,
    mainContract,
    tokenAddress,
    amount,
  ) {
    let parms = {
      abi: portalAbi,
      address: mainContract,
      functionName: "recharge",
      args: [tokenAddress, amount],
      value: isMainToken ? amount : 0,
    };
    return await executeContract(parms);
  }
  // 8. 提现方法
  async function claimToken(tokenAddress, address, amount, salt, sign) {
    return await executeContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "claim",
      args: [tokenAddress, address, amount, salt, sign],
    });
  }
  async function levelUp(toLevel) {
    return await executeContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "levelUp",
      args: [toLevel],
    });
  }
  function stakingAmounts(address) {
    return useReadContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "stakingAmounts",
      args: [address],
    });
  }
  async function stakeLP(amount) {
    return await executeContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "stakeLP",
      args: [amount],
    });
  }
  async function sellWrapperPair(amount) {
    return await executeContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "sellWrapperPair",
      args: [amount],
    });
  }
  function stakingTimes(address) {
    return useReadContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "stakingTimes",
      args: [address],
    });
  }
  async function unstakeLP(amount) {
    return await executeContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "unstakeLP",
      args: [amount],
    });
  }
  async function activate() {
    return await executeContract({
      abi: portalAbi,
      address: mainContract,
      functionName: "activate"
    });
  }
  return {
    // 账户状态
    address,
    // 连接状态
    isConnected,
    // 连接器
    connector,
    // 余额
    mainBalance,
    // 主币余额查询键
    mainBalanceQueryKey,
    // 代币余额查询函数
    getTokenBalance,
    // 授权额度查询函数
    getTokenAllowance,
    // 授权函数
    approveToken,
    // 充值函数
    rechargeToken,
    // 提现函数
    claimToken,
    levelUp,
    stakingAmounts,
    stakeLP,
    sellWrapperPair,
    stakingTimes,
    unstakeLP,
    activate,
  };
}
