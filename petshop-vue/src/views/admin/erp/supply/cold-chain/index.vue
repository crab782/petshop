<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">冷链监控</span>
          <Button @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出报表
          </Button>
        </div>
      </template>

      <div class="grid grid-cols-4 gap-5 mb-4">
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Truck class="w-4 h-4" />
            <span class="text-sm">在途冷链订单</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.inTransit }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle class="w-4 h-4" />
            <span class="text-sm">温度正常订单</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.normal }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <AlertTriangle class="w-4 h-4" />
            <span class="text-sm">温度异常订单</span>
          </div>
          <div class="text-2xl font-bold text-red-500">{{ statistics.abnormal }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Gauge class="w-4 h-4" />
            <span class="text-sm">平均温度</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.avgTemp.toFixed(1) }}°C</div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">订单编号</label>
          <Input v-model="searchForm.orderNo" placeholder="请输入订单编号" class="w-48" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">物流商</label>
          <Select v-model="searchForm.logisticsProvider">
            <SelectTrigger class="w-48">
              <SelectValue placeholder="请选择物流商" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sf_cold">顺丰冷运</SelectItem>
              <SelectItem value="jd_cold">京东冷链</SelectItem>
              <SelectItem value="zt_cold">中通冷链</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">温度状态</label>
          <Select v-model="searchForm.tempStatus">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">正常</SelectItem>
              <SelectItem value="abnormal">异常</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 text-left text-sm font-medium border-b">订单编号</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">物流商</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">运单号</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">当前温度</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">目标温度范围</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">温度状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">启运时间</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">预计到达</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                <div class="flex items-center justify-center">
                  <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  加载中...
                </div>
              </td>
            </tr>
            <tr v-else-if="tableData.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
            </tr>
            <tr v-else v-for="row in tableData" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 text-sm border-b">{{ row.orderNo }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.logisticsProvider }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.trackingNo }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <span :class="row.currentTemp >= 2 && row.currentTemp <= 8 ? 'text-green-500 font-bold' : 'text-red-500 font-bold'">
                  {{ row.currentTemp }}°C
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-center border-b">{{ row.targetTempRange }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.tempStatus === 'normal'" variant="default" class="bg-green-500">正常</Badge>
                <Badge v-else variant="destructive">异常</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.startTime }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.estimatedArrival }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="ghost" size="sm" class="text-red-600 hover:text-red-700" @click="handleViewTempChart(row)">温度曲线</Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">
          共 {{ pagination.total }} 条记录
        </div>
        <div class="flex items-center gap-2">
          <select v-model="pagination.size" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchData">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchData()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="pagination.page++; fetchData()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>冷链订单详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">订单编号</label>
            <p class="text-sm font-medium">{{ currentOrder.orderNo }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">运单号</label>
            <p class="text-sm font-medium">{{ currentOrder.trackingNo }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">物流商</label>
            <p class="text-sm font-medium">{{ currentOrder.logisticsProvider }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">温度状态</label>
            <p>
              <Badge v-if="currentOrder.tempStatus === 'normal'" variant="default" class="bg-green-500">正常</Badge>
              <Badge v-else variant="destructive">异常</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">当前温度</label>
            <p class="text-sm font-medium">{{ currentOrder.currentTemp }}°C</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">目标温度范围</label>
            <p class="text-sm font-medium">{{ currentOrder.targetTempRange }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">启运时间</label>
            <p class="text-sm font-medium">{{ currentOrder.startTime }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">预计到达</label>
            <p class="text-sm font-medium">{{ currentOrder.estimatedArrival }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">发货地址</label>
            <p class="text-sm font-medium">{{ currentOrder.fromAddress }}</p>
          </div>
          <div class="space-y-1 col-span-2">
            <label class="text-sm text-muted-foreground">收货地址</label>
            <p class="text-sm font-medium">{{ currentOrder.toAddress }}</p>
          </div>
        </div>

        <div v-if="currentOrder.tempRecords && currentOrder.tempRecords.length > 0" class="mt-4 pt-4 border-t">
          <h4 class="text-sm font-medium mb-3">温度记录</h4>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-muted/50">
                  <th class="px-3 py-2 text-left text-sm font-medium border-b">记录时间</th>
                  <th class="px-3 py-2 text-center text-sm font-medium border-b">温度</th>
                  <th class="px-3 py-2 text-left text-sm font-medium border-b">位置</th>
                  <th class="px-3 py-2 text-center text-sm font-medium border-b">状态</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in currentOrder.tempRecords" :key="record.id" class="hover:bg-muted/30">
                  <td class="px-3 py-2 text-sm border-b">{{ record.recordTime }}</td>
                  <td class="px-3 py-2 text-sm text-center border-b">
                    <span :class="record.temperature >= 2 && record.temperature <= 8 ? 'text-green-500 font-bold' : 'text-red-500 font-bold'">
                      {{ record.temperature }}°C
                    </span>
                  </td>
                  <td class="px-3 py-2 text-sm border-b">{{ record.location }}</td>
                  <td class="px-3 py-2 text-sm text-center border-b">
                    <Badge v-if="record.status === 'normal'" variant="default" class="bg-green-500">正常</Badge>
                    <Badge v-else variant="destructive">异常</Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="chartDialogVisible">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>温度变化曲线</DialogTitle>
        </DialogHeader>
        <div ref="chartRef" class="h-96 w-full"></div>
        <DialogFooter>
          <Button variant="outline" @click="chartDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Truck, CheckCircle, AlertTriangle, Gauge, Search, RefreshCw, Download } from 'lucide-vue-next'
import { getColdChainMonitorList } from '@/api/erp/cold-chain'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const statistics = ref({
  inTransit: 0,
  normal: 0,
  abnormal: 0,
  avgTemp: 4.5
})

const searchForm = reactive({
  orderNo: '',
  logisticsProvider: '',
  tempStatus: '',
  dateRange: []
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const chartDialogVisible = ref(false)
const currentOrder = ref({
  orderNo: '',
  trackingNo: '',
  logisticsProvider: '',
  tempStatus: '',
  currentTemp: 0,
  targetTempRange: '',
  startTime: '',
  estimatedArrival: '',
  fromAddress: '',
  toAddress: '',
  tempRecords: []
})

const chartRef = ref(null)

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getColdChainMonitorList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.inTransit = res.data.total
      statistics.value.normal = res.data.records.filter((item: any) => item.tempStatus === 'normal').length
      statistics.value.abnormal = res.data.records.filter((item: any) => item.tempStatus === 'abnormal').length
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
  searchForm.orderNo = ''
  searchForm.logisticsProvider = ''
  searchForm.tempStatus = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleViewDetail = (row: any) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

const handleViewTempChart = (row: any) => {
  currentOrder.value = { ...row }
  chartDialogVisible.value = true
}

const handleExport = () => {
  toast.info('导出报表功能待实现')
}

onMounted(() => {
  fetchData()
})
</script>
