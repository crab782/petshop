<script setup lang="ts">
defineOptions({
  name: 'ShopClosure'
})

import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getShopClosures,
  getShopClosure,
  auditClosure,
  reopenShop,
  forceCloseShop,
  cancelClosure,
  getClosureHistory,
  type ShopClosure
} from '@/api/platform-operations'
import { Search, RotateCcw, Plus, Eye, Check, X, Download, History } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const closures = ref<ShopClosure[]>([])
const filteredClosures = ref<ShopClosure[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const selectedClosure = ref<ShopClosure | null>(null)
const selectedIds = ref<number[]>([])
const closureHistory = ref<ShopClosure[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const form = ref({
  shopId: 0,
  shopName: '',
  merchantId: 0,
  merchantName: '',
  reason: '',
  description: '',
  closureType: 'voluntary'
})

const auditForm = ref({
  status: 'approved' as 'approved' | 'rejected',
  reason: ''
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'warning' | 'success' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  closing: { label: '关闭中', variant: 'secondary' },
  closed: { label: '已关闭', variant: 'secondary' },
  reopened: { label: '已重开', variant: 'success' }
}

const closureTypeOptions = [
  { value: 'voluntary', label: '自愿关闭' },
  { value: 'violation', label: '违规关闭' },
  { value: 'expiry', label: '到期关闭' },
  { value: 'other', label: '其他' }
]

const fetchClosures = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      size: pagination.value.pageSize
    }
    if (statusFilter.value) params.status = statusFilter.value

    const data = await getShopClosures(params)
    closures.value = data
    pagination.value.total = data.length
    handleSearch()
  } catch {
    toast.error('获取关店申请列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = closures.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(c =>
      c.shopName.toLowerCase().includes(keyword) ||
      c.merchantName.toLowerCase().includes(keyword) ||
      c.reason.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value) {
    result = result.filter(c => c.status === statusFilter.value)
  }
  filteredClosures.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = parseInt(target.value)
  const row = closures.value.find(c => c.id === rowId)
  if (row && target.checked) {
    if (!selectedIds.value.includes(row.id)) {
      selectedIds.value.push(row.id)
    }
  } else if (row) {
    selectedIds.value = selectedIds.value.filter(id => id !== row.id)
  }
}

const handleViewDetail = async (row: ShopClosure) => {
  try {
    const data = await getShopClosure(row.id)
    selectedClosure.value = data
    detailDialogVisible.value = true
  } catch {
    toast.error('获取关店详情失败')
  }
}

const handleAdd = () => {
  form.value = {
    shopId: 0,
    shopName: '',
    merchantId: 0,
    merchantName: '',
    reason: '',
    description: '',
    closureType: 'voluntary'
  }
  dialogVisible.value = true
}

const handleAudit = (row: ShopClosure) => {
  selectedClosure.value = row
  auditForm.value = {
    status: 'approved',
    reason: ''
  }
  auditDialogVisible.value = true
}

const confirmAudit = async () => {
  if (auditForm.value.status === 'rejected' && !auditForm.value.reason.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  try {
    await auditClosure(selectedClosure.value!.id, auditForm.value)
    toast.success('审核成功')
    auditDialogVisible.value = false
    fetchClosures()
  } catch {
    toast.error('操作失败')
  }
}

const handleReopen = async (row: ShopClosure) => {
  if (confirm(`确认重新开启店铺 "${row.shopName}" 吗？`)) {
    try {
      await reopenShop(row.id)
      toast.success('店铺已重新开启')
      fetchClosures()
    } catch {
      toast.error('操作失败')
    }
  }
}

const handleForceClose = async (row: ShopClosure) => {
  const reason = prompt('请输入强制关闭原因')
  if (reason) {
    try {
      await forceCloseShop(row.id, { reason })
      toast.success('店铺已强制关闭')
      fetchClosures()
    } catch {
      toast.error('操作失败')
    }
  }
}

const handleCancel = async (row: ShopClosure) => {
  const reason = prompt('请输入取消原因')
  if (reason) {
    try {
      await cancelClosure(row.id, { reason })
      toast.success('关店申请已取消')
      fetchClosures()
    } catch {
      toast.error('操作失败')
    }
  }
}

const handleViewHistory = async (row: ShopClosure) => {
  try {
    closureHistory.value = await getClosureHistory(row.shopId)
    selectedClosure.value = row
    historyDialogVisible.value = true
  } catch {
    toast.error('获取关店历史失败')
  }
}

const handleSubmit = async () => {
  toast.info('申请提交功能开发中')
  dialogVisible.value = false
}

const handleExport = () => {
  toast.info('导出功能开发中')
}

const paginatedData = () => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredClosures.value.slice(start, end)
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchClosures()
})
</script>

<template>
  <div class="shop-closure-page p-6 space-y-6">
    <div class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>店铺运营</span>
      <span>/</span>
      <span class="text-foreground font-medium">店铺关闭管理</span>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <Label>关键词搜索</Label>
            <Input
              v-model="searchKeyword"
              placeholder="请输入店铺名称/商家名称/关闭原因"
              class="w-[250px]"
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <Search class="h-4 w-4 text-muted-foreground" />
              </template>
            </Input>
          </div>
          <div class="space-y-2">
            <Label>状态筛选</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="closing">关闭中</SelectItem>
                <SelectItem value="closed">已关闭</SelectItem>
                <SelectItem value="reopened">已重开</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RotateCcw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>店铺关闭列表</CardTitle>
          <div class="flex gap-2">
            <Button size="sm" @click="handleAdd">
              <Plus class="h-4 w-4 mr-2" />
              关店申请
            </Button>
            <Button variant="outline" size="sm" @click="handleExport">
              <Download class="h-4 w-4 mr-2" />
              导出记录
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[55px]">选择</TableHead>
              <TableHead class="w-[80px]">申请 ID</TableHead>
              <TableHead>店铺名称</TableHead>
              <TableHead>商家名称</TableHead>
              <TableHead>关闭原因</TableHead>
              <TableHead class="w-[100px]">待处理订单</TableHead>
              <TableHead class="w-[120px]">待处理预约</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">申请时间</TableHead>
              <TableHead class="w-[380px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in paginatedData()" :key="row.id">
              <TableCell>
                <input
                  type="checkbox"
                  :value="row.id"
                  :checked="selectedIds.includes(row.id)"
                  @change="handleSelectionChange"
                  class="h-4 w-4 rounded border-gray-300"
                />
              </TableCell>
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.shopName }}</TableCell>
              <TableCell>{{ row.merchantName }}</TableCell>
              <TableCell class="max-w-[200px] truncate">{{ row.reason }}</TableCell>
              <TableCell>{{ row.pendingOrders || 0 }}</TableCell>
              <TableCell>{{ row.pendingAppointments || 0 }}</TableCell>
              <TableCell>
                <Badge :variant="statusMap[row.status]?.variant || 'secondary'">
                  {{ statusMap[row.status]?.label || row.status }}
                </Badge>
              </TableCell>
              <TableCell>{{ row.createdAt }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2 flex-wrap">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                    <Eye class="h-4 w-4 mr-1" />
                    详情
                  </Button>
                  <Button
                    v-if="row.status === 'pending'"
                    variant="success"
                    size="sm"
                    @click="handleAudit(row)"
                  >
                    <Check class="h-4 w-4 mr-1" />
                    通过
                  </Button>
                  <Button
                    v-if="row.status === 'pending'"
                    variant="destructive"
                    size="sm"
                    @click="handleAudit(row)"
                  >
                    <X class="h-4 w-4 mr-1" />
                    拒绝
                  </Button>
                  <Button
                    v-if="row.status === 'closed'"
                    variant="success"
                    size="sm"
                    @click="handleReopen(row)"
                  >
                    重新开店
                  </Button>
                  <Button
                    v-if="row.status === 'approved' || row.status === 'rejected'"
                    variant="outline"
                    size="sm"
                    class="text-amber-600 hover:text-amber-700"
                    @click="handleForceClose(row)"
                  >
                    强制关店
                  </Button>
                  <Button
                    v-if="row.status === 'pending'"
                    variant="outline"
                    size="sm"
                    @click="handleCancel(row)"
                  >
                    取消申请
                  </Button>
                  <Button variant="ghost" size="sm" @click="handleViewHistory(row)">
                    <History class="h-4 w-4 mr-1" />
                    历史
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && filteredClosures.length === 0" class="flex items-center justify-center py-10">
          <p class="text-muted-foreground">暂无数据</p>
        </div>

        <div v-if="pagination.total > 0" class="flex items-center justify-end gap-4 mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条
          </div>
          <Select :model-value="String(pagination.pageSize)" @update:model-value="(v) => handlePageSizeChange(Number(v))">
            <SelectTrigger class="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current === 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              上一页
            </Button>
            <span class="text-sm px-2">
              {{ pagination.current }} / {{ totalPages() }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.current >= totalPages()"
              @click="handlePageChange(pagination.current + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>关店申请</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>店铺名称</Label>
            <Input v-model="form.shopName" placeholder="请输入店铺名称" />
          </div>
          <div class="space-y-2">
            <Label>商家名称</Label>
            <Input v-model="form.merchantName" placeholder="请输入商家名称" />
          </div>
          <div class="space-y-2">
            <Label>关闭类型</Label>
            <Select v-model="form.closureType">
              <SelectTrigger>
                <SelectValue placeholder="请选择关闭类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="opt in closureTypeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>关闭原因</Label>
            <Input v-model="form.reason" placeholder="请输入关闭原因" />
          </div>
          <div class="space-y-2">
            <Label>补充说明</Label>
            <textarea
              v-model="form.description"
              placeholder="请输入补充说明（选填）"
              rows="4"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">提交申请</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>关店详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedClosure" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>申请 ID</Label>
              <div class="text-sm">{{ selectedClosure.id }}</div>
            </div>
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <div class="text-sm">{{ selectedClosure.shopName }}</div>
            </div>
            <div class="space-y-1">
              <Label>商家名称</Label>
              <div class="text-sm">{{ selectedClosure.merchantName }}</div>
            </div>
            <div class="space-y-1">
              <Label>商家 ID</Label>
              <div class="text-sm">{{ selectedClosure.merchantId }}</div>
            </div>
            <div class="space-y-1">
              <Label>待处理订单</Label>
              <div class="text-sm">{{ selectedClosure.pendingOrders || 0 }}</div>
            </div>
            <div class="space-y-1">
              <Label>待处理预约</Label>
              <div class="text-sm">{{ selectedClosure.pendingAppointments || 0 }}</div>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>关闭原因</Label>
              <div class="text-sm">{{ selectedClosure.reason }}</div>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>补充说明</Label>
              <div class="text-sm">{{ selectedClosure.description || '无' }}</div>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>状态</Label>
              <Badge :variant="statusMap[selectedClosure.status]?.variant || 'secondary'">
                {{ statusMap[selectedClosure.status]?.label || selectedClosure.status }}
              </Badge>
            </div>
            <div v-if="selectedClosure.auditReason" class="col-span-2 space-y-1">
              <Label>审核原因</Label>
              <div class="text-sm">{{ selectedClosure.auditReason }}</div>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>申请时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.createdAt) }}</div>
            </div>
            <div v-if="selectedClosure.auditedAt" class="col-span-2 space-y-1">
              <Label>审核时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.auditedAt) }}</div>
            </div>
            <div v-if="selectedClosure.closedAt" class="col-span-2 space-y-1">
              <Label>关闭时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.closedAt) }}</div>
            </div>
            <div v-if="selectedClosure.reopenedAt" class="col-span-2 space-y-1">
              <Label>重开时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.reopenedAt) }}</div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button
            v-if="selectedClosure?.status === 'pending'"
            variant="success"
            @click="handleAudit(selectedClosure!)"
          >
            审核通过
          </Button>
          <Button
            v-if="selectedClosure?.status === 'pending'"
            variant="destructive"
            @click="handleAudit(selectedClosure!)"
          >
            审核拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>审核关店申请</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>审核结果</Label>
            <div class="flex flex-col gap-3">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  v-model="auditForm.status"
                  value="approved"
                  class="h-4 w-4 text-primary"
                />
                <span class="text-sm">通过</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  v-model="auditForm.status"
                  value="rejected"
                  class="h-4 w-4 text-primary"
                />
                <span class="text-sm">拒绝</span>
              </label>
            </div>
          </div>
          <div v-if="auditForm.status === 'rejected'" class="space-y-2">
            <Label required>拒绝原因</Label>
            <textarea
              v-model="auditForm.reason"
              placeholder="请输入拒绝原因"
              rows="4"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <div v-if="auditForm.status === 'approved'" class="space-y-2">
            <Label>审核备注</Label>
            <textarea
              v-model="auditForm.reason"
              placeholder="请输入审核备注（选填）"
              rows="4"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button @click="confirmAudit">确认审核</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="historyDialogVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>关店历史</DialogTitle>
        </DialogHeader>
        <div v-if="selectedClosure" class="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[80px]">申请 ID</TableHead>
                <TableHead>关闭原因</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[180px]">申请时间</TableHead>
                <TableHead>审核原因</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in closureHistory" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell class="max-w-[200px] truncate">{{ row.reason }}</TableCell>
                <TableCell>
                  <Badge :variant="statusMap[row.status]?.variant || 'secondary'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.createdAt }}</TableCell>
                <TableCell class="max-w-[150px] truncate">{{ row.auditReason || '-' }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="historyDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
