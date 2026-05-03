<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  Search, Download, Eye, Edit, Check, XCircle, FileCheck, 
  Wallet, CreditCard, Banknote, BanknoteIcon, Loader2
} from 'lucide-vue-next'
import type { Component } from 'vue'
import dayjs from 'dayjs'

interface ReconciliationItem {
  id: number
  date: string
  channel: 'wechat' | 'alipay' | 'bank' | 'cash'
  orderAmount: number
  actualAmount: number
  difference: number
  status: 'matched' | 'mismatch' | 'pending' | 'adjusted'
  orderCount: number
  notes?: string
}

interface OrderDetail {
  id: number
  orderNo: string
  amount: number
  payTime: string
  status: string
}

const loading = ref(false)
const searchLoading = ref(false)
const dialogVisible = ref(false)
const currentRecord = ref<ReconciliationItem | null>(null)
const detailDialogVisible = ref(false)
const orderDetails = ref<OrderDetail[]>([])
const adjustmentType = ref('fee')
const adjustmentNotes = ref('')

const searchForm = ref({
  channel: '' as string,
  startDate: '' as string,
  endDate: '' as string,
  status: '' as string
})

const reconciliationData = ref<ReconciliationItem[]>([])

const channelOptions = [
  { value: 'wechat', label: '微信支付', icon: Wallet as Component },
  { value: 'alipay', label: '支付宝', icon: CreditCard as Component },
  { value: 'bank', label: '银行卡', icon: Banknote as Component },
  { value: 'cash', label: '现金', icon: BanknoteIcon as Component }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'matched', label: '已匹配' },
  { value: 'mismatch', label: '有差异' },
  { value: 'pending', label: '待处理' },
  { value: 'adjusted', label: '已调整' }
]

const channelBadgeVariant = (channel: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    wechat: 'default',
    alipay: 'secondary',
    bank: 'outline',
    cash: 'outline'
  }
  return map[channel] || 'default'
}

const channelText = (channel: string) => {
  const map: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡',
    cash: '现金'
  }
  return map[channel] || channel
}

const statusBadgeVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    matched: 'secondary',
    mismatch: 'destructive',
    pending: 'default',
    adjusted: 'outline'
  }
  return map[status] || 'default'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    matched: '已匹配',
    mismatch: '有差异',
    pending: '待处理',
    adjusted: '已调整'
  }
  return map[status] || status
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    reconciliationData.value = [
      { id: 1, date: '2026-04-25', channel: 'wechat', orderAmount: 15680.50, actualAmount: 15680.50, difference: 0, status: 'matched', orderCount: 45 },
      { id: 2, date: '2026-04-25', channel: 'alipay', orderAmount: 12350.00, actualAmount: 12350.00, difference: 0, status: 'matched', orderCount: 32 },
      { id: 3, date: '2026-04-25', channel: 'bank', orderAmount: 8900.00, actualAmount: 8900.00, difference: 0, status: 'matched', orderCount: 12 },
      { id: 4, date: '2026-04-24', channel: 'wechat', orderAmount: 18500.00, actualAmount: 18243.50, difference: -256.50, status: 'mismatch', orderCount: 52, notes: '手续费扣除' },
      { id: 5, date: '2026-04-24', channel: 'alipay', orderAmount: 9800.00, actualAmount: 9800.00, difference: 0, status: 'matched', orderCount: 28 },
      { id: 6, date: '2026-04-24', channel: 'cash', orderAmount: 2500.00, actualAmount: 2500.00, difference: 0, status: 'matched', orderCount: 8 },
      { id: 7, date: '2026-04-23', channel: 'wechat', orderAmount: 0, actualAmount: 0, difference: 0, status: 'pending', orderCount: 0 },
      { id: 8, date: '2026-04-23', channel: 'bank', orderAmount: 15600.00, actualAmount: 15600.00, difference: 0, status: 'adjusted', orderCount: 18, notes: '已确认无误' }
    ]
  } catch (error) {
    toast.error('获取对账数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  searchLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('搜索完成')
  } catch (error) {
    toast.error('搜索失败')
  } finally {
    searchLoading.value = false
  }
}

const handleReset = () => {
  searchForm.value = {
    channel: '',
    startDate: '',
    endDate: '',
    status: ''
  }
  fetchData()
}

const handleViewDetail = async (row: ReconciliationItem) => {
  currentRecord.value = row
  detailDialogVisible.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    orderDetails.value = [
      { id: 1, orderNo: 'SO202604250001', amount: 358.00, payTime: '2026-04-25 10:23:15', status: 'paid' },
      { id: 2, orderNo: 'SO202604250002', amount: 520.00, payTime: '2026-04-25 11:45:30', status: 'paid' },
      { id: 3, orderNo: 'SO202604250003', amount: 1280.00, payTime: '2026-04-25 14:20:45', status: 'paid' },
      { id: 4, orderNo: 'SO202604250004', amount: 890.00, payTime: '2026-04-25 16:10:20', status: 'paid' }
    ]
  } catch (error) {
    toast.error('加载订单详情失败')
  }
}

const handleAdjust = async (row: ReconciliationItem) => {
  currentRecord.value = row
  adjustmentType.value = 'fee'
  adjustmentNotes.value = row.notes || ''
  dialogVisible.value = true
}

const submitAdjustment = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('账目调整成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('调整失败')
  }
}

const handleConfirm = async (row: ReconciliationItem) => {
  if (confirm('确认该差异原因为手续费扣除，是否继续？')) {
    toast.success('差异已确认')
    fetchData()
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('对账报告已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = reconciliationData.value
  if (searchForm.value.channel) {
    data = data.filter(item => item.channel === searchForm.value.channel)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.date >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.date <= searchForm.value.endDate)
  }
  return data
})

const totalStats = computed(() => {
  const data = filteredData.value
  return {
    orderAmount: data.reduce((sum, item) => sum + item.orderAmount, 0),
    actualAmount: data.reduce((sum, item) => sum + item.actualAmount, 0),
    difference: data.reduce((sum, item) => sum + item.difference, 0),
    orderCount: data.reduce((sum, item) => sum + item.orderCount, 0)
  }
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="space-y-4">
    <Card class="rounded-xl">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle class="text-xl font-semibold">营收对账</CardTitle>
        <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleExport">
          <Download class="w-4 h-4 mr-2" />
          导出报告
        </Button>
      </CardHeader>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>支付渠道</Label>
            <Select v-model="searchForm.channel">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部渠道" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in channelOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>开始日期</Label>
            <Input type="date" v-model="searchForm.startDate" class="w-[150px]" />
          </div>
          <div class="space-y-2">
            <Label>结束日期</Label>
            <Input type="date" v-model="searchForm.endDate" class="w-[150px]" />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch" :disabled="searchLoading">
              <Loader2 v-if="searchLoading" class="w-4 h-4 mr-2 animate-spin" />
              <Search v-else class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <XCircle class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">订单总金额</div>
          <div class="text-2xl font-semibold">¥{{ totalStats.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">实际到账</div>
          <div class="text-2xl font-semibold">¥{{ totalStats.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">差异金额</div>
          <div class="text-2xl font-semibold" :class="totalStats.difference !== 0 ? 'text-red-500' : 'text-green-500'">
            {{ totalStats.difference >= 0 ? '+' : '' }}¥{{ totalStats.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">订单总数</div>
          <div class="text-2xl font-semibold">{{ totalStats.orderCount }}</div>
        </CardContent>
      </Card>
    </div>

    <Card class="rounded-xl">
      <CardHeader>
        <CardTitle class="text-base font-semibold">对账列表</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">对账日期</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">支付渠道</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">订单数</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">订单金额</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">实际到账</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">差异金额</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">状态</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">备注</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="9" class="text-center py-8">
                  <Loader2 class="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </td>
              </tr>
              <tr v-else-if="!filteredData.length">
                <td colspan="9" class="text-center py-8 text-muted-foreground">暂无对账记录</td>
              </tr>
              <tr v-else v-for="row in filteredData" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="py-3 px-4">{{ row.date }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="channelBadgeVariant(row.channel)">
                    {{ channelText(row.channel) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-right">{{ row.orderCount }}</td>
                <td class="py-3 px-4 text-right font-medium">¥{{ row.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4 text-right font-medium">¥{{ row.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4 text-right font-medium" :class="row.difference !== 0 ? 'text-red-500' : 'text-green-500'">
                  {{ row.difference >= 0 ? '+' : '' }}¥{{ row.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </td>
                <td class="py-3 px-4">
                  <Badge :variant="statusBadgeVariant(row.status)">
                    {{ statusText(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-muted-foreground">{{ row.notes || '-' }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button v-if="row.status === 'mismatch'" variant="ghost" size="sm" @click="handleAdjust(row)">
                      <Edit class="w-4 h-4 mr-1" />
                      调整
                    </Button>
                    <Button v-if="row.status === 'mismatch'" variant="ghost" size="sm" class="text-green-600" @click="handleConfirm(row)">
                      <Check class="w-4 h-4 mr-1" />
                      确认
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>对账详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentRecord" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label class="text-muted-foreground">对账日期</Label>
              <div>{{ currentRecord.date }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">支付渠道</Label>
              <div>{{ channelText(currentRecord.channel) }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">订单总数</Label>
              <div>{{ currentRecord.orderCount }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">订单金额</Label>
              <div>¥{{ currentRecord.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">实际到账</Label>
              <div>¥{{ currentRecord.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">差异金额</Label>
              <div :class="currentRecord.difference !== 0 ? 'text-red-500' : 'text-green-500'">
                {{ currentRecord.difference >= 0 ? '+' : '' }}¥{{ currentRecord.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
              </div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">状态</Label>
              <Badge :variant="statusBadgeVariant(currentRecord.status)">
                {{ statusText(currentRecord.status) }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">备注</Label>
              <div>{{ currentRecord.notes || '-' }}</div>
            </div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-medium mb-3">订单明细</h4>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b">
                    <th class="text-left py-2 px-3 font-medium text-muted-foreground">订单号</th>
                    <th class="text-right py-2 px-3 font-medium text-muted-foreground">金额</th>
                    <th class="text-left py-2 px-3 font-medium text-muted-foreground">支付时间</th>
                    <th class="text-left py-2 px-3 font-medium text-muted-foreground">状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in orderDetails" :key="order.id" class="border-b">
                    <td class="py-2 px-3">{{ order.orderNo }}</td>
                    <td class="py-2 px-3 text-right">¥{{ order.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                    <td class="py-2 px-3">{{ order.payTime }}</td>
                    <td class="py-2 px-3">
                      <Badge variant="secondary">{{ order.status === 'paid' ? '已支付' : order.status }}</Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>账目调整</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label class="text-muted-foreground">对账日期</Label>
              <div>{{ currentRecord?.date }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">支付渠道</Label>
              <div>{{ currentRecord ? channelText(currentRecord.channel) : '' }}</div>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">差异金额</Label>
            <div :class="currentRecord?.difference !== 0 ? 'text-red-500' : 'text-green-500'">
              {{ currentRecord?.difference >= 0 ? '+' : '' }}¥{{ (currentRecord?.difference || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
            </div>
          </div>
          <div class="space-y-2">
            <Label>调整类型 <span class="text-red-500">*</span></Label>
            <RadioGroup v-model="adjustmentType">
              <div class="flex flex-wrap gap-4">
                <div class="flex items-center space-x-2">
                  <RadioGroupItem value="fee" id="fee" />
                  <Label for="fee">手续费</Label>
                </div>
                <div class="flex items-center space-x-2">
                  <RadioGroupItem value="refund" id="refund" />
                  <Label for="refund">退款</Label>
                </div>
                <div class="flex items-center space-x-2">
                  <RadioGroupItem value="error" id="error" />
                  <Label for="error">差错</Label>
                </div>
                <div class="flex items-center space-x-2">
                  <RadioGroupItem value="other" id="other" />
                  <Label for="other">其他</Label>
                </div>
              </div>
            </RadioGroup>
          </div>
          <div class="space-y-2">
            <Label>调整说明 <span class="text-red-500">*</span></Label>
            <Textarea v-model="adjustmentNotes" :rows="3" placeholder="请输入调整说明" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="submitAdjustment">确认调整</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
