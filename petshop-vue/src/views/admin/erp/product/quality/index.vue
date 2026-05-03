<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>商品管理</span>
      <span>/</span>
      <span class="text-foreground">商品质量</span>
    </div>

    <Card class="mb-4">
      <div class="flex flex-wrap gap-4 p-4">
        <div class="flex items-center gap-2">
          <Input v-model="searchKeyword" placeholder="搜索商品名称" class="w-64" @keyup.enter="handleSearch" />
        </div>
        <Select v-model="qualityTypeFilter">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="质量类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="opt in qualityTypeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
          </SelectContent>
        </Select>
        <Select v-model="qualityLevelFilter">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="质量等级" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="opt in qualityLevelOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
          </SelectContent>
        </Select>
        <Select v-model="statusFilter">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">待处理</SelectItem>
            <SelectItem value="investigating">调查中</SelectItem>
            <SelectItem value="resolved">已解决</SelectItem>
            <SelectItem value="closed">已关闭</SelectItem>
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
    </Card>

    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">商品质量列表</span>
          <Button @click="fetchProductQualityList" :disabled="loading">刷新列表</Button>
        </div>
      </template>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 w-12 border-b">
                <input type="checkbox" class="rounded border-gray-300" @change="handleSelectAll" />
              </th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">ID</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商家</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">质量类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">质量等级</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">问题描述</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">最后质检日期</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                <div class="flex items-center justify-center">
                  <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  加载中...
                </div>
              </td>
            </tr>
            <tr v-else-if="products.length === 0">
              <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">暂无商品质量记录</td>
            </tr>
            <tr v-else v-for="row in products" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 border-b">
                <input type="checkbox" v-model="selectedRows" :value="row" class="rounded border-gray-300" />
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.id }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productName }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.merchantName }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge variant="outline">{{ getQualityTypeText(row.qualityType) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="getQualityLevelVariant(row.qualityLevel)">{{ getQualityLevelText(row.qualityLevel) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <Badge :variant="getStatusVariant(row.status)">{{ getStatusText(row.status) }}</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b truncate max-w-xs">{{ row.description }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.lastInspectionTime }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button size="sm" @click="handleInspect(row)">
                    <Eye class="w-4 h-4 mr-1" />
                    质检记录
                  </Button>
                  <Button size="sm" variant="destructive" @click="handleRecordIssue(row)">
                    <AlertTriangle class="w-4 h-4 mr-1" />
                    质量问题
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">共 {{ total }} 条记录</div>
        <div class="flex items-center gap-2">
          <select v-model="pageSize" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchProductQualityList">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="currentPage--; fetchProductQualityList()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="currentPage * pageSize >= total" @click="currentPage++; fetchProductQualityList()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="inspectionDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>商品质检</DialogTitle>
        </DialogHeader>
        <div v-if="selectedProduct" class="space-y-4">
          <div class="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品 ID</label>
              <p class="text-sm font-medium">{{ selectedProduct.productId }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品名称</label>
              <p class="text-sm font-medium">{{ selectedProduct.productName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <p class="text-sm font-medium">{{ selectedProduct.merchantName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">当前状态</label>
              <p>
                <Badge :variant="getStatusVariant(selectedProduct.status)">{{ getStatusText(selectedProduct.status) }}</Badge>
              </p>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">质检结果 <span class="text-red-500">*</span></label>
            <textarea v-model="inspectionForm.inspectionResult" rows="3" placeholder="请输入质检结果" maxlength="500" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">质检备注</label>
            <textarea v-model="inspectionForm.inspectionNotes" rows="2" placeholder="请输入质检备注（选填）" maxlength="200" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="inspectionDialogVisible = false">取消</Button>
          <Button @click="handleInspectSubmit" :disabled="formLoading">
            <CheckCircle class="w-4 h-4 mr-2" />
            提交质检
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="issueDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>记录质量问题</DialogTitle>
        </DialogHeader>
        <div v-if="selectedProduct" class="space-y-4">
          <div class="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品 ID</label>
              <p class="text-sm font-medium">{{ selectedProduct.productId }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商品名称</label>
              <p class="text-sm font-medium">{{ selectedProduct.productName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">商家</label>
              <p class="text-sm font-medium">{{ selectedProduct.merchantName }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">当前质量等级</label>
              <p>
                <Badge :variant="getQualityLevelVariant(selectedProduct.qualityLevel)">{{ getQualityLevelText(selectedProduct.qualityLevel) }}</Badge>
              </p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium">质量类型 <span class="text-red-500">*</span></label>
              <Select v-model="issueForm.qualityType">
                <SelectTrigger>
                  <SelectValue placeholder="请选择质量类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in qualityTypeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">质量等级 <span class="text-red-500">*</span></label>
              <Select v-model="issueForm.qualityLevel">
                <SelectTrigger>
                  <SelectValue placeholder="请选择质量等级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in qualityLevelOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">问题描述 <span class="text-red-500">*</span></label>
            <textarea v-model="issueForm.description" rows="3" placeholder="请详细描述质量问题" maxlength="500" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium">受影响批次</label>
              <Input v-model="issueForm.affectedBatch" placeholder="请输入受影响的生产批次（选填）" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">受影响数量</label>
              <Input type="number" v-model="issueForm.affectedQuantity" placeholder="请输入受影响的数量" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="issueDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="handleIssueSubmit" :disabled="formLoading">
            <AlertTriangle class="w-4 h-4 mr-2" />
            提交记录
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, CheckCircle } from 'lucide-vue-next'
import {
  getProductQualityList,
  inspectProduct,
  recordQualityIssue,
  type ProductQuality
} from '@/api/erp/product-quality'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const loading = ref(false)
const products = ref<ProductQuality[]>([])
const inspectionDialogVisible = ref(false)
const issueDialogVisible = ref(false)
const selectedProduct = ref<ProductQuality | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductQuality[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const qualityTypeFilter = ref('')
const qualityLevelFilter = ref('')
const statusFilter = ref('')

const inspectionForm = ref({
  productId: 0,
  inspectionResult: '',
  inspectionNotes: ''
})

const issueForm = ref({
  productId: 0,
  qualityType: 'complaint' as 'complaint' | 'return' | 'defect' | 'recall' | 'inspection',
  qualityLevel: 'minor' as 'minor' | 'moderate' | 'serious' | 'critical',
  description: '',
  evidence: [] as string[],
  affectedBatch: '',
  affectedQuantity: 0
})

const qualityTypeOptions = [
  { label: '客诉', value: 'complaint' },
  { label: '退货', value: 'return' },
  { label: '瑕疵', value: 'defect' },
  { label: '召回', value: 'recall' },
  { label: '质检', value: 'inspection' }
]

const qualityLevelOptions = [
  { label: '轻微', value: 'minor' },
  { label: '中等', value: 'moderate' },
  { label: '严重', value: 'serious' },
  { label: '危急', value: 'critical' }
]

const fetchProductQualityList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (qualityTypeFilter.value) params.qualityType = qualityTypeFilter.value
    if (qualityLevelFilter.value) params.qualityLevel = qualityLevelFilter.value
    if (statusFilter.value) params.status = statusFilter.value
    
    const res = await getProductQualityList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取商品质量列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductQualityList()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualityTypeFilter.value = ''
  qualityLevelFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchProductQualityList()
}

const handleSelectAll = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...products.value]
  } else {
    selectedRows.value = []
  }
}

const handleInspect = (row: ProductQuality) => {
  selectedProduct.value = row
  inspectionForm.value = {
    productId: row.productId,
    inspectionResult: '',
    inspectionNotes: ''
  }
  inspectionDialogVisible.value = true
}

const handleRecordIssue = (row: ProductQuality) => {
  selectedProduct.value = row
  issueForm.value = {
    productId: row.productId,
    qualityType: 'complaint',
    qualityLevel: 'minor',
    description: '',
    evidence: [],
    affectedBatch: '',
    affectedQuantity: 0
  }
  issueDialogVisible.value = true
}

const handleInspectSubmit = async () => {
  if (!inspectionForm.value.inspectionResult.trim()) {
    toast.warning('请填写质检结果')
    return
  }
  
  try {
    formLoading.value = true
    await inspectProduct(inspectionForm.value.productId, {
      inspectionResult: inspectionForm.value.inspectionResult,
      inspectionNotes: inspectionForm.value.inspectionNotes
    })
    toast.success('质检记录成功')
    inspectionDialogVisible.value = false
    fetchProductQualityList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleIssueSubmit = async () => {
  if (!issueForm.value.description.trim()) {
    toast.warning('请填写问题描述')
    return
  }
  
  try {
    formLoading.value = true
    await recordQualityIssue(issueForm.value.productId, {
      qualityType: issueForm.value.qualityType,
      qualityLevel: issueForm.value.qualityLevel,
      description: issueForm.value.description,
      affectedBatch: issueForm.value.affectedBatch,
      affectedQuantity: issueForm.value.affectedQuantity
    })
    toast.success('质量问题记录成功')
    issueDialogVisible.value = false
    fetchProductQualityList()
  } catch {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'pending': return 'secondary'
    case 'investigating': return 'default'
    case 'resolved': return 'default'
    case 'closed': return 'outline'
    default: return 'outline'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return '待处理'
    case 'investigating': return '调查中'
    case 'resolved': return '已解决'
    case 'closed': return '已关闭'
    default: return status
  }
}

const getQualityLevelVariant = (level: string) => {
  switch (level) {
    case 'minor': return 'outline'
    case 'moderate': return 'secondary'
    case 'serious': return 'default'
    case 'critical': return 'destructive'
    default: return 'outline'
  }
}

const getQualityLevelText = (level: string) => {
  switch (level) {
    case 'minor': return '轻微'
    case 'moderate': return '中等'
    case 'serious': return '严重'
    case 'critical': return '危急'
    default: return level
  }
}

const getQualityTypeText = (type: string) => {
  const option = qualityTypeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

onMounted(() => {
  fetchProductQualityList()
})
</script>
