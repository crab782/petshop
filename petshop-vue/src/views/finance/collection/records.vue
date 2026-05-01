<template>
  <div class="p-5">
    <Card class="mb-5">
      <CardHeader>
        <CardTitle>催收统计</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="statsLoading" class="flex justify-center items-center py-6">
          <svg class="animate-spin h-6 w-6 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <div v-else class="grid grid-cols-4 gap-5">
          <div class="text-center py-2">
            <div class="text-3xl font-bold text-primary mb-1">{{ statistics.totalRecords || 0 }}</div>
            <div class="text-sm text-muted-foreground">总记录数</div>
          </div>
          <div class="text-center py-2">
            <div class="text-3xl font-bold text-yellow-500 mb-1">¥{{ formatAmount(statistics.totalOverdueAmount || 0) }}</div>
            <div class="text-sm text-muted-foreground">总逾期金额</div>
          </div>
          <div class="text-center py-2">
            <div class="text-3xl font-bold text-red-500 mb-1">{{ statistics.pendingCount || 0 }}</div>
            <div class="text-sm text-muted-foreground">待处理</div>
          </div>
          <div class="text-center py-2">
            <div class="text-3xl font-bold text-green-500 mb-1">{{ statistics.completedCount || 0 }}</div>
            <div class="text-sm text-muted-foreground">已完成</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="mb-5">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>催收状态</Label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in COLLECTION_STATUS" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>催收方式</Label>
            <Select v-model="queryParams.method">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in COLLECTION_METHODS" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>用户ID</Label>
            <Input v-model="queryParams.userId" placeholder="请输入用户ID" class="w-[150px]" />
          </div>
          <div class="space-y-2">
            <Label>商家ID</Label>
            <Input v-model="queryParams.merchantId" placeholder="请输入商家ID" class="w-[150px]" />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>催收记录列表</CardTitle>
          <div class="flex gap-2">
            <Button @click="handleCreate">
              <Plus class="w-4 h-4 mr-2" />
              新增记录
            </Button>
            <Button variant="destructive" :disabled="selectedIds.length === 0" @click="handleBatchDelete">
              <Trash2 class="w-4 h-4 mr-2" />
              批量删除
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center items-center py-10">
          <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-12">
                  <Checkbox :checked="selectedIds.length === recordList.length && recordList.length > 0" @update:checked="handleSelectAll" />
                </th>
                <th class="p-3 text-left text-sm font-medium">ID</th>
                <th class="p-3 text-left text-sm font-medium">贷款类型</th>
                <th class="p-3 text-left text-sm font-medium">用户ID</th>
                <th class="p-3 text-left text-sm font-medium">商家ID</th>
                <th class="p-3 text-right text-sm font-medium">逾期金额</th>
                <th class="p-3 text-center text-sm font-medium">逾期天数</th>
                <th class="p-3 text-left text-sm font-medium">催收方式</th>
                <th class="p-3 text-center text-sm font-medium">催收状态</th>
                <th class="p-3 text-left text-sm font-medium">承诺还款日</th>
                <th class="p-3 text-left text-sm font-medium">创建时间</th>
                <th class="p-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in recordList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3">
                  <Checkbox :checked="selectedIds.includes(row.id)" @update:checked="handleSelectRow(row.id)" />
                </td>
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm">{{ getLoanTypeLabel(row.loanType) }}</td>
                <td class="p-3 text-sm">{{ row.userId }}</td>
                <td class="p-3 text-sm">{{ row.merchantId }}</td>
                <td class="p-3 text-sm text-right text-red-500 font-bold">¥{{ formatAmount(row.overdueAmount) }}</td>
                <td class="p-3 text-center">
                  <Badge :variant="getOverdueDaysVariant(row.overdueDays)">
                    {{ row.overdueDays }}天
                  </Badge>
                </td>
                <td class="p-3 text-sm">{{ getMethodLabel(row.collectionMethod) }}</td>
                <td class="p-3 text-center">
                  <Badge :style="{ backgroundColor: getStatusColor(row.collectionStatus), color: '#fff' }">
                    {{ getStatusLabel(row.collectionStatus) }}
                  </Badge>
                </td>
                <td class="p-3 text-sm">{{ formatDate(row.promisedPaymentDate) }}</td>
                <td class="p-3 text-sm">{{ formatDateTime(row.createdAt) }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" class="p-0 h-auto text-primary" @click="handleView(row)">详情</Button>
                    <Button variant="link" class="p-0 h-auto text-yellow-600" @click="handleUpdateStatus(row)">更新状态</Button>
                    <Button variant="link" class="p-0 h-auto text-red-600" @click="handleDelete(row)">删除</Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="createDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>新增催收记录</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>贷款类型 <span class="text-red-500">*</span></Label>
              <Select v-model="createForm.loanType">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="item in LOAN_TYPES" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>贷款ID <span class="text-red-500">*</span></Label>
              <Input v-model="createForm.loanId" type="number" placeholder="请输入贷款ID" />
            </div>
            <div class="space-y-2">
              <Label>用户ID <span class="text-red-500">*</span></Label>
              <Input v-model="createForm.userId" type="number" placeholder="请输入用户ID" />
            </div>
            <div class="space-y-2">
              <Label>商家ID <span class="text-red-500">*</span></Label>
              <Input v-model="createForm.merchantId" type="number" placeholder="请输入商家ID" />
            </div>
            <div class="space-y-2">
              <Label>逾期金额 <span class="text-red-500">*</span></Label>
              <Input v-model="createForm.overdueAmount" type="number" step="0.01" placeholder="请输入逾期金额" />
            </div>
            <div class="space-y-2">
              <Label>逾期天数 <span class="text-red-500">*</span></Label>
              <Input v-model="createForm.overdueDays" type="number" placeholder="请输入逾期天数" />
            </div>
            <div class="space-y-2">
              <Label>催收方式 <span class="text-red-500">*</span></Label>
              <Select v-model="createForm.collectionMethod">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="item in COLLECTION_METHODS" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="space-y-2">
            <Label>催收备注</Label>
            <textarea
              v-model="createForm.collectionNote"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入备注"
              :rows="3"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="createDialogVisible = false">取消</Button>
          <Button :loading="submitting" @click="handleSubmitCreate">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="statusDialogVisible">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>更新催收状态</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>催收状态</Label>
            <Select v-model="statusForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in COLLECTION_STATUS" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>备注</Label>
            <textarea
              v-model="statusForm.note"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入备注"
              :rows="3"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="statusDialogVisible = false">取消</Button>
          <Button :loading="submitting" @click="handleSubmitStatus">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, RefreshCw, Plus, Trash2 } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  getRecords,
  getStatistics,
  createRecord,
  updateStatus,
  deleteRecord,
  batchDeleteRecords,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  COLLECTION_METHODS,
  LOAN_TYPES,
  type CollectionRecord,
  type CollectionStatistics,
  type CollectionQueryParams
} from '@/api/finance/collection'

const router = useRouter()

const loading = ref(false)
const statsLoading = ref(false)
const submitting = ref(false)
const recordList = ref<CollectionRecord[]>([])
const statistics = ref<CollectionStatistics>({} as CollectionStatistics)
const selectedIds = ref<number[]>([])

const queryParams = reactive<CollectionQueryParams>({
  status: '',
  method: '',
  userId: undefined,
  merchantId: undefined
})

const createDialogVisible = ref(false)
const statusDialogVisible = ref(false)

const createForm = reactive({
  loanType: '',
  loanId: 0,
  userId: 0,
  merchantId: 0,
  overdueAmount: 0,
  overdueDays: 0,
  collectionMethod: '',
  collectionNote: ''
})

const statusForm = reactive({
  id: 0,
  status: '',
  note: ''
})

const loadStatistics = async () => {
  statsLoading.value = true
  try {
    statistics.value = await getStatistics()
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

const loadRecords = async () => {
  loading.value = true
  try {
    const params: CollectionQueryParams = {}
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.method) params.method = queryParams.method
    if (queryParams.userId) params.userId = queryParams.userId
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId
    
    recordList.value = await getRecords(params)
  } catch (error) {
    console.error('加载催收记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  loadRecords()
}

const handleReset = () => {
  queryParams.status = ''
  queryParams.method = ''
  queryParams.userId = undefined
  queryParams.merchantId = undefined
  loadRecords()
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedIds.value = recordList.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

const handleCreate = () => {
  Object.assign(createForm, {
    loanType: '',
    loanId: 0,
    userId: 0,
    merchantId: 0,
    overdueAmount: 0,
    overdueDays: 0,
    collectionMethod: '',
    collectionNote: ''
  })
  createDialogVisible.value = true
}

const handleSubmitCreate = async () => {
  submitting.value = true
  try {
    await createRecord(createForm as any)
    alert('创建成功')
    createDialogVisible.value = false
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('创建失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleView = (row: CollectionRecord) => {
  router.push(`/admin/finance/collection/detail/${row.id}`)
}

const handleUpdateStatus = (row: CollectionRecord) => {
  statusForm.id = row.id
  statusForm.status = row.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  submitting.value = true
  try {
    await updateStatus(statusForm.id, statusForm.status, statusForm.note)
    alert('状态更新成功')
    statusDialogVisible.value = false
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row: CollectionRecord) => {
  if (!confirm('确定要删除该催收记录吗？')) return
  
  try {
    await deleteRecord(row.id)
    alert('删除成功')
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('删除失败:', error)
  }
}

const handleBatchDelete = async () => {
  if (!confirm(`确定要删除选中的 ${selectedIds.value.length} 条记录吗？`)) return
  
  try {
    await batchDeleteRecords(selectedIds.value)
    alert('批量删除成功')
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('批量删除失败:', error)
  }
}

const formatAmount = (amount: number) => {
  return amount.toFixed(2)
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const getOverdueDaysVariant = (days: number) => {
  if (days <= 30) return 'default'
  if (days <= 60) return 'secondary'
  return 'destructive'
}

onMounted(() => {
  loadStatistics()
  loadRecords()
})
</script>
