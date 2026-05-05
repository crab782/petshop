import { onMounted, ref } from 'vue'

export interface NetworkStatus {
  isConnected: boolean
  networkType: string
}

export function useNetwork() {
  const networkStatus = ref<NetworkStatus>({
    isConnected: true,
    networkType: 'unknown'
  })
  
  const getNetworkType = () => {
    uni.getNetworkType({
      success: (res) => {
        networkStatus.value.networkType = res.networkType
      }
    })
  }
  
  const checkNetworkConnection = () => {
    return new Promise((resolve, reject) => {
      uni.getNetworkType({
        success: (res) => {
          networkStatus.value.networkType = res.networkType
          if (res.networkType === 'none') {
            networkStatus.value.isConnected = false
            reject(new Error('网络未连接'))
          } else {
            networkStatus.value.isConnected = true
            resolve(true)
          }
        },
        fail: () => {
          networkStatus.value.isConnected = false
          reject(new Error('无法获取网络状态'))
        }
      })
    })
  }
  
  const onNetworkStatusChange = (callback: (status: NetworkStatus) => void) => {
    uni.onNetworkStatusChange((res) => {
      networkStatus.value = {
        isConnected: res.isConnected,
        networkType: res.networkType
      }
      callback(networkStatus.value)
    })
  }
  
  onMounted(() => {
    getNetworkType()
    onNetworkStatusChange((status) => {
      console.log('网络状态变化:', status)
    })
  })
  
  return {
    networkStatus,
    getNetworkType,
    checkNetworkConnection,
    onNetworkStatusChange
  }
}
