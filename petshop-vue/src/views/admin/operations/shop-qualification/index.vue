﻿﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye, Download, AlertTriangle } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  getShopQualifications,
  getShopQualification,
  createQualification,
  updateQualification,
  deleteQualification,
  batchDeleteQualifications,
  getExpiredQualifications,
  updateQualificationStatus,
  type ShopQualification
} from '@/api/platform-operations'

defineOptions({
  name: 'ShopQualification'
})

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const qualificationTypeFilter = ref('')
const showExpiredOnly = ref(false)
const qualifications = ref<ShopQualification[]>([])
const filteredQualifications = ref<ShopQualification[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editMode = ref(false)
const showDeleteConfirm = ref(false)
const showBatchDeleteConfirm = ref(false)
const selectedQualification = ref<ShopQualification | null>(null)
const selectedIds = ref<number[]>([])
const imagePreviewUrl = ref('')
const imagePreviewVisible = ref(false)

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
  qualificationType: '',
  qualificationName: '',
  certificateNumber: '',
  images: [] as string[],
  validFrom: '',
  validTo: ''
})

const formErrors = ref<Record<string, string>>({})

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'destructive' | 'secondary' | 'warning' | 'outline' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  expired: { label: '已过期', variant: 'secondary' }
}

const qualificationTypeOptions = [
  { value: 'business_license', label: '营业执照' },
  { value: 'food_license', label: '食品经营许可证' },
  { value: 'animal_license', label: '动物防疫合格证' },
  { value: 'fire_safety', label: '消防安全合格证' },
  { value: 'environmental', label: '环保许可证' },
  { value: 'other', label: '其他' }
]

const paginatedList = ref<ShopQualification[]>([])

const fetchQualifications = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      size: pagination.value.pageSize
    }
    if (statusFilter.value) params.status = statusFilter.value
    if (qualificationTypeFilter.value) params.qualificationType = qualificationTypeFilter.value

    let data: ShopQualification[]
    if (showExpiredOnly.value) {
      data = await getExpiredQualifications()
    } else {
      data = await getShopQualifications(params)
    }
    
    qualifications.value = data
    pagination.value.total = data.length
    handleSearch()
  } catch (error) {
    toast.error('获取资质列表失败')
    console.error('Error fetching qualifications:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = qualifications.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(q =>
      q.shopName.toLowerCase().includes(keyword) ||
      q.qualificationName.toLowerCase().includes(keyword) ||
      q.certificateNumber.toLowerCase().includes(keyword) ||
      q.merchantName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value && !showExpiredOnly.value) {
    result = result.filter(q => q.status === statusFilter.value)
  }
  if (qualificationTypeFilter.value) {
    result = result.filter(q => q.qualificationType === qualificationTypeFilter.value)
  }
  filteredQualifications.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
  updatePaginatedList()
}

const updatePaginatedList = () => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  paginatedList.value = filteredQualifications.value.slice(start, end)
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  qualificationTypeFilter.value = ''
  showExpiredOnly.value = false
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  updatePaginatedList()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  updatePaginatedList()
}

const handleSelectionChange = (id: number, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedIds.value = paginatedList.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const isRowSelected = (id: number) => {
  return selectedIds.value.includes(id)
}

const isAllSelected = computed(() => {
  return paginatedList.value.length > 0 && paginatedList.value.every(item => selectedIds.value.includes(item.id))
})

const handleViewDetail = async (row: ShopQualification) => {
  try {
    const data = await getShopQualification(row.id)
    selectedQualification.value = data
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('获取资质详情失败')
  }
}

const handleAdd = () => {
  editMode.value = false
  form.value = {
    shopId: 0,
    shopName: '',
    merchantId: 0,
    merchantName: '',
    qualificationType: '',
    qualificationName: '',
    certificateNumber: '',
    images: [],
    validFrom: '',
    validTo: ''
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: ShopQualification) => {
  editMode.value = true
  form.value = {
    shopId: row.shopId,
    shopName: row.shopName,
    merchantId: row.merchantId,
    merchantName: row.merchantName,
    qualificationType: row.qualificationType,
    qualificationName: row.qualificationName,
    certificateNumber: row.certificateNumber,
    images: [...row.images],
    validFrom: row.validFrom.split('T')[0],
    validTo: row.validTo.split('T')[0]
  }
  selectedQualification.value = row
  formErrors.value = {}
  dialogVisible.value = true
}

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!form.value.shopName) {
    formErrors.value.shopName = '请输入店铺名称'
  }
  if (!form.value.qualificationType) {
    formErrors.value.qualificationType = '请选择资质类型'
  }
  if (!form.value.qualificationName) {
    formErrors.value.qualificationName = '请输入资质名称'
  }
  if (!form.value.certificateNumber) {
    formErrors.value.certificateNumber = '请输入证书编号'
  }
  if (!form.value.validFrom) {
    formErrors.value.validFrom = '请选择有效期开始日期'
  }
  if (!form.value.validTo) {
    formErrors.value.validTo = '请选择有效期结束日期'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleDelete = async (row: ShopQualification) => {
  selectedQualification.value = row
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  if (!selectedQualification.value) return
  try {
    await deleteQualification(selectedQualification.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    selectedQualification.value = null
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要删除的资质')
    return
  }
  showBatchDeleteConfirm.value = true
}

const confirmBatchDelete = async () => {
  try {
    await batchDeleteQualifications(selectedIds.value)
    toast.success('批量删除成功')
    selectedIds.value = []
    showBatchDeleteConfirm.value = false
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  try {
    const data = {
      ...form.value,
      validFrom: new Date(form.value.validFrom).toISOString(),
      validTo: new Date(form.value.validTo).toISOString()
    }

    if (editMode.value && selectedQualification.value) {
      await updateQualification(selectedQualification.value.id, data)
      toast.success('更新成功')
    } else {
      await createQualification(data)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchQualifications()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error saving qualification:', error)
  }
}

const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    if (e.target?.result) {
      form.value.images.push(e.target.result as string)
    }
  }
  reader.readAsDataURL(file)
  target.value = ''
}

const handleRemoveImage = (index: number) => {
  form.value.images.splice(index, 1)
}

const handlePreviewImage = (url: string) => {
  imagePreviewUrl.value = url
  imagePreviewVisible.value = true
}

const handleUpdateStatus = async (row: ShopQualification, status: string) => {
  try {
    await updateQualificationStatus(row.id, { status })
    toast.success('状态更新成功')
    fetchQualifications()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleExportExpired = () => {
  toast.info('导出功能开发中')
}

const getQualificationTypeLabel = (type: string) => {
  return qualificationTypeOptions.find(opt => opt.value === type)?.label || type
}

onMounted(() => {
  fetchQualifications()
})
</script>

<template>
  <div class="shop-qualification-page p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span>店铺运营</span>
      <span class="mx-2">/</span>
      <span class="text-foreground">店铺资质管理</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">关键词搜索</label>
            <div class="relative w-[250px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchKeyword"
                placeholder="请输入店铺名称/资质名称/证书编号"
                class="pl-8"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">资质状态</label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="expired">已过期</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">资质类型</label>
            <Select v-model="qualificationTypeFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem v-for="opt in qualificationTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-center space-x-2 pb-2">
            <Checkbox id="show-expired" v-model="showExpiredOnly" />
            <label for="show-expired" class="text-sm">仅看过期</label>
          </div>
          
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <CardTitle class="text-lg">店铺资质管理</CardTitle>
          <div class="flex flex-wrap gap-2">
            <Button size="sm" @click="handleAdd">
              <Plus class="h-4 w-4 mr-2" />
              添加资质
            </Button>
            <Button 
              variant="destructive" 
              size="sm" 
              :disabled="selectedIds.length === 0"
              @click="handleBatchDelete"
            >
              <Trash2 class="h-4 w-4 mr-2" />
              批量删除
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              @click="showExpiredOnly = true; fetchQualifications()"
            >
              <AlertTriangle class="h-4 w-4 mr-2" />
              查看过期资质
            </Button>
            <Button variant="outline" size="sm" @click="handleExportExpired">
              <Download class="h-4 w-4 mr-2" />
              导出记录
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-12">
                  <Checkbox 
                    :checked="isAllSelected" 
                    @update:checked="handleSelectAll"
                  />
                </th>
                <th class="p-3 text-left w-20">资质 ID</th>
                <th class="p-3 text-left">店铺名称</th>
                <th class="p-3 text-left">商家名称</th>
                <th class="p-3 text-left w-36">资质类型</th>
                <th class="p-3 text-left">资质名称</th>
                <th class="p-3 text-left w-36">证书编号</th>
                <th class="p-3 text-left w-44">有效期</th>
                <th class="p-3 text-left w-24">状态</th>
                <th class="p-3 text-left w-80">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3">
                  <Checkbox 
                    :checked="isRowSelected(row.id)" 
                    @update:checked="(checked) => handleSelectionChange(row.id, checked)"
                  />
                </td>
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm">{{ row.shopName }}</td>
                <td class="p-3 text-sm">{{ row.merchantName }}</td>
                <td class="p-3 text-sm">{{ getQualificationTypeLabel(row.qualificationType) }}</td>
                <td class="p-3 text-sm">{{ row.qualificationName }}</td>
                <td class="p-3 text-sm">{{ row.certificateNumber }}</td>
                <td class="p-3 text-sm">{{ row.validFrom.split('T')[0] }} 至 {{ row.validTo.split('T')[0] }}</td>
                <td class="p-3">
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </td>
                <td class="p-3">
                  <div class="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                      <Eye class="h-3.5 w-3.5 mr-1" />
                      详情
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      :disabled="row.status === 'expired'"
                      @click="handleEdit(row)"
                    >
                      <Edit class="h-3.5 w-3.5 mr-1" />
                      编辑
                    </Button>
                    <Button
                      v-if="row.status === 'pending'"
                      class="bg-green-600 hover:bg-green-700"
                      size="sm"
                      @click="handleUpdateStatus(row, 'approved')"
                    >
                      通过
                    </Button>
                    <Button
                      v-if="row.status === 'pending'"
                      variant="destructive"
                      size="sm"
                      @click="handleUpdateStatus(row, 'rejected')"
                    >
                      拒绝
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="h-3.5 w-3.5 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="paginatedList.length === 0">
                <td colspan="10" class="p-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.total > 0" class="mt-4 flex items-center justify-between">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select v-model:model-value="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 / 页</SelectItem>
                <SelectItem value="20">20 / 页</SelectItem>
                <SelectItem value="50">50 / 页</SelectItem>
                <SelectItem value="100">100 / 页</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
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

    <!-- 添加/编辑对话框 -->
    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ editMode && selectedQualification ? '编辑资质' : '添加资质' }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div class="space-y-2">
            <label class="text-sm font-medium">店铺名称</label>
            <Input v-model="form.shopName" placeholder="请输入店铺名称" :class="formErrors.shopName ? 'border-red-500' : ''" />
            <p v-if="formErrors.shopName" class="text-xs text-red-500">{{ formErrors.shopName }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">商家名称</label>
            <Input v-model="form.merchantName" placeholder="请输入商家名称" />
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">资质类型</label>
            <Select v-model="form.qualificationType">
              <SelectTrigger :class="formErrors.qualificationType ? 'border-red-500' : ''">
                <SelectValue placeholder="请选择资质类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in qualificationTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="formErrors.qualificationType" class="text-xs text-red-500">{{ formErrors.qualificationType }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">资质名称</label>
            <Input v-model="form.qualificationName" placeholder="请输入资质名称" :class="formErrors.qualificationName ? 'border-red-500' : ''" />
            <p v-if="formErrors.qualificationName" class="text-xs text-red-500">{{ formErrors.qualificationName }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">证书编号</label>
            <Input v-model="form.certificateNumber" placeholder="请输入证书编号" :class="formErrors.certificateNumber ? 'border-red-500' : ''" />
            <p v-if="formErrors.certificateNumber" class="text-xs text-red-500">{{ formErrors.certificateNumber }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">有效期开始</label>
            <Input v-model="form.validFrom" type="date" :class="formErrors.validFrom ? 'border-red-500' : ''" />
            <p v-if="formErrors.validFrom" class="text-xs text-red-500">{{ formErrors.validFrom }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">有效期结束</label>
            <Input v-model="form.validTo" type="date" :class="formErrors.validTo ? 'border-red-500' : ''" />
            <p v-if="formErrors.validTo" class="text-xs text-red-500">{{ formErrors.validTo }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">资质图片</label>
            <div class="flex flex-wrap gap-2">
              <div 
                v-for="(img, index) in form.images" 
                :key="index"
                class="relative w-24 h-24 rounded-md overflow-hidden border group cursor-pointer"
                @click="handlePreviewImage(img)"
              >
                <img :src="img" class="w-full h-full object-cover" />
                <button 
                  type="button"
                  class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  @click.stop="handleRemoveImage(index)"
                >
                  ×
                </button>
              </div>
              <label class="w-24 h-24 rounded-md border-2 border-dashed border-muted-foreground/25 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                <input type="file" accept="image/*" class="hidden" @change="handleImageUpload" />
                <Plus class="h-6 w-6 text-muted-foreground" />
              </label>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确认</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 详情对话框 -->
    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>资质详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="selectedQualification" class="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div class="grid grid-cols-2 gap-4 border rounded-lg p-4">
            <div>
              <span class="text-sm text-muted-foreground">资质 ID：</span>
              <span class="text-sm font-medium">{{ selectedQualification.id }}</span>
            </div>
            <div>
              <span class="text-sm text-muted-foreground">店铺名称：</span>
              <span class="text-sm font-medium">{{ selectedQualification.shopName }}</span>
            </div>
            <div>
              <span class="text-sm text-muted-foreground">商家名称：</span>
              <span class="text-sm font-medium">{{ selectedQualification.merchantName }}</span>
            </div>
            <div>
              <span class="text-sm text-muted-foreground">资质类型：</span>
              <span class="text-sm font-medium">{{ getQualificationTypeLabel(selectedQualification.qualificationType) }}</span>
            </div>
            <div class="col-span-2">
              <span class="text-sm text-muted-foreground">资质名称：</span>
              <span class="text-sm font-medium">{{ selectedQualification.qualificationName }}</span>
            </div>
            <div class="col-span-2">
              <span class="text-sm text-muted-foreground">证书编号：</span>
              <span class="text-sm font-medium">{{ selectedQualification.certificateNumber }}</span>
            </div>
            <div class="col-span-2">
              <span class="text-sm text-muted-foreground">有效期：</span>
              <span class="text-sm font-medium">{{ selectedQualification.validFrom.split('T')[0] }} 至 {{ selectedQualification.validTo.split('T')[0] }}</span>
            </div>
            <div class="col-span-2">
              <span class="text-sm text-muted-foreground">状态：</span>
              <Badge :variant="statusMap[selectedQualification.status]?.variant || 'outline'">
                {{ statusMap[selectedQualification.status]?.label || selectedQualification.status }}
              </Badge>
            </div>
            <div class="col-span-2">
              <span class="text-sm text-muted-foreground">资质图片：</span>
              <div class="flex flex-wrap gap-2 mt-2">
                <div 
                  v-for="(img, index) in selectedQualification.images" 
                  :key="index"
                  class="w-24 h-24 rounded-md overflow-hidden border cursor-pointer hover:scale-110 transition-transform"
                  @click="handlePreviewImage(img)"
                >
                  <img :src="img" class="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 图片预览对话框 -->
    <Dialog v-model:open="imagePreviewVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>图片预览</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <img :src="imagePreviewUrl" class="w-full h-auto rounded-md" />
        </div>
      </DialogContent>
    </Dialog>

    <!-- 删除确认对话框 -->
    <Dialog v-model:open="showDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-sm">
          确定要删除资质 "{{ selectedQualification?.qualificationName }}" 吗？
        </p>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="confirmDelete">确认</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 批量删除确认对话框 -->
    <Dialog v-model:open="showBatchDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>批量删除</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-sm">
          确定要删除选中的 {{ selectedIds.length }} 个资质吗？
        </p>
        <DialogFooter>
          <Button variant="outline" @click="showBatchDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="confirmBatchDelete">确认</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
