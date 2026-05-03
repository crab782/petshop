<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  Search, Plus, Eye, Check, XCircle, Download, Upload, Loader2
} from 'lucide-vue-next'
import dayjs from 'dayjs'

interface ExpenseItem {
  id: number
  type: 'rent' | 'utilities' | 'salary' | 'office' | 'marketing' | 'other'
  name: string
  amount: number
  applicant: string
  applyDate: string
  status: 'pending' | 'approved' | 'rejected' | 'paid'
  department?: string
  notes?: string
  attachments?: string[]
}

interface ExpenseStats {
  total: number
  pending: number
  approved: number
  rejected: number
  paid: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editMode = ref(false)
const currentExpense = ref<ExpenseItem | null>(null)

const searchForm = ref({
  type: '',
  status: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const expenseData = ref<ExpenseItem[]>([])

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'rent', label: '房租' },
  { value: 'utilities', label: '水电费' },
  { value: 'salary', label: '薪资' },
  { value: 'office', label: '办公费' },
  { value: 'marketing', label: '市场推广' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'paid', label: '已支付' }
]

const typeMap: Record<string, string> = {
  rent: '房租',
  utilities: '水电费',
  salary: '薪资',
  office: '办公费',
  marketing: '市场推广',
  other: '其他'
}

const statusMap: Record<string, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已拒绝',
  paid: '已支付'
}

const form = ref({
  type: 'office' as string,
  name: '',
  amount: null as number | null,
  applicant: '',
  department: '',
  applyDate: dayjs().format('YYYY-MM-DD'),
  notes: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    expenseData.value = [
      { id: 1, type: 'rent', name: '店铺租金 -4 月', amount: 5000, applicant: '张三', applyDate: '2026-04-01', status: 'paid', department: '运营部' },
      { id: 2, type: 'utilities', name: '水电费 -4 月', amount: 1200, applicant: '李四', applyDate: '2026-04-05', status: 'paid', department: '运营部' },
      { id: 3, type: 'salary', name: '员工工资 -4 月', amount: 12000, applicant: '王五', applyDate: '2026-04-25', status: 'approved', department: '人事部' },
      { id: 4, type: 'office', name: '办公用品采购', amount: 800, applicant: '赵六', applyDate: '2026-04-26', status: 'pending', department: '行政部' },
      { id: 5, type: 'marketing', name: '美团推广费用', amount: 2000, applicant: '孙七', applyDate: '2026-04-24', status: 'pending', department: '市场部' },
      { id: 6, type: 'other', name: '清洁用品', amount: 350, applicant: '周八', applyDate: '2026-04-23', status: 'rejected', department: '运营部', notes: '需提供详细清单' }
    ]
  } catch (error) {
    toast.error('获取费用数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  toast.success('搜索完成')
}

const handleReset = () => {
  searchForm.value = {
    type: '',
    status: '',
    startDate: '',
    endDate: '',
    keyword: ''
  }
  fetchData()
}

const handleAdd = () => {
  editMode.value = false
  currentExpense.value = null
  form.value = {
    type: 'office',
    name: '',
    amount: null,
    applicant: '',
    department: '',
    applyDate: dayjs().format('YYYY-MM-DD'),
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: ExpenseItem) => {
  editMode.value = true
  currentExpense.value = row
  form.value = {
    type: row.type,
    name: row.name,
    amount: row.amount,
    applicant: row.applicant,
    department: row.department || '',
    applyDate: row.applyDate,
    notes: row.notes || ''
  }
  dialogVisible.value = true
}

const handleViewDetail = (row: ExpenseItem) => {
  currentExpense.value = row
  detailDialogVisible.value = true
}

const handleDelete = async (row: ExpenseItem) => {
  if (confirm('确认删除该费用记录？')) {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('删除成功')
    fetchData()
  }
}

const handleApprove = async (row: ExpenseItem) => {
  if (confirm(`确认通过该费用申请？金额：¥${row.amount.toLocaleString()}`)) {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('审批通过')
    fetchData()
  }
}

const handleReject = async (row: ExpenseItem) => {
  const reason = prompt('请输入拒绝原因')
  if (reason) {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('已拒绝申请')
    fetchData()
  }
}

const handleSubmit = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(editMode.value ? '更新成功' : '申请成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('费用数据已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = expenseData.value
  if (searchForm.value.type && searchForm.value.type !== 'all') {
    data = data.filter(item => item.type === searchForm.value.type)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.keyword) {
    data = data.filter(item => 
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      item.applicant.toLowerCase().includes(searchForm.value.keyword.toLowerCase())
    )
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.applyDate >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.applyDate <= searchForm.value.endDate)
  }
  return data
})

const expenseStats = computed<ExpenseStats>(() => {
  const data = filteredData.value
  return {
    total: data.reduce((sum, item) => sum + item.amount, 0),
    pending: data.filter(item => item.status === 'pending').reduce((sum, item) => sum + item.amount, 0),
    approved: data.filter(item => item.status === 'approved').reduce((sum, item) => sum + item.amount, 0),
    rejected: data.filter(item => item.status === 'rejected').reduce((sum, item) => sum + item.amount, 0),
    paid: data.filter(item => item.status === 'paid').reduce((sum, item) => sum + item.amount, 0)
  }
})

const typeBadgeVariant = (type: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    rent: 'default',
    utilities: 'secondary',
    salary: 'default',
    office: 'outline',
    marketing: 'destructive',
    other: 'outline'
  }
  return map[type] || 'outline'
}

const statusBadgeVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'default',
    approved: 'secondary',
    rejected: 'destructive',
    paid: 'outline'
  }
  return map[status] || 'outline'
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="space-y-4">
    <Card class="rounded-xl">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle class="text-xl font-semibold">费用管理</CardTitle>
        <div class="flex gap-2">
          <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出
          </Button>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            费用申请
          </Button>
        </div>
      </CardHeader>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>关键字</Label>
            <Input v-model="searchForm.keyword" placeholder="费用名称/申请人" class="w-[200px]" />
          </div>
          <div class="space-y-2">
            <Label>费用类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>开始日期</Label>
            <Input type="date" v-model="searchForm.startDate" class="w-[150px]" />
          </div>
          <div class="space-y-2">
            <Label>结束日期</Label>
            <Input type="date" v-model="searchForm.endDate" class="w-[150px]" />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <XCircle class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">费用总额</div>
          <div class="text-xl font-semibold">¥{{ expenseStats.total.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">待审批</div>
          <div class="text-xl font-semibold text-amber-500">¥{{ expenseStats.pending.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">已通过</div>
          <div class="text-xl font-semibold text-green-500">¥{{ expenseStats.approved.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">已拒绝</div>
          <div class="text-xl font-semibold text-red-500">¥{{ expenseStats.rejected.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">已支付</div>
          <div class="text-xl font-semibold text-blue-500">¥{{ expenseStats.paid.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
    </div>

    <Card class="rounded-xl">
      <CardHeader>
        <CardTitle class="text-base font-semibold">费用列表</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">申请日期</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">费用类型</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">费用名称</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">申请人</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">部门</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">金额</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">状态</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="text-center py-8">
                  <Loader2 class="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </td>
              </tr>
              <tr v-else-if="!filteredData.length">
                <td colspan="8" class="text-center py-8 text-muted-foreground">暂无费用记录</td>
              </tr>
              <tr v-else v-for="row in filteredData" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="py-3 px-4">{{ row.applyDate }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="typeBadgeVariant(row.type)" class="text-xs">
                    {{ typeMap[row.type] }}
                  </Badge>
                </td>
                <td class="py-3 px-4">{{ row.name }}</td>
                <td class="py-3 px-4">{{ row.applicant }}</td>
                <td class="py-3 px-4">{{ row.department || '-' }}</td>
                <td class="py-3 px-4 text-right font-medium">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="statusBadgeVariant(row.status)" class="text-xs">
                    {{ statusMap[row.status] }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button v-if="row.status === 'pending'" variant="ghost" size="sm" class="text-green-600" @click="handleApprove(row)">
                      <Check class="w-4 h-4 mr-1" />
                      通过
                    </Button>
                    <Button v-if="row.status === 'pending'" variant="ghost" size="sm" class="text-red-500" @click="handleReject(row)">
                      <XCircle class="w-4 h-4 mr-1" />
                      拒绝
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>费用详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentExpense" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <Label class="text-muted-foreground">费用名称</Label>
              <div>{{ currentExpense.name }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">费用类型</Label>
              <Badge :variant="typeBadgeVariant(currentExpense.type)" class="text-xs">
                {{ typeMap[currentExpense.type] }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">金额</Label>
              <div>¥{{ currentExpense.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">申请人</Label>
              <div>{{ currentExpense.applicant }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">申请日期</Label>
              <div>{{ currentExpense.applyDate }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">部门</Label>
              <div>{{ currentExpense.department || '-' }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">状态</Label>
              <Badge :variant="statusBadgeVariant(currentExpense.status)">
                {{ statusMap[currentExpense.status] }}
              </Badge>
            </div>
            <div class="space-y-1">
              <Label class="text-muted-foreground">备注</Label>
              <div>{{ currentExpense.notes || '-' }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ editMode ? '编辑费用' : '费用申请' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>费用类型 <span class="text-red-500">*</span></Label>
            <Select v-model="form.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择费用类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rent">房租</SelectItem>
                <SelectItem value="utilities">水电费</SelectItem>
                <SelectItem value="salary">薪资</SelectItem>
                <SelectItem value="office">办公费</SelectItem>
                <SelectItem value="marketing">市场推广</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>费用名称 <span class="text-red-500">*</span></Label>
            <Input v-model="form.name" placeholder="请输入费用名称" />
          </div>
          <div class="space-y-2">
            <Label>金额 <span class="text-red-500">*</span></Label>
            <Input type="number" v-model.number="form.amount" placeholder="请输入金额" step="100" />
          </div>
          <div class="space-y-2">
            <Label>申请人 <span class="text-red-500">*</span></Label>
            <Input v-model="form.applicant" placeholder="请输入申请人" />
          </div>
          <div class="space-y-2">
            <Label>部门</Label>
            <Input v-model="form.department" placeholder="请输入所属部门" />
          </div>
          <div class="space-y-2">
            <Label>申请日期 <span class="text-red-500">*</span></Label>
            <Input type="date" v-model="form.applyDate" />
          </div>
          <div class="space-y-2">
            <Label>附件</Label>
            <div class="border-2 border-dashed rounded-lg p-4 text-center">
              <Button variant="outline" size="sm">
                <Upload class="w-4 h-4 mr-2" />
                上传附件
              </Button>
              <p class="text-xs text-muted-foreground mt-2">支持 jpg/png/pdf 文件，不超过 5MB</p>
            </div>
          </div>
          <div class="space-y-2">
            <Label>备注</Label>
            <Textarea v-model="form.notes" :rows="3" placeholder="请输入备注信息" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">
            {{ editMode ? '更新' : '提交申请' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
