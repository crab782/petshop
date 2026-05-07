﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, X, RefreshCw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import type { Approval, ApprovalQuery, ApprovalListResponse } from '@/api/oa'
import { getApprovals, withdrawApproval } from '@/api/oa'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

const router = useRouter()

const loading = ref(false)
const approvalList = ref<Approval[]>([])
const total = ref(0)
const confirmDialog = ref(false)
const pendingAction = ref<{ type: 'withdraw' | 'delete' | 'publish', row: Approval } | null>(null)

const queryParams = reactive<ApprovalQuery>({
  page: 1,
  pageSize: 10,
  type: undefined,
  status: undefined,
  startDate: undefined,
  endDate: undefined,
  keyword: undefined
})

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'pending', label: '待审批', class: 'bg-yellow-100 text-yellow-800' },
  { value: 'processing', label: '审批中', class: 'bg-blue-100 text-blue-800' },
  { value: 'approved', label: '已通过', class: 'bg-green-100 text-green-800' },
  { value: 'rejected', label: '已拒绝', class: 'bg-red-100 text-red-800' },
  { value: 'withdrawn', label: '已撤回', class: 'bg-gray-100 text-gray-800' }
]

const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const getApprovalList = async () => {
  loading.value = true
  try {
    const res = await getApprovals(queryParams)
    approvalList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取审批列表失败:', error)
    toast.error('获取审批列表失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.pageSize = 10
  queryParams.type = undefined
  queryParams.status = undefined
  queryParams.startDate = undefined
  queryParams.endDate = undefined
  queryParams.keyword = undefined
  getApprovalList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getApprovalList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getApprovalList()
}

const viewDetail = (row: Approval) => {
  router.push(`/merchant/oa/approvals/detail?id=${row.id}`)
}

const handleApprove = (row: Approval) => {
  if (row.status !== 'pending' && row.status !== 'processing') {
    toast.warning('当前状态无法审批')
    return
  }
  router.push(`/merchant/oa/approvals/detail?id=${row.id}`)
}

const handleWithdraw = (row: Approval) => {
  if (row.status !== 'pending' && row.status !== 'processing') {
    toast.warning('当前状态无法撤回')
    return
  }
  pendingAction.value = { type: 'withdraw', row }
  confirmDialog.value = true
}

const confirmAction = async () => {
  if (!pendingAction.value) return

  try {
    if (pendingAction.value.type === 'withdraw') {
      await withdrawApproval(pendingAction.value.row.id)
      toast.success('撤回成功')
    }
    confirmDialog.value = false
    pendingAction.value = null
    getApprovalList()
  } catch (error: any) {
    console.error('操作失败:', error)
    toast.error('操作失败')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getApprovalList()
})
</script>

<template>
  <div class="oa-approvals p-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-5">
          <h2 class="text-xl font-semibold text-gray-900">流程审批</h2>
          <Button class="bg-primary" @click="$router.push('/merchant/oa/approvals/create')">
            <Plus class="h-4 w-4 mr-1" />
            创建审批
          </Button>
        </div>

        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">审批类型</label>
            <Select v-model="queryParams.type">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in typeOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in statusOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">搜索</label>
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索审批名称"
              class="w-[200px]"
              @keyup.enter="getApprovalList"
            />
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="getApprovalList">
              <Search class="h-4 w-4 mr-1" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="approvalList.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无审批数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">审批名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">申请人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in approvalList" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ row.name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ typeOptions.find(opt => opt.value === row.type)?.label || row.type }}</td>
                <td class="py-3 px-4">
                  <Badge :class="statusOptions.find(opt => opt.value === row.status)?.class">
                    {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.applicantName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.createdAt) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="viewDetail(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                    <Button
                      v-if="row.status === 'pending' || row.status === 'processing'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-primary"
                      @click="handleApprove(row)"
                    >
                      <Edit class="h-4 w-4 mr-1" />
                      审批
                    </Button>
                    <Button
                      v-if="(row.status === 'pending' || row.status === 'processing') && row.applicantId === 1"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-yellow-600"
                      @click="handleWithdraw(row)"
                    >
                      撤回
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <Select :model-value="queryParams.pageSize.toString()" @update:model-value="(v) => handlePageSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === 1" @click="handlePageChange(1)">
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === 1" @click="handlePageChange(queryParams.page - 1)">
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">{{ queryParams.page }} / {{ totalPages }}</span>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === totalPages" @click="handlePageChange(queryParams.page + 1)">
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="queryParams.page === totalPages" @click="handlePageChange(totalPages)">
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认操作</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-gray-600">确定要{{ pendingAction?.type === 'withdraw' ? '撤回' : '删除' }}该审批吗？</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog = false">取消</Button>
          <Button class="bg-primary" @click="confirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
