<template>
  <div class="commission-container p-5">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between pb-6">
        <CardTitle class="text-xl font-bold">佣金结算管理</CardTitle>
        <Button @click="handleGenerateSettlement">
          <FilePlus class="mr-2 h-4 w-4" />
          生成结算单
        </Button>
      </CardHeader>
      <CardContent>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">待结算金额</CardTitle>
              <div class="text-2xl font-bold text-red-500">
                ¥{{ statistics.pendingAmount.toFixed(2) }}
                <Wallet class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">本月已结算</CardTitle>
              <div class="text-2xl font-bold text-green-600">
                ¥{{ statistics.settledAmount.toFixed(2) }}
                <CheckCircle class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">待结算订单数</CardTitle>
              <div class="text-2xl font-bold">
                {{ statistics.pendingOrders }}
                <FileText class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm font-medium text-muted-foreground">平均佣金比例</CardTitle>
              <div class="text-2xl font-bold">
                {{ statistics.avgCommissionRate }}%
                <Percent class="inline ml-2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
          </Card>
        </div>

        <div class="flex flex-wrap items-end gap-4 mb-6">
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">商家名称</label>
            <Input v-model="searchForm.merchantName" placeholder="请输入商家名称" class="w-[200px]" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">结算状态</label>
            <Select v-model="searchForm.status" placeholder="请选择状态" class="w-[150px]">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待结算</SelectItem>
                <SelectItem value="settled">已结算</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium">日期范围</label>
            <Input type="date" v-model="searchForm.dateRange[0]" class="w-[150px]" />
            <span class="text-center">至</span>
            <Input type="date" v-model="searchForm.dateRange[1]" class="w-[150px]" />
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
                  <th class="px-4 py-3 text-left font-medium w-10">
                    <input type="checkbox" @change="handleSelectAll" />
                  </th>
                  <th class="px-4 py-3 text-left font-medium">结算单号</th>
                  <th class="px-4 py-3 text-left font-medium">商家名称</th>
                  <th class="px-4 py-3 text-center font-medium">订单数</th>
                  <th class="px-4 py-3 text-right font-medium">订单总额</th>
                  <th class="px-4 py-3 text-center font-medium">佣金比例</th>
                  <th class="px-4 py-3 text-right font-medium">佣金金额</th>
                  <th class="px-4 py-3 text-right font-medium">结算金额</th>
                  <th class="px-4 py-3 text-center font-medium">状态</th>
                  <th class="px-4 py-3 text-left font-medium">结算日期</th>
                  <th class="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tableData" :key="row.settlementNo" class="border-t hover:bg-muted/50">
                  <td class="px-4 py-3">
                    <input type="checkbox" :value="row" v-model="selectedRows" />
                  </td>
                  <td class="px-4 py-3">{{ row.settlementNo }}</td>
                  <td class="px-4 py-3">{{ row.merchantName }}</td>
                  <td class="px-4 py-3 text-center">{{ row.orderCount }}</td>
                  <td class="px-4 py-3 text-right text-red-500">¥{{ row.totalAmount.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-center">{{ row.commissionRate }}%</td>
                  <td class="px-4 py-3 text-right text-red-500">¥{{ row.commissionAmount.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-right font-bold text-red-500">¥{{ row.settlementAmount.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-center">
                    <Badge v-if="row.status === 'pending'" variant="warning">待结算</Badge>
                    <Badge v-else-if="row.status === 'settled'" variant="success">已结算</Badge>
                    <Badge v-else variant="outline">已取消</Badge>
                  </td>
                  <td class="px-4 py-3">{{ row.settlementDate }}</td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex justify-end gap-2">
                      <Button variant="outline" size="sm" @click="handleViewDetail(row)">详情</Button>
                      <Button v-if="row.status === 'pending'" variant="default" size="sm" @click="handleSettle(row)">结算</Button>
                    </div>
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

    <Dialog v-model:open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent class="max-w-[900px]">
        <DialogHeader>
          <DialogTitle>佣金结算详情</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">结算单号</label>
              <p class="text-sm">{{ currentSettlement.settlementNo }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">商家名称</label>
              <p class="text-sm">{{ currentSettlement.merchantName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">结算周期</label>
              <p class="text-sm">{{ currentSettlement.settlementPeriod }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">状态</label>
              <Badge v-if="currentSettlement.status === 'pending'" variant="warning">待结算</Badge>
              <Badge v-else-if="currentSettlement.status === 'settled'" variant="success">已结算</Badge>
              <Badge v-else variant="outline">已取消</Badge>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">订单总额</label>
              <p class="text-sm text-red-500">¥{{ currentSettlement.totalAmount.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">佣金比例</label>
              <p class="text-sm">{{ currentSettlement.commissionRate }}%</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium text-muted-foreground">佣金金额</label>
              <p class="text-sm text-red-500">¥{{ currentSettlement.commissionAmount.toFixed(2) }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">结算金额</label>
              <p class="text-lg font-bold text-red-500">¥{{ currentSettlement.settlementAmount.toFixed(2) }}</p>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm font-medium text-muted-foreground">备注</label>
              <p class="text-sm">{{ currentSettlement.remark || '-' }}</p>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="text-sm font-medium mb-3">订单明细</h4>
            <div class="rounded-md border">
              <table class="w-full text-sm">
                <thead class="bg-muted">
                  <tr>
                    <th class="px-4 py-2 text-left font-medium">订单编号</th>
                    <th class="px-4 py-2 text-left font-medium">订单日期</th>
                    <th class="px-4 py-2 text-right font-medium">订单金额</th>
                    <th class="px-4 py-2 text-right font-medium">佣金</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in currentSettlement.orders" :key="order.orderNo" class="border-t">
                    <td class="px-4 py-2">{{ order.orderDate }}</td>
                    <td class="px-4 py-2">{{ order.orderDate }}</td>
                    <td class="px-4 py-2 text-right">¥{{ order.orderAmount.toFixed(2) }}</td>
                    <td class="px-4 py-2 text-right">¥{{ order.commission.toFixed(2) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  Wallet,
  CheckCircle,
  FileText,
  Percent,
  FilePlus,
  Search,
  RefreshCw,
  FileX
} from 'lucide-vue-next'
import { getCommissionSettlementList, settleCommission } from '@/api/erp/commission-settlement'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'

const statistics = ref({
  pendingAmount: 0,
  settledAmount: 0,
  pendingOrders: 0,
  avgCommissionRate: 5.0
})

const searchForm = reactive({
  merchantName: '',
  status: '',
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
const currentSettlement = ref({
  settlementNo: '',
  merchantName: '',
  settlementPeriod: '',
  status: '',
  totalAmount: 0,
  commissionRate: 0,
  commissionAmount: 0,
  settlementAmount: 0,
  remark: '',
  orders: []
})

const selectedRows = ref([])

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...tableData.value]
  } else {
    selectedRows.value = []
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getCommissionSettlementList(params)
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
  searchForm.merchantName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchData()
}

const handleViewDetail = (row: any) => {
  currentSettlement.value = { ...row }
  dialogVisible.value = true
}

const handleSettle = async (row: any) => {
  try {
    const res = await settleCommission({ id: row.id })
    if (res.code === 0) {
      toast.success('结算成功')
      fetchData()
    } else {
      toast.error('结算失败')
    }
  } catch (error: any) {
    toast.error('结算失败')
  }
}

const handleGenerateSettlement = () => {
  toast.info('生成结算单功能待实现')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.commission-container {
  padding: 20px;
}
</style>
