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
  Search, Plus, Edit, Trash2, PieChart, TrendingUp, Download, XCircle, Loader2
} from 'lucide-vue-next'
import dayjs from 'dayjs'

interface CostItem {
  id: number
  type: 'purchase' | 'operation' | 'labor' | 'other'
  name: string
  amount: number
  date: string
  relatedBusiness?: string
  status: 'active' | 'inactive'
  notes?: string
}

interface CostTrend {
  month: string
  amount: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentCost = ref<CostItem | null>(null)

const searchForm = ref({
  type: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const costData = ref<CostItem[]>([])
const costTrendData = ref<CostTrend[]>([])

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'purchase', label: '采购成本' },
  { value: 'operation', label: '运营成本' },
  { value: 'labor', label: '人力成本' },
  { value: 'other', label: '其他成本' }
]

const costTypeMap: Record<string, string> = {
  purchase: '采购成本',
  operation: '运营成本',
  labor: '人力成本',
  other: '其他成本'
}

const typeBadgeVariant = (type: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    purchase: 'default',
    operation: 'secondary',
    labor: 'default',
    other: 'outline'
  }
  return map[type] || 'outline'
}

const form = ref({
  type: 'purchase' as string,
  name: '',
  amount: null as number | null,
  date: dayjs().format('YYYY-MM-DD'),
  relatedBusiness: '',
  notes: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    costData.value = [
      { id: 1, type: 'purchase', name: '宠物食品采购', amount: 15000, date: '2026-04-20', relatedBusiness: '商品采购', status: 'active' },
      { id: 2, type: 'purchase', name: '医疗用品采购', amount: 8500, date: '2026-04-18', relatedBusiness: '服务采购', status: 'active' },
      { id: 3, type: 'operation', name: '店铺租金', amount: 5000, date: '2026-04-01', relatedBusiness: '运营成本', status: 'active' },
      { id: 4, type: 'operation', name: '水电费', amount: 1200, date: '2026-04-05', relatedBusiness: '公用事业', status: 'active' },
      { id: 5, type: 'labor', name: '员工工资', amount: 12000, date: '2026-04-25', relatedBusiness: '人力支出', status: 'active' },
      { id: 6, type: 'labor', name: '社保公积金', amount: 3500, date: '2026-04-25', relatedBusiness: '人力支出', status: 'active' },
      { id: 7, type: 'other', name: '办公用品', amount: 800, date: '2026-04-15', relatedBusiness: '日常办公', status: 'active' },
      { id: 8, type: 'other', name: '推广费用', amount: 2000, date: '2026-04-10', relatedBusiness: '市场营销', status: 'active' }
    ]
    
    costTrendData.value = [
      { month: '1 月', amount: 42000 },
      { month: '2 月', amount: 38500 },
      { month: '3 月', amount: 41000 },
      { month: '4 月', amount: 39800 },
      { month: '5 月', amount: 43200 },
      { month: '6 月', amount: 44500 },
      { month: '7 月', amount: 46000 },
      { month: '8 月', amount: 45800 },
      { month: '9 月', amount: 47200 },
      { month: '10 月', amount: 48500 },
      { month: '11 月', amount: 46800 },
      { month: '12 月', amount: 49200 }
    ]
  } catch (error) {
    toast.error('获取成本数据失败')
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
    startDate: '',
    endDate: '',
    keyword: ''
  }
  fetchData()
}

const handleAdd = () => {
  editMode.value = false
  currentCost.value = null
  form.value = {
    type: 'purchase',
    name: '',
    amount: null,
    date: dayjs().format('YYYY-MM-DD'),
    relatedBusiness: '',
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: CostItem) => {
  editMode.value = true
  currentCost.value = row
  form.value = {
    type: row.type,
    name: row.name,
    amount: row.amount,
    date: row.date,
    relatedBusiness: row.relatedBusiness || '',
    notes: row.notes || ''
  }
  dialogVisible.value = true
}

const handleDelete = async (row: CostItem) => {
  await new Promise(resolve => setTimeout(resolve, 300))
  toast.success('删除成功')
  fetchData()
}

const handleSubmit = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(editMode.value ? '更新成功' : '添加成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('成本数据已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = costData.value
  if (searchForm.value.type && searchForm.value.type !== 'all') {
    data = data.filter(item => item.type === searchForm.value.type)
  }
  if (searchForm.value.keyword) {
    data = data.filter(item => 
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      (item.relatedBusiness && item.relatedBusiness.toLowerCase().includes(searchForm.value.keyword.toLowerCase()))
    )
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.date >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.date <= searchForm.value.endDate)
  }
  return data
})

const costStats = computed(() => {
  const data = filteredData.value
  const total = data.reduce((sum, item) => sum + item.amount, 0)
  const purchase = data.filter(item => item.type === 'purchase').reduce((sum, item) => sum + item.amount, 0)
  const operation = data.filter(item => item.type === 'operation').reduce((sum, item) => sum + item.amount, 0)
  const labor = data.filter(item => item.type === 'labor').reduce((sum, item) => sum + item.amount, 0)
  const other = data.filter(item => item.type === 'other').reduce((sum, item) => sum + item.amount, 0)
  
  return {
    total,
    purchase,
    operation,
    labor,
    other,
    purchasePercent: total > 0 ? Math.round((purchase / total) * 100) : 0,
    operationPercent: total > 0 ? Math.round((operation / total) * 100) : 0,
    laborPercent: total > 0 ? Math.round((labor / total) * 100) : 0,
    otherPercent: total > 0 ? Math.round((other / total) * 100) : 0
  }
})

const maxCost = computed(() => {
  if (costTrendData.value.length === 0) return 1
  return Math.max(...costTrendData.value.map(item => item.amount))
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="space-y-4">
    <Card class="rounded-xl">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle class="text-xl font-semibold">成本核算</CardTitle>
        <div class="flex gap-2">
          <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出
          </Button>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            录入成本
          </Button>
        </div>
      </CardHeader>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>关键字</Label>
            <Input v-model="searchForm.keyword" placeholder="成本名称/关联业务" class="w-[200px]" />
          </div>
          <div class="space-y-2">
            <Label>成本类型</Label>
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
          <div class="text-sm text-muted-foreground mb-3">总成本</div>
          <div class="text-xl font-semibold text-red-500">¥{{ costStats.total.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">采购成本</div>
          <div class="text-xl font-semibold text-blue-500 mb-2">¥{{ costStats.purchase.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="h-1.5 bg-muted rounded-full overflow-hidden">
            <div class="h-full bg-blue-500 rounded-full" :style="{ width: `${costStats.purchasePercent}%` }"></div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">运营成本</div>
          <div class="text-xl font-semibold text-green-500 mb-2">¥{{ costStats.operation.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="h-1.5 bg-muted rounded-full overflow-hidden">
            <div class="h-full bg-green-500 rounded-full" :style="{ width: `${costStats.operationPercent}%` }"></div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-muted-foreground mb-3">人力成本</div>
          <div class="text-xl font-semibold text-amber-500 mb-2">¥{{ costStats.labor.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="h-1.5 bg-muted rounded-full overflow-hidden">
            <div class="h-full bg-amber-500 rounded-full" :style="{ width: `${costStats.laborPercent}%` }"></div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card class="rounded-xl lg:col-span-2">
        <CardHeader>
          <CardTitle class="text-base font-semibold">成本列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-3 px-4 font-medium text-muted-foreground">发生日期</th>
                  <th class="text-left py-3 px-4 font-medium text-muted-foreground">成本类型</th>
                  <th class="text-left py-3 px-4 font-medium text-muted-foreground">成本名称</th>
                  <th class="text-left py-3 px-4 font-medium text-muted-foreground">关联业务</th>
                  <th class="text-right py-3 px-4 font-medium text-muted-foreground">金额</th>
                  <th class="text-left py-3 px-4 font-medium text-muted-foreground">状态</th>
                  <th class="text-left py-3 px-4 font-medium text-muted-foreground">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="7" class="text-center py-8">
                    <Loader2 class="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                  </td>
                </tr>
                <tr v-else-if="!filteredData.length">
                  <td colspan="7" class="text-center py-8 text-muted-foreground">暂无成本记录</td>
                </tr>
                <tr v-else v-for="row in filteredData" :key="row.id" class="border-b hover:bg-muted/50">
                  <td class="py-3 px-4">{{ row.date }}</td>
                  <td class="py-3 px-4">
                    <Badge :variant="typeBadgeVariant(row.type)" class="text-xs">
                      {{ costTypeMap[row.type] }}
                    </Badge>
                  </td>
                  <td class="py-3 px-4">{{ row.name }}</td>
                  <td class="py-3 px-4">{{ row.relatedBusiness || '-' }}</td>
                  <td class="py-3 px-4 text-right font-medium">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</td>
                  <td class="py-3 px-4">
                    <Badge :variant="row.status === 'active' ? 'secondary' : 'outline'" class="text-xs">
                      {{ row.status === 'active' ? '启用' : '禁用' }}
                    </Badge>
                  </td>
                  <td class="py-3 px-4">
                    <div class="flex gap-1">
                      <Button variant="ghost" size="sm" @click="handleEdit(row)">
                        <Edit class="w-4 h-4 mr-1" />
                        编辑
                      </Button>
                      <Button variant="ghost" size="sm" class="text-red-500" @click="handleDelete(row)">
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

      <div class="space-y-4">
        <Card class="rounded-xl">
          <CardHeader>
            <CardTitle class="text-base font-semibold flex items-center gap-2">
              <TrendingUp class="w-5 h-5 text-blue-500" />
              成本趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div v-if="costTrendData.length > 0" class="space-y-2">
              <div class="flex items-end justify-around h-48 pt-4">
                <div v-for="(item, index) in costTrendData" :key="index" class="flex flex-col items-center flex-1 max-w-[50px]">
                  <div 
                    class="w-6 rounded-t bg-gradient-to-t from-red-500 to-red-400 transition-all hover:opacity-80"
                    :style="{ height: `${(item.amount / maxCost) * 150}px`, minHeight: '4px' }"
                    :title="`¥${item.amount.toLocaleString()}`"
                  ></div>
                  <div class="text-xs text-muted-foreground mt-2">{{ item.month }}</div>
                  <div class="text-xs font-medium">¥{{ (item.amount / 1000).toFixed(0) }}k</div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-8 text-muted-foreground">暂无趋势数据</div>
          </CardContent>
        </Card>

        <Card class="rounded-xl">
          <CardHeader>
            <CardTitle class="text-base font-semibold flex items-center gap-2">
              <PieChart class="w-5 h-5 text-blue-500" />
              成本结构
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-5">
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                  <span class="text-sm">采购成本</span>
                </div>
                <div class="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div class="absolute h-full bg-blue-500 rounded-full" :style="{ width: `${costStats.purchasePercent}%` }"></div>
                </div>
                <div class="text-right text-sm font-medium">¥{{ costStats.purchase.toLocaleString() }}</div>
              </div>
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                  <span class="text-sm">运营成本</span>
                </div>
                <div class="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div class="absolute h-full bg-green-500 rounded-full" :style="{ width: `${costStats.operationPercent}%` }"></div>
                </div>
                <div class="text-right text-sm font-medium">¥{{ costStats.operation.toLocaleString() }}</div>
              </div>
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                  <span class="text-sm">人力成本</span>
                </div>
                <div class="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div class="absolute h-full bg-amber-500 rounded-full" :style="{ width: `${costStats.laborPercent}%` }"></div>
                </div>
                <div class="text-right text-sm font-medium">¥{{ costStats.labor.toLocaleString() }}</div>
              </div>
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full bg-gray-400"></div>
                  <span class="text-sm">其他成本</span>
                </div>
                <div class="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div class="absolute h-full bg-gray-400 rounded-full" :style="{ width: `${costStats.otherPercent}%` }"></div>
                </div>
                <div class="text-right text-sm font-medium">¥{{ costStats.other.toLocaleString() }}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ editMode ? '编辑成本' : '录入成本' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>成本类型 <span class="text-red-500">*</span></Label>
            <Select v-model="form.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择成本类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">采购成本</SelectItem>
                <SelectItem value="operation">运营成本</SelectItem>
                <SelectItem value="labor">人力成本</SelectItem>
                <SelectItem value="other">其他成本</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>成本名称 <span class="text-red-500">*</span></Label>
            <Input v-model="form.name" placeholder="请输入成本名称" />
          </div>
          <div class="space-y-2">
            <Label>金额 <span class="text-red-500">*</span></Label>
            <Input type="number" v-model.number="form.amount" placeholder="请输入金额" step="100" />
          </div>
          <div class="space-y-2">
            <Label>发生日期 <span class="text-red-500">*</span></Label>
            <Input type="date" v-model="form.date" />
          </div>
          <div class="space-y-2">
            <Label>关联业务</Label>
            <Input v-model="form.relatedBusiness" placeholder="请输入关联业务" />
          </div>
          <div class="space-y-2">
            <Label>备注</Label>
            <Textarea v-model="form.notes" :rows="3" placeholder="请输入备注信息" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">
            {{ editMode ? '更新' : '确认' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
