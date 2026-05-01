<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import {
  getLoanApplications,
  approveLoanApplication,
  rejectLoanApplication,
  type MerchantLoanApplication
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
const tableData = ref<MerchantLoanApplication[]>([])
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
  approvedPeriod: 12,
  interestRate: 0.08,
  reviewComment: ''
})
const auditLoading = ref(false)

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已放款', value: 'disbursed' },
  { label: '已取消', value: 'cancelled' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getLoanApplications({
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    toast.error('获取贷款申请列表失败')
    console.error('Error fetching loan applications:', error)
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

const handleApprove = (row: MerchantLoanApplication) => {
  auditForm.id = row.id
  auditForm.type = 'approve'
  auditForm.approvedAmount = row.applyAmount
  auditForm.approvedPeriod = row.applyPeriod
  auditForm.interestRate = 0.08
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleReject = (row: MerchantLoanApplication) => {
  auditForm.id = row.id
  auditForm.type = 'reject'
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleAuditSubmit = async () => {
  if (auditForm.type === 'reject' && !auditForm.reviewComment) {
    toast.warning('请填写拒绝原因')
    return
  }
  
  auditLoading.value = true
  try {
    const reviewerId = 1
    
    if (auditForm.type === 'approve') {
      await approveLoanApplication(
        auditForm.id,
        reviewerId,
        auditForm.approvedAmount,
        auditForm.approvedPeriod,
        auditForm.interestRate,
        auditForm.reviewComment
      )
      toast.success('贷款申请已批准')
    } else {
      await rejectLoanApplication(
        auditForm.id,
        reviewerId,
        auditForm.reviewComment
      )
      toast.success('贷款申请已拒绝')
    }
    
    auditDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error auditing application:', error)
  } finally {
    auditLoading.value = false
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive',
    disbursed: 'outline',
    cancelled: 'outline'
  }
  return map[status] || 'secondary'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(o => o.value === status)
  return option ? option.label : status
}

const getCreditScoreBadgeVariant = (score: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (score >= 700) return 'default'
  if (score >= 600) return 'secondary'
  return 'destructive'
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
      <h1 class="text-2xl font-bold text-gray-800">贷款审核</h1>
    </div>

    <Card class="mb-5">
      <CardContent class="p-4">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <Label>申请状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-36">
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
        <CardTitle>申请列表</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请编号</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">商户ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请金额</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请期限</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">信用评分</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请时间</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">审核意见</th>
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
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.applicationNo }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.merchantId }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ formatAmount(row.applyAmount) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.applyPeriod }}个月</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge v-if="row.creditScore" :variant="getCreditScoreBadgeVariant(row.creditScore)">
                    {{ row.creditScore }}
                  </Badge>
                  <span v-else class="text-gray-400">-</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge :variant="getStatusBadgeVariant(row.status)">{{ getStatusLabel(row.status) }}</Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(row.submittedAt || row.createdAt) }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ row.reviewComment || '-' }}</td>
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
          <DialogTitle>{{ auditForm.type === 'approve' ? '批准贷款申请' : '拒绝贷款申请' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <template v-if="auditForm.type === 'approve'">
            <div>
              <Label>批准金额</Label>
              <Input v-model.number="auditForm.approvedAmount" type="number" min="0" step="10000" class="mt-1" />
            </div>
            <div>
              <Label>批准期限</Label>
              <div class="flex items-center gap-2 mt-1">
                <Input v-model.number="auditForm.approvedPeriod" type="number" min="1" max="60" class="flex-1" />
                <span class="text-sm text-gray-500">月</span>
              </div>
            </div>
            <div>
              <Label>利率</Label>
              <Input v-model.number="auditForm.interestRate" type="number" min="0" max="1" step="0.01" class="mt-1" />
            </div>
          </template>
          <div>
            <Label>审核意见</Label>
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
