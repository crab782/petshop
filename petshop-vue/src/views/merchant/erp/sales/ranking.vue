<template>
  <div class="sales-ranking">
    <el-card class="mb-4">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="商品分类">
          <el-select v-model="filterForm.category" placeholder="全部分类" clearable>
            <el-option label="全部" value="" />
            <el-option label="宠物食品" value="food" />
            <el-option label="宠物用品" value="supplies" />
            <el-option label="宠物服务" value="service" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物玩具" value="toy" />
            <el-option label="宠物服饰" value="clothing" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-select v-model="filterForm.timeRange" placeholder="请选择">
            <el-option label="今日" value="today" />
            <el-option label="本周" value="week" />
            <el-option label="本月" value="month" />
            <el-option label="自定义" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="filterForm.timeRange === 'custom'" label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="排序方式">
          <el-select v-model="filterForm.sortBy" placeholder="请选择">
            <el-option label="按销量" value="sales" />
            <el-option label="按销售额" value="revenue" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span>商品销量排行</span>
          </template>
          <el-table :data="rankingList" style="width: 100%" border :show-header="true">
            <el-table-column type="index" label="排名" width="80" align="center">
              <template #default="{ $index }">
                <el-tag
                  :type="$index === 0 ? 'danger' : $index === 1 ? 'warning' : $index === 2 ? 'success' : ''"
                  effect="dark"
                  round
                >
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="productImage" label="商品图片" width="100">
              <template #default="{ row }">
                <el-image
                  :src="row.productImage"
                  :preview-src-list="[row.productImage]"
                  fit="cover"
                  class="product-image"
                >
                  <template #error>
                    <div class="image-error">
                      <el-icon><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
              </template>
            </el-table-column>
            <el-table-column prop="productName" label="商品名称" min-width="200" />
            <el-table-column prop="category" label="分类" width="100">
              <template #default="{ row }">
                <el-tag size="small">{{ row.category }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="salesVolume" label="销量" width="100" sortable>
              <template #default="{ row }">
                <span class="highlight">{{ row.salesVolume }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="revenue" label="销售额" width="120" sortable>
              <template #default="{ row }">
                <span class="highlight">¥{{ row.revenue }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="unitPrice" label="单价" width="100">
              <template #default="{ row }">
                ¥{{ row.unitPrice }}
              </template>
            </el-table-column>
            <el-table-column prop="growth" label="环比" width="80" sortable>
              <template #default="{ row }">
                <span :class="row.growth >= 0 ? 'up' : 'down'">
                  {{ row.growth >= 0 ? '+' : '' }}{{ row.growth }}%
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small">详情</el-button>
                <el-button type="success" link size="small">补货</el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="pagination.total"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>TOP 10 销量占比</span>
          </template>
          <div ref="rankingChartRef" class="chart-container"></div>
          
          <el-divider>品类分布</el-divider>
          
          <div ref="categoryChartRef" class="chart-container-small"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Search, Refresh, Picture } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

interface FilterForm {
  category: string
  timeRange: string
  dateRange: string[]
  sortBy: string
}

interface RankingItem {
  productId: string
  productName: string
  productImage: string
  category: string
  salesVolume: number
  revenue: number
  unitPrice: number
  growth: number
}

const filterForm = reactive<FilterForm>({
  category: '',
  timeRange: 'month',
  dateRange: ['2026-03-27', '2026-04-26'],
  sortBy: 'sales'
})

const rankingChartRef = ref<HTMLElement | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)

let rankingChart: ECharts | null = null
let categoryChart: ECharts | null = null

const rankingList = ref<RankingItem[]>([])

const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 100
})

const rankingData: RankingItem[] = [
  { productId: 'P001', productName: '皇家成犬粮 15kg', productImage: '', category: '宠物食品', salesVolume: 1258, revenue: 376400, unitPrice: 299, growth: 15.2 },
  { productId: 'P002', productName: '宠物全自动饮水机', productImage: '', category: '宠物用品', salesVolume: 856, revenue: 256800, unitPrice: 300, growth: 22.5 },
  { productId: 'P003', productName: '宠物精洗护理套餐', productImage: '', category: '宠物服务', salesVolume: 658, revenue: 197400, unitPrice: 300, growth: 18.3 },
  { productId: 'P004', productName: '宠物疫苗三针套餐', productImage: '', category: '宠物医疗', salesVolume: 520, revenue: 208000, unitPrice: 400, growth: 12.8 },
  { productId: 'P005', productName: '宠物智能猫砂盆', productImage: '', category: '宠物用品', salesVolume: 445, revenue: 178000, unitPrice: 400, growth: 35.6 },
  { productId: 'P006', productName: '宠物磨牙棒 10 支装', productImage: '', category: '宠物食品', salesVolume: 1580, revenue: 79000, unitPrice: 50, growth: 8.5 },
  { productId: 'P007', productName: '宠物秋冬保暖窝', productImage: '', category: '宠物用品', salesVolume: 368, revenue: 73600, unitPrice: 200, growth: -5.2 },
  { productId: 'P008', productName: '宠物互动玩具套装', productImage: '', category: '宠物玩具', salesVolume: 892, revenue: 89200, unitPrice: 100, growth: 28.9 },
  { productId: 'P009', productName: '宠物驱虫药 3 个月装', productImage: '', category: '宠物医疗', salesVolume: 756, revenue: 113400, unitPrice: 150, growth: 16.7 },
  { productId: 'P010', productName: '宠物时尚衣服 秋冬款', productImage: '', category: '宠物服饰', salesVolume: 624, revenue: 62400, unitPrice: 100, growth: -2.3 }
]

const initRankingChart = () => {
  if (!rankingChartRef.value) return
  
  rankingChart = echarts.init(rankingChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '销量',
      axisLabel: {
        formatter: '{value}'
      }
    },
    yAxis: {
      type: 'category',
      data: rankingData.slice(0, 10).map(item => item.productName).reverse(),
      axisLabel: {
        interval: 0,
        fontSize: 10
      }
    },
    series: [
      {
        name: '销量',
        type: 'bar',
        data: rankingData.slice(0, 10).map(item => item.salesVolume).reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ]),
          borderRadius: [0, 4, 4, 0]
        },
        label: {
          show: true,
          position: 'right'
        }
      }
    ]
  }
  
  rankingChart.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  
  categoryChart = echarts.init(categoryChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    series: [
      {
        name: '品类',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside'
        },
        data: [
          { value: 35, name: '宠物食品', itemStyle: { color: '#5470c6' } },
          { value: 28, name: '宠物用品', itemStyle: { color: '#91cc75' } },
          { value: 18, name: '宠物服务', itemStyle: { color: '#fac858' } },
          { value: 12, name: '宠物医疗', itemStyle: { color: '#ee6666' } },
          { value: 5, name: '宠物玩具', itemStyle: { color: '#73c0de' } },
          { value: 2, name: '宠物服饰', itemStyle: { color: '#3ba272' } }
        ]
      }
    ]
  }
  
  categoryChart.setOption(option)
}

const loadRankingData = () => {
  rankingList.value = rankingData
}

const handleSearch = () => {
  loadRankingData()
  initRankingChart()
  initCategoryChart()
}

const handleReset = () => {
  filterForm.category = ''
  filterForm.timeRange = 'month'
  filterForm.dateRange = ['2026-03-27', '2026-04-26']
  filterForm.sortBy = 'sales'
  handleSearch()
}

const handleSizeChange = () => {
  loadRankingData()
}

const handleCurrentChange = () => {
  loadRankingData()
}

const resizeCharts = () => {
  rankingChart?.resize()
  categoryChart?.resize()
}

onMounted(() => {
  loadRankingData()
  setTimeout(() => {
    initRankingChart()
    initCategoryChart()
  }, 100)
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  rankingChart?.dispose()
  categoryChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.sales-ranking {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 20px;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  cursor: pointer;
}

.image-error {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 60px;
  height: 60px;
  background: #f5f7fa;
  color: #909399;
  font-size: 20px;
  border-radius: 4px;
}

.highlight {
  font-weight: 600;
  color: #409EFF;
}

.up {
  color: #f56c6c;
  font-weight: 500;
}

.down {
  color: #67c23a;
  font-weight: 500;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.chart-container {
  height: 280px;
  width: 100%;
}

.chart-container-small {
  height: 200px;
  width: 100%;
}
</style>
