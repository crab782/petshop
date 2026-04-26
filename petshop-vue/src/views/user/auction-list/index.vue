<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Clock, Search, Sort } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface AuctionItem {
  id: number
  name: string
  description: string
  image: string
  currentPrice: number
  startingPrice: number
  minimumBid: number
  bidCount: number
  endTime: string
  merchantId: number
  merchantName: string
  status: 'pending' | 'active' | 'ended'
  reservePrice: number
  depositAmount: number
}

const router = useRouter()
const auctionList = ref<AuctionItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const sortBy = ref('default')
const statusFilter = ref('all')
const priceRange = ref<[number, number]>([0, 10000])

const showFilterPanel = ref(false)

const filteredAndSortedList = computed(() => {
  let list = [...auctionList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword) ||
      item.merchantName.toLowerCase().includes(keyword)
    )
  }

  if (statusFilter.value !== 'all') {
    list = list.filter(item => item.status === statusFilter.value)
  }

  list = list.filter(item => {
    const price = item.currentPrice || 0
    return price >= priceRange.value[0] && price <= priceRange.value[1]
  })

  switch (sortBy.value) {
    case 'price_asc':
      list.sort((a, b) => a.currentPrice - b.currentPrice)
      break
    case 'price_desc':
      list.sort((a, b) => b.currentPrice - a.currentPrice)
      break
    case 'ending_soon':
      list.sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime())
      break
    case 'latest':
      list.sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime())
      break
    case 'bid_count':
      list.sort((a, b) => b.bidCount - a.bidCount)
      break
    default:
      break
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredAndSortedList.value.length
  return filteredAndSortedList.value.slice(start, end)
})

const fetchAuctions = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/auctions/active')
    const data = await res.json()
    auctionList.value = data.data || data || []
  } catch {
    ElMessage.error('获取拍卖列表失败')
    auctionList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const resetFilters = () => {
  searchKeyword.value = ''
  sortBy.value = 'default'
  statusFilter.value = 'all'
  priceRange.value = [0, 10000]
  currentPage.value = 1
}

const formatTimeLeft = (endTime: string) => {
  const end = new Date(endTime).getTime()
  const now = new Date().getTime()
  const diff = end - now

  if (diff <= 0) {
    return '已结束'
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  if (days > 0) {
    return `${days}天${hours}时${minutes}分`
  } else if (hours > 0) {
    return `${hours}时${minutes}分${seconds}秒`
  } else if (minutes > 0) {
    return `${minutes}分${seconds}秒`
  } else {
    return `${seconds}秒`
  }
}

const isEndingSoon = (endTime: string) => {
  const end = new Date(endTime).getTime()
  const now = new Date().getTime()
  const diff = end - now
  return diff > 0 && diff < 1000 * 60 * 60 * 24
}

const handleViewDetail = (id: number) => {
  router.push(`/user/auction/${id}`)
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/merchant/${merchantId}`)
}

const sortOptions = ref<Array<{ label: string; value: string }>>([
  { label: '默认排序', value: 'default' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
  { label: '即将结束', value: 'ending_soon' },
  { label: '最新拍卖', value: 'latest' },
  { label: '出价最多', value: 'bid_count' }
])

const statusOptions = ref<Array<{ label: string; value: string }>>([
  { label: '全部状态', value: 'all' },
  { label: '拍卖中', value: 'active' },
  { label: '即将开始', value: 'pending' },
  { label: '已结束', value: 'ended' }
])

onMounted(() => {
  fetchAuctions()
})
</script>

<template>
  <div class="auction-list-page">
    <div class="page-header">
      <h1 class="page-title">拍卖专场</h1>
      <div class="header-actions">
        <el-button
          :type="showFilterPanel ? 'primary' : 'default'"
          :icon="Search"
          @click="showFilterPanel = !showFilterPanel"
        >
          {{ showFilterPanel ? '收起筛选' : '高级筛选' }}
        </el-button>
      </div>
    </div>

    <el-card v-if="showFilterPanel" class="filter-card">
      <el-form label-width="80px" class="filter-form">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="关键词">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索拍卖商品"
                clearable
                @keyup.enter="handleSearch"
              >
                <template #append>
                  <el-button :icon="Search" @click="handleSearch" />
                </template>
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="价格区间">
              <el-slider
                v-model="priceRange"
                range
                :min="0"
                :max="10000"
                :step="100"
                :format-tooltip="(val: number) => `¥${val}`"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="拍卖状态">
              <el-select v-model="statusFilter" placeholder="请选择状态" style="width: 100%">
                <el-option
                  v-for="opt in statusOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="排序方式">
              <el-select v-model="sortBy" placeholder="请选择排序方式" style="width: 100%">
                <el-option
                  v-for="opt in sortOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label=" ">
              <el-button @click="resetFilters">重置筛选</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <div class="result-info">
      <span>共找到 <strong>{{ total }}</strong> 个拍卖商品</span>
      <el-select v-model="sortBy" placeholder="排序" style="width: 150px" size="small">
        <el-option
          v-for="opt in sortOptions"
          :key="opt.value"
          :label="opt.label"
          :value="opt.value"
        />
      </el-select>
    </div>

    <div v-loading="loading" class="auctions-content">
      <el-empty v-if="paginatedList.length === 0 && !loading" description="暂无拍卖商品" />

      <template v-else>
        <el-row :gutter="20">
          <el-col
            v-for="item in paginatedList"
            :key="item.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <el-card class="auction-card" shadow="hover">
              <div class="auction-image-wrapper">
                <el-image
                  :src="item.image || 'https://placeholder.com/300x200'"
                  fit="cover"
                  class="card-image"
                />
                <el-tag
                  v-if="isEndingSoon(item.endTime) && item.status === 'active'"
                  type="danger"
                  size="small"
                  class="ending-soon-tag"
                >
                  <el-icon><Clock /></el-icon>
                  即将结束
                </el-tag>
                <el-tag
                  v-else-if="item.status === 'pending'"
                  type="info"
                  size="small"
                  class="pending-tag"
                >
                  即将开始
                </el-tag>
                <el-tag
                  v-else-if="item.status === 'ended'"
                  type="info"
                  size="small"
                  class="ended-tag"
                >
                  已结束
                </el-tag>
              </div>

              <div class="auction-info">
                <h3 class="auction-name">{{ item.name }}</h3>
                <p class="merchant-name" @click.stop="handleViewMerchant(item.merchantId)">
                  {{ item.merchantName }}
                </p>

                <div class="auction-meta">
                  <div class="price-row">
                    <span class="price-label">当前价</span>
                    <span class="current-price">¥{{ item.currentPrice }}</span>
                  </div>
                  <div class="price-row">
                    <span class="price-label">起拍价</span>
                    <span class="starting-price">¥{{ item.startingPrice }}</span>
                  </div>
                </div>

                <div class="auction-stats">
                  <div class="stat-item">
                    <span class="stat-label">出价次数</span>
                    <span class="stat-value">{{ item.bidCount }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">保证金</span>
                    <span class="stat-value">¥{{ item.depositAmount }}</span>
                  </div>
                </div>

                <div class="countdown-row">
                  <el-icon class="countdown-icon"><Clock /></el-icon>
                  <span class="countdown-label">剩余时间：</span>
                  <span class="countdown-time" :class="{ 'urgent': isEndingSoon(item.endTime) }">
                    {{ formatTimeLeft(item.endTime) }}
                  </span>
                </div>

                <el-button
                  type="primary"
                  class="bid-button"
                  :disabled="item.status !== 'active'"
                  @click="handleViewDetail(item.id)"
                >
                  {{ item.status === 'active' ? '立即出价' : '查看详情' }}
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[8, 16, 24, 32]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="handlePageChange"
            @size-change="currentPage = 1"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.auction-list-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  align-items: center;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  padding: 10px 0;
}

.result-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  color: #606266;
}

.result-info strong {
  color: #409eff;
}

.auctions-content {
  min-height: 400px;
}

.auction-card {
  margin-bottom: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.auction-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.auction-image-wrapper {
  position: relative;
  height: 200px;
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
}

.ending-soon-tag,
.pending-tag,
.ended-tag {
  position: absolute;
  top: 8px;
  right: 8px;
}

.auction-info {
  padding: 0 4px;
}

.auction-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.merchant-name {
  font-size: 13px;
  color: #409eff;
  margin: 0 0 12px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.merchant-name:hover {
  text-decoration: underline;
}

.auction-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.price-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.price-label {
  font-size: 12px;
  color: #909399;
}

.current-price {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.starting-price {
  font-size: 14px;
  color: #606266;
}

.auction-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.stat-value {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.countdown-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
  padding: 8px;
  background-color: #fef0f0;
  border-radius: 4px;
}

.countdown-icon {
  color: #f56c6c;
}

.countdown-label {
  font-size: 13px;
  color: #606266;
}

.countdown-time {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.countdown-time.urgent {
  color: #f56c6c;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.bid-button {
  width: 100%;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .result-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
