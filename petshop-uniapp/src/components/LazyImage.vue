<template>
  <view 
    class="lazy-image" 
    :style="[containerStyle, customStyle]"
    @tap="handleTap"
  >
    <view class="lazy-image__wrapper" :style="wrapperStyle">
      <image
        v-if="!isError"
        :src="displaySrc"
        :mode="mode"
        :lazy-load="useNativeLazyLoad"
        class="lazy-image__img"
        :class="{
          'lazy-image__img--loaded': isLoaded,
          'lazy-image__img--loading': isLoading,
        }"
        @load="handleLoad"
        @error="handleError"
      />
      
      <view v-if="isLoading && showPlaceholder" class="lazy-image__placeholder">
        <slot name="placeholder">
          <view class="lazy-image__default-placeholder">
            <uni-icons v-if="placeholderIcon" :type="placeholderIcon" size="40" color="#ccc" />
            <text v-if="placeholderText" class="lazy-image__placeholder-text">{{ placeholderText }}</text>
          </view>
        </slot>
      </view>
      
      <view v-if="isError && showPlaceholder" class="lazy-image__error">
        <slot name="error">
          <view class="lazy-image__default-error">
            <uni-icons type="error" size="40" color="#f56c6c" />
            <text class="lazy-image__error-text">加载失败</text>
          </view>
        </slot>
      </view>
      
      <view v-if="showLoading && isLoading" class="lazy-image__loading">
        <slot name="loading">
          <uni-icons type="spinner-cycle" size="30" color="#999" class="loading-icon" />
        </slot>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

interface Props {
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
  mode?: string
  customStyle?: Record<string, any>
  placeholderSrc?: string
  placeholderIcon?: string
  placeholderText?: string
  showPlaceholder?: boolean
  showLoading?: boolean
  useNativeLazyLoad?: boolean
  threshold?: string | number
  rootMargin?: string
  fadeDuration?: number
  enableFade?: boolean
  preload?: boolean
  preloadDistance?: number
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  alt: '',
  width: '100%',
  height: 'auto',
  mode: 'aspectFill',
  customStyle: () => ({}),
  placeholderSrc: '',
  placeholderIcon: 'image',
  placeholderText: '',
  showPlaceholder: true,
  showLoading: true,
  useNativeLazyLoad: false,
  threshold: '0px',
  rootMargin: '0px',
  fadeDuration: 300,
  enableFade: true,
  preload: false,
  preloadDistance: 300,
})

const emit = defineEmits<{
  load: [e: any]
  error: [e: any]
  tap: [e: any]
}>()

const isLoading = ref(true)
const isLoaded = ref(false)
const isError = ref(false)
const isInViewport = ref(false)
const displaySrc = ref(props.placeholderSrc || '')

const containerStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height,
}))

const wrapperStyle = computed(() => ({
  width: '100%',
  height: '100%',
}))

let observer: IntersectionObserver | null = null

const initObserver = () => {
  if (props.useNativeLazyLoad || typeof IntersectionObserver === 'undefined') {
    return
  }

  try {
    observer = uni.createIntersectionObserver()
      .relativeToViewport({
        bottom: typeof props.preloadDistance === 'number' ? props.preloadDistance : 300,
      })
      .observe('.lazy-image', (res: any) => {
        if (res.intersectionRatio > 0) {
          isInViewport.value = true
          if (!isLoaded.value && !isError.value) {
            displaySrc.value = props.src
          }
          if (observer) {
            observer.disconnect()
          }
        }
      })
  } catch (error) {
    console.error('创建 IntersectionObserver 失败:', error)
    displaySrc.value = props.src
  }
}

const handleLoad = (e: any) => {
  isLoading.value = false
  isLoaded.value = true
  isError.value = false
  emit('load', e)
}

const handleError = (e: any) => {
  isLoading.value = false
  isLoaded.value = false
  isError.value = true
  emit('error', e)
}

const handleTap = (e: any) => {
  emit('tap', e)
}

watch(() => props.src, (newSrc) => {
  if (newSrc && isInViewport.value) {
    isLoading.value = true
    isLoaded.value = false
    isError.value = false
    displaySrc.value = newSrc
  }
})

onMounted(() => {
  if (props.preload || props.useNativeLazyLoad) {
    displaySrc.value = props.src
  } else {
    initObserver()
  }
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<style lang="scss" scoped>
.lazy-image {
  position: relative;
  display: inline-block;
  overflow: hidden;
  background-color: #f5f5f5;

  &__wrapper {
    position: relative;
    width: 100%;
    height: 100%;
  }

  &__img {
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.3s ease;

    &--loaded {
      opacity: 1;
    }

    &--loading {
      opacity: 0;
    }
  }

  &__placeholder,
  &__error,
  &__loading {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f5f5f5;
  }

  &__default-placeholder,
  &__default-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  &__placeholder-text {
    font-size: 12px;
    color: #999;
  }

  &__error-text {
    font-size: 12px;
    color: #f56c6c;
  }

  &__loading {
    .loading-icon {
      animation: rotate 1s linear infinite;
    }
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
