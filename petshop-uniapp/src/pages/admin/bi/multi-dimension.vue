<script setup lang="ts">
/**
 * 多维分析页面
 * @description 显示多维度数据分析，支持维度切换、数据透视表
 */

import { ref, onMounted } from 'vue'
import {
  getMultiDimensionAnalysis,
  getAvailableDimensions,
  getAvailableMetrics,
  exportReport
} from '@/api/admin-bi-advanced'
import type { MultiDimensionAnalysis, MultiDimensionParams, ReportFilter } from '@/api/admin-bi-advanced'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Select from '@/components/Select.vue'
import Input from '@/components/Input.vue'

const loading = ref(false)
const analysisData = ref<MultiDimensionAnalysis | null>(null)

/**
 * 数据源选项
 */
const dataSourceOptions = [
  { label: '用户', value: 'users' },
  { label: '订单', value: 'orders' },
  { label: '商品', value: 'products' },
  { label: '服务', value: 'services' },
  { label: '商家', value: 'merchants' },
  { label: '收入', value: 'revenue' }
]

/**
 * 选中的数据源
 */
const selectedDataSource = ref('orders')

/**
 * 可用维度
 */
const availableDimensions = ref<string[]>([])

/**
 * 可用指标
 */
const availableMetrics = ref<string[]>([])

/**
 * 选中的维度
 */
const selectedDimensions = ref<string[]>(['date'])

/**
 * 选中的指标
 */
const selectedMetrics = ref<string[]>(['count', 'amount'])

/**
 * 筛选条件
 */
const filterForm = ref({
  startDate: '',
  endDate: ''
})

/**
 * 加载可用维度和指标
 */
const loadDimensionsAndMetrics = async () => {
  try {
    const [dimRes, metRes] = await Promise.all([
      getAvailableDimensions(selectedDataSource.value),
      getAvailableMetrics(selectedDataSource.value)
    ])
    availableDimensions.value = dimRes.data
    availableMetrics.value = metRes.data
  } catch (error) {
    console.error('加载维度和指标失败:', error)
    // 默认值
    if (selectedDataSource.value === 'orders') {
      availableDimensions.value = ['date', 'status', 'type', 'userLevel']
      availableMetrics.value = ['count', 'amount', 'avgAmount']
    }
  }
}

/**
 * 加载分析数据
 */
const loadAnalysisData = async () => {
  if (selectedDimensions.value.length === 0 || selectedMetrics.value.length === 0) {
    uni.showToast({
      title: '请选择维度和指标',
      icon: 'none'
    })
    return
  }

  try {
    loading.value = true
    const params: MultiDimensionParams = {
      dataSource: selectedDataSource.value,
      dimensions: selectedDimensions.value,
      metrics: selectedMetrics.value,
      startDate: filterForm.value.startDate || undefined,
      endDate: filterForm.value.endDate || undefined
    }

    const res = await getMultiDimensionAnalysis(params)
    analysisData.value = res.data
  } catch (error) {
    console.error('加载分析数据失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 切换数据源
 */
const handleDataSourceChange = (dataSource: string) => {
  selectedDataSource.value = dataSource
  selectedDimensions.value = []
  selectedMetrics.value = []
  loadDimensionsAndMetrics()
}

/**
 * 切换维度
 */
const handleToggleDimension = (dimension: string) => {
  const index = selectedDimensions.value.indexOf(dimension)
  if (index > -1) {
    if (selectedDimensions.value.length > 1) {
      selectedDimensions.value.splice(index, 1)
    } else {
      uni.showToast({
        title: '至少保留一个维度',
        icon: 'none'
      })
    }
  } else {
    selectedDimensions.value.push(dimension)
  }
}

/**
 * 切换指标
 */
const handleToggleMetric = (metric: string) => {
  const index = selectedMetrics.value.indexOf(metric)
  if (index > -1) {
    if (selectedMetrics.value.length > 1) {
      selectedMetrics.value.splice(index, 1)
    } else {
      uni.showToast({
        title: '至少保留一个指标',
        icon: 'none'
      })
    }
  } else {
    selectedMetrics.value.push(metric)
  }
}

/**
 * 导出数据
 */
const handleExport = async () => {
  try {
    const url = await exportReport({
      dataSource: selectedDataSource.value,
      format: 'excel',
      startDate: filterForm.value.startDate || undefined,
      endDate: filterForm.value.endDate || undefined
    })

    // 下载文件
    uni.downloadFile({
      url,
      success: (res) => {
        if (res.statusCode === 200) {
          // #ifdef APP-PLUS
          plus.io.openURL(res.tempFilePath)
          // #endif
          // #ifdef H5
          const link = document.createElement('a')
          link.href = res.tempFilePath
          link.download = `多维分析数据_${Date.now()}.xlsx`
          link.click()
          // #endif

          uni.showToast({
            title: '导出成功',
            icon: 'success'
          })
        }
      }
    })
  } catch (error) {
    console.error('导出失败:', error)
    uni.showToast({
      title: '导出失败',
      icon: 'none'
    })
  }
}

/**
 * 格式化值
 */
const formatValue = (value: any, formatType?: string) => {
  if (value === null || value === undefined) return '-'
  
  switch (formatType) {
    case 'currency':
      return `¥${Number(value).toLocaleString()}`
    case 'percentage':
      return `${(Number(value) * 100).toFixed(2)}%`
    case 'number':
      return Number(value).toLocaleString()
    default:
      return value
  }
}

onMounted(() => {
  loadDimensionsAndMetrics()
  loadAnalysisData()
})
</script>

<template>
  <view class="multi-dimension-page">
    <!-- 配置区域 -->
    <Card class="config-card" title="分析配置">
      <view class="config-form">
        <view class="config-item">
          <text class="config-label">数据源</text>
          <Select
            :options="dataSourceOptions"
            v-model="selectedDataSource"
            @change="handleDataSourceChange"
          />
        </view>
        <view class="config-item">
          <text class="config-label">开始日期</text>
          <Input type="date" v-model="filterForm.startDate" />
        </view>
        <view class="config-item">
          <text class="config-label">结束日期</text>
          <Input type="date" v-model="filterForm.endDate" />
        </view>
        <view class="config-actions">
          <Button type="primary" @click="loadAnalysisData" :loading="loading">分析</Button>
          <Button type="success" @click="handleExport">导出</Button>
        </view>
      </view>
    </Card>

    <!-- 维度选择 -->
    <Card class="selection-card" title="维度选择">
      <view class="selection-section">
        <text class="selection-title">维度</text>
        <view class="selection-list">
          <view
            v-for="dim in availableDimensions"
            :key="dim"
            :class="['selection-item', selectedDimensions.includes(dim) ? 'selected' : '']"
            @click="handleToggleDimension(dim)"
          >
            <text>{{ dim }}</text>
          </view>
        </view>
      </view>
      <view class="selection-section">
        <text class="selection-title">指标</text>
        <view class="selection-list">
          <view
            v-for="met in availableMetrics"
            :key="met"
            :class="['selection-item', selectedMetrics.includes(met) ? 'selected' : '']"
            @click="handleToggleMetric(met)"
          >
            <text>{{ met }}</text>
          </view>
        </view>
      </view>
    </Card>

    <!-- 分析结果 -->
    <Card v-if="analysisData" class="result-card" title="分析结果">
      <!-- 数据透视表 -->
      <scroll-view scroll-x class="table-scroll">
        <view class="data-table">
          <view class="table-header">
            <view
              v-for="(dimension, index) in analysisData.dimensions"
              :key="index"
              class="table-header-cell"
            >
              {{ dimension.name }}
            </view>
            <view
              v-for="(metric, index) in analysisData.metrics"
              :key="index"
              class="table-header-cell metric"
            >
              {{ metric.name }}
            </view>
          </view>
          <view class="table-body">
            <view
              v-for="(row, rowIndex) in analysisData.dataList"
              :key="rowIndex"
              class="table-row"
            >
              <view
                v-for="(dimension, dimIndex) in analysisData.dimensions"
                :key="dimIndex"
                class="table-cell"
              >
                {{ row[dimension.field] || '-' }}
              </view>
              <view
                v-for="(metric, metIndex) in analysisData.metrics"
                :key="metIndex"
                class="table-cell"
              >
                {{ formatValue(row[metric.field]) }}
              </view>
            </view>
          </view>
          <!-- 总计行 -->
          <view v-if="analysisData.totals" class="table-footer">
            <view class="table-cell total-label">总计</view>
            <view
              v-for="(metric, index) in analysisData.metrics"
              :key="index"
              class="table-cell total-value"
            >
              {{ formatValue(analysisData.totals[metric.field]) }}
            </view>
          </view>
        </view>
      </scroll-view>
    </Card>

    <!-- 空状态 -->
    <view v-if="!analysisData && !loading" class="empty-state">
      <text class="empty-text">请选择维度和指标后点击"分析"按钮</text>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-mask">
      <text>加载中...</text>
    </view>
  </view>
</template>

<style scoped>
.multi-dimension-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 配置卡片 */
.config-card {
  margin-bottom: 24rpx;
}

.config-form {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.config-label {
  font-size: 28rpx;
  color: #666666;
}

.config-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 16rpx;
}

/* 选择卡片 */
.selection-card {
  margin-bottom: 24rpx;
}

.selection-section {
  margin-bottom: 24rpx;
}

.selection-title {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 16rpx;
  font-weight: 600;
}

.selection-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.selection-item {
  padding: 16rpx 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #666666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.selection-item:active {
  transform: scale(0.95);
}

.selection-item.selected {
  background-color: #1989fa;
  color: #ffffff;
}

/* 结果卡片 */
.result-card {
  background-color: #ffffff;
}

.table-scroll {
  width: 100%;
}

.data-table {
  min-width: 100%;
  border-collapse: collapse;
}

.table-header {
  display: flex;
  background-color: #f5f5f5;
}

.table-header-cell {
  padding: 24rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  border: 1rpx solid #e0e0e0;
  min-width: 200rpx;
  text-align: center;
}

.table-header-cell.metric {
  background-color: #e3f2fd;
}

.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: flex;
}

.table-cell {
  padding: 24rpx;
  font-size: 28rpx;
  color: #333333;
  border: 1rpx solid #e0e0e0;
  min-width: 200rpx;
  text-align: center;
}

.table-footer {
  display: flex;
  background-color: #fafafa;
  font-weight: 600;
}

.total-label {
  background-color: #f5f5f5;
}

.total-value {
  background-color: #e3f2fd;
  color: #1989fa;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80rpx 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  margin-top: 24rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 加载状态 */
.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  font-size: 28rpx;
  color: #666666;
}
</style>
