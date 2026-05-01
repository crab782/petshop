<script setup lang="ts">
defineOptions({
  name: 'ShopClosure'
})

import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { getShopClosureList, approveShopClosure, rejectShopClosure, type ShopClosure } from '@/api/erp/shop-closure'
import { CircleCheck, CircleX, Eye, Search, RotateCcw, RefreshCw } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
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
import Label from '@/components/ui/label/Label.vue'
import { cn } from '@/lib/utils'

const loading = ref(false)
const closures = ref<ShopClosure[]>([])
const detailDialogVisible = ref(false)
const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const selectedClosure = ref<ShopClosure | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopClosure[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 关闭类型筛选
const closureTypeFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 申请人类型筛选
const applicantTypeFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 审批备注
const approveRemark = ref('')
const rejectReason = ref('')

const fetchClosureList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (closureTypeFilter.value) {
      params.closureType = closureTypeFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (applicantTypeFilter.value) {
      params.applicantType = applicantTypeFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopClosureList(params)
    closures.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺关闭列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchClosureList()
}

const handleReset = () => {
  searchKeyword.value = ''
  closureTypeFilter.value = ''
  statusFilter.value = ''
  applicantTypeFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchClosureList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchClosureList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchClosureList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = closures.value.find(c => c.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopClosure) => {
  selectedClosure.value = row
  detailDialogVisible.value = true
}

const handleApprove = (row: ShopClosure) => {
  selectedClosure.value = row
  approveRemark.value = ''
  approveDialogVisible.value = true
}

const handleReject = (row: ShopClosure) => {
  selectedClosure.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const handleSaveApprove = async () => {
  if (!selectedClosure.value) return
  
  try {
    await approveShopClosure(selectedClosure.value.id, approveRemark.value)
    toast.success('审批通过')
    approveDialogVisible.value = false
    fetchClosureList()
  } catch {
    toast.error('操作失败')
  }
}

const handleSaveReject = async () => {
  if (!selectedClosure.value) return
  
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  
  try {
    await rejectShopClosure(selectedClosure.value.id, rejectReason.value)
    toast.success('已拒绝申请')
    rejectDialogVisible.value = false
    fetchClosureList()
  } catch {
    toast.error('操作失败')
  }
}

// 关闭类型标签颜色
const getClosureTypeVariant = (type: string): Badge['variant'] => {
  switch (type) {
    case 'temporary':
      return 'secondary'
    case 'permanent':
      return 'destructive'
    case 'forced':
      return 'destructive'
    default:
      return 'secondary'
  }
}

// 关闭类型文本转换
const getClosureTypeText = (type: string) => {
  switch (type) {
    case 'temporary':
      return '临时关闭'
    case 'permanent':
      return '永久关闭'
    case 'forced':
      return '强制关闭'
    default:
      return type
  }
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'destructive'
    case 'closed':
      return 'secondary'
    case 'reopened':
      return 'success'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审批'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    case 'closed':
      return '已关闭'
    case 'reopened':
      return '已重开'
    default:
      return status
  }
}

// 申请人类型文本
const getApplicantTypeText = (type: string) => {
  switch (type) {
    case 'merchant':
      return '商家申请'
    case 'platform':
      return '平台强制'
    default:
      return type
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchClosureList()
})
</script>

<template>
  <div class="closure-page p-6 space-y-6">
    <!-- 面包屑导航 -->
    <div class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>店铺管理</span>
      <span>/</span>
      <span class="text-foreground font-medium">店铺关闭</span>
    </div>

    <!-- 搜索栏 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-3">
          <Input
            v-model="searchKeyword"
            placeholder="搜索店铺名称"
            class="max-w-[300px]"
            @keyup.enter="handleSearch"
          />
          
          <Select v-model="closureTypeFilter">
            <SelectTrigger class="max-w-[150px]">
              <SelectValue placeholder="关闭类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="temporary">临时关闭</SelectItem>
              <SelectItem value="permanent">永久关闭</SelectItem>
              <SelectItem value="forced">强制关闭</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="statusFilter">
            <SelectTrigger class="max-w-[120px]">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">待审批</SelectItem>
              <SelectItem value="approved">已通过</SelectItem>
              <SelectItem value="rejected">已拒绝</SelectItem>
              <SelectItem value="closed">已关闭</SelectItem>
              <SelectItem value="reopened">已重开</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="applicantTypeFilter">
            <SelectTrigger class="max-w-[120px]">
              <SelectValue placeholder="申请人类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="merchant">商家申请</SelectItem>
              <SelectItem value="platform">平台强制</SelectItem>
            </SelectContent>
          </Select>

          <div class="flex items-center gap-2">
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

    <!-- 表格 -->
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>店铺关闭列表</CardTitle>
          <Button @click="fetchClosureList" :loading="loading">
            <RefreshCw class="h-4 w-4 mr-2" />
            刷新列表
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[50px]">选择</TableHead>
              <TableHead class="w-[80px]">关闭 ID</TableHead>
              <TableHead>店铺名称</TableHead>
              <TableHead class="w-[120px]">关闭类型</TableHead>
              <TableHead class="w-[100px]">申请类型</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead>关闭原因</TableHead>
              <TableHead class="w-[180px]">申请时间</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="closure in closures" :key="closure.id">
              <TableCell>
                <input
                  type="checkbox"
                  :value="closure.id"
                  @change="handleSelectionChange"
                  class="h-4 w-4 rounded border-gray-300"
                />
              </TableCell>
              <TableCell class="font-mono text-sm">{{ closure.id }}</TableCell>
              <TableCell>{{ closure.shopName }}</TableCell>
              <TableCell>
                <Badge :variant="getClosureTypeVariant(closure.closureType)">
                  {{ getClosureTypeText(closure.closureType) }}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :variant="closure.applicantType === 'platform' ? 'destructive' : 'secondary'">
                  {{ getApplicantTypeText(closure.applicantType) }}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :variant="getStatusVariant(closure.status)">
                  {{ getStatusText(closure.status) }}
                </Badge>
              </TableCell>
              <TableCell class="max-w-[200px] truncate">{{ closure.closureReason }}</TableCell>
              <TableCell>{{ formatDate(closure.createTime) }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(closure)">
                    <Eye class="h-4 w-4 mr-1" />
                    查看详情
                  </Button>
                  <Button
                    v-if="closure.status === 'pending'"
                    variant="success"
                    size="sm"
                    @click="handleApprove(closure)"
                  >
                    <CircleCheck class="h-4 w-4 mr-1" />
                    审批
                  </Button>
                  <Button
                    v-if="closure.status === 'pending'"
                    variant="destructive"
                    size="sm"
                    @click="handleReject(closure)"
                  >
                    <CircleX class="h-4 w-4 mr-1" />
                    拒绝
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && closures.length === 0" class="flex items-center justify-center py-10">
          <p class="text-muted-foreground">暂无店铺关闭记录</p>
        </div>

        <!-- 分页 -->
        <div v-if="total > 0" class="flex items-center justify-end gap-2 mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条
          </div>
          <Select v-model="pageSize" @update:model-value="handleSizeChange">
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
              :disabled="currentPage === 1"
              @click="handlePageChange(currentPage - 1)"
            >
              上一页
            </Button>
            <span class="text-sm px-2">
              {{ currentPage }} / {{ Math.ceil(total / pageSize) }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage >= Math.ceil(total / pageSize)"
              @click="handlePageChange(currentPage + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 详情对话框 -->
    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>店铺关闭详情</DialogTitle>
          <DialogDescription>查看店铺关闭申请的详细信息</DialogDescription>
        </DialogHeader>
        <div v-if="selectedClosure" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label>关闭 ID</Label>
              <div class="text-sm font-mono">{{ selectedClosure.id }}</div>
            </div>
            <div class="space-y-1">
              <Label>店铺名称</Label>
              <div class="text-sm">{{ selectedClosure.shopName }}</div>
            </div>
            <div class="space-y-1">
              <Label>关闭类型</Label>
              <Badge :variant="getClosureTypeVariant(selectedClosure.closureType)">
                {{ getClosureTypeText(selectedClosure.closureType) }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label>申请类型</Label>
              <Badge :variant="selectedClosure.applicantType === 'platform' ? 'destructive' : 'secondary'">
                {{ getApplicantTypeText(selectedClosure.applicantType) }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label>申请人</Label>
              <div class="text-sm">{{ selectedClosure.applicantName || '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label>状态</Label>
              <Badge :variant="getStatusVariant(selectedClosure.status)">
                {{ getStatusText(selectedClosure.status) }}
              </Badge>
            </div>
            <div class="col-span-2 space-y-1">
              <Label>关闭原因</Label>
              <div class="text-sm">{{ selectedClosure.closureReason }}</div>
            </div>
            <div v-if="selectedClosure.expectedReopenTime" class="space-y-1">
              <Label>预计重开时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.expectedReopenTime) }}</div>
            </div>
            <div v-if="selectedClosure.actualReopenTime" class="space-y-1">
              <Label>实际重开时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.actualReopenTime) }}</div>
            </div>
            <div v-if="selectedClosure.approveTime" class="space-y-1">
              <Label>审批时间</Label>
              <div class="text-sm">{{ formatDate(selectedClosure.approveTime) }}</div>
            </div>
            <div v-if="selectedClosure.approverName" class="space-y-1">
              <Label>审批人</Label>
              <div class="text-sm">{{ selectedClosure.approverName }}</div>
            </div>
            <div v-if="selectedClosure.approveRemark" class="col-span-2 space-y-1">
              <Label>审批备注</Label>
              <div class="text-sm">{{ selectedClosure.approveRemark }}</div>
            </div>
          </div>

          <div v-if="selectedClosure.evidence && selectedClosure.evidence.length > 0" class="space-y-2">
            <Label>证据材料</Label>
            <div class="flex flex-wrap gap-2">
              <img
                v-for="(img, index) in selectedClosure.evidence"
                :key="index"
                :src="img"
                class="w-[150px] h-[150px] object-cover rounded-md cursor-pointer hover:opacity-80"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button
            v-if="selectedClosure?.status === 'pending'"
            variant="success"
            @click="handleApprove(selectedClosure!)"
          >
            审批通过
          </Button>
          <Button
            v-if="selectedClosure?.status === 'pending'"
            variant="destructive"
            @click="handleReject(selectedClosure!)"
          >
            拒绝申请
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 审批通过对话框 -->
    <Dialog v-model:open="approveDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>审批通过</DialogTitle>
          <DialogDescription>确认批准该店铺关闭申请</DialogDescription>
        </DialogHeader>
        <div v-if="selectedClosure" class="space-y-4">
          <div class="rounded-md bg-amber-50 border border-amber-200 p-4 space-y-2">
            <p class="text-sm"><strong>店铺：</strong>{{ selectedClosure.shopName }}</p>
            <p class="text-sm">
              <strong>关闭类型：</strong>
              <Badge :variant="getClosureTypeVariant(selectedClosure.closureType)" size="sm">
                {{ getClosureTypeText(selectedClosure.closureType) }}
              </Badge>
            </p>
            <p class="text-sm"><strong>关闭原因：</strong>{{ selectedClosure.closureReason }}</p>
          </div>

          <div class="space-y-2">
            <Label for="approveRemark">审批备注</Label>
            <textarea
              id="approveRemark"
              v-model="approveRemark"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入审批备注（选填）"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="approveDialogVisible = false">取消</Button>
          <Button :loading="loading" @click="handleSaveApprove">
            确认通过
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 拒绝申请对话框 -->
    <Dialog v-model:open="rejectDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>拒绝申请</DialogTitle>
          <DialogDescription>确认拒绝该店铺关闭申请</DialogDescription>
        </DialogHeader>
        <div v-if="selectedClosure" class="space-y-4">
          <div class="rounded-md bg-amber-50 border border-amber-200 p-4 space-y-2">
            <p class="text-sm"><strong>店铺：</strong>{{ selectedClosure.shopName }}</p>
            <p class="text-sm">
              <strong>关闭类型：</strong>
              <Badge :variant="getClosureTypeVariant(selectedClosure.closureType)" size="sm">
                {{ getClosureTypeText(selectedClosure.closureType) }}
              </Badge>
            </p>
            <p class="text-sm"><strong>关闭原因：</strong>{{ selectedClosure.closureReason }}</p>
          </div>

          <div class="space-y-2">
            <Label for="rejectReason">拒绝原因 <span class="text-destructive">*</span></Label>
            <textarea
              id="rejectReason"
              v-model="rejectReason"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入拒绝原因（必填）"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="rejectDialogVisible = false">取消</Button>
          <Button variant="destructive" :loading="loading" @click="handleSaveReject">
            确认拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.closure-page {
  background-color: hsl(var(--background));
}
</style>
