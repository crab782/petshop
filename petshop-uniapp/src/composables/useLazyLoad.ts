import { onMounted, onUnmounted, ref } from 'vue'

export function useLazyLoad() {
  const observer = ref<UniApp.IntersectionObserver | null>(null)
  
  const createObserver = (callback: () => void, options?: UniApp.CreateIntersectionObserverOptions) => {
    observer.value = uni.createIntersectionObserver(options?.component as any, {
      thresholds: [0.1],
      ...options
    })
    
    return observer.value
  }
  
  const observeImage = (selector: string, callback: () => void) => {
    if (observer.value) {
      observer.value.relativeToViewport({ bottom: 100 }).observe(selector, (res) => {
        if (res.intersectionRatio > 0) {
          callback()
          observer.value?.disconnect()
        }
      })
    }
  }
  
  const disconnect = () => {
    observer.value?.disconnect()
    observer.value = null
  }
  
  onUnmounted(() => {
    disconnect()
  })
  
  return {
    createObserver,
    observeImage,
    disconnect
  }
}

export function useImageLazyLoad() {
  const loadedImages = ref<Set<string>>(new Set())
  
  const loadImage = (src: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (loadedImages.value.has(src)) {
        resolve(src)
        return
      }
      
      uni.getImageInfo({
        src,
        success: () => {
          loadedImages.value.add(src)
          resolve(src)
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  }
  
  const preloadImages = (images: string[]) => {
    return Promise.all(images.map(src => loadImage(src).catch(() => src)))
  }
  
  return {
    loadedImages,
    loadImage,
    preloadImages
  }
}
