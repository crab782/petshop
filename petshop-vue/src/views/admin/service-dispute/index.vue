<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, User, MessageCircle, CheckCircle, XCircle, SwitchCamera, FileText } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Select, { SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select/Select.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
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
  getServiceDisputes,
  getServiceDispute,
  assignHandler,
  auditDispute,
  mediateDispute,
  arbitrateDispute,
  merchantResponse as merchantResponseApi,
  confirmResult,
  closeDispute,
  getDisputeStatistics,
  type ServiceDispute,
  type DisputeHandlingRecord
} from '@/api/platform-operations'

defineOptions({
  name: 'ServiceDispute'
})

const loading = ref(false)
const disputes = ref<ServiceDispute[]>([])
const detailDialogVisible = ref(false)
const selectedDispute = ref<ServiceDispute | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ServiceDispute[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statusFilter = ref('')
const typeFilter = ref('')
const priorityFilter = ref('')
const statsLoading = ref(false)
const disputeStats = ref<any>({})

const handlerDialogVisible = ref(false)
const selectedHandlerId = ref<number | null>(null)
const handlerLoading = ref(false)

const auditDialogVisible = ref(false)
const auditResult = ref('')
const auditLoading = ref(false)

const mediateDialogVisible = ref(false)
const mediationResult = ref('')
const mediateLoading = ref(false)

const arbitrateDialogVisible = ref(false)
const arbitrationResult = ref('')
const arbitrateLoading = ref(false)

const merchantResponseDialogVisible = ref(false)
const merchantResponseText = ref('')
const merchantResponseLoading = ref(false)

const closeDialogVisible = ref(false)
const closeComment = ref('')
const closeLoading = ref(false)

const handlingRecords = ref<DisputeHandlingRecord[]>([])

const statusMap: Record<string, string> = {
  pending: '待处理',
  accepted: '已受理',
  handling: '处理中',
  mediating: '协调中',
  arbitrating: '仲裁中',
  resolved: '已解决',
  closed: '已关闭'
}

const statusBadgeMap: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  handling: 'bg-gray-100 text-gray-800',
  mediating: 'bg-orange-100 text-orange-800',
  arbitrating: 'bg-red-100 text-red-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800'
}

const typeMap: Record<string, string> = {
  service_quality: '服务质量',
  refund: '退款纠纷',
  no_show: '未履约',
  other: '其他'
}

const priorityMap: Record<string, string> = {
  low: '低',
  medium: '中',
  high: '高'
}

const priorityBadgeMap: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-orange-100 text-orange-800',
  high: 'bg-red-100 text-red-800'
}

const filteredDisputes = computed(() => {
  let result = disputes.value

  if (searchKeyword.value) {
    const query = searchKeyword.value.toLowerCase()
    result = result.filter(d =>
      d.disputeNo.toLowerCase().includes(query) ||
      d.username.toLowerCase().includes(query) ||
      d.merchantName.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    result = result.filter(d => d.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(d => d.type === typeFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(d => d.priority === priorityFilter.value)
  }

  return result
})

const fetchDisputes = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (typeFilter.value) {
      params.type = typeFilter.value
    }
    if (priorityFilter.value) {
      params.priority = priorityFilter.value
    }

    const res = await getServiceDisputes(params)
    disputes.value = res.data || []
    total.value = res.data?.length || 0
  } catch {
    toast.error('获取纠纷列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  statsLoading.value = true
  try {
    const res = await getDisputeStatistics()
    disputeStats.value = res.data || {}
  } catch {
    console.error('获取统计数据失败')
  } finally {
    statsLoading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchDisputes()
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  typeFilter.value = ''
  priorityFilter.value = ''
  currentPage.value = 1
  fetchDisputes()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchDisputes()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchDisputes()
}

const handleViewDetail = async (row: ServiceDispute) => {
  try {
    const res = await getServiceDispute(row.id)
    selectedDispute.value = res.data
    detailDialogVisible.value = true
  } catch {
    toast.error('获取纠纷详情失败')
  }
}

const handleAssignHandler = (row: ServiceDispute) => {
  selectedDispute.value = row
  selectedHandlerId.value = row.assignedHandlerId || null
  handlerDialogVisible.value = true
}

const handleConfirmAssign = async () => {
  if (!selectedDispute.value || !selectedHandlerId.value) {
    toast.warning('请选择处理人')
    return
  }
  try {
    handlerLoading.value = true
    await assignHandler(selectedDispute.value.id, {
      handlerId: selectedHandlerId.value
    })
    toast.success('分配处理人成功')
    fetchDisputes()
    handlerDialogVisible.value = false
  } catch {
    toast.error('分配失败')
  } finally {
    handlerLoading.value = false
  }
}

const handleAudit = (row: ServiceDispute) => {
  selectedDispute.value = row
  auditResult.value = ''
  auditDialogVisible.value = true
}

const handleConfirmAudit = async () => {
  if (!selectedDispute.value || !auditResult.value.trim()) {
    toast.warning('请输入审核结果')
    return
  }
  try {
    auditLoading.value = true
    await auditDispute(selectedDispute.value.id, {
      result: auditResult.value
    })
    toast.success('审核成功')
    fetchDisputes()
    auditDialogVisible.value = false
  } catch {
    toast.error('审核失败')
  } finally {
    auditLoading.value = false
  }
}

const handleMediate = (row: ServiceDispute) => {
  selectedDispute.value = row
  mediationResult.value = ''
  mediateDialogVisible.value = true
}

const handleConfirmMediate = async () => {
  if (!selectedDispute.value || !mediationResult.value.trim()) {
    toast.warning('请输入协调结果')
    return
  }
  try {
    mediateLoading.value = true
    await mediateDispute(selectedDispute.value.id, {
      mediationResult: mediationResult.value
    })
    toast.success('协调成功')
    fetchDisputes()
    mediateDialogVisible.value = false
  } catch {
    toast.error('协调失败')
  } finally {
    mediateLoading.value = false
  }
}

const handleArbitrate = (row: ServiceDispute) => {
  selectedDispute.value = row
  arbitrationResult.value = ''
  arbitrateDialogVisible.value = true
}

const handleConfirmArbitrate = async () => {
  if (!selectedDispute.value || !arbitrationResult.value.trim()) {
    toast.warning('请输入仲裁结果')
    return
  }
  try {
    arbitrateLoading.value = true
    await arbitrateDispute(selectedDispute.value.id, {
      arbitrationResult: arbitrationResult.value
    })
    toast.success('仲裁成功')
    fetchDisputes()
    arbitrateDialogVisible.value = false
  } catch {
    toast.error('仲裁失败')
  } finally {
    arbitrateLoading.value = false
  }
}

const handleMerchantResponse = (row: ServiceDispute) => {
  selectedDispute.value = row
  merchantResponseText.value = ''
  merchantResponseDialogVisible.value = true
}

const handleConfirmMerchantResponse = async () => {
  if (!selectedDispute.value || !merchantResponseText.value.trim()) {
    toast.warning('请输入回应内容')
    return
  }
  try {
    merchantResponseLoading.value = true
    await merchantResponseApi(selectedDispute.value.id, {
      response: merchantResponseText.value
    })
    toast.success('回应成功')
    fetchDisputes()
    merchantResponseDialogVisible.value = false
  } catch {
    toast.error('回应失败')
  } finally {
    merchantResponseLoading.value = false
  }
}

const handleConfirmResult = async (row: ServiceDispute) => {
  if (!confirm('确认该处理结果吗？')) return
  try {
    await confirmResult(row.id)
    toast.success('确认成功')
    fetchDisputes()
  } catch {
    toast.error('确认失败')
  }
}

const handleClose = (row: ServiceDispute) => {
  selectedDispute.value = row
  closeComment.value = ''
  closeDialogVisible.value = true
}

const handleConfirmClose = async () => {
  if (!selectedDispute.value) return
  try {
    closeLoading.value = true
    await closeDispute(selectedDispute.value.id, {
      comment: closeComment.value
    })
    toast.success('关闭成功')
    fetchDisputes()
    closeDialogVisible.value = false
  } catch {
    toast.error('关闭失败')
  } finally {
    closeLoading.value = false
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchDisputes()
  fetchStatistics()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6">
          <div class="text-center">
            <div v-if="statsLoading" class="animate-pulse h-10 bg-gray-200 rounded mb-2"></div>
            <div v-else class="text-3xl font-bold text-blue-600">{{ disputeStats.total || 0 }}</div>
            <p class="text-sm text-muted-foreground">纠纷总数</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="text-center">
            <div v-if="statsLoading" class="animate-pulse h-10 bg-gray-200 rounded mb-2"></div>
            <div v-else class="text-3xl font-bold text-yellow-600">{{ disputeStats.pending || 0 }}</div>
            <p class="text-sm text-muted-foreground">待处理</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="text-center">
            <div v-if="statsLoading" class="animate-pulse h-10 bg-gray-200 rounded mb-2"></div>
            <div v-else class="text-3xl font-bold text-orange-600">{{ disputeStats.handling || 0 }}</div>
            <p class="text-sm text-muted-foreground">处理中</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="text-center">
            <div v-if="statsLoading" class="animate-pulse h-10 bg-gray-200 rounded mb-2"></div>
            <div v-else class="text-3xl font-bold text-green-600">{{ disputeStats.resolved || 0 }}</div>
            <p class="text-sm text-muted-foreground">已解决</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-3 items-center">
          <Input
            v-model="searchKeyword"
            placeholder="搜索纠纷编号、用户或商家"
            class="max-w-[300px]"
            @keyup.enter="handleSearch"
          />
          <Select v-model="statusFilter">
            <SelectTrigger class="w-[140px]">
              <SelectValue placeholder="处理状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部状态</SelectItem>
              <SelectItem value="pending">待处理</SelectItem>
              <SelectItem value="accepted">已受理</SelectItem>
              <SelectItem value="handling">处理中</SelectItem>
              <SelectItem value="mediating">协调中</SelectItem>
              <SelectItem value="arbitrating">仲裁中</SelectItem>
              <SelectItem value="resolved">已解决</SelectItem>
              <SelectItem value="closed">已关闭</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="typeFilter">
            <SelectTrigger class="w-[140px]">
              <SelectValue placeholder="纠纷类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部类型</SelectItem>
              <SelectItem value="service_quality">服务质量</SelectItem>
              <SelectItem value="refund">退款纠纷</SelectItem>
              <SelectItem value="no_show">未履约</SelectItem>
              <SelectItem value="other">其他</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="priorityFilter">
            <SelectTrigger class="w-[120px]">
              <SelectValue placeholder="优先级" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部级别</SelectItem>
              <SelectItem value="low">低</SelectItem>
              <SelectItem value="medium">中</SelectItem>
              <SelectItem value="high">高</SelectItem>
            </SelectContent>
          </Select>
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>纠纷处理列表</CardTitle>
        <Button @click="fetchDisputes" :loading="loading">
          刷新列表
        </Button>
      </CardHeader>
      <CardContent class="pt-0">
        <div v-if="!loading && filteredDisputes.length === 0" class="flex justify-center py-12 text-muted-foreground">
          暂无纠纷记录
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-12"><Checkbox /></TableHead>
              <TableHead class="w-20">纠纷 ID</TableHead>
              <TableHead>纠纷编号</TableHead>
              <TableHead>用户</TableHead>
              <TableHead>商家</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>级别</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in filteredDisputes" :key="row.id">
              <TableCell><Checkbox /></TableCell>
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.disputeNo }}</TableCell>
              <TableCell>{{ row.username }}</TableCell>
              <TableCell>{{ row.merchantName }}</TableCell>
              <TableCell>
                <Badge variant="secondary">{{ typeMap[row.type] }}</Badge>
              </TableCell>
              <TableCell>
                <Badge :class="priorityBadgeMap[row.priority]">{{ priorityMap[row.priority] }}</Badge>
              </TableCell>
              <TableCell>
                <Badge :class="statusBadgeMap[row.status]">{{ statusMap[row.status] }}</Badge>
              </TableCell>
              <TableCell>{{ formatDate(row.createdAt) }}</TableCell>
              <TableCell>
                <div class="flex flex-wrap gap-1">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                  <Button v-if="!row.assignedHandlerId" variant="ghost" size="sm" @click="handleAssignHandler(row)">
                    <User class="w-4 h-4 mr-1" />
                    分配
                  </Button>
                  <Button v-if="row.status === 'pending'" variant="ghost" size="sm" @click="handleAudit(row)">
                    <CheckCircle class="w-4 h-4 mr-1" />
                    审核
                  </Button>
                  <Button v-if="row.status === 'accepted' || row.status === 'handling'" variant="ghost" size="sm" @click="handleMediate(row)">
                    <MessageCircle class="w-4 h-4 mr-1" />
                    协调
                  </Button>
                  <Button v-if="row.status === 'mediating'" variant="ghost" size="sm" @click="handleArbitrate(row)">
                    <SwitchCamera class="w-4 h-4 mr-1" />
                    仲裁
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="total > 0" class="flex justify-end items-center gap-4 mt-4">
          <span class="text-sm text-muted-foreground">共 {{ total }} 条</span>
          <select v-model.number="pageSize" @change="handleSizeChange(Number(pageSize))" class="border rounded px-2 py-1">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
          </select>
          <div class="flex gap-2">
            <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="handlePageChange(currentPage - 1)">上一页</Button>
            <span class="px-3 py-2 text-sm">第 {{ currentPage }} 页</span>
            <Button variant="outline" size="sm" :disabled="currentPage >= Math.ceil(total / pageSize)" @click="handlePageChange(currentPage + 1)">下一页</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="detailDialogVisible" @update:open="detailDialogVisible = $event">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>纠纷详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedDispute" class="space-y-6 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1"><Label class="text-muted-foreground">纠纷编号</Label><p>{{ selectedDispute.disputeNo }}</p></div>
            <div class="space-y-1"><Label class="text-muted-foreground">纠纷 ID</Label><p>{{ selectedDispute.id }}</p></div>
            <div class="space-y-1"><Label class="text-muted-foreground">用户</Label><p>{{ selectedDispute.username }}</p></div>
            <div class="space-y-1"><Label class="text-muted-foreground">商家</Label><p>{{ selectedDispute.merchantName }}</p></div>
            <div class="space-y-1"><Label class="text-muted-foreground">纠纷类型</Label><Badge variant="secondary">{{ typeMap[selectedDispute.type] }}</Badge></div>
            <div class="space-y-1"><Label class="text-muted-foreground">优先级</Label><Badge :class="priorityBadgeMap[selectedDispute.priority]">{{ priorityMap[selectedDispute.priority] }}</Badge></div>
            <div class="space-y-1"><Label class="text-muted-foreground">处理状态</Label><Badge :class="statusBadgeMap[selectedDispute.status]">{{ statusMap[selectedDispute.status] }}</Badge></div>
            <div class="space-y-1"><Label class="text-muted-foreground">处理人</Label><p>{{ selectedDispute.assignedHandlerName || '未分配' }}</p></div>
            <div class="col-span-2 space-y-1"><Label class="text-muted-foreground">创建时间</Label><p>{{ formatDate(selectedDispute.createdAt) }}</p></div>
            <div class="col-span-2 space-y-1"><Label class="text-muted-foreground">纠纷原因</Label><p>{{ selectedDispute.reason }}</p></div>
            <div class="col-span-2 space-y-1"><Label class="text-muted-foreground">纠纷描述</Label><p>{{ selectedDispute.description }}</p></div>
          </div>

          <div v-if="selectedDispute.images && selectedDispute.images.length > 0">
            <h4 class="text-sm font-medium mb-2">证据图片</h4>
            <div class="flex flex-wrap gap-2">
              <img v-for="(image, index) in selectedDispute.images" :key="index" :src="image" class="w-[150px] h-[150px] object-contain border rounded" />
            </div>
          </div>

          <div v-if="selectedDispute.merchantResponse">
            <h4 class="text-sm font-medium mb-2">商家回应</h4>
            <div class="bg-blue-50 p-4 rounded-lg">{{ selectedDispute.merchantResponse }}</div>
            <p class="text-xs text-muted-foreground mt-1">回应时间：{{ formatDate(selectedDispute.merchantResponseAt || '') }}</p>
          </div>

          <div v-if="selectedDispute.platformResult">
            <h4 class="text-sm font-medium mb-2">平台处理结果</h4>
            <div class="bg-green-50 p-4 rounded-lg">{{ selectedDispute.platformResult }}</div>
            <p class="text-xs text-muted-foreground mt-1">处理时间：{{ formatDate(selectedDispute.platformResultAt || '') }}</p>
          </div>

          <div class="flex flex-wrap gap-2">
            <Button v-if="!selectedDispute.assignedHandlerId" variant="outline" @click="handleAssignHandler(selectedDispute)">
              <User class="w-4 h-4 mr-2" />
              分配处理人
            </Button>
            <Button v-if="selectedDispute.status === 'pending'" variant="outline" @click="handleAudit(selectedDispute)">
              <CheckCircle class="w-4 h-4 mr-2" />
              审核纠纷
            </Button>
            <Button v-if="selectedDispute.status === 'accepted' || selectedDispute.status === 'handling'" variant="outline" @click="handleMediate(selectedDispute)">
              <MessageCircle class="w-4 h-4 mr-2" />
              协调纠纷
            </Button>
            <Button v-if="selectedDispute.status === 'mediating'" variant="outline" @click="handleArbitrate(selectedDispute)">
              <SwitchCamera class="w-4 h-4 mr-2" />
              仲裁纠纷
            </Button>
            <Button v-if="selectedDispute.status !== 'closed'" variant="outline" @click="handleMerchantResponse(selectedDispute)">
              <FileText class="w-4 h-4 mr-2" />
              商家回应
            </Button>
            <Button v-if="selectedDispute.platformResult && !selectedDispute.resolvedAt" variant="outline" @click="handleConfirmResult(selectedDispute)">
              <CheckCircle class="w-4 h-4 mr-2" />
              用户确认
            </Button>
            <Button v-if="selectedDispute.status !== 'closed'" variant="outline" @click="handleClose(selectedDispute)">
              <XCircle class="w-4 h-4 mr-2" />
              关闭纠纷
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="handlerDialogVisible" @update:open="handlerDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>分配处理人</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>选择处理人</Label>
            <Select v-model="selectedHandlerId">
              <SelectTrigger>
                <SelectValue placeholder="请选择处理人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="1">管理员 A</SelectItem>
                <SelectItem :value="2">管理员 B</SelectItem>
                <SelectItem :value="3">客服主管</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handlerDialogVisible = false">取消</Button>
          <Button @click="handleConfirmAssign" :loading="handlerLoading">确认分配</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="auditDialogVisible" @update:open="auditDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>审核纠纷</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>审核结果</Label>
            <textarea v-model="auditResult" rows="4" class="w-full border rounded p-2" placeholder="请输入审核结果"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="auditDialogVisible = false">取消</Button>
          <Button @click="handleConfirmAudit" :loading="auditLoading">确认审核</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="mediateDialogVisible" @update:open="mediateDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>协调纠纷</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>协调结果</Label>
            <textarea v-model="mediationResult" rows="4" class="w-full border rounded p-2" placeholder="请输入协调结果"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="mediateDialogVisible = false">取消</Button>
          <Button @click="handleConfirmMediate" :loading="mediateLoading">确认协调</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="arbitrateDialogVisible" @update:open="arbitrateDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>仲裁纠纷</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>仲裁结果</Label>
            <textarea v-model="arbitrationResult" rows="4" class="w-full border rounded p-2" placeholder="请输入仲裁结果"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="arbitrateDialogVisible = false">取消</Button>
          <Button @click="handleConfirmArbitrate" :loading="arbitrateLoading">确认仲裁</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="merchantResponseDialogVisible" @update:open="merchantResponseDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>商家回应</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>回应内容</Label>
            <textarea v-model="merchantResponseText" rows="4" class="w-full border rounded p-2" placeholder="请输入回应内容"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="merchantResponseDialogVisible = false">取消</Button>
          <Button @click="handleConfirmMerchantResponse" :loading="merchantResponseLoading">确认回应</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="closeDialogVisible" @update:open="closeDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>关闭纠纷</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>关闭说明</Label>
            <textarea v-model="closeComment" rows="3" class="w-full border rounded p-2" placeholder="请输入关闭说明（可选）"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="handleConfirmClose" :loading="closeLoading">确认关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
