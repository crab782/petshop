<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import {
  getClaims,
  approveClaim,
  rejectClaim,
  type InsuranceClaimDTO
} from '@/api/finance'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'

const toast = useToast()

const loading = ref(false)
const tableData = ref<InsuranceClaimDTO[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchForm = reactive({
  status: ''
})

const auditDialogVisible = ref(false)
const auditForm = reactive({
  id: 0,
  type: 'approve' as 'approve' | 'reject',
  approvedAmount: 0,
  reviewComment: ''
})
const auditLoading = ref(false)

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已赔付', value: 'paid' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getClaims({
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    toast.error('获取理赔列表失败')
    console.error('Error fetching claims:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleApprove = (row: InsuranceClaimDTO) => {
  auditForm.id = row.id
  auditForm.type = 'approve'
  auditForm.approvedAmount = row.claimAmount
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleReject = (row: InsuranceClaimDTO) => {
  auditForm.id = row.id
  auditForm.type = 'reject'
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleAuditSubmit = async () => {
  if (!auditForm.reviewComment) {
    toast.warning('请填写审核意见')
    return
  }
  
  auditLoading.value = true
  try {
    const reviewerId = 1
    
    if (auditForm.type === 'approve') {
      await approveClaim(
        auditForm.id,
        reviewerId,
        auditForm.reviewComment,
        auditForm.approvedAmount
      )
      toast.success('理赔申请已批准')
    } else {
      await rejectClaim(
        auditForm.id,
        reviewerId,
        auditForm.reviewComment
      )
      toast.success('理赔申请已拒绝')
    }
    
    auditDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error auditing claim:', error)
  } finally {
    auditLoading.value = false
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive',
    paid: 'outline'
  }
  return map[status] || 'secondary'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(o => o.value === status)
  return option ? option.label : status
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="p-5">
    <div class="mb-5">
      <h1 class="text-2xl font-bold text-gray-800">理赔审核</h1>
    </div>

    <Card class="mb-5">
      <CardContent class="p-4">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <Label>理赔状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-40">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in statusOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button @click="handleSearch">搜索</Button>
          <Button variant="outline" @click="handleReset">重置</Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>理赔列表</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">理赔编号</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保单编号</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">宠物</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">理赔金额</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">理赔原因</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="9" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="tableData.length === 0">
                <td colspan="9" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in tableData" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.claimNumber }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.policyNumber }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.userName }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.petName }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ formatAmount(row.claimAmount) }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ row.reason }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="getStatusBadgeVariant(row.status)">{{ getStatusLabel(row.status) }}</Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(row.submittedAt || row.createdAt) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <template v-if="row.status === 'pending'">
                    <Button variant="link" size="sm" class="text-green-600" @click="handleApprove(row)">批准</Button>
                    <Button variant="link" size="sm" class="text-red-600" @click="handleReject(row)">拒绝</Button>
                  </template>
                  <span v-else class="text-gray-400">已处理</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4 flex items-center justify-between">
          <div class="text-sm text-gray-500">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center space-x-2">
            <select
              v-model="pageSize"
              @change="fetchData"
              class="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
              <option :value="100">100条/页</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === 1"
              @click="currentPage--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm text-gray-500">第 {{ currentPage }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage * pageSize >= total"
              @click="currentPage++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="auditDialogVisible" @update:open="auditDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ auditForm.type === 'approve' ? '批准理赔申请' : '拒绝理赔申请' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <template v-if="auditForm.type === 'approve'">
            <div>
              <Label>批准金额</Label>
              <Input
                v-model.number="auditForm.approvedAmount"
                type="number"
                min="0"
                step="100"
                class="mt-1"
              />
            </div>
          </template>
          <div>
            <Label>审核意见 <span class="text-red-500">*</span></Label>
            <textarea
              v-model="auditForm.reviewComment"
              rows="3"
              placeholder="请输入审核意见"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button
            :variant="auditForm.type === 'approve' ? 'default' : 'destructive'"
            :disabled="auditLoading"
            @click="handleAuditSubmit"
          >
            {{ auditLoading ? '处理中...' : (auditForm.type === 'approve' ? '批准' : '拒绝') }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
