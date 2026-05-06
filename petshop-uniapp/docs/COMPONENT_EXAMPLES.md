# 性能优化组件使用示例

## LazyImage 图片懒加载组件

### 基础用法

```vue
<template>
  <view>
    <!-- 基础用法 -->
    <LazyImage src="https://example.com/image.jpg" />
    
    <!-- 指定尺寸 -->
    <LazyImage 
      src="https://example.com/image.jpg"
      width="300"
      height="200"
    />
    
    <!-- 自定义占位图 -->
    <LazyImage 
      src="https://example.com/image.jpg"
      placeholder-src="https://example.com/placeholder.jpg"
      placeholder-icon="image"
      placeholder-text="图片加载中..."
    />
    
    <!-- 自定义加载和错误状态 -->
    <LazyImage 
      src="https://example.com/image.jpg"
      :show-loading="true"
      :show-placeholder="true"
    >
      <template #loading>
        <view class="custom-loading">
          <uni-icons type="spinner-cycle" size="30" />
          <text>正在加载...</text>
        </view>
      </template>
      
      <template #error>
        <view class="custom-error">
          <uni-icons type="error" size="30" />
          <text>加载失败，点击重试</text>
        </view>
      </template>
    </LazyImage>
  </view>
</template>
```

### 商品列表应用

```vue
<template>
  <view class="product-list">
    <view 
      v-for="product in products" 
      :key="product.id"
      class="product-item"
    >
      <LazyImage
        :src="product.image"
        width="200"
        height="200"
        mode="aspectFill"
        :fade-duration="300"
        :preload-distance="300"
        @load="handleImageLoad"
        @error="handleImageError"
      />
      
      <view class="product-info">
        <text class="product-name">{{ product.name }}</text>
        <text class="product-price">¥{{ product.price }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
const products = ref([
  { id: 1, name: '商品 1', price: 99.9, image: 'https://example.com/1.jpg' },
  { id: 2, name: '商品 2', price: 199.9, image: 'https://example.com/2.jpg' },
  // ...
])

const handleImageLoad = (e: any) => {
  console.log('图片加载成功', e)
}

const handleImageError = (e: any) => {
  console.log('图片加载失败', e)
}
</script>
```

### API 参数

```typescript
interface LazyImageProps {
  src?: string                    // 图片 URL
  alt?: string                    // 图片描述
  width?: string | number         // 宽度
  height?: string | number        // 高度
  mode?: string                   // 裁剪模式，默认 aspectFill
  customStyle?: Record<string, any> // 自定义样式
  placeholderSrc?: string         // 占位图 URL
  placeholderIcon?: string        // 占位图标
  placeholderText?: string        // 占位文字
  showPlaceholder?: boolean       // 是否显示占位，默认 true
  showLoading?: boolean           // 是否显示加载状态，默认 true
  useNativeLazyLoad?: boolean     // 是否使用原生懒加载，默认 false
  threshold?: string | number     // 可见度阈值，默认 '0px'
  rootMargin?: string             // 根元素边距，默认 '0px'
  fadeDuration?: number           // 淡入动画时长 (ms)，默认 300
  enableFade?: boolean            // 是否启用淡入，默认 true
  preload?: boolean               // 是否预加载，默认 false
  preloadDistance?: number        // 预加载距离 (px)，默认 300
}

// 事件
interface LazyImageEvents {
  load: (e: any) => void          // 加载成功
  error: (e: any) => void         // 加载失败
  tap: (e: any) => void           // 点击事件
}
```

## VirtualList 虚拟滚动组件

### 基础用法

```vue
<template>
  <view class="container">
    <!-- 基础用法 -->
    <VirtualList
      :data="listData"
      :item-height="80"
      container-height="100%"
    >
      <template #default="{ item }">
        <view class="list-item">{{ item.name }}</view>
      </template>
    </VirtualList>
    
    <!-- 支持下拉刷新和上拉加载 -->
    <VirtualList
      :data="orderList"
      :item-height="120"
      container-height="100%"
      :enable-pull-refresh="true"
      :enable-load-more="true"
      @refresh="handleRefresh"
      @loadMore="handleLoadMore"
    >
      <template #default="{ item }">
        <OrderCard :order="item" />
      </template>
    </VirtualList>
    
    <!-- 动态高度列表 -->
    <VirtualList
      :data="messageList"
      :dynamic-height="true"
      height-field="height"
      :default-height="100"
      container-height="100%"
    >
      <template #default="{ item }">
        <MessageItem :message="item" />
      </template>
    </VirtualList>
  </view>
</template>

<script setup lang="ts">
const listData = ref(
  Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    name: `项目 ${i}`,
  }))
)

const orderList = ref([])
const messageList = ref([])

const handleRefresh = async () => {
  // 刷新数据
  await fetchOrders()
}

const handleLoadMore = async () => {
  // 加载更多数据
  await loadMoreOrders()
}
</script>
```

### 订单列表应用

```vue
<template>
  <PageContainer>
    <VirtualList
      ref="virtualListRef"
      :data="orders"
      :item-height="150"
      container-height="calc(100vh - 120rpx)"
      :enable-pull-refresh="true"
      :enable-load-more="true"
      :overscan="5"
      @refresh="handleRefresh"
      @loadMore="handleLoadMore"
    >
      <template #default="{ item, index }">
        <view class="order-item">
          <view class="order-header">
            <text class="order-no">订单号：{{ item.orderNo }}</text>
            <text class="order-status">{{ item.statusText }}</text>
          </view>
          
          <view class="order-products">
            <LazyImage
              v-for="product in item.products"
              :key="product.id"
              :src="product.image"
              width="100"
              height="100"
            />
          </view>
          
          <view class="order-footer">
            <text class="order-total">合计：¥{{ item.total }}</text>
            <view class="order-actions">
              <Button size="small" text="查看详情" />
              <Button v-if="item.status === 'paid'" size="small" type="primary" text="去支付" />
            </view>
          </view>
        </view>
      </template>
      
      <template #loading>
        <view class="loading-state">
          <uni-icons type="spinner-cycle" size="30" class="rotating" />
          <text>加载中...</text>
        </view>
      </template>
      
      <template #no-more>
        <view class="no-more-state">
          <text>没有更多订单了</text>
        </view>
      </template>
    </VirtualList>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useOrderStore } from '@/stores/order'

const virtualListRef = ref<any>(null)
const orderStore = useOrderStore()
const orders = computed(() => orderStore.orderList)

onMounted(async () => {
  await orderStore.fetchOrders()
})

const handleRefresh = async () => {
  try {
    await orderStore.refreshOrders()
    virtualListRef.value?.refresh()
  } finally {
    virtualListRef.value?.setLoading(false)
  }
}

const handleLoadMore = async () => {
  try {
    const hasMore = await orderStore.loadMoreOrders()
    if (!hasMore) {
      virtualListRef.value?.setNoMore(true)
    }
  } finally {
    virtualListRef.value?.setLoading(false)
  }
}
</script>
```

### 消息列表应用（动态高度）

```vue
<template>
  <view class="message-list">
    <VirtualList
      ref="messageListRef"
      :data="messages"
      :dynamic-height="true"
      height-field="estimatedHeight"
      :default-height="120"
      container-height="100%"
      :enable-pull-refresh="true"
      @refresh="handleRefresh"
    >
      <template #default="{ item }">
        <view 
          class="message-item"
          :id="`message-${item.id}`"
        >
          <view class="message-avatar">
            <LazyImage
              :src="item.avatar"
              width="80"
              height="80"
              mode="aspectFill"
            />
          </view>
          
          <view class="message-content">
            <view class="message-header">
              <text class="message-name">{{ item.senderName }}</text>
              <text class="message-time">{{ item.time }}</text>
            </view>
            
            <view class="message-text">
              {{ item.content }}
            </view>
            
            <view v-if="item.images && item.images.length > 0" class="message-images">
              <LazyImage
                v-for="image in item.images"
                :key="image"
                :src="image"
                width="150"
                height="150"
                mode="aspectFill"
              />
            </view>
          </view>
        </view>
      </template>
    </VirtualList>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'

const messageListRef = ref<any>(null)
const messages = ref([])

// 计算消息项的预估高度
const calculateMessageHeight = (message: any) => {
  let height = 40 // 基础高度
  
  if (message.content) {
    const lines = Math.ceil(message.content.length / 30)
    height += lines * 20
  }
  
  if (message.images && message.images.length > 0) {
    const rows = Math.ceil(message.images.length / 3)
    height += rows * 160
  }
  
  return height + 20 // 边距
}

onMounted(async () => {
  await fetchMessages()
  
  // 更新预估高度
  messages.value = messages.value.map(msg => ({
    ...msg,
    estimatedHeight: calculateMessageHeight(msg),
  }))
})

const handleRefresh = async () => {
  await fetchMessages()
  messageListRef.value?.refresh()
}
</script>
```

### API 参数

```typescript
interface VirtualListProps {
  data: any[]                           // 列表数据
  itemHeight?: number                   // 列表项高度，默认 80
  containerHeight?: string              // 容器高度，默认 '100%'
  keyField?: string                     // 数据 key 字段，默认 'id'
  labelField?: string                   // 数据 label 字段，默认 'name'
  indexField?: string                   // 索引字段，默认 'index'
  overscan?: number                     // 预渲染项数，默认 5
  enablePullRefresh?: boolean           // 启用下拉刷新，默认 false
  enableLoadMore?: boolean              // 启用上拉加载，默认 true
  showScrollbar?: boolean               // 显示滚动条，默认 false
  dynamicHeight?: boolean               // 动态高度，默认 false
  heightField?: string                  // 高度字段，默认 'height'
  defaultHeight?: number                // 默认高度，默认 80
  threshold?: number                    // 触底阈值，默认 50
}

// 事件
interface VirtualListEvents {
  loadMore: () => void                  // 加载更多
  refresh: () => void                   // 下拉刷新
  scroll: (e: any) => void              // 滚动事件
  reachBottom: () => void               // 触底事件
}

// 暴露的方法
interface VirtualListMethods {
  scrollToIndex: (index: number) => void  // 滚动到指定索引
  refresh: () => void                     // 刷新
  setLoading: (value: boolean) => void    // 设置加载状态
  setNoMore: (value: boolean) => void     // 设置无更多数据
  reset: () => void                       // 重置列表
}
```

## 性能优化技巧

### 1. 列表项组件优化

```vue
<!-- ✅ 好的做法：使用 computed 缓存 -->
<script setup>
const filteredList = computed(() => {
  return list.value.filter(item => item.active)
})
</script>

<!-- ❌ 不好的做法：在模板中直接计算 -->
<template>
  <view v-for="item in list.filter(i => i.active)">
    {{ item.name }}
  </view>
</template>
```

### 2. 图片使用优化

```vue
<!-- ✅ 好的做法：使用懒加载 -->
<LazyImage 
  :src="imageUrl" 
  :preload-distance="300"
/>

<!-- ❌ 不好的做法：直接使用 image 标签 -->
<image :src="imageUrl" />
```

### 3. 事件处理优化

```vue
<script setup>
// ✅ 好的做法：使用防抖/节流
import { debounce } from '@/utils'

const handleScroll = debounce((e) => {
  console.log('scroll', e)
}, 200)

// ❌ 不好的做法：直接绑定高频事件
<scroll-view @scroll="handleScroll" />
```

### 4. 数据更新优化

```vue
<script setup>
// ✅ 好的做法：批量更新
const updateList = () => {
  list.value = newList
}

// ❌ 不好的做法：频繁修改数组
list.value.push(item)
list.value.pop()
list.value.shift()
```

## 最佳实践

### 使用场景

#### LazyImage 适用场景
- ✅ 商品列表页
- ✅ 图片墙/相册
- ✅ 用户头像列表
- ✅ 长图文内容
- ✅ 任何包含大量图片的页面

#### VirtualList 适用场景
- ✅ 订单列表
- ✅ 消息列表
- ✅ 联系人列表
- ✅ 评论列表
- ✅ 任何长列表场景

### 性能监控

```typescript
// 性能监控示例
const trackPerformance = () => {
  const startTime = performance.now()
  
  onMounted(() => {
    const loadTime = performance.now() - startTime
    console.log('页面加载时间:', loadTime)
    
    // 上报性能数据
    reportMetrics({
      pageLoadTime: loadTime,
      domNodes: document.querySelectorAll('*').length,
    })
  })
}
```

## 常见问题

### Q: VirtualList 滚动位置会丢失吗？
A: 不会，组件内部会记忆滚动位置。但如果数据源发生变化，需要手动调用 `scrollToIndex` 恢复位置。

### Q: LazyImage 在小程序端有效吗？
A: 有效，组件会自动检测环境并使用合适的懒加载方案。在小程序端会使用 uni-app 提供的 API。

### Q: 如何优化超大数据量的列表？
A: 
1. 增加 `overscan` 值（推荐 5-10）
2. 减少列表项内的复杂计算
3. 列表项内的图片也使用懒加载
4. 考虑分页加载
