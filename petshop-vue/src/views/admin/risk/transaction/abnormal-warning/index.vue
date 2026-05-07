﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { AlertOctagon, Search, RefreshCw, Eye, Check, X, Download } from 'lucide-vue-next'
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

interface AbnormalWarning {
  id: number
  warningNo: string
  warningType: string
  warningLevel: string
  targetId: string
  targetType: string
  targetName: string
  riskScore: number
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  warningDetail: string
}

const queryForm = reactive({
  warningNo: '',
  warningType: '',
  warningLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<AbnormalWarning[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentWarning = ref<AbnormalWarning | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const warningTypeOptions = [
  { label: '交易异常', value: 'transaction' },
  { label: '行为异常', value: 'behavior' },
  { label: '账户异常', value: 'account' },
  { label: '设备异常', value: 'device' },
  { label: '地域异常', value: 'region' }
]

const warningLevelOptions = [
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

const getWarningTypeText = (type: string) => {
  const option = warningTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getWarningLevelText = (level: string) => {
  const option = warningLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getWarningLevelTag = (level: string) => {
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

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        warningNo: 'WRN202401010001',
        warningType: 'transaction',
        warningLevel: 'high',
        targetId: '1001',
        targetType: 'user',
        targetName: 'user001',
        riskScore: 75,
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        warningDetail: '短时间内频繁下单并取消，存在恶意行为风险'
      },
      {
        id: 2,
        warningNo: 'WRN202401010002',
        warningType: 'behavior',
        warningLevel: 'medium',
        targetId: '2001',
        targetType: 'merchant',
        targetName: '宠物乐园',
        riskScore: 55,
        status: 'processing',
        createTime: '2024-01-01 11:00:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        warningDetail: '商家登录IP频繁变化，存在账户安全风险'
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
  queryForm.warningNo = ''
  queryForm.warningType = ''
  queryForm.warningLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: AbnormalWarning) => {
  currentWarning.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: AbnormalWarning) => {
  currentWarning.value = row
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

const handleIgnore = async (row: AbnormalWarning) => {
  if (confirm('确定要忽略该预警吗？')) {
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
          <AlertOctagon class="w-5 h-5 text-yellow-500" />
          异常预警管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">预警编号</label>
            <Input
              v-model="queryForm.warningNo"
              placeholder="请输入预警编号"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">预警类型</label>
            <Select v-model="queryForm.warningType" @update:model-value="handleSearch">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in warningTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">预警级别</label>
            <Select v-model="queryForm.warningLevel" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in warningLevelOptions"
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
                <th class="p-3 text-left font-medium">预警编号</th>
                <th class="p-3 text-left font-medium w-28">预警类型</th>
                <th class="p-3 text-left font-medium w-24">预警级别</th>
                <th class="p-3 text-left font-medium w-24">目标对象</th>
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
                :class="{ 'bg-yellow-50': row.status === 'pending' }"
              >
                <td class="p-3 font-mono text-sm">{{ row.warningNo }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getWarningTypeText(row.warningType) }}</Badge>
                </td>
                <td class="p-3">
                  <Badge :variant="getWarningLevelTag(row.warningLevel)">
                    {{ getWarningLevelText(row.warningLevel) }}
                  </Badge>
                </td>
                <td class="p-3">{{ row.targetName }}</td>
                <td class="p-3 text-center">
                  <span :class="row.riskScore >= 70 ? 'text-yellow-600 font-bold' : ''">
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
          <DialogTitle>预警详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentWarning" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">预警编号</label>
              <div class="font-mono">{{ currentWarning.warningNo }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">预警类型</label>
              <div>
                <Badge variant="outline">{{ getWarningTypeText(currentWarning.warningType) }}</Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">预警级别</label>
              <div>
                <Badge :variant="getWarningLevelTag(currentWarning.warningLevel)">
                  {{ getWarningLevelText(currentWarning.warningLevel) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">风险分数</label>
              <div :class="currentWarning.riskScore >= 70 ? 'text-yellow-600 font-bold' : ''">
                {{ currentWarning.riskScore }}
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">目标对象</label>
              <div>{{ currentWarning.targetName }} ({{ currentWarning.targetType }})</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <div>
                <Badge :variant="getStatusTag(currentWarning.status)">
                  {{ getStatusText(currentWarning.status) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">创建时间</label>
              <div>{{ currentWarning.createTime }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">预警详情</label>
              <div class="p-2 border rounded-md bg-muted">{{ currentWarning.warningDetail }}</div>
            </div>
            <div v-if="currentWarning.handler" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理人</label>
              <div>{{ currentWarning.handler }}</div>
            </div>
            <div v-if="currentWarning.handleTime" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理时间</label>
              <div>{{ currentWarning.handleTime }}</div>
            </div>
            <div v-if="currentWarning.handleResult" class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">处理结果</label>
              <div>{{ currentWarning.handleResult }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>处理异常预警</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">预警编号</label>
            <Input :model-value="currentWarning?.warningNo" disabled />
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
