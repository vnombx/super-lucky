import { defineStore } from 'pinia'
import { ref } from 'vue'

/** Mock profile until smart contracts are wired */
export const useDemoProfileStore = defineStore('demoProfile', () => {
  const activated = ref(false)
  const level = ref(1)
  const hashPower = ref(0)
  const globalHashPower = ref(1_250_000)
  const estRewardUsd = ref(0)
  const holdingTokens = ref('0')
  const releasedTokens = ref('0')
  const pendingTokens = ref('0')
  const mcapUsd = ref('—')
  const directCount = ref(0)
  const teamCount = ref(0)

  const pendingUpgradeRewardUsdt = ref(128)
  const pendingDeadline = ref<number | null>(null)
  const claimedUpgradeRows = ref<{ amount: string; at: string }[]>([])

  const dividendHistory = ref<{ amount: string; at: string }[]>([])
  const pendingDividend = ref('0')

  /** LP 余额与质押（演示，对接合约后由链上读取） */
  const lpBalance = ref('0')
  const lpStaked = ref('0')
  /** 团队各层人数 L1…L9（演示） */
  const teamLevelCounts = ref<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0])

  function mockActivate() {
    activated.value = true
    level.value = 1
    hashPower.value = 300
    estRewardUsd.value = 200
    pendingDeadline.value = Date.now() + 48 * 3600 * 1000
    directCount.value = 2
    teamCount.value = 6
    lpBalance.value = '128.56'
    lpStaked.value = '32.00'
    teamLevelCounts.value = [4, 8, 12, 20, 15, 10, 6, 75, 150]
  }

  /** ratio: 0–1，卖出当前可用 LP 的比例 */
  function demoSellLp(ratio: number) {
    const r = Math.min(1, Math.max(0, ratio))
    const b = parseFloat(lpBalance.value) || 0
    if (b <= 0 || r <= 0) return
    lpBalance.value = (b * (1 - r)).toFixed(2)
  }

  function demoStakeLp() {
    const b = parseFloat(lpBalance.value) || 0
    if (b < 1) return
    const move = Math.min(b, 10)
    lpBalance.value = (b - move).toFixed(2)
    lpStaked.value = ((parseFloat(lpStaked.value) || 0) + move).toFixed(2)
  }

  function demoUnstakeLp() {
    const s = parseFloat(lpStaked.value) || 0
    if (s < 1) return
    const move = Math.min(s, 10)
    lpStaked.value = (s - move).toFixed(2)
    lpBalance.value = ((parseFloat(lpBalance.value) || 0) + move).toFixed(2)
  }

  function mockUpgradePay() {
    if (level.value < 9) {
      level.value += 1
      hashPower.value = Math.round(hashPower.value * 1.5)
      estRewardUsd.value = Math.round(estRewardUsd.value * 2.2)
      pendingUpgradeRewardUsdt.value = 80 + level.value * 20
      pendingDeadline.value = Date.now() + 48 * 3600 * 1000
    }
  }

  function claimPendingDemo(isExpired: boolean) {
    if (pendingUpgradeRewardUsdt.value > 0 && !isExpired) {
      claimedUpgradeRows.value.unshift({
        amount: String(pendingUpgradeRewardUsdt.value),
        at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      })
      pendingUpgradeRewardUsdt.value = 0
      pendingDeadline.value = null
    }
  }

  return {
    activated,
    level,
    hashPower,
    globalHashPower,
    estRewardUsd,
    holdingTokens,
    releasedTokens,
    pendingTokens,
    mcapUsd,
    directCount,
    teamCount,
    pendingUpgradeRewardUsdt,
    pendingDeadline,
    claimedUpgradeRows,
    dividendHistory,
    pendingDividend,
    lpBalance,
    lpStaked,
    teamLevelCounts,
    mockActivate,
    mockUpgradePay,
    claimPendingDemo,
    demoSellLp,
    demoStakeLp,
    demoUnstakeLp,
  }
})
