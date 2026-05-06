interface NavigateToOptions {
  url: string
  fail?: (err: any) => void
}

interface RedirectOptions {
  url: string
  fail?: (err: any) => void
}

interface SwitchTabOptions {
  url: string
  fail?: (err: any) => void
}

interface ReLaunchOptions {
  url: string
  fail?: (err: any) => void
}

interface BackOptions {
  delta?: number
  fail?: (err: any) => void
}

/**
 * 封装 uni.navigateTo
 * 保留 2 页历史，超过则自动使用 redirectTo
 * @param options 配置项
 * @returns Promise
 */
export function navigateTo(options: string | NavigateToOptions): Promise<void> {
  const url = typeof options === 'string' ? options : options.url
  const failCallback = typeof options === 'string' ? undefined : options.fail
  
  return new Promise((resolve, reject) => {
    uni.navigateTo({
      url,
      success: () => {
        resolve()
      },
      fail: (err) => {
        if (failCallback) {
          failCallback(err)
        }
        reject(err)
      }
    })
  })
}

/**
 * 封装 uni.redirectTo
 * 关闭当前页面，跳转到应用内某个页面
 * @param options 配置项
 * @returns Promise
 */
export function redirectTo(options: string | RedirectOptions): Promise<void> {
  const url = typeof options === 'string' ? options : options.url
  const failCallback = typeof options === 'string' ? undefined : options.fail
  
  return new Promise((resolve, reject) => {
    uni.redirectTo({
      url,
      success: () => {
        resolve()
      },
      fail: (err) => {
        if (failCallback) {
          failCallback(err)
        }
        reject(err)
      }
    })
  })
}

/**
 * 封装 uni.switchTab
 * 跳转到 tabBar 页面
 * @param options 配置项
 * @returns Promise
 */
export function switchTab(options: string | SwitchTabOptions): Promise<void> {
  const url = typeof options === 'string' ? options : options.url
  const failCallback = typeof options === 'string' ? undefined : options.fail
  
  return new Promise((resolve, reject) => {
    uni.switchTab({
      url,
      success: () => {
        resolve()
      },
      fail: (err) => {
        if (failCallback) {
          failCallback(err)
        }
        reject(err)
      }
    })
  })
}

/**
 * 封装 uni.reLaunch
 * 关闭所有页面，打开到应用内的某个页面
 * @param options 配置项
 * @returns Promise
 */
export function reLaunch(options: string | ReLaunchOptions): Promise<void> {
  const url = typeof options === 'string' ? options : options.url
  const failCallback = typeof options === 'string' ? undefined : options.fail
  
  return new Promise((resolve, reject) => {
    uni.reLaunch({
      url,
      success: () => {
        resolve()
      },
      fail: (err) => {
        if (failCallback) {
          failCallback(err)
        }
        reject(err)
      }
    })
  })
}

/**
 * 封装 uni.navigateBack
 * 关闭当前页面，返回上一页面或多级页面
 * @param options 配置项
 * @returns Promise
 */
export function back(options?: number | BackOptions): Promise<void> {
  const delta = typeof options === 'number' ? options : (options?.delta || 1)
  const failCallback = typeof options === 'number' ? undefined : options?.fail
  
  return new Promise((resolve, reject) => {
    uni.navigateBack({
      delta,
      success: () => {
        resolve()
      },
      fail: (err) => {
        if (failCallback) {
          failCallback(err)
        }
        reject(err)
      }
    })
  })
}

export default {
  navigateTo,
  redirectTo,
  switchTab,
  reLaunch,
  back
}
