import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getAddress, hexToNumber } from 'viem'

export const BSC_CHAIN_ID = 56
export const BSC_HEX = '0x38'

const BSC_PARAMS = {
  chainId: BSC_HEX,
  chainName: 'BNB Smart Chain',
  nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
  rpcUrls: ['https://bsc-dataseed.binance.org'] as const,
  blockExplorerUrls: ['https://bscscan.com'] as const,
}

export const useWalletStore = defineStore('wallet', () => {
  const address = ref<`0x${string}` | null>(null)
  const chainId = ref<number | null>(null)
  const status = ref<'idle' | 'connecting' | 'connected'>('idle')
  const error = ref<string | null>(null)

  const isConnected = computed(() => !!address.value)
  const isBsc = computed(() => chainId.value === BSC_CHAIN_ID)

  function shortAddress(a: string) {
    return `${a.slice(0, 6)}…${a.slice(-4)}`
  }

  async function refreshChain() {
    const eth = window.ethereum
    if (!eth) return
    try {
      const id = await eth.request({ method: 'eth_chainId' })
      chainId.value = typeof id === 'string' ? hexToNumber(id as `0x${string}`) : Number(id)
    } catch {
      chainId.value = null
    }
  }

  async function connect() {
    const eth = window.ethereum
    if (!eth) {
      error.value = 'No injected wallet'
      return
    }
    error.value = null
    status.value = 'connecting'
    try {
      const accounts = (await eth.request({ method: 'eth_requestAccounts' })) as string[]
      if (accounts[0]) address.value = getAddress(accounts[0] as `0x${string}`)
      await refreshChain()
      status.value = 'connected'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Connect failed'
      status.value = 'idle'
    }
  }

  function disconnect() {
    address.value = null
    chainId.value = null
    status.value = 'idle'
  }

  async function switchToBsc() {
    const eth = window.ethereum
    if (!eth) return
    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BSC_HEX }],
      })
    } catch (e: unknown) {
      const code = (e as { code?: number })?.code
      if (code === 4902) {
        await eth.request({
          method: 'wallet_addEthereumChain',
          params: [BSC_PARAMS],
        })
      } else {
        throw e
      }
    }
    await refreshChain()
  }

  function bindEvents() {
    const eth = window.ethereum
    if (!eth?.on) return
    const onAccounts = (...args: unknown[]) => {
      const accs = args[0] as string[] | undefined
      if (accs?.[0]) address.value = getAddress(accs[0] as `0x${string}`)
      else disconnect()
    }
    const onChain = (...args: unknown[]) => {
      const hex = String(args[0] ?? '')
      chainId.value = hexToNumber(hex as `0x${string}`)
    }
    eth.on('accountsChanged', onAccounts)
    eth.on('chainChanged', onChain)
    return () => {
      eth.removeListener?.('accountsChanged', onAccounts)
      eth.removeListener?.('chainChanged', onChain)
    }
  }

  return {
    address,
    chainId,
    status,
    error,
    isConnected,
    isBsc,
    shortAddress,
    connect,
    disconnect,
    switchToBsc,
    refreshChain,
    bindEvents,
  }
})
