<template>
  <van-overlay
    :show="loginShow"
    lazy-render
    :z-index="999"
    lock-scroll
    class-name="login-overlay"
  >
    <div class="mains">
      <div class="wrapper" @click.stop>
        <div class="title">{{ $t('deng-lu') }}</div>
        <div class="box">
          <div
            class="item"
            v-for="chain in chains"
            :key="chain.id"
            @click="loginBsc({ chainId: chain.id, chainName: chain.name })"
          >
            <img
              v-if="[56, 97].includes(chain.id)"
              src="@/assets/MetaMaskBnb.png"
            />
            <img v-else src="@/assets/logo.jpg" />
            <span>{{ chain.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </van-overlay>
</template>
<script name="login" setup>
import {
  defineProps,
  getCurrentInstance,
  onMounted,
  watch,
  ref,
  nextTick,
} from 'vue'
import contractStore from '@/store/modules/contract'
import {
  useAccount,
  useDisconnect,
  useSwitchChain,
  useConnect,
  useSignMessage,
  useConnectorClient,
} from '@wagmi/vue'
import { injected } from '@wagmi/connectors'
import { login } from '@/api/request'
import { useUserInfoStorage } from '@/utils/auth'
import { Toast } from 'vant'
import { i18nText as t } from '@/lang'
import bus from '@/utils/bus.js'

const emit = defineEmits(['closeLogin'])
const { setLocalData, setLocalDataAsync, loadUserInfo, getLocalData } =
  useUserInfoStorage()
const { address, chainId: nowChainId, status: accountStatus } = useAccount()
const { connectAsync, connectors, error, isConnected, connector } = useConnect()
const { signMessageAsync } = useSignMessage()
const {
  chains,
  switchChainAsync,
  isPending: isSwitchingChain,
} = useSwitchChain()
const { data: connectorClient, refetch } = useConnectorClient() // 新增refetch方法
const appStore = contractStore()
const { proxy } = getCurrentInstance()
const isSigning = ref(false)
const isRefreshingConnector = ref(false)
const toast = ref(null)

const props = defineProps({
  loginShow: {
    type: Boolean,
    default: false,
  },
})

// 强制刷新连接器状态
const refreshConnector = async () => {
  if (!connector || !connector.value || isRefreshingConnector.value)
    return false

  isRefreshingConnector.value = true
  try {
    // 断开并重新连接当前连接器
    await connector.value.disconnect()
    await connector.value.connect({ chainId: nowChainId.value })
    await nextTick()
    // 手动刷新连接器客户端数据
    await refetch()
    return true
  } catch (err) {
    console.error('刷新连接器状态失败:', err)
    return false
  } finally {
    isRefreshingConnector.value = false
  }
}

// 等待链ID切换到目标值并验证连接器状态
const waitForChainChange = (targetChainId) => {
  return new Promise((resolve) => {
    let checkCount = 0
    const maxChecks = 15 // 增加检查次数
    const checkInterval = 500 // 检查间隔时间

    const checkChain = () => {
      checkCount++

      // 检查链ID是否匹配
      if (nowChainId.value === targetChainId) {
        // 刷新连接器客户端数据
        refetch().then(() => {
          // 验证连接器客户端链ID
          if (
            !connectorClient.value ||
            connectorClient.value.chain.id === targetChainId
          ) {
            resolve(true)
            return
          }

          // 连接器状态不匹配，尝试刷新
          if (checkCount < maxChecks) {
            refreshConnector().then((success) => {
              if (success) {
                resolve(true)
              } else {
                setTimeout(checkChain, checkInterval)
              }
            })
            return
          }
        })
        return
      }

      // 达到最大检查次数
      if (checkCount >= maxChecks) {
        resolve(false)
        return
      }

      // 继续检查
      setTimeout(checkChain, checkInterval)
    }

    checkChain()
  })
}

// 等待连接器客户端初始化完成
const waitForConnectorInit = (targetChainId) => {
  return new Promise((resolve) => {
    let checkCount = 0
    const maxChecks = 15 // 增加检查次数

    const checkInit = () => {
      checkCount++
      // 刷新连接器客户端数据
      refetch().then(() => {
        // 检查连接器是否初始化且链匹配
        if (
          connectorClient.value &&
          connectorClient.value.chain.id === targetChainId
        ) {
          resolve(true)
          return
        }

        // 达到最大检查次数
        if (checkCount >= maxChecks) {
          resolve(false)
          return
        }

        // 继续检查
        setTimeout(checkInit, 500)
      })
    }

    checkInit()
  })
}

const loginBsc = async ({ chainId, chainName }) => {
  try {
    toast.value = Toast.loading({
      duration: 0,
      forbidClick: true,
      message: t('deng-lu-zhong'),
    })
    if (
      isSwitchingChain.value ||
      isSigning.value ||
      isRefreshingConnector.value
    )
      return

    if (accountStatus.value === 'connected') {
      console.log('已连接，当前链ID:', nowChainId.value, '目标链ID:', chainId)

      if (nowChainId.value !== chainId) {
        console.log('开始切换链...')
        toast.value.message = `${t(
          'zheng-zai-qie-huan-dao-nchainname',
        )}\n${chainName}`
        await switchChainAsync({ chainId })

        // 等待链切换完成并验证
        const chainSwitched = await waitForChainChange(chainId)
        if (!chainSwitched) {
          console.error('链切换超时或失败，尝试重新连接')
          // 切换失败时尝试重新连接
          await refreshConnector()
          const reconnected = await waitForChainChange(chainId)
          if (!reconnected) {
            console.error('重新连接也失败')
            toast.value.clear()
            return
          }
        }

        console.log('链切换成功，当前链ID:', nowChainId.value)
      }

      // 再次验证链是否匹配
      if (nowChainId.value !== chainId) {
        console.error('链不匹配，无法签名')
        toast.value.clear()
        return
      }

      await userSignMessage(chainId)
    } else {
      console.log('未连接，开始连接到链:', chainId)
      toast.value.message = `${t(
        'zheng-zai-lian-jie-nchainname',
      )}\n${chainName}`

      // 首次连接时使用链ID参数
      const result = await connectAsync({
        connector: injected(),
        chainId, // 明确指定连接链
      })

      console.log('连接结果', result)
      if (result.accounts.length > 0) {
        // 首次连接后等待连接器初始化
        // toast.value.message = `初始化连接`;
        const connectorReady = await waitForConnectorInit(chainId)

        if (!connectorReady) {
          // 连接器未准备好，尝试刷新
          console.log('连接器未初始化，尝试刷新')
          await refreshConnector()
        }

        if (nowChainId.value !== chainId) {
          console.log('连接后链不匹配，开始切换链...')
          toast.value.message = `${t(
            'zheng-zai-qie-huan-dao-nchainname',
          )}\n${chainName}`
          await switchChainAsync({ chainId })
          const chainSwitched = await waitForChainChange(chainId)
          if (!chainSwitched) {
            console.error('链切换超时或失败')
            toast.value.clear()
            return
          }
        }

        await userSignMessage(chainId)
      }
    }
  } catch (err) {
    console.error('登录过程出错:', err)
    toast.value.clear()
    // 特殊处理链不匹配错误
    if (err.name === 'ConnectorChainMismatchError') {
      console.log('检测到链不匹配，尝试刷新连接器')
      const refreshed = await refreshConnector()
      if (refreshed && nowChainId.value === chainId) {
        await userSignMessage(chainId)
      }
    }
  }
}

// 修改userSignMessage，确保签名前链状态一致
const userSignMessage = async (targetChainId) => {
  if (isSigning.value) return
  isSigning.value = true

  try {
    toast.value.message = t('zheng-zai-qian-ming')

    // 强制刷新连接器客户端数据
    await refetch()

    // 签名前验证链
    console.log(
      '准备签名，当前链ID:',
      nowChainId.value,
      '连接器链ID:',
      connectorClient.value?.chain?.id,
    )

    // 检查链是否匹配
    if (
      connectorClient.value &&
      nowChainId.value !== connectorClient.value.chain.id
    ) {
      console.error('签名前检测到链不匹配，刷新连接器')
      const refreshed = await refreshConnector()
      if (!refreshed) {
        // 最后尝试直接连接目标链
        console.log('最终尝试直接连接目标链')
        if (connector && connector.value) {
          await connector.value.connect({ chainId: targetChainId })
          await nextTick()
          await refetch() // 再次刷新
        } else {
          throw new Error('无法同步连接器链状态')
        }
      }
    }

    // 再次检查链是否匹配，不匹配则抛出明确错误
    if (
      connectorClient.value &&
      connectorClient.value.chain.id !== targetChainId
    ) {
      throw new Error(
        `链不匹配 - 连接器链ID: ${connectorClient.value.chain.id}, 目标链ID: ${targetChainId}`,
      )
    }

    const message = 'welcome to SUPPER-LUCKY, pls sign this message to login!'
    const signature = await signMessageAsync({
      message,
    })

    setLocalData('signature', {
      address: address.value,
      sign: signature,
    })
    toast.value.message = t('qian-ming-cheng-gong')
    await getUserToken(signature)
  } catch (err) {
    console.error('签名过程出错:', err)
    toast.value.message = t('qian-ming-shi-bai')
    throw err // 抛出错误以便上层处理
  } finally {
    isSigning.value = false
    setTimeout(() => {
      if (toast.value) toast.value.clear()
    }, 1000)
  }
}

async function getUserToken(sign) {
  try {
    toast.value.message = t('deng-lu-zhong')
    const data = {
      address: address.value,
      sign: sign,
    }

    const res = await login(data)
    if (res.status === 200) {
      toast.value.message = t('deng-lu-cheng-gong')
      await setLocalDataAsync('token', res.data)
      loadUserInfo()
      bus.emit('refreshData')
      emit('closeLogin')
    }
  } catch (err) {
    toast.value.message = t('deng-lu-shi-bai')
    console.error('获取用户token失败:', err)
  } finally {
    setTimeout(() => {
      if (toast.value) toast.value.clear()
    }, 1000)
  }
}

onMounted(() => {})
</script>
<style lang="less" scoped>
.login-overlay {
  // background-image: url(@/assets/indexBg.png);
  background-size: cover;
  background-repeat: no-repeat;
}
.mains {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  .wrapper {
    background-color: rgba(255, 255, 255, 0.8);
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    width: 90vw;
    position: relative;
    z-index: 2;
    padding-bottom: 20px;
    box-sizing: border-box;
    .title {
      font-family: zihunxingmouhei_trial;
      font-weight: 400;
      font-size: 24px;
      color: #000;
      line-height: 60px;
      text-align: center;
    }
    .box {
      display: flex;
      align-items: center;
      justify-content: center;
      .item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        img {
          width: 50px;
          height: 50px;
          border-radius: 8px;
          overflow: hidden;
        }
        span {
          font-family: MF YuanHei;
          font-weight: 400;
          font-size: 18px;
          line-height: 28px;
          color: #000;
        }
      }
    }
  }
}
</style>
