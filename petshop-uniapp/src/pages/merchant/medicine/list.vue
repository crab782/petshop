<template>
  <view class="medicine-list">
    <!-- 搜索栏 -->
    <view class="search-section">
      <van-search
        v-model="searchForm.keyword"
        placeholder="搜索药品名称"
        @search="handleSearch"
      />
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <view class="filter-row">
        <text class="filter-label">分类：</text>
        <van-tag
          v-for="cat in categoryOptions"
          :key="cat.value"
          :type="searchForm.category === cat.value ? 'primary' : 'default'"
          size="medium"
          class="filter-tag"
          @click="handleCategoryClick(cat.value)"
        >
          {{ cat.label }}
        </van-tag>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-cards">
      <view class="stat-card stat-card-blue">
        <text class="stat-value">{{ stats.total }}</text>
        <text class="stat-label">总药品数</text>
      </view>
      <view class="stat-card stat-card-green">
        <text class="stat-value">{{ stats.available }}</text>
        <text class="stat-label">有货</text>
      </view>
      <view class="stat-card stat-card-red">
        <text class="stat-value">{{ stats.outOfStock }}</text>
        <text class="stat-label">缺货</text>
      </view>
      <view class="stat-card stat-card-yellow">
        <text class="stat-value">{{ stats.lowStock }}</text>
        <text class="stat-label">库存预警</text>
      </view>
    </view>

    <!-- 列表内容 -->
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="medicines.length === 0" class="empty-state">
      <van-empty description="暂无药品数据" />
    </view>

    <scroll-view v-else scroll-y class="medicine-scroll">
      <view v-for="item in medicines" :key="item.id" class="medicine-card">
        <view class="medicine-header">
          <view class="medicine-name">{{ item.name }}</view>
          <van-tag :type="getStatusType(item.status)" size="medium">
            {{ getStatusText(item.status) }}
          </van-tag>
        </view>

        <view class="medicine-body">
          <view class="info-row">
            <text class="info-label">规格</text>
            <text class="info-value">{{ item.specification }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">单位</text>
            <text class="info-value">{{ item.unit }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">价格</text>
            <text class="info-value price">¥{{ item.price.toFixed(2) }}</text>
          </view>
          <view class="info-row" v-if="item.stock !== undefined">
            <text class="info-label">库存</text>
            <view class="stock-info">
              <text class="info-value">{{ item.stock }}</text>
              <text v-if="item.stock <= (item.minStock || 10)" class="low-stock-tag">预警</text>
            </view>
          </view>
          <view class="info-row" v-if="item.category">
            <text class="info-label">分类</text>
            <text class="info-value">{{ item.category }}</text>
          </view>
        </view>

        <view class="medicine-footer">
          <van-button size="small" plain @click="handleView(item)">详情</van-button>
          <van-button size="small" @click="handleStock(item)">库存</van-button>
          <van-button
            size="small"
            :type="item.status === 'available' ? 'danger' : 'primary'"
            plain
            @click="handleToggleStatus(item)"
          >
            {{ item.status === 'available' ? '下架' : '上架' }}
          </van-button>
        </view>
      </view>
    </scroll-view>

    <!-- 底部按钮 -->
    <view class="action-bar">
      <van-button type="primary" icon="plus" size="large" round @click="handleCreate">
        添加药品
      </van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { Medicine, MedicineStatus } from '@/api/merchant-medicine'
import { getMerchantMedicines, updateMerchantMedicine } from '@/api/merchant-medicine'

interface SearchForm {
  keyword: string
  category: string
}

interface Stats {
  total: number
  available: number
  outOfStock: number
  lowStock: number
}

const loading = ref(false)
const medicines = ref<Medicine[]>([])
const searchForm = reactive<SearchForm>({
  keyword: '',
  category: ''
})

const stats = ref<Stats>({
  total: 0,
  available: 0,
  outOfStock: 0,
  lowStock: 0
})

const categoryOptions = [
  { label: '全部', value: '' },
  { label: '抗生素', value: '抗生素' },
  { label: '止痛药', value: '止痛药' },
  { label: '消炎药', value: '消炎药' },
  { label: '疫苗', value: '疫苗' },
  { label: '营养品', value: '营养品' },
  { label: '外用药', value: '外用药' },
  { label: '其他', value: '其他' }
]

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    available: 'success',
    unavailable: 'default',
    out_of_stock: 'danger'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    available: '有货',
    unavailable: '下架',
    out_of_stock: '缺货'
  }
  return map[status] || status
}

const fetchMedicines = async () => {
  loading.value = true
  try {
    const params: any = {
      page: 1,
      pageSize: 20,
      keyword: searchForm.keyword || undefined,
      category: searchForm.category || undefined
    }
    
    const res = await getMerchantMedicines(params)
    medicines.value = res.data || []
    
    // 计算统计数据
    stats.value = {
      total: medicines.value.length,
      available: medicines.value.filter(m => m.status === 'available').length,
      outOfStock: medicines.value.filter(m => m.status === 'out_of_stock').length,
      lowStock: medicines.value.filter(m => m.stock !== undefined && m.stock <= (m.minStock || 10)).length
    }
  } catch (error) {
    console.error('获取药品列表失败:', error)
    uni.showToast({ title: '获取药品列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchMedicines()
}

const handleCategoryClick = (value: string) => {
  searchForm.category = value
  fetchMedicines()
}

const handleView = (item: Medicine) => {
  uni.navigateTo({ url: `/pages/merchant/medicine/detail?id=${item.id}` })
}

const handleStock = (item: Medicine) => {
  uni.navigateTo({ url: `/pages/merchant/medicine/stock?id=${item.id}` })
}

const handleCreate = () => {
  uni.navigateTo({ url: '/pages/merchant/medicine/edit' })
}

const handleToggleStatus = async (item: Medicine) => {
  const newStatus = item.status === 'available' ? 'unavailable' : 'available'
  try {
    await updateMerchantMedicine(item.id!, { status: newStatus })
    uni.showToast({ title: '操作成功', icon: 'success' })
    fetchMedicines()
  } catch (error) {
    console.error('更新状态失败:', error)
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchMedicines()
})
</script>

<style scoped lang="scss">
.medicine-list {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.search-section {
  background: #fff;
  padding: 20rpx;
}

.filter-section {
  background: #fff;
  padding: 20rpx;
  margin-top: 1rpx;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.filter-label {
  font-size: 28rpx;
  color: #666;
  margin-right: 16rpx;
}

.filter-tag {
  margin-right: 12rpx;
  margin-bottom: 8rpx;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;
  margin-top: 1rpx;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  border-radius: 12rpx;
}

.stat-card-blue { background: rgba(25, 137, 250, 0.1); }
.stat-card-green { background: rgba(7, 193, 96, 0.1); }
.stat-card-red { background: rgba(238, 10, 36, 0.1); }
.stat-card-yellow { background: rgba(255, 151, 106, 0.1); }

.stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
  background: #fff;
}

.empty-state {
  padding: 100rpx 0;
  background: #fff;
}

.medicine-scroll {
  height: calc(100vh - 400rpx);
  padding: 20rpx;
}

.medicine-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.medicine-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.medicine-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.medicine-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 26rpx;
  color: #999;
}

.info-value {
  font-size: 26rpx;
  color: #333;
  
  &.price {
    color: #ee0a24;
    font-weight: 600;
  }
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.low-stock-tag {
  font-size: 20rpx;
  color: #ee0a24;
  background: rgba(238, 10, 36, 0.1);
  padding: 4rpx 8rpx;
  border-radius: 4rpx;
}

.medicine-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.action-bar {
  position: fixed;
  bottom: 40rpx;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 40rpx);
  max-width: 600rpx;
  z-index: 100;
}
</style>
