﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { AlertCircle, Search, RefreshCw, Eye, Check, X, Download } from 'lucide-vue-next'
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

interface FalseTrade {
  id: number
  tradeNo: string
  userId: number
  userName: string
  merchantId: number
  merchantName: string
  tradeAmount: number
  tradeType: string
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
  tradeNo: '',
  userName: '',
  tradeType: '',
  riskLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<FalseTrade[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentTrade = ref<FalseTrade | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const tradeTypeOptions = [
  { label: '虚假购买', value: 'fake_purchase' },
  { label: '虚假评价', value: 'fake_review' },
  { label: '刷单', value: 'brush_order' },
  { label: '套利', value: 'arbitrage' }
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

const getTradeTypeText = (type: string) => {
  const option = tradeTypeOptions.find(item => item.value === type)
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
        tradeNo: 'TRD202401010001',
        userId: 1001,
        userName: 'user001',
        merchantId: 2001,
        merchantName: '宠物乐园',
        tradeAmount: 2999.00,
        tradeType: 'fake_purchase',
        riskLevel: 'high',
        riskScore: 78,
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        riskFeatures: '{"ip_same": true, "device_same": true, "time_abnormal": true}'
      },
      {
        id: 2,
        tradeNo: 'TRD202401010002',
        userId: 1002,
        userName: 'user002',
        merchantId: 2002,
        merchantName: '萌宠之家',
        tradeAmount: 1599.00,
        tradeType: 'fake_review',
        riskLevel: 'medium',
        riskScore: 55,
        status: 'processing',
        createTime: '2024-01-01 11:00:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        riskFeatures: '{"review_pattern": true}'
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
  queryForm.tradeNo = ''
  queryForm.userName = ''
  queryForm.tradeType = ''
  queryForm.riskLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: FalseTrade) => {
  currentTrade.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: FalseTrade) => {
  currentTrade.value = row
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

const handleIgnore = async (row: FalseTrade) => {
  if (confirm('确定要忽略该交易吗？')) {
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
          <AlertCircle class="w-5 h-5 text-orange-500" />
          虚假交易管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">交易号</label>
            <Input
              v-model="queryForm.tradeNo"
              placeholder="请输入交易号"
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
            <label class="text-sm font-medium">交易类型</label>
            <Select v-model="queryForm.tradeType" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in tradeTypeOptions"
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
                <th class="p-3 text-left font-medium">交易号</th>
                <th class="p-3 text-left font-medium w-24">用户</th>
                <th class="p-3 text-left font-medium w-32">商家</th>
                <th class="p-3 text-right font-medium w-28">交易金额</th>
                <th class="p-3 text-left font-medium w-28">交易类型</th>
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
                :class="{ 'bg-orange-50': row.status === 'pending' }"
              >
                <td class="p-3 font-mono text-sm">{{ row.tradeNo }}</td>
                <td class="p-3">{{ row.userName }}</td>
                <td class="p-3">{{ row.merchantName }}</td>
                <td class="p-3 text-right">¥{{ row.tradeAmount.toFixed(2) }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getTradeTypeText(row.tradeType) }}</Badge>
                </td>
                <td class="p-3">
                  <Badge :variant="getRiskLevelTag(row.riskLevel)">
                    {{ getRiskLevelText(row.riskLevel) }}
                  </Badge>
                </td>
                <td class="p-3 text-center">
                  <span :class="row.riskScore >= 70 ? 'text-orange-500 font-bold' : ''">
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
          <DialogTitle>交易详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentTrade" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">交易号</label>
              <div class="font-mono">{{ currentTrade.tradeNo }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">用户</label>
              <div>{{ currentTrade.userName }} (ID: {{ currentTrade.userId }})</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <div>{{ currentTrade.merchantName }} (ID: {{ currentTrade.merchantId }})</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">交易金额</label>
              <div class="font-bold">¥{{ currentTrade.tradeAmount.toFixed(2) }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">交易类型</label>
              <div>
                <Badge variant="outline">{{ getTradeTypeText(currentTrade.tradeType) }}</Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险级别</label>
              <div>
                <Badge :variant="getRiskLevelTag(currentTrade.riskLevel)">
                  {{ getRiskLevelText(currentTrade.riskLevel) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险分数</label>
              <div :class="currentTrade.riskScore >= 70 ? 'text-orange-500 font-bold' : ''">
                {{ currentTrade.riskScore }}
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <div>
                <Badge :variant="getStatusTag(currentTrade.status)">
                  {{ getStatusText(currentTrade.status) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">创建时间</label>
              <div>{{ currentTrade.createTime }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">风险特征</label>
              <textarea
                :value="formatRiskFeatures(currentTrade.riskFeatures)"
                readonly
                class="w-full h-28 p-2 border rounded-md bg-muted text-sm font-mono"
              ></textarea>
            </div>
            <div v-if="currentTrade.handler" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理人</label>
              <div>{{ currentTrade.handler }}</div>
            </div>
            <div v-if="currentTrade.handleTime" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理时间</label>
              <div>{{ currentTrade.handleTime }}</div>
            </div>
            <div v-if="currentTrade.handleResult" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理结果</label>
              <div>{{ currentTrade.handleResult }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>处理虚假交易</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">交易号</label>
            <Input :model-value="currentTrade?.tradeNo" disabled />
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
