import { ref, onMounted } from 'vue'

export interface SystemInfo {
  statusBarHeight: number
  safeAreaInsets: {
    top: number
    bottom: number
    left: number
    right: number
  }
  windowWidth: number
  windowHeight: number
  platform: string
  model: string
  system: string
  brand: string
}

export function useSystemInfo() {
  const systemInfo = ref<SystemInfo>({
    statusBarHeight: 0,
    safeAreaInsets: { top: 0, bottom: 0, left: 0, right: 0 },
    windowWidth: 0,
    windowHeight: 0,
    platform: '',
    model: '',
    system: '',
    brand: ''
  })
  
  const getSystemInfo = () => {
    const info = uni.getSystemInfoSync()
    systemInfo.value = {
      statusBarHeight: info.statusBarHeight || 0,
      safeAreaInsets: info.safeAreaInsets || { top: 0, bottom: 0, left: 0, right: 0 },
      windowWidth: info.windowWidth,
      windowHeight: info.windowHeight,
      platform: info.platform,
      model: info.model,
      system: info.system,
      brand: info.brand
    }
    return systemInfo.value
  }
  
  const isIOS = () => {
    return systemInfo.value.platform === 'ios'
  }
  
  const isAndroid = () => {
    return systemInfo.value.platform === 'android'
  }
  
  const isIPhoneX = () => {
    const model = systemInfo.value.model.toLowerCase()
    return model.includes('iphone x') || 
           model.includes('iphone 11') || 
           model.includes('iphone 12') || 
           model.includes('iphone 13') || 
           model.includes('iphone 14') || 
           model.includes('iphone 15') ||
           (isIOS() && systemInfo.value.safeAreaInsets.bottom > 0)
  }
  
  const getSafeAreaBottom = () => {
    return systemInfo.value.safeAreaInsets.bottom || 0
  }
  
  const getSafeAreaTop = () => {
    return systemInfo.value.safeAreaInsets.top || 0
  }
  
  onMounted(() => {
    getSystemInfo()
  })
  
  return {
    systemInfo,
    getSystemInfo,
    isIOS,
    isAndroid,
    isIPhoneX,
    getSafeAreaBottom,
    getSafeAreaTop
  }
}

export function useStatusBarHeight() {
  const statusBarHeight = ref(0)
  
  const getStatusBarHeight = () => {
    const info = uni.getSystemInfoSync()
    statusBarHeight.value = info.statusBarHeight || 0
    return statusBarHeight.value
  }
  
  onMounted(() => {
    getStatusBarHeight()
  })
  
  return {
    statusBarHeight,
    getStatusBarHeight
  }
}
