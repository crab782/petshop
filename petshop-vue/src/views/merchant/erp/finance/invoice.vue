<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  Search, Plus, Eye, Edit, Trash2, Download, Upload, XCircle, Loader2
} from 'lucide-vue-next'
import dayjs from 'dayjs'

interface InvoiceItem {
  id: number
  invoiceNo: string
  type: 'input' | 'output'
  category: 'special' | 'normal' | 'electronic'
  amount: number
  taxAmount: number
  totalAmount: number
  supplier?: string
  customer?: string
  issueDate: string
  status: 'unissued' | 'issued' | 'certified'
  notes?: string
}

interface InvoiceStats {
  totalInput: number
  totalOutput: number
  totalTax: number
  unissuedCount: number
  issuedCount: number
  certifiedCount: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentInvoice = ref<InvoiceItem | null>(null)

const searchForm = ref({
  type: '',
  status: '',
  category: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const invoiceData = ref<InvoiceItem[]>([])

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'input', label: '进项发票' },
  { value: 'output', label: '销项发票' }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'unissued', label: '未开具' },
  { value: 'issued', label: '已开具' },
  { value: 'certified', label: '已认证' }
]

const categoryOptions = [
  { value: 'all', label: '全部类别' },
  { value: 'special', label: '增值税专用发票' },
  { value: 'normal', label: '增值税普通发票' },
  { value: 'electronic', label: '电子发票' }
]

const typeMap: Record<string, string> = {
  input: '进项发票',
  output: '销项发票'
}

const statusMap: Record<string, string> = {
  unissued: '未开具',
  issued: '已开具',
  certified: '已认证'
}

const categoryMap: Record<string, string> = {
  special: '增值税专用发票',
  normal: '增值税普通发票',
  electronic: '电子发票'
}

const form = ref({
  invoiceNo: '',
  type: 'input' as string,
  category: 'normal' as string,
  amount: null as number | null,
  taxRate: 0.13,
  supplier: '',
  customer: '',
  issueDate: dayjs().format('YYYY-MM-DD'),
  notes: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    invoiceData.value = [
      { id: 1, invoiceNo: '3100174130', type: 'input', category: 'special', amount: 15000, taxAmount: 1950, totalAmount: 16950, supplier: '上海 XX 供应商', issueDate: '2026-04-20', status: 'certified' },
      { id: 2, invoiceNo: '3100174131', type: 'input', category: 'normal', amount: 5000, taxAmount: 150, totalAmount: 5150, supplier: '北京 XX 公司', issueDate: '2026-04-18', status: 'issued' },
      { id: 3, invoiceNo: '3100174132', type: 'output', category: 'special', amount: 28000, taxAmount: 3640, totalAmount: 31640, customer: '深圳 XX 客户', issueDate: '2026-04-25', status: 'issued' },
      { id: 4, invoiceNo: '3100174133', type: 'output', category: 'electronic', amount: 12000, taxAmount: 360, totalAmount: 12360, customer: '广州 XX 客户', issueDate: '2026-04-26', status: 'unissued' },
      { id: 5, invoiceNo: '3100174134', type: 'input', category: 'special', amount: 8500, taxAmount: 1105, totalAmount: 9605, supplier: '杭州 XX 供应商', issueDate: '2026-04-15', status: 'certified' },
      { id: 6, invoiceNo: '3100174135', type: 'output', category: 'normal', amount: 6800, taxAmount: 204, totalAmount: 7004, customer: '成都 XX 客户', issueDate: '2026-04-22', status: 'issued' }
    ]
  } catch (error) {
    toast.error('获取发票数据失败')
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
    category: '',
    startDate: '',
    endDate: '',
    keyword: ''
  }
  fetchData()
}

const handleAdd = () => {
  editMode.value = false
  currentInvoice.value = null
  form.value = {
    invoiceNo: '',
    type: 'input',
    category: 'normal',
    amount: null,
    taxRate: 0.13,
    supplier: '',
    customer: '',
    issueDate: dayjs().format('YYYY-MM-DD'),
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: InvoiceItem) => {
  editMode.value = true
  currentInvoice.value = row
  form.value = {
    invoiceNo: row.invoiceNo,
    type: row.type,
    category: row.category,
    amount: row.amount,
    taxRate: row.amount > 0 ? row.taxAmount / row.amount : 0.13,
    supplier: row.supplier || '',
    customer: row.customer || '',
    issueDate: row.issueDate,
    notes: row.notes || ''
  }
  dialogVisible.value = true
}

const handleDelete = async (row: InvoiceItem) => {
  if (confirm('确认删除该发票记录？')) {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('删除成功')
    fetchData()
  }
}

const handleSubmit = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(editMode.value ? '更新成功' : '录入成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('发票数据已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = invoiceData.value
  if (searchForm.value.type && searchForm.value.type !== 'all') {
    data = data.filter(item => item.type === searchForm.value.type)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.category && searchForm.value.category !== 'all') {
    data = data.filter(item => item.category === searchForm.value.category)
  }
  if (searchForm.value.keyword) {
    data = data.filter(item => 
      item.invoiceNo.includes(searchForm.value.keyword) ||
      (item.supplier && item.supplier.includes(searchForm.value.keyword)) ||
      (item.customer && item.customer.includes(searchForm.value.keyword))
    )
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.issueDate >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.issueDate <= searchForm.value.endDate)
  }
  return data
})

const invoiceStats = computed<InvoiceStats>(() => {
  const data = filteredData.value
  const inputInvoices = data.filter(item => item.type === 'input')
  const outputInvoices = data.filter(item => item.type === 'output')
  
  return {
    totalInput: inputInvoices.reduce((sum, item) => sum + item.totalAmount, 0),
    totalOutput: outputInvoices.reduce((sum, item) => sum + item.totalAmount, 0),
    totalTax: data.reduce((sum, item) => sum + item.taxAmount, 0),
    unissuedCount: data.filter(item => item.status === 'unissued').length,
    issuedCount: data.filter(item => item.status === 'issued').length,
    certifiedCount: data.filter(item => item.status === 'certified').length
  }
})

const typeBadgeVariant = (type: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    input: 'default',
    output: 'secondary'
  }
  return map[type] || 'default'
}

const statusBadgeVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    unissued: 'outline',
    issued: 'default',
    certified: 'secondary'
  }
  return map[status] || 'default'
}

const categoryBadgeVariant = (category: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    special: 'destructive',
    normal: 'default',
    electronic: 'secondary'
  }
  return map[category] || 'default'
}

const taxAmount = computed(() => {
  if (!form.value.amount) return 0
  return (form.value.amount * form.value.taxRate).toFixed(2)
})

const totalAmount = computed(() => {
  if (!form.value.amount) return 0
  return (form.value.amount + parseFloat(taxAmount.value)).toFixed(2)
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="space-y-4">
    <Card class="rounded-xl">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle class="text-xl font-semibold">发票管理</CardTitle>
        <div class="flex gap-2">
          <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出
          </Button>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            录入发票
          </Button>
        </div>
      </CardHeader>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>关键字</Label>
            <Input v-model="searchForm.keyword" placeholder="发票号/单位" class="w-[200px]" />
          </div>
          <div class="space-y-2">
            <Label>发票类型</Label>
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
            <Label>类别</Label>
            <Select v-model="searchForm.category">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="全部类别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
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

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">进项发票总额</div>
          <div class="text-xl font-semibold text-blue-500">¥{{ invoiceStats.totalInput.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">销项发票总额</div>
          <div class="text-xl font-semibold text-green-500">¥{{ invoiceStats.totalOutput.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">税额合计</div>
          <div class="text-xl font-semibold text-amber-500">¥{{ invoiceStats.totalTax.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">发票数量</div>
          <div class="flex gap-2 justify-center flex-wrap">
            <Badge variant="outline">未开具 {{ invoiceStats.unissuedCount }}</Badge>
            <Badge variant="default">已开具 {{ invoiceStats.issuedCount }}</Badge>
            <Badge variant="secondary">已认证 {{ invoiceStats.certifiedCount }}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="rounded-xl">
      <CardHeader>
        <CardTitle class="text-base font-semibold">发票列表</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">发票号码</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">类型</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">类别</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">供应商/客户</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">金额</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">税额</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">价税合计</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">开票日期</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">状态</th>
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="10" class="text-center py-8">
                  <Loader2 class="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </td>
              </tr>
              <tr v-else-if="!filteredData.length">
                <td colspan="10" class="text-center py-8 text-muted-foreground">暂无发票记录</td>
              </tr>
              <tr v-else v-for="row in filteredData" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="py-3 px-4">{{ row.invoiceNo }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="typeBadgeVariant(row.type)" class="text-xs">
                    {{ typeMap[row.type] }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <Badge :variant="categoryBadgeVariant(row.category)" class="text-xs">
                    {{ categoryMap[row.category] }}
                  </Badge>
                </td>
                <td class="py-3 px-4">{{ row.supplier || row.customer || '-' }}</td>
                <td class="py-3 px-4 text-right font-medium">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4 text-right font-medium text-amber-500">¥{{ row.taxAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4 text-right font-medium text-green-500">¥{{ row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                <td class="py-3 px-4">{{ row.issueDate }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="statusBadgeVariant(row.status)" class="text-xs">
                    {{ statusMap[row.status] }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" @click="handleEdit(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button variant="ghost" size="sm" class="text-red-500 hover:text-red-600" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ editMode ? '编辑发票' : '录入发票' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>发票类型 <span class="text-red-500">*</span></Label>
              <RadioGroup v-model="form.type" class="flex gap-4">
                <div class="flex items-center space-x-2">
                  <RadioGroupItem value="input" id="input" />
                  <Label for="input">进项发票</Label>
                </div>
                <div class="flex items-center space-x-2">
                  <RadioGroupItem value="output" id="output" />
                  <Label for="output">销项发票</Label>
                </div>
              </RadioGroup>
            </div>
            <div class="space-y-2">
              <Label>发票类别 <span class="text-red-500">*</span></Label>
              <Select v-model="form.category">
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="special">增值税专用发票</SelectItem>
                  <SelectItem value="normal">增值税普通发票</SelectItem>
                  <SelectItem value="electronic">电子发票</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>发票号码 <span class="text-red-500">*</span></Label>
            <Input v-model="form.invoiceNo" placeholder="请输入发票号码" />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>金额 <span class="text-red-500">*</span></Label>
              <Input type="number" v-model.number="form.amount" placeholder="请输入金额" step="100" />
            </div>
            <div class="space-y-2">
              <Label>税率</Label>
              <Select v-model="form.taxRate">
                <SelectTrigger>
                  <SelectValue placeholder="请选择税率" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem :value="0.13">13%</SelectItem>
                  <SelectItem :value="0.09">9%</SelectItem>
                  <SelectItem :value="0.06">6%</SelectItem>
                  <SelectItem :value="0.03">3%</SelectItem>
                  <SelectItem :value="0.01">1%</SelectItem>
                  <SelectItem :value="0">0%</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>税额</Label>
              <Input :model-value="taxAmount" disabled class="bg-muted" />
            </div>
            <div class="space-y-2">
              <Label>价税合计</Label>
              <Input :model-value="totalAmount" disabled class="bg-muted" />
            </div>
          </div>
          
          <div v-if="form.type === 'input'" class="space-y-2">
            <Label>供应商</Label>
            <Input v-model="form.supplier" placeholder="请输入供应商名称" />
          </div>
          
          <div v-if="form.type === 'output'" class="space-y-2">
            <Label>客户</Label>
            <Input v-model="form.customer" placeholder="请输入客户名称" />
          </div>
          
          <div class="space-y-2">
            <Label>开票日期 <span class="text-red-500">*</span></Label>
            <Input type="date" v-model="form.issueDate" />
          </div>
          
          <div class="space-y-2">
            <Label>附件</Label>
            <div class="border-2 border-dashed rounded-lg p-4 text-center">
              <Button variant="outline" size="sm">
                <Upload class="w-4 h-4 mr-2" />
                上传发票附件
              </Button>
              <p class="text-xs text-muted-foreground mt-2">支持 jpg/png/pdf 文件，不超过 5MB</p>
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>备注</Label>
            <Textarea v-model="form.notes" :rows="2" placeholder="请输入备注信息" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">
            {{ editMode ? '更新' : '确认录入' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
