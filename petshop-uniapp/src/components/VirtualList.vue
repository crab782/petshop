<template>
  <view class="virtual-list" :style="{ height: containerHeight }">
    <scroll-view
      ref="scrollViewRef"
      class="virtual-list__scroll"
      :scroll-y="true"
      :scroll-top="scrollTop"
      :enable-flex="true"
      :show-scrollbar="showScrollbar"
      :enhanced="true"
      :enable-back-to-top="true"
      :throttle="false"
      @scroll="handleScroll"
      @scrolltolower="handleLoadMore"
    >
      <view class="virtual-list__content" :style="contentStyle">
        <view
          class="virtual-list__spacer"
          :style="{ height: `${beforeHeight}px` }"
        />
        
        <view
          v-for="item in visibleItems"
          :key="item[keyField]"
          class="virtual-list__item"
          :style="getItemStyle(item)"
          :data-index="item[indexField]"
        >
          <slot :item="item" :index="item[indexField]">
            {{ item[labelField] }}
          </slot>
        </view>
        
        <view
          class="virtual-list__spacer"
          :style="{ height: `${afterHeight}px` }"
        />
      </view>
      
      <view v-if="loading" class="virtual-list__loading">
        <slot name="loading">
          <view class="virtual-list__default-loading">
            <uni-icons type="spinner-cycle" size="30" color="#999" class="loading-icon" />
            <text>加载中...</text>
          </view>
        </slot>
      </view>
      
      <view v-if="noMore" class="virtual-list__no-more">
        <slot name="no-more">
          <text class="virtual-list__no-more-text">没有更多了</text>
        </slot>
      </view>
    </scroll-view>
    
    <view v-if="enablePullRefresh && isRefreshing" class="virtual-list__refresh">
      <slot name="refresh">
        <view class="virtual-list__default-refresh">
          <uni-icons type="spinner-cycle" size="30" color="#409eff" class="refresh-icon" />
          <text>刷新中...</text>
        </view>
      </slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'

interface VirtualListItem {
  [key: string]: any
}

interface Props {
  data: VirtualListItem[]
  itemHeight?: number
  containerHeight?: string
  keyField?: string
  labelField?: string
  indexField?: string
  overscan?: number
  enablePullRefresh?: boolean
  enableLoadMore?: boolean
  showScrollbar?: boolean
  dynamicHeight?: boolean
  heightField?: string
  defaultHeight?: number
  threshold?: number
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  itemHeight: 80,
  containerHeight: '100%',
  keyField: 'id',
  labelField: 'name',
  indexField: 'index',
  overscan: 5,
  enablePullRefresh: false,
  enableLoadMore: true,
  showScrollbar: false,
  dynamicHeight: false,
  heightField: 'height',
  defaultHeight: 80,
  threshold: 50,
})

const emit = defineEmits<{
  loadMore: []
  refresh: []
  scroll: [e: any]
  reachBottom: []
}>()

const scrollTop = ref(0)
const scrollHeight = ref(0)
const visibleItems = ref<VirtualListItem[]>([])
const itemPositions = ref<Map<number, { top: number; height: number }>>(new Map())
const isRefreshing = ref(false)
const loading = ref(false)
const noMore = ref(false)
const scrollViewRef = ref<any>(null)

const totalHeight = computed(() => {
  if (props.dynamicHeight) {
    let height = 0
    props.data.forEach((item, index) => {
      const h = item[props.heightField] || props.defaultHeight
      height += h
    })
    return height
  }
  return props.data.length * props.itemHeight
})

const beforeHeight = computed(() => {
  if (visibleItems.value.length === 0) return 0
  const firstIndex = visibleItems.value[0][props.indexField]
  if (props.dynamicHeight) {
    let height = 0
    for (let i = 0; i < firstIndex; i++) {
      const h = props.data[i]?.[props.heightField] || props.defaultHeight
      height += h
    }
    return height
  }
  return firstIndex * props.itemHeight
})

const afterHeight = computed(() => {
  if (visibleItems.value.length === 0) return 0
  const lastIndex = visibleItems.value[visibleItems.value.length - 1][props.indexField]
  if (props.dynamicHeight) {
    let height = 0
    for (let i = lastIndex + 1; i < props.data.length; i++) {
      const h = props.data[i]?.[props.heightField] || props.defaultHeight
      height += h
    }
    return height
  }
  return (props.data.length - lastIndex - 1) * props.itemHeight
})

const contentStyle = computed(() => ({
  height: `${totalHeight.value}px`,
  position: 'relative' as const,
}))

const getItemStyle = (item: VirtualListItem) => {
  const height = props.dynamicHeight 
    ? (item[props.heightField] || props.defaultHeight)
    : props.itemHeight
  
  return {
    height: `${height}px`,
    position: 'absolute' as const,
    width: '100%',
    top: props.dynamicHeight ? `${itemPositions.value.get(item[props.indexField])?.top || 0}px` : 'auto',
  }
}

const calculateVisibleItems = () => {
  const containerHeight = scrollHeight.value || 600
  const scrollTopValue = scrollTop.value
  const viewportBottom = scrollTopValue + containerHeight
  
  let startIndex = 0
  let accumulatedHeight = 0
  
  if (props.dynamicHeight) {
    for (let i = 0; i < props.data.length; i++) {
      const h = props.data[i]?.[props.heightField] || props.defaultHeight
      if (accumulatedHeight + h > scrollTopValue - props.overscan * props.itemHeight) {
        startIndex = i
        break
      }
      accumulatedHeight += h
    }
  } else {
    startIndex = Math.max(
      0,
      Math.floor((scrollTopValue - props.overscan * props.itemHeight) / props.itemHeight)
    )
  }
  
  let endIndex = startIndex
  accumulatedHeight = 0
  
  if (props.dynamicHeight) {
    for (let i = startIndex; i < props.data.length; i++) {
      const h = props.data[i]?.[props.heightField] || props.defaultHeight
      accumulatedHeight += h
      if (accumulatedHeight > containerHeight + props.overscan * props.itemHeight) {
        endIndex = i
        break
      }
    }
  } else {
    endIndex = Math.min(
      props.data.length,
      startIndex + Math.ceil((containerHeight + props.overscan * props.itemHeight) / props.itemHeight)
    )
  }
  
  visibleItems.value = props.data.slice(startIndex, endIndex).map((item, index) => ({
    ...item,
    [props.indexField]: startIndex + index,
  }))
  
  if (props.dynamicHeight) {
    updateItemPositions(startIndex, endIndex)
  }
}

const updateItemPositions = (startIndex: number, endIndex: number) => {
  let accumulatedHeight = 0
  for (let i = 0; i < endIndex; i++) {
    const h = props.data[i]?.[props.heightField] || props.defaultHeight
    if (i >= startIndex) {
      itemPositions.value.set(i, { top: accumulatedHeight, height: h })
    }
    accumulatedHeight += h
  }
}

const handleScroll = (e: any) => {
  scrollTop.value = e.detail.scrollTop
  scrollHeight.value = e.detail.scrollHeight || 600
  
  calculateVisibleItems()
  emit('scroll', e)
  
  if (scrollHeight.value - scrollTop.value - e.detail.viewHeight < props.threshold) {
    emit('reachBottom')
  }
}

const handleLoadMore = () => {
  if (props.enableLoadMore && !loading.value && !noMore.value) {
    emit('loadMore')
  }
}

const scrollToIndex = (index: number) => {
  if (props.dynamicHeight) {
    let height = 0
    for (let i = 0; i < index; i++) {
      height += props.data[i]?.[props.heightField] || props.defaultHeight
    }
    scrollTop.value = height
  } else {
    scrollTop.value = index * props.itemHeight
  }
}

const refresh = async () => {
  if (isRefreshing.value) return
  
  isRefreshing.value = true
  emit('refresh')
  
  setTimeout(() => {
    isRefreshing.value = false
  }, 1000)
}

const setLoading = (value: boolean) => {
  loading.value = value
}

const setNoMore = (value: boolean) => {
  noMore.value = value
}

const reset = () => {
  scrollTop.value = 0
  visibleItems.value = []
  loading.value = false
  noMore.value = false
}

watch(() => props.data, () => {
  calculateVisibleItems()
}, { deep: true, immediate: true })

onMounted(() => {
  calculateVisibleItems()
})

defineExpose({
  scrollToIndex,
  refresh,
  setLoading,
  setNoMore,
  reset,
})
</script>

<style lang="scss" scoped>
.virtual-list {
  width: 100%;
  position: relative;
  overflow: hidden;

  &__scroll {
    width: 100%;
    height: 100%;
  }

  &__content {
    position: relative;
  }

  &__item {
    box-sizing: border-box;
    overflow: hidden;
  }

  &__spacer {
    width: 100%;
  }

  &__loading,
  &__no-more {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background-color: #f5f5f5;
  }

  &__default-loading,
  &__default-refresh {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: #999;
    font-size: 14px;
  }

  &__loading-icon,
  &__refresh-icon {
    animation: rotate 1s linear infinite;
  }

  &__no-more-text {
    color: #999;
    font-size: 14px;
  }

  &__refresh {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    background-color: rgba(255, 255, 255, 0.9);
    z-index: 10;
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
