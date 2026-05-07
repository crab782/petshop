﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { AlertTriangle, Search, RefreshCw, Eye, Check, X, Download } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface MaliciousOrder {
  id: number
  orderNo: string
  userId: number
  userName: string
  merchantId: number
  merchantName: string
  orderAmount: number
  riskType: string
  riskLevel: string
  riskScore: number
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  riskFeatures: string
}

const queryForm = reactive({
  orderNo: '',
  userName: '',
  riskType: '',
  riskLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<MaliciousOrder[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentOrder = ref<MaliciousOrder | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const riskTypeOptions = [
  { label: '虚假交易', value: 'fake' },
  { label: '套现', value: 'cashout' },
  { label: '欺诈', value: 'fraud' },
  { label: '恶意退款', value: 'malicious_refund' },
  { label: '异常下单', value: 'abnormal_order' }
]

const riskLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已处理', value: 'handled' },
  { label: '已忽略', value: 'ignored' }
]

const getRiskTypeText = (type: string) => {
  const option = riskTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getRiskLevelText = (level: string) => {
  const option = riskLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getRiskLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(item => item.value === status)
  return option?.label || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'outline',
    processing: 'default',
    handled: 'secondary',
    ignored: 'outline'
  }
  return tagMap[status] || 'default'
}

const formatRiskFeatures = (features: string) => {
  try {
    return JSON.stringify(JSON.parse(features), null, 2)
  } catch {
    return features
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        orderNo: 'ORD202401010001',
        userId: 1001,
        userName: 'user001',
        merchantId: 2001,
        merchantName: '宠物乐园',
        orderAmount: 9999.00,
        riskType: 'fake',
        riskLevel: 'high',
        riskScore: 85,
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        riskFeatures: '{"ip_change": true, "device_change": true, "amount_abnormal": true}'
      },
      {
        id: 2,
        orderNo: 'ORD202401010002',
        userId: 1002,
        userName: 'user002',
        merchantId: 2002,
        merchantName: '萌宠之家',
        orderAmount: 5999.00,
        riskType: 'cashout',
        riskLevel: 'critical',
        riskScore: 95,
        status: 'processing',
        createTime: '2024-01-01 11:00:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        riskFeatures: '{"frequency_abnormal": true, "amount_abnormal": true}'
      }
    ]
    pagination.total = tableData.value.length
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
  queryForm.orderNo = ''
  queryForm.userName = ''
  queryForm.riskType = ''
  queryForm.riskLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: MaliciousOrder) => {
  currentOrder.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: MaliciousOrder) => {
  currentOrder.value = row
  handleForm.status = 'handled'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!handleForm.handleResult.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  handleLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('处理成功')
    handleDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    handleLoading.value = false
  }
}

const handleIgnore = async (row: MaliciousOrder) => {
  if (confirm('确定要忽略该订单吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('已忽略')
      fetchData()
    } catch (error) {
      toast.error('操作失败')
    }
  }
}

const handleExport = async () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="p-5 space-y-5">
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <AlertTriangle class="w-5 h-5 text-destructive" />
          恶意订单管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">订单号</label>
            <Input
              v-model="queryForm.orderNo"
              placeholder="请输入订单号"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">用户名</label>
            <Input
              v-model="queryForm.userName"
              placeholder="请输入用户名"
              class="w-36"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">风险类型</label>
            <Select v-model="queryForm.riskType" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in riskTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">风险级别</label>
            <Select v-model="queryForm.riskLevel" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in riskLevelOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="queryForm.status" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in statusOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="mb-4">
          <Button variant="outline" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出数据
          </Button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-muted/50 border-b">
                <th class="p-3 text-left font-medium">订单号</th>
                <th class="p-3 text-left font-medium w-24">用户</th>
                <th class="p-3 text-left font-medium w-32">商家</th>
                <th class="p-3 text-right font-medium w-28">订单金额</th>
                <th class="p-3 text-left font-medium w-28">风险类型</th>
                <th class="p-3 text-left font-medium w-24">风险级别</th>
                <th class="p-3 text-center font-medium w-24">风险分</th>
                <th class="p-3 text-left font-medium w-24">状态</th>
                <th class="p-3 text-left font-medium w-36">创建时间</th>
                <th class="p-3 text-left font-medium w-48">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in tableData"
                :key="row.id"
                class="border-b hover:bg-muted/50 transition-colors"
                :class="{ 'bg-red-50': row.status === 'pending' }"
              >
                <td class="p-3 font-mono text-sm">{{ row.orderNo }}</td>
                <td class="p-3">{{ row.userName }}</td>
                <td class="p-3">{{ row.merchantName }}</td>
                <td class="p-3 text-right">¥{{ row.orderAmount.toFixed(2) }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getRiskTypeText(row.riskType) }}</Badge>
                </td>
                <td class="p-3">
                  <Badge :variant="getRiskLevelTag(row.riskLevel)">
                    {{ getRiskLevelText(row.riskLevel) }}
                  </Badge>
                </td>
                <td class="p-3 text-center">
                  <span :class="row.riskScore >= 80 ? 'text-destructive font-bold' : ''">
                    {{ row.riskScore }}
                  </span>
                </td>
                <td class="p-3">
                  <Badge :variant="getStatusTag(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </td>
                <td class="p-3">{{ row.createTime }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" size="sm" @click="handleViewDetail(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      class="text-green-600"
                      :disabled="row.status === 'handled' || row.status === 'ignored'"
                      @click="handleProcess(row)"
                    >
                      <Check class="w-4 h-4 mr-1" />
                      处理
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      class="text-orange-600"
                      :disabled="row.status === 'handled' || row.status === 'ignored'"
                      @click="handleIgnore(row)"
                    >
                      <X class="w-4 h-4 mr-1" />
                      忽略
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between p-4 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="tableData.length < pagination.pageSize"
              @click="pagination.page++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>订单详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentOrder" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">订单号</label>
              <div class="font-mono">{{ currentOrder.orderNo }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">用户</label>
              <div>{{ currentOrder.userName }} (ID: {{ currentOrder.userId }})</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <div>{{ currentOrder.merchantName }} (ID: {{ currentOrder.merchantId }})</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">订单金额</label>
              <div class="font-bold">¥{{ currentOrder.orderAmount.toFixed(2) }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险类型</label>
              <div>
                <Badge variant="outline">{{ getRiskTypeText(currentOrder.riskType) }}</Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险级别</label>
              <div>
                <Badge :variant="getRiskLevelTag(currentOrder.riskLevel)">
                  {{ getRiskLevelText(currentOrder.riskLevel) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险分数</label>
              <div :class="currentOrder.riskScore >= 80 ? 'text-destructive font-bold' : ''">
                {{ currentOrder.riskScore }}
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <div>
                <Badge :variant="getStatusTag(currentOrder.status)">
                  {{ getStatusText(currentOrder.status) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">创建时间</label>
              <div>{{ currentOrder.createTime }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">风险特征</label>
              <textarea
                :value="formatRiskFeatures(currentOrder.riskFeatures)"
                readonly
                class="w-full h-28 p-2 border rounded-md bg-muted text-sm font-mono"
              ></textarea>
            </div>
            <div v-if="currentOrder.handler" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理人</label>
              <div>{{ currentOrder.handler }}</div>
            </div>
            <div v-if="currentOrder.handleTime" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理时间</label>
              <div>{{ currentOrder.handleTime }}</div>
            </div>
            <div v-if="currentOrder.handleResult" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理结果</label>
              <div>{{ currentOrder.handleResult }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>处理恶意订单</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">订单号</label>
            <Input :model-value="currentOrder?.orderNo" disabled />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">处理状态</label>
            <Select v-model="handleForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择处理状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="handled">已处理</SelectItem>
                <SelectItem value="ignored">已忽略</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">处理结果 <span class="text-destructive">*</span></label>
            <textarea
              v-model="handleForm.handleResult"
              class="w-full h-28 p-2 border rounded-md resize-none"
              placeholder="请输入处理结果"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button :loading="handleLoading" @click="handleSubmitHandle">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
