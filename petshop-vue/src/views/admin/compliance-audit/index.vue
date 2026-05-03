<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, Bell, AlertTriangle, Clock } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  getQualificationAudits,
  getPendingAudits,
  getExpiringAudits,
  auditQualification,
  sendReminder,
  type QualificationAudit
} from '@/api/platform-operations'

defineOptions({
  name: 'ComplianceAudit'
})

const loading = ref(false)
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const rejectReason = ref('')
const auditLoading = ref(false)

const activeTab = ref('pending')
const searchForm = ref({
  keyword: '',
  qualificationType: ''
})

const pendingAudits = ref<QualificationAudit[]>([])
const expiringAudits = ref<QualificationAudit[]>([])
const selectedAudit = ref<QualificationAudit | null>(null)
const selectedRows = ref<QualificationAudit[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const qualificationTypeOptions = [
  { label: '营业执照', value: 'business_license' },
  { label: '食品经营许可证', value: 'food_operation_license' },
  { label: '动物防疫条件合格证', value: 'animal_quarantine_cert' },
  { label: '从业人员健康证', value: 'health_cert' },
  { label: '消防验收合格证', value: 'fire_safety_cert' },
  { label: '环保审批文件', value: 'environmental_approval' },
  { label: '其他资质', value: 'other' }
]

const currentList = computed(() => {
  return activeTab.value === 'pending' ? pendingAudits.value : expiringAudits.value
})

const filteredList = computed(() => {
  let result = currentList.value
  
  if (searchForm.value.keyword) {
    const keyword = searchForm.value.keyword.toLowerCase()
    result = result.filter(item => 
      item.merchantName.toLowerCase().includes(keyword) ||
      item.qualificationName.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.value.qualificationType) {
    result = result.filter(item => item.qualificationType === searchForm.value.qualificationType)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadPendingAudits = async () => {
  loading.value = true
  try {
    const res = await getPendingAudits()
    
    if (res.code === 200 && res.data) {
      pendingAudits.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = pendingAudits.value.length
    }
  } catch (error) {
    toast.error('加载待审核列表失败')
    console.error('Error loading pending audits:', error)
  } finally {
    loading.value = false
  }
}

const loadExpiringAudits = async () => {
  loading.value = true
  try {
    const res = await getExpiringAudits({ days: 30 })
    
    if (res.code === 200 && res.data) {
      expiringAudits.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = expiringAudits.value.length
    }
  } catch (error) {
    toast.error('加载即将到期列表失败')
    console.error('Error loading expiring audits:', error)
  } finally {
    loading.value = false
  }
}

const loadData = () => {
  if (activeTab.value === 'pending') {
    loadPendingAudits()
  } else {
    loadExpiringAudits()
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    qualificationType: ''
  }
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleRowSelect = (row: QualificationAudit, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...paginatedList.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: QualificationAudit) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleViewDetail = (row: QualificationAudit) => {
  selectedAudit.value = row
  rejectReason.value = ''
  detailDialogVisible.value = true
}

const handleAudit = (row: QualificationAudit) => {
  selectedAudit.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedAudit.value) return
  
  if (!confirm('确认通过该资质审核？')) return
  
  try {
    auditLoading.value = true
    await auditQualification(selectedAudit.value.id, {
      status: 'approved'
    })
    
    toast.success('审核已通过')
    auditDialogVisible.value = false
    detailDialogVisible.value = false
    loadData()
  } catch (err: unknown) {
    toast.error('操作失败')
    console.error('Error approving audit:', err)
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  
  if (!selectedAudit.value) return
  
  try {
    auditLoading.value = true
    await auditQualification(selectedAudit.value.id, {
      status: 'rejected',
      reason: rejectReason.value
    })
    
    toast.success('已拒绝该资质')
    auditDialogVisible.value = false
    detailDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error rejecting audit:', error)
  } finally {
    auditLoading.value = false
  }
}

const handleSendReminder = async (row: QualificationAudit) => {
  if (!confirm(`确定要向商家 "${row.merchantName}" 发送资质到期提醒吗？`)) return
  
  try {
    await sendReminder(row.id)
    toast.success('提醒已发送')
  } catch (error) {
    toast.error('发送提醒失败')
    console.error('Error sending reminder:', error)
  }
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的资质')
    return
  }
  
  if (!confirm(`确认通过选中的 ${selectedRows.value.length} 项资质审核？`)) return
  
  try {
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'approved' })
    }
    
    toast.success('批量审核已通过')
    loadData()
  } catch (err: unknown) {
    toast.error('操作失败')
    console.error('Error batch approving:', err)
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的资质')
    return
  }
  
  if (!confirm(`确认拒绝选中的 ${selectedRows.value.length} 项资质审核？`)) return
  
  try {
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'rejected', reason: '批量审核拒绝' })
    }
    
    toast.success('批量已拒绝')
    loadData()
  } catch (err: unknown) {
    toast.error('操作失败')
    console.error('Error batch rejecting:', err)
  } finally {
    auditLoading.value = false
  }
}

const handleTabChange = () => {
  pagination.value.current = 1
  selectedRows.value = []
  loadData()
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return statusMap[status] || status
}

const getStatusBadgeClass = (status: string) => {
  const classMap: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800'
  }
  return classMap[status] || 'bg-gray-100 text-gray-800'
}

const getQualificationTypeLabel = (type: string) => {
  return qualificationTypeOptions.find(opt => opt.value === type)?.label || type
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const getDaysUntilExpiry = (validTo: string) => {
  const now = new Date()
  const expiry = new Date(validTo)
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-gray-600">
      <RouterLink to="/admin/dashboard" class="hover:text-blue-600 transition-colors">首页</RouterLink>
      <span>/</span>
      <span>合规运营</span>
      <span>/</span>
      <span class="text-gray-900 font-medium">合规审核</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>审核管理</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex gap-2 mb-4">
          <Button
            :variant="activeTab === 'pending' ? 'default' : 'outline'"
            @click="activeTab = 'pending'; handleTabChange()"
          >
            <Clock class="w-4 h-4 mr-2" />
            待审核列表
            <Badge v-if="pendingAudits.length > 0" class="ml-2 bg-yellow-100 text-yellow-800">
              {{ pendingAudits.length }}
            </Badge>
          </Button>
          <Button
            :variant="activeTab === 'expiring' ? 'default' : 'outline'"
            @click="activeTab = 'expiring'; handleTabChange()"
          >
            <AlertTriangle class="w-4 h-4 mr-2" />
            即将到期
            <Badge v-if="expiringAudits.length > 0" class="ml-2 bg-red-100 text-red-800">
              {{ expiringAudits.length }}
            </Badge>
          </Button>
        </div>

        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <Label>关键字</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchForm.keyword"
                placeholder="商家名称或资质名称"
                class="pl-10 w-[200px]"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label>资质类型</Label>
            <Select v-model="searchForm.qualificationType">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="opt in qualificationTypeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" /> 重置
            </Button>
            <Button variant="outline" @click="loadData">
              <RefreshCw class="w-4 h-4 mr-2" /> 刷新
            </Button>
          </div>
        </div>

        <div v-if="selectedRows.length > 0 && activeTab === 'pending'" class="mt-4 pt-4 border-t flex items-center gap-3">
          <span class="text-sm text-gray-500">已选择 {{ selectedRows.length }} 项</span>
          <Button size="sm" variant="success" :disabled="auditLoading" @click="handleBatchApprove">
            批量通过
          </Button>
          <Button size="sm" variant="destructive" :disabled="auditLoading" @click="handleBatchReject">
            批量拒绝
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead v-if="activeTab === 'pending'" class="w-[55px]">
                <Checkbox
                  :checked="paginatedList.length > 0 && paginatedList.every(r => isRowSelected(r))"
                  @update:checked="handleSelectAll($event)"
                />
              </TableHead>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead>商家名称</TableHead>
              <TableHead class="w-[140px]">资质类型</TableHead>
              <TableHead>资质名称</TableHead>
              <TableHead class="w-[150px]">证书编号</TableHead>
              <TableHead class="w-[200px]">有效期</TableHead>
              <TableHead v-if="activeTab === 'expiring'" class="w-[100px]">剩余天数</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">提交时间</TableHead>
              <TableHead class="w-[280px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in paginatedList" :key="row.id">
              <TableHead v-if="activeTab === 'pending'" class="w-[55px]">
                <Checkbox
                  :checked="isRowSelected(row)"
                  @update:checked="handleRowSelect(row, $event)"
                />
              </TableHead>
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.merchantName }}</TableCell>
              <TableCell>
                <Badge variant="outline">{{ getQualificationTypeLabel(row.qualificationType) }}</Badge>
              </TableCell>
              <TableCell>{{ row.qualificationName }}</TableCell>
              <TableCell>{{ row.certificateNumber }}</TableCell>
              <TableCell>{{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}</TableCell>
              <TableCell v-if="activeTab === 'expiring'">
                <Badge :class="getDaysUntilExpiry(row.validTo) <= 7 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'">
                  {{ getDaysUntilExpiry(row.validTo) }}天
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :class="getStatusBadgeClass(row.status)">
                  {{ getStatusLabel(row.status) }}
                </Badge>
              </TableCell>
              <TableCell>{{ row.createdAt }}</TableCell>
              <TableCell class="text-right space-x-2">
                <Button
                  v-if="activeTab === 'pending'"
                  size="sm"
                  variant="success"
                  @click="handleAudit(row)"
                >
                  <Check class="w-4 h-4" />
                  <span class="ml-1">通过</span>
                </Button>
                <Button
                  v-if="activeTab === 'pending'"
                  size="sm"
                  variant="destructive"
                  @click="handleAudit(row)"
                >
                  <X class="w-4 h-4" />
                  <span class="ml-1">拒绝</span>
                </Button>
                <Button
                  v-if="activeTab === 'expiring'"
                  size="sm"
                  variant="warning"
                  @click="handleSendReminder(row)"
                >
                  <Bell class="w-4 h-4" />
                  <span class="ml-1">发送提醒</span>
                </Button>
                <Button size="sm" @click="handleViewDetail(row)">
                  <Eye class="w-4 h-4" />
                  <span class="ml-1">详情</span>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && paginatedList.length === 0" class="text-center py-8 text-gray-500">
          {{ activeTab === 'pending' ? '暂无待审核资质' : '暂无即将到期资质' }}
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select :model-value="String(pagination.pageSize)" @update:model-value="handlePageSizeChange(Number($event))">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
              <span class="text-sm">{{ pagination.current }}</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.current * pagination.pageSize >= pagination.total"
                @click="handlePageChange(pagination.current + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[800px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>资质详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedAudit" class="py-4 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">ID</span>
              <p class="font-medium">{{ selectedAudit.id }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">商家 ID</span>
              <p class="font-medium">{{ selectedAudit.merchantId }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">商家名称</span>
              <p class="font-medium">{{ selectedAudit.merchantName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质类型</span>
              <p class="font-medium">{{ getQualificationTypeLabel(selectedAudit.qualificationType) }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">资质名称</span>
              <p class="font-medium">{{ selectedAudit.qualificationName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">证书编号</span>
              <p class="font-medium">{{ selectedAudit.certificateNumber }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">有效期</span>
              <p class="font-medium">{{ formatDate(selectedAudit.validFrom) }} 至 {{ formatDate(selectedAudit.validTo) }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">状态</span>
              <p><Badge :class="getStatusBadgeClass(selectedAudit.status)">{{ getStatusLabel(selectedAudit.status) }}</Badge></p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">提交时间</span>
              <p class="font-medium">{{ formatDate(selectedAudit.createdAt) }}</p>
            </div>
            <div v-if="selectedAudit.auditReason" class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">拒绝原因</span>
              <p class="font-medium">{{ selectedAudit.auditReason }}</p>
            </div>
          </div>

          <div v-if="selectedAudit.images && selectedAudit.images.length > 0">
            <h4 class="text-sm font-medium text-gray-700 mb-2">资质图片</h4>
            <div class="flex flex-wrap gap-3">
              <img
                v-for="(img, index) in selectedAudit.images"
                :key="index"
                :src="img"
                class="w-[150px] h-[150px] object-contain border rounded cursor-pointer hover:opacity-80 transition-opacity"
                @click="window.open(img, '_blank')"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button
            v-if="activeTab === 'pending' && selectedAudit?.status === 'pending'"
            variant="success"
            :disabled="auditLoading"
            @click="handleAudit(selectedAudit!)"
          >
            审核通过
          </Button>
          <Button
            v-if="activeTab === 'pending' && selectedAudit?.status === 'pending'"
            variant="destructive"
            :disabled="auditLoading"
            @click="handleAudit(selectedAudit!)"
          >
            审核拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>资质审核</DialogTitle>
        </DialogHeader>
        <div v-if="selectedAudit" class="py-4 space-y-4">
          <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p class="text-sm font-medium text-blue-800">审核提示</p>
            <p class="text-sm text-blue-600 mt-1">请仔细核对商家提交的资质信息，确保真实有效。</p>
            <p class="text-sm text-blue-600">审核通过后资质将生效，审核拒绝请说明原因。</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">商家名称</span>
              <p class="font-medium">{{ selectedAudit.merchantName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质类型</span>
              <p class="font-medium">{{ getQualificationTypeLabel(selectedAudit.qualificationType) }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">资质名称</span>
              <p class="font-medium">{{ selectedAudit.qualificationName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">证书编号</span>
              <p class="font-medium">{{ selectedAudit.certificateNumber }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">有效期</span>
              <p class="font-medium">{{ formatDate(selectedAudit.validFrom) }} 至 {{ formatDate(selectedAudit.validTo) }}</p>
            </div>
          </div>

          <div v-if="selectedAudit.images && selectedAudit.images.length > 0">
            <h4 class="text-sm font-medium text-gray-700 mb-2">资质图片</h4>
            <div class="flex flex-wrap gap-3">
              <img
                v-for="(img, index) in selectedAudit.images"
                :key="index"
                :src="img"
                class="w-[150px] h-[150px] object-contain border rounded cursor-pointer hover:opacity-80 transition-opacity"
                @click="window.open(img, '_blank')"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label>拒绝原因</Label>
            <textarea
              v-model="rejectReason"
              class="w-full min-h-[80px] p-2 border rounded-md resize-none"
              rows="3"
              placeholder="请输入拒绝原因（审核拒绝时必填）"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button variant="success" :disabled="auditLoading" @click="handleApprove">
            通过
          </Button>
          <Button variant="destructive" :disabled="auditLoading" @click="handleReject">
            拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
