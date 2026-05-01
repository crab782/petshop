<template>
  <div class="revenue-container p-5">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between pb-6">
        <CardTitle class="text-xl font-bold">营收统计</CardTitle>
        <Button @click="handleExport">
          <Download class="mr-2 h-4 w-4" />
          导出报表
        </Button>
      </CardHeader>
      <CardContent>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">本月总收入</CardTitle>
              <div class="text-2xl font-bold text-red-500">
                ¥{{ statistics.totalRevenue.toFixed(2) }}
                <Coins class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">服务收入</CardTitle>
              <div class="text-2xl font-bold text-green-600">
                ¥{{ statistics.serviceRevenue.toFixed(2) }}
                <Wallet class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">商品收入</CardTitle>
              <div class="text-2xl font-bold text-blue-600">
                ¥{{ statistics.productRevenue.toFixed(2) }}
                <ShoppingBag class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">环比增长率</CardTitle>
              <div class="text-2xl font-bold" :class="statistics.growthRate >= 0 ? 'text-green-600' : 'text-red-600'">
                {{ statistics.growthRate }}%
                <ArrowUp v-if="statistics.growthRate > 0" class="inline ml-2 h-4 w-4 text-green-600" />
                <ArrowDown v-else class="inline ml-2 h-4 w-4 text-red-600" />
              </div>
            </CardHeader>
          </Card>
        </div>

        <div class="flex flex-wrap items-end gap-4 mb-6">
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">日期范围</label>
            <div class="flex items-center gap-2">
              <Input type="date" v-model="searchForm.dateRange[0]" class="w-[150px]" />
              <span>至</span>
              <Input type="date" v-model="searchForm.dateRange[1]" class="w-[150px]" />
            </div>
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">收入类型</label>
            <Select v-model="searchForm.revenueType" placeholder="请选择类型" class="w-[150px]">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="service">服务收入</SelectItem>
                <SelectItem value="product">商品收入</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button variant="default" @click="handleSearch">
              <Search class="mr-2 h-4 w-4" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="mr-2 h-4 w-4" />
              重置
            </Button>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <CardTitle class="text-sm font-medium">营收趋势</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref="trendChartRef" class="h-[300px] flex items-center justify-center text-muted-foreground">
                <BarChart3 class="h-12 w-12 mb-2" />
                <p>图表区域 - 待实现</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle class="text-sm font-medium">收入构成</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref="pieChartRef" class="h-[300px] flex items-center justify-center text-muted-foreground">
                <PieChart class="h-12 w-12 mb-2" />
                <p>图表区域 - 待实现</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-12">
          <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span class="ml-3 text-muted-foreground">加载中...</span>
        </div>
        <div v-else-if="tableData.length === 0" class="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <FileX class="h-12 w-12 mb-3" />
          <p>暂无数据</p>
        </div>
        <div v-else class="space-y-4">
          <div class="relative overflow-x-auto rounded-md border">
            <table class="w-full text-sm">
              <thead class="bg-muted">
                <tr>
                  <th class="px-4 py-3 text-left font-medium">日期</th>
                  <th class="px-4 py-3 text-right font-medium">服务收入</th>
                  <th class="px-4 py-3 text-right font-medium">商品收入</th>
                  <th class="px-4 py-3 text-right font-medium">总收入</th>
                  <th class="px-4 py-3 text-center font-medium">订单数</th>
                  <th class="px-4 py-3 text-right font-medium">客单价</th>
                  <th class="px-4 py-3 text-center font-medium">环比</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tableData" :key="row.date" class="border-t hover:bg-muted/50">
                  <td class="px-4 py-3">{{ row.date }}</td>
                  <td class="px-4 py-3 text-right text-green-600">¥{{ row.serviceRevenue.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-right text-blue-600">¥{{ row.productRevenue.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-right font-bold text-red-500">¥{{ row.totalRevenue.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-center">{{ row.orderCount }}</td>
                  <td class="px-4 py-3 text-right">¥{{ row.avgOrderValue.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-center" :class="row.growthRate >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ row.growthRate >= 0 ? '+' : '' }}{{ row.growthRate }}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex items-center justify-between">
            <div class="text-sm text-muted-foreground">
              共 {{ pagination.total }} 条
            </div>
            <div class="flex gap-2">
              <Select v-model.number="pagination.size" class="w-[100px]">
                <SelectTrigger>
                  <SelectValue>{{ pagination.size }} 条/页</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem :value="10">10 条/页</SelectItem>
                  <SelectItem :value="20">20 条/页</SelectItem>
                  <SelectItem :value="50">50 条/页</SelectItem>
                  <SelectItem :value="100">100 条/页</SelectItem>
                </SelectContent>
              </Select>
              <div class="flex gap-1">
                <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="handlePageChange(pagination.page - 1)">
                  上一页
                </Button>
                <span class="flex items-center px-3 text-sm">第 {{ pagination.page }} 页</span>
                <Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.size)" @click="handlePageChange(pagination.page + 1)">
                  下一页
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  Coins,
  Wallet,
  ShoppingBag,
  ArrowUp,
  ArrowDown,
  Search,
  RefreshCw,
  Download,
  BarChart3,
  PieChart,
  FileX
} from 'lucide-vue-next'
import { getRevenueStatistics } from '@/api/erp/platform-revenue'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'

const statistics = ref({
  totalRevenue: 0,
  serviceRevenue: 0,
  productRevenue: 0,
  growthRate: 0
})

const searchForm = reactive({
  dateRange: [],
  revenueType: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const trendChartRef = ref(null)
const pieChartRef = ref(null)

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getRevenueStatistics(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      if (res.data.statistics) {
        statistics.value = res.data.statistics
      }
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.dateRange = []
  searchForm.revenueType = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchData()
}

const handleExport = () => {
  toast.info('导出报表功能待实现')
}

const initCharts = () => {
}

onMounted(() => {
  fetchData()
  initCharts()
})
</script>

<style scoped>
.revenue-container {
  padding: 20px;
}
</style>
