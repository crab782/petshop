﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { FileCheck, Search, RefreshCw, Eye, Download } from 'lucide-vue-next'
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
import Progress from '@/components/ui/progress/Progress.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ComplianceRecord {
  id: number
  recordNo: string
  complianceType: string
  checkItem: string
  checkResult: string
  score: number
  status: string
  checker: string
  checkTime: string
  detail: string
}

const queryForm = reactive({
  recordNo: '',
  complianceType: '',
  checkResult: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<ComplianceRecord[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentRecord = ref<ComplianceRecord | null>(null)

const complianceTypeOptions = [
  { label: '数据安全', value: 'data_security' },
  { label: '隐私保护', value: 'privacy' },
  { label: '访问控制', value: 'access_control' },
  { label: '审计合规', value: 'audit' },
  { label: '数据备份', value: 'backup' }
]

const checkResultOptions = [
  { label: '通过', value: 'pass' },
  { label: '不通过', value: 'fail' },
  { label: '部分通过', value: 'partial' }
]

const statusOptions = [
  { label: '待整改', value: 'pending' },
  { label: '整改中', value: 'rectifying' },
  { label: '已完成', value: 'completed' }
]

const getComplianceTypeText = (type: string) => {
  const option = complianceTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getCheckResultText = (result: string) => {
  const option = checkResultOptions.find(item => item.value === result)
  return option?.label || result
}

const getCheckResultTag = (result: string) => {
  const tagMap: Record<string, string> = {
    pass: 'secondary',
    fail: 'destructive',
    partial: 'outline'
  }
  return tagMap[result] || 'default'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(item => item.value === status)
  return option?.label || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'destructive',
    rectifying: 'outline',
    completed: 'secondary'
  }
  return tagMap[status] || 'default'
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        recordNo: 'CMP202401010001',
        complianceType: 'data_security',
        checkItem: '敏感数据加密存储',
        checkResult: 'pass',
        score: 95,
        status: 'completed',
        checker: '系统自动检测',
        checkTime: '2024-01-01 10:00:00',
        detail: '所有敏感数据均已加密存储，符合安全规范'
      },
      {
        id: 2,
        recordNo: 'CMP202401010002',
        complianceType: 'privacy',
        checkItem: '用户隐私协议更新',
        checkResult: 'partial',
        score: 65,
        status: 'rectifying',
        checker: '合规专员',
        checkTime: '2024-01-01 11:00:00',
        detail: '隐私协议部分条款需要更新以符合最新法规要求'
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
  queryForm.recordNo = ''
  queryForm.complianceType = ''
  queryForm.checkResult = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: ComplianceRecord) => {
  currentRecord.value = row
  detailDialogVisible.value = true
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
          <FileCheck class="w-5 h-5 text-teal-500" />
          数据合规管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">记录编号</label>
            <Input
              v-model="queryForm.recordNo"
              placeholder="请输入记录编号"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">合规类型</label>
            <Select v-model="queryForm.complianceType" @update:model-value="handleSearch">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in complianceTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">检测结果</label>
            <Select v-model="queryForm.checkResult" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in checkResultOptions"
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
            导出报告
          </Button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-muted/50 border-b">
                <th class="p-3 text-left font-medium">记录编号</th>
                <th class="p-3 text-left font-medium w-28">合规类型</th>
                <th class="p-3 text-left font-medium">检测项</th>
                <th class="p-3 text-left font-medium w-24">检测结果</th>
                <th class="p-3 text-center font-medium w-28">合规分数</th>
                <th class="p-3 text-left font-medium w-24">状态</th>
                <th class="p-3 text-left font-medium w-28">检测人</th>
                <th class="p-3 text-left font-medium w-36">检测时间</th>
                <th class="p-3 text-left font-medium w-24">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in tableData"
                :key="row.id"
                class="border-b hover:bg-muted/50 transition-colors"
              >
                <td class="p-3 font-mono text-sm">{{ row.recordNo }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getComplianceTypeText(row.complianceType) }}</Badge>
                </td>
                <td class="p-3">{{ row.checkItem }}</td>
                <td class="p-3">
                  <Badge :variant="getCheckResultTag(row.checkResult)">
                    {{ getCheckResultText(row.checkResult) }}
                  </Badge>
                </td>
                <td class="p-3 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <Progress :value="row.score" class="w-16 h-2" />
                    <span class="text-sm font-medium" :class="getScoreColor(row.score)">
                      {{ row.score }}
                    </span>
                  </div>
                </td>
                <td class="p-3">
                  <Badge :variant="getStatusTag(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </td>
                <td class="p-3">{{ row.checker }}</td>
                <td class="p-3">{{ row.checkTime }}</td>
                <td class="p-3">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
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
          <DialogTitle>合规检测详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentRecord" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">记录编号</label>
              <div class="font-mono">{{ currentRecord.recordNo }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">合规类型</label>
              <div>
                <Badge variant="outline">{{ getComplianceTypeText(currentRecord.complianceType) }}</Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">检测项</label>
              <div>{{ currentRecord.checkItem }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">检测结果</label>
              <div>
                <Badge :variant="getCheckResultTag(currentRecord.checkResult)">
                  {{ getCheckResultText(currentRecord.checkResult) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">合规分数</label>
              <div class="flex items-center gap-2">
                <Progress :value="currentRecord.score" class="w-24 h-2" />
                <span class="font-bold" :class="getScoreColor(currentRecord.score)">
                  {{ currentRecord.score }}
                </span>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <div>
                <Badge :variant="getStatusTag(currentRecord.status)">
                  {{ getStatusText(currentRecord.status) }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">检测人</label>
              <div>{{ currentRecord.checker }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">检测时间</label>
              <div>{{ currentRecord.checkTime }}</div>
            </div>
            <div class="space-y-1 col-span-2">
              <label class="text-sm text-muted-foreground">检测详情</label>
              <div class="p-2 border rounded-md bg-muted">{{ currentRecord.detail }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
