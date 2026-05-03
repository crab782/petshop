<script setup lang="ts">
defineOptions({
  name: 'TechnicianQualification'
})

import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, AlertTriangle, Clock } from 'lucide-vue-next'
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
  getQualificationAudit,
  auditQualification,
  getExpiringAudits,
  type QualificationAudit
} from '@/api/platform-operations'

const loading = ref(false)
const qualifications = ref<QualificationAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedQualification = ref<QualificationAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<QualificationAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const qualificationTypeFilter = ref('')
const statusFilter = ref('')
const expiringDialogVisible = ref(false)
const expiringQualifications = ref<QualificationAudit[]>([])

const filteredQualifications = computed(() => {
  let result = qualifications.value

  if (searchKeyword.value) {
    const query = searchKeyword.value.toLowerCase()
    result = result.filter(q =>
      q.merchantName.toLowerCase().includes(query) ||
      q.qualificationName.toLowerCase().includes(query) ||
      q.certificateNumber.toLowerCase().includes(query)
    )
  }

  if (qualificationTypeFilter.value) {
    result = result.filter(q => q.qualificationType === qualificationTypeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(q => q.status === statusFilter.value)
  }

  return result
})

const fetchQualifications = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (qualificationTypeFilter.value) {
      params.qualificationType = qualificationTypeFilter.value
    }

    const res = await getQualificationAudits(params)
    qualifications.value = res.data || []
    total.value = res.data?.length || 0
  } catch {
    toast.error('获取资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchQualifications()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualificationTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchQualifications()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchQualifications()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchQualifications()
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
    selectedRows.value = [...filteredQualifications.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: QualificationAudit) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleViewDetail = async (row: QualificationAudit) => {
  try {
    const res = await getQualificationAudit(row.id)
    selectedQualification.value = res.data
    detailDialogVisible.value = true
  } catch {
    toast.error('获取资质详情失败')
  }
}

const handleAudit = (row: QualificationAudit) => {
  selectedQualification.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedQualification.value) return
  if (!confirm('确认通过该资质审核？')) return
  try {
    auditLoading.value = true
    await auditQualification(selectedQualification.value.id, {
      status: 'approved'
    })
    toast.success('资质审核已通过')
    fetchQualifications()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  if (!selectedQualification.value) return
  try {
    auditLoading.value = true
    await auditQualification(selectedQualification.value.id, {
      status: 'rejected',
      reason: rejectReason.value
    })
    toast.success('已拒绝该资质')
    fetchQualifications()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的资质')
    return
  }
  if (!confirm(`确认通过选中的 ${selectedRows.value.length} 个资质审核？`)) return
  try {
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'approved' })
    }
    toast.success('批量审核已通过')
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的资质')
    return
  }
  if (!confirm(`确认拒绝选中的 ${selectedRows.value.length} 个资质？`)) return
  try {
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'rejected', reason: '批量拒绝' })
    }
    toast.success('批量已拒绝')
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleViewExpiring = async () => {
  try {
    const res = await getExpiringAudits({ days: 30 })
    expiringQualifications.value = res.data || []
    expiringDialogVisible.value = true
  } catch {
    toast.error('获取即将到期资质失败')
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const getDaysUntilExpiry = (validTo: string) => {
  if (!validTo) return null
  const now = new Date()
  const expiry = new Date(validTo)
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

const getQualificationTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    technician: '技师资格',
    veterinarian: '兽医资格',
    other: '其他资质'
  }
  return map[type] || type
}

const getQualificationTypeBadgeClass = (type: string) => {
  const map: Record<string, string> = {
    technician: 'bg-blue-100 text-blue-800',
    veterinarian: 'bg-green-100 text-green-800',
    other: 'bg-gray-100 text-gray-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const getStatusBadgeClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return map[status] || status
}

onMounted(() => {
  fetchQualifications()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-gray-600">
      <RouterLink to="/admin" class="hover:text-blue-600 transition-colors">首页</RouterLink>
      <span>/</span>
      <span class="text-gray-900 font-medium">技师/兽医资质审核</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>筛选条件</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <Label>关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchKeyword"
                placeholder="搜索资质名称、商家名称或证书编号"
                class="pl-10 w-[300px]"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label>资质类型</Label>
            <Select v-model="qualificationTypeFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="资质类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="technician">技师资格</SelectItem>
                <SelectItem value="veterinarian">兽医资格</SelectItem>
                <SelectItem value="other">其他资质</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>审核状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="审核状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="expired">已过期</SelectItem>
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
            <Button variant="warning" @click="handleViewExpiring">
              <Clock class="w-4 h-4 mr-2" /> 即将到期
            </Button>
          </div>
        </div>

        <div v-if="selectedRows.length > 0" class="mt-4 pt-4 border-t flex items-center gap-3">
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
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>资质审核列表</CardTitle>
          <Button @click="fetchQualifications" :disabled="loading">
            <RefreshCw class="w-4 h-4 mr-2" /> 刷新列表
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[55px]">
                <Checkbox
                  :checked="filteredQualifications.length > 0 && filteredQualifications.every(r => isRowSelected(r))"
                  @update:checked="handleSelectAll($event)"
                />
              </TableHead>
              <TableHead class="w-[80px]">资质 ID</TableHead>
              <TableHead>商家名称</TableHead>
              <TableHead>资质名称</TableHead>
              <TableHead class="w-[120px]">资质类型</TableHead>
              <TableHead>证书编号</TableHead>
              <TableHead class="w-[220px]">有效期</TableHead>
              <TableHead class="w-[100px]">审核状态</TableHead>
              <TableHead class="w-[280px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in filteredQualifications" :key="row.id">
              <TableCell>
                <Checkbox
                  :checked="isRowSelected(row)"
                  @update:checked="handleRowSelect(row, $event)"
                />
              </TableCell>
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.merchantName }}</TableCell>
              <TableCell>{{ row.qualificationName }}</TableCell>
              <TableCell>
                <Badge :class="getQualificationTypeBadgeClass(row.qualificationType)">
                  {{ getQualificationTypeLabel(row.qualificationType) }}
                </Badge>
              </TableCell>
              <TableCell>{{ row.certificateNumber }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <span>{{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}</span>
                  <Badge
                    v-if="getDaysUntilExpiry(row.validTo) && getDaysUntilExpiry(row.validTo)! <= 30"
                    class="bg-yellow-100 text-yellow-800"
                  >
                    <AlertTriangle class="w-3 h-3 mr-1" /> {{ getDaysUntilExpiry(row.validTo) }}天到期
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                <Badge :class="getStatusBadgeClass(row.status)">
                  {{ getStatusLabel(row.status) }}
                </Badge>
              </TableCell>
              <TableCell class="text-right space-x-2">
                <Button
                  v-if="row.status === 'pending'"
                  size="sm"
                  variant="success"
                  @click="handleAudit(row)"
                >
                  <Check class="w-4 h-4" />
                  <span class="ml-1">审核通过</span>
                </Button>
                <Button
                  v-if="row.status === 'pending'"
                  size="sm"
                  variant="destructive"
                  @click="handleAudit(row)"
                >
                  <X class="w-4 h-4" />
                  <span class="ml-1">审核拒绝</span>
                </Button>
                <Button size="sm" @click="handleViewDetail(row)">
                  <Eye class="w-4 h-4" />
                  <span class="ml-1">查看详情</span>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="!loading && filteredQualifications.length === 0" class="text-center py-8 text-gray-500">
          暂无资质记录
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select :model-value="String(pageSize)" @update:model-value="handleSizeChange(Number($event))">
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
                :disabled="currentPage === 1"
                @click="handlePageChange(currentPage - 1)"
              >
                上一页
              </Button>
              <span class="text-sm">{{ currentPage }}</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="currentPage * pageSize >= total"
                @click="handlePageChange(currentPage + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>资质详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedQualification" class="py-4 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质 ID</span>
              <p class="font-medium">{{ selectedQualification.id }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">商家名称</span>
              <p class="font-medium">{{ selectedQualification.merchantName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质类型</span>
              <p><Badge :class="getQualificationTypeBadgeClass(selectedQualification.qualificationType)">{{ getQualificationTypeLabel(selectedQualification.qualificationType) }}</Badge></p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质名称</span>
              <p class="font-medium">{{ selectedQualification.qualificationName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">证书编号</span>
              <p class="font-medium">{{ selectedQualification.certificateNumber }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">有效期</span>
              <p class="font-medium">{{ formatDate(selectedQualification.validFrom) }} 至 {{ formatDate(selectedQualification.validTo) }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">审核状态</span>
              <p><Badge :class="getStatusBadgeClass(selectedQualification.status)">{{ getStatusLabel(selectedQualification.status) }}</Badge></p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">审核时间</span>
              <p class="font-medium">{{ selectedQualification.auditedAt ? formatDate(selectedQualification.auditedAt) : '-' }}</p>
            </div>
            <div v-if="selectedQualification.status === 'rejected'" class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">拒绝原因</span>
              <p class="font-medium">{{ selectedQualification.auditReason || '-' }}</p>
            </div>
          </div>

          <div v-if="selectedQualification.images && selectedQualification.images.length > 0">
            <h4 class="text-sm font-medium text-gray-700 mb-2">资质证书图片</h4>
            <div class="flex flex-wrap gap-3">
              <img
                v-for="(image, index) in selectedQualification.images"
                :key="index"
                :src="image"
                class="w-[150px] h-[150px] object-contain border rounded cursor-pointer hover:opacity-80 transition-opacity"
                @click="window.open(image, '_blank')"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button
            v-if="selectedQualification?.status === 'pending'"
            variant="success"
            :disabled="auditLoading"
            @click="handleApprove"
          >
            审核通过
          </Button>
          <Button
            v-if="selectedQualification?.status === 'pending'"
            variant="destructive"
            :disabled="auditLoading"
            @click="handleAudit(selectedQualification!)"
          >
            审核拒绝
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="auditDialogVisible">
      <DialogContent class="max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>资质审核</DialogTitle>
        </DialogHeader>
        <div v-if="selectedQualification" class="py-4 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质 ID</span>
              <p class="font-medium">{{ selectedQualification.id }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">商家名称</span>
              <p class="font-medium">{{ selectedQualification.merchantName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">资质名称</span>
              <p class="font-medium">{{ selectedQualification.qualificationName }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded col-span-2">
              <span class="text-sm text-gray-500">证书编号</span>
              <p class="font-medium">{{ selectedQualification.certificateNumber }}</p>
            </div>
          </div>

          <div v-if="selectedQualification.images && selectedQualification.images.length > 0">
            <h4 class="text-sm font-medium text-gray-700 mb-2">资质证书图片</h4>
            <div class="flex flex-wrap gap-3">
              <img
                v-for="(image, index) in selectedQualification.images"
                :key="index"
                :src="image"
                class="w-[150px] h-[150px] object-contain border rounded cursor-pointer hover:opacity-80 transition-opacity"
                @click="window.open(image, '_blank')"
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

    <Dialog v-model:open="expiringDialogVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>即将到期资质（30 天内）</DialogTitle>
        </DialogHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>商家名称</TableHead>
              <TableHead>资质名称</TableHead>
              <TableHead>证书编号</TableHead>
              <TableHead class="w-[200px]">有效期</TableHead>
              <TableHead class="w-[100px]">剩余天数</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in expiringQualifications" :key="row.id">
              <TableCell>{{ row.merchantName }}</TableCell>
              <TableCell>{{ row.qualificationName }}</TableCell>
              <TableCell>{{ row.certificateNumber }}</TableCell>
              <TableCell>{{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}</TableCell>
              <TableCell>
                <Badge :class="getDaysUntilExpiry(row.validTo)! <= 7 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'">
                  {{ getDaysUntilExpiry(row.validTo) }}天
                </Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DialogFooter>
          <Button @click="expiringDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
