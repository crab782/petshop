<template>
  <div class="max-w-7xl mx-auto p-6 space-y-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle class="text-xl font-semibold text-gray-900">申请进度查询</CardTitle>
        <Button @click="goToApply">
          <Plus class="w-4 h-4 mr-2" />
          新的申请
        </Button>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-6">
          <Input
            v-model="queryParams.keyword"
            placeholder="商户名称/申请编号"
            class="w-48"
            @keyup.enter="handleSearch"
          />

          <Select v-model="queryParams.merchantType">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="商户类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectLabel>商户类型</SelectLabel>
              <SelectItem value="individual">个体工商户</SelectItem>
              <SelectItem value="enterprise">企业商户</SelectItem>
              <SelectItem value="chain">连锁品牌</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="queryParams.status">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="申请状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectLabel>申请状态</SelectLabel>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="reviewing">审核中</SelectItem>
              <SelectItem value="approved">已通过</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
              <SelectItem value="withdrawn">已撤回</SelectItem>
            </SelectContent>
          </Select>

          <div class="flex gap-2">
            <Button @click="handleSearch">查询</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
        </div>

        <div v-else class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-40">申请编号</TableHead>
                <TableHead class="w-28">商户类型</TableHead>
                <TableHead>商户名称</TableHead>
                <TableHead class="w-24">联系人</TableHead>
                <TableHead class="w-28">联系电话</TableHead>
                <TableHead class="w-24">状态</TableHead>
                <TableHead>驳回原因</TableHead>
                <TableHead class="w-40">申请时间</TableHead>
                <TableHead class="w-48 fixed right-0">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell class="font-mono text-sm">{{ row.applicationNo }}</TableCell>
                <TableCell>{{ getMerchantTypeText(row.merchantType) }}</TableCell>
                <TableCell class="font-medium">{{ row.merchantName }}</TableCell>
                <TableCell>{{ row.contactPerson }}</TableCell>
                <TableCell>{{ row.contactPhone }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </TableCell>
                <TableCell class="max-w-40 truncate" :title="row.rejectReason">
                  {{ row.rejectReason || '-' }}
                </TableCell>
                <TableCell class="text-sm text-gray-500">{{ formatDate(row.createdAt) }}</TableCell>
                <TableCell class="flex gap-1 fixed right-0 bg-white">
                  <Button
                    variant="link"
                    size="sm"
                    @click="handleViewDetail(row)"
                  >
                    详情
                  </Button>
                  <Button
                    v-if="row.status === 'pending'"
                    variant="link"
                    size="sm"
                    class="text-amber-600"
                    @click="handleWithdraw(row)"
                  >
                    撤回
                  </Button>
                  <Button
                    v-if="row.status === 'rejected'"
                    variant="link"
                    size="sm"
                    class="text-green-600"
                    @click="handleReapply(row)"
                  >
                    重新申请
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow v-if="tableData.length === 0">
                <TableCell colspan="9" class="text-center py-8 text-gray-500">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex justify-end mt-6 gap-4 items-center">
          <span class="text-sm text-gray-500">共 {{ pagination.total }} 条</span>
          <Select v-model="pageSizeStr">
            <SelectTrigger class="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10条/页</SelectItem>
              <SelectItem value="20">20条/页</SelectItem>
              <SelectItem value="50">50条/页</SelectItem>
              <SelectItem value="100">100条/页</SelectItem>
            </SelectContent>
          </Select>
          <div class="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page <= 1"
              @click="handlePageChange(pagination.page - 1)"
            >
              <ChevronLeft class="w-4 h-4" />
            </Button>
            <Button
              v-for="page in visiblePages"
              :key="page"
              variant="outline"
              size="sm"
              :class="{ 'bg-gray-100': page === pagination.page }"
              @click="handlePageChange(page)"
            >
              {{ page }}
            </Button>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page >= totalPages"
              @click="handlePageChange(pagination.page + 1)"
            >
              <ChevronRight class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>申请详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentApplication" class="space-y-4">
          <div class="grid grid-cols-2 gap-4 border rounded-lg p-4">
            <div class="space-y-3">
              <div>
                <span class="text-sm text-gray-500">申请编号</span>
                <p class="font-mono text-sm">{{ currentApplication.applicationNo }}</p>
              </div>
              <div>
                <span class="text-sm text-gray-500">商户类型</span>
                <p>{{ getMerchantTypeText(currentApplication.merchantType) }}</p>
              </div>
              <div>
                <span class="text-sm text-gray-500">联系人</span>
                <p>{{ currentApplication.contactPerson }}</p>
              </div>
              <div v-if="currentApplication.brandName">
                <span class="text-sm text-gray-500">品牌名称</span>
                <p>{{ currentApplication.brandName }}</p>
              </div>
              <div v-if="currentApplication.creditCode">
                <span class="text-sm text-gray-500">统一社会信用代码</span>
                <p class="font-mono text-sm">{{ currentApplication.creditCode }}</p>
              </div>
            </div>
            <div class="space-y-3">
              <div>
                <span class="text-sm text-gray-500">商户名称</span>
                <p class="font-medium">{{ currentApplication.merchantName }}</p>
              </div>
              <div>
                <span class="text-sm text-gray-500">联系电话</span>
                <p>{{ currentApplication.contactPhone }}</p>
              </div>
              <div>
                <span class="text-sm text-gray-500">邮箱</span>
                <p>{{ currentApplication.contactEmail }}</p>
              </div>
              <div v-if="currentApplication.businessAddress">
                <span class="text-sm text-gray-500">经营地址</span>
                <p>{{ currentApplication.businessAddress }}</p>
              </div>
            </div>
          </div>
          <div v-if="currentApplication.businessScope">
            <span class="text-sm text-gray-500">经营范围</span>
            <p>{{ currentApplication.businessScope }}</p>
          </div>
          <div v-if="currentApplication.chainStoreCount">
            <span class="text-sm text-gray-500">门店数量</span>
            <p>{{ currentApplication.chainStoreCount }}家</p>
          </div>
          <div class="flex gap-4">
            <div>
              <span class="text-sm text-gray-500">申请状态</span>
              <div class="mt-1">
                <Badge :variant="getStatusVariant(currentApplication.status)">
                  {{ getStatusText(currentApplication.status) }}
                </Badge>
              </div>
            </div>
            <div>
              <span class="text-sm text-gray-500">申请时间</span>
              <p>{{ formatDate(currentApplication.createdAt) }}</p>
            </div>
          </div>
          <div v-if="currentApplication.rejectReason">
            <span class="text-sm text-gray-500">驳回原因</span>
            <p class="text-red-600">{{ currentApplication.rejectReason }}</p>
          </div>
          <div v-if="currentApplication.withdrawReason">
            <span class="text-sm text-gray-500">撤回原因</span>
            <p>{{ currentApplication.withdrawReason }}</p>
          </div>
          <div v-if="currentApplication.remarks">
            <span class="text-sm text-gray-500">备注</span>
            <p>{{ currentApplication.remarks }}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
          <Button
            v-if="currentApplication?.status === 'pending'"
            variant="warning"
            @click="handleWithdrawConfirm"
          >
            撤回申请
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="withdrawDialogVisible">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>撤回申请</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div>
            <Label for="reason" class="mb-2">撤回原因 <span class="text-red-500">*</span></Label>
            <textarea
              id="reason"
              v-model="withdrawForm.reason"
              rows="4"
              placeholder="请输入撤回原因"
              maxlength="200"
              class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            <p class="text-xs text-gray-400 mt-1">{{ withdrawForm.reason.length }}/200</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="withdrawDialogVisible = false">取消</Button>
          <Button variant="warning" @click="handleWithdrawSubmit">确认撤回</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  getMyApplications,
  withdrawApplication,
  type MerchantApplication,
} from '@/api/merchant/merchant-application'

const router = useRouter()
const loading = ref(false)
const tableData = ref<MerchantApplication[]>([])
const dialogVisible = ref(false)
const withdrawDialogVisible = ref(false)
const currentApplication = ref<MerchantApplication | null>(null)

const queryParams = reactive({
  keyword: '',
  merchantType: '',
  status: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
})

const pageSizeStr = computed({
  get: () => String(pagination.pageSize),
  set: (val) => {
    pagination.pageSize = Number(val)
    pagination.page = 1
    loadData()
  }
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = pagination.page
  const maxVisible = 5
  
  let start = Math.max(1, current - Math.floor(maxVisible / 2))
  const end = Math.min(total, start + maxVisible - 1)
  
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

const withdrawForm = reactive({
  reason: '',
})

const getMerchantTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    individual: '个体工商户',
    enterprise: '企业商户',
    chain: '连锁品牌',
  }
  return typeMap[type] || type
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    approved: '已通过',
    rejected: '已驳回',
    withdrawn: '已撤回',
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string) => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    reviewing: 'default',
    approved: 'default',
    rejected: 'destructive',
    withdrawn: 'outline',
  }
  return variantMap[status] || 'outline'
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMyApplications(pagination.page, pagination.pageSize)
    tableData.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    console.error('加载数据失败:', error)
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.merchantType = ''
  queryParams.status = ''
  pagination.page = 1
  loadData()
}

const handlePageChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    pagination.page = page
    loadData()
  }
}

const handleViewDetail = (row: MerchantApplication) => {
  currentApplication.value = row
  dialogVisible.value = true
}

const handleWithdraw = (row: MerchantApplication) => {
  currentApplication.value = row
  withdrawForm.reason = ''
  withdrawDialogVisible.value = true
}

const handleWithdrawConfirm = async () => {
  if (!withdrawForm.reason.trim()) {
    toast.warning('请输入撤回原因')
    return
  }

  if (!currentApplication.value?.id) return

  try {
    await withdrawApplication(currentApplication.value.id, withdrawForm.reason)
    toast.success('撤回成功')
    withdrawDialogVisible.value = false
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('撤回申请失败:', error)
  }
}

const handleWithdrawSubmit = () => {
  handleWithdrawConfirm()
}

const handleReapply = (row: MerchantApplication) => {
  router.push(`/merchant/application/${row.merchantType}`)
}

const goToApply = () => {
  router.push('/merchant/application')
}

onMounted(() => {
  loadData()
})
</script>
