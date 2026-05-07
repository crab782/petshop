﻿﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye, FileText, Upload } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  getCompliancePolicies,
  createCompliancePolicy,
  updateCompliancePolicy,
  deleteCompliancePolicy,
  publishPolicy,
  getPolicyConsents,
  type CompliancePolicy,
  type PolicyConsent
} from '@/api/platform-operations'

defineOptions({
  name: 'CompliancePolicy'
})

const loading = ref(false)
const dialogVisible = ref(false)
const consentDialogVisible = ref(false)
const dialogTitle = ref('添加政策')
const formLoading = ref(false)
const showDeleteConfirm = ref(false)
const showPublishConfirm = ref(false)
const pendingDeleteRow = ref<CompliancePolicy | null>(null)
const pendingPublishRow = ref<CompliancePolicy | null>(null)

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const policyList = ref<CompliancePolicy[]>([])
const selectedRows = ref<CompliancePolicy[]>([])
const selectedPolicy = ref<CompliancePolicy | null>(null)
const consentRecords = ref<PolicyConsent[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref<Partial<CompliancePolicy>>({
  title: '',
  type: '',
  content: '',
  version: '1.0.0',
  status: 'draft',
  effectiveDate: new Date().toISOString().split('T')[0]
})

const formErrors = ref<Record<string, string>>({})

const typeOptions = [
  { label: '隐私政策', value: 'privacy_policy' },
  { label: '用户协议', value: 'user_agreement' },
  { label: '数据保护政策', value: 'data_protection' },
  { label: 'Cookie 政策', value: 'cookie_policy' },
  { label: '服务条款', value: 'terms_of_service' },
  { label: '商家入驻协议', value: 'merchant_agreement' },
  { label: '其他', value: 'other' }
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' }
]

const filteredList = computed(() => {
  let result = policyList.value
  
  if (searchForm.value.keyword) {
    const keyword = searchForm.value.keyword.toLowerCase()
    result = result.filter(item => 
      item.title.toLowerCase().includes(keyword) ||
      item.type.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }
  
  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadPolicies = async () => {
  loading.value = true
  try {
    const res = await getCompliancePolicies({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status || undefined,
      type: searchForm.value.type || undefined
    })
    
    if (res.code === 200 && res.data) {
      policyList.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = policyList.value.length
    }
  } catch (error) {
    toast.error('加载政策列表失败')
    console.error('Error loading compliance policies:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadPolicies()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  pagination.value.current = 1
  loadPolicies()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleRowSelect = (row: CompliancePolicy, checked: boolean) => {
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

const isRowSelected = (row: CompliancePolicy) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return paginatedList.value.length > 0 && paginatedList.value.every(row => isRowSelected(row))
})

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!formData.value.title) {
    formErrors.value.title = '请输入政策标题'
  } else if (formData.value.title.length > 255) {
    formErrors.value.title = '长度不能超过 255 个字符'
  }
  
  if (!formData.value.type) {
    formErrors.value.type = '请选择政策类型'
  }
  
  if (!formData.value.content) {
    formErrors.value.content = '请输入政策内容'
  }
  
  if (!formData.value.version) {
    formErrors.value.version = '请输入版本号'
  } else if (!/^\d+\.\d+\.\d+$/.test(formData.value.version)) {
    formErrors.value.version = '版本号格式不正确 (例：1.0.0)'
  }
  
  if (!formData.value.effectiveDate) {
    formErrors.value.effectiveDate = '请选择生效日期'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleAdd = () => {
  dialogTitle.value = '添加政策'
  formData.value = {
    title: '',
    type: '',
    content: '',
    version: '1.0.0',
    status: 'draft',
    effectiveDate: new Date().toISOString().split('T')[0]
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: CompliancePolicy) => {
  dialogTitle.value = '编辑政策'
  formData.value = { ...row }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  formLoading.value = true
  try {
    if (formData.value.id) {
      await updateCompliancePolicy(formData.value.id, formData.value)
      toast.success('更新成功')
    } else {
      await createCompliancePolicy(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadPolicies()
  } catch (error) {
    toast.error(formData.value.id ? '更新失败' : '添加失败')
    console.error('Error saving compliance policy:', error)
  } finally {
    formLoading.value = false
  }
}

const confirmDelete = (row: CompliancePolicy) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  
  try {
    await deleteCompliancePolicy(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadPolicies()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting compliance policy:', error)
  }
}

const confirmPublish = (row: CompliancePolicy) => {
  pendingPublishRow.value = row
  showPublishConfirm.value = true
}

const handlePublish = async () => {
  if (!pendingPublishRow.value) return
  
  try {
    await publishPolicy(pendingPublishRow.value.id)
    toast.success('发布成功')
    pendingPublishRow.value.status = 'published'
    pendingPublishRow.value.publishedAt = new Date().toISOString()
    showPublishConfirm.value = false
    pendingPublishRow.value = null
  } catch (error) {
    toast.error('发布失败')
    console.error('Error publishing policy:', error)
  }
}

const handleViewConsents = async (row: CompliancePolicy) => {
  selectedPolicy.value = row
  consentDialogVisible.value = true
  
  try {
    const res = await getPolicyConsents(row.id, {
      page: 1,
      size: 50
    })
    
    if (res.code === 200 && res.data) {
      consentRecords.value = Array.isArray(res.data) ? res.data : []
    }
  } catch (error) {
    toast.error('加载同意记录失败')
    console.error('Error loading consent records:', error)
  }
}

const getTypeLabel = (type: string) => {
  return typeOptions.find(opt => opt.value === type)?.label || type
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string): 'default' | 'success' | 'warning' | 'secondary' => {
  const variantMap: Record<string, 'default' | 'success' | 'warning' | 'secondary'> = {
    draft: 'secondary',
    published: 'success',
    archived: 'warning'
  }
  return variantMap[status] || 'secondary'
}

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadPolicies()
})
</script>

<template>
  <div class="compliance-policy-page p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span>合规运营</span>
      <span class="mx-2">/</span>
      <span class="text-foreground">合规政策</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">关键字</label>
            <div class="relative w-[200px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="政策标题或类型"
                class="pl-8"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">政策类型</label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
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
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">合规政策管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            添加政策
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="selectedRows.length > 0" class="mb-4 pb-4 border-b text-sm text-muted-foreground">
          已选择 {{ selectedRows.length }} 项
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-12">
                  <input 
                    type="checkbox" 
                    :checked="isAllSelected"
                    @change="handleSelectAll(($event.target as HTMLInputElement).checked)"
                    class="h-4 w-4 rounded border-gray-300"
                  />
                </th>
                <th class="p-3 text-left w-20">ID</th>
                <th class="p-3 text-left">政策标题</th>
                <th class="p-3 text-left w-36">类型</th>
                <th class="p-3 text-left w-24">版本</th>
                <th class="p-3 text-left w-28">生效日期</th>
                <th class="p-3 text-left w-44">发布时间</th>
                <th class="p-3 text-left w-24">状态</th>
                <th class="p-3 text-left w-40">创建时间</th>
                <th class="p-3 text-left w-72">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3">
                  <input 
                    type="checkbox" 
                    :checked="isRowSelected(row)"
                    @change="handleRowSelect(row, ($event.target as HTMLInputElement).checked)"
                    class="h-4 w-4 rounded border-gray-300"
                  />
                </td>
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm truncate max-w-[200px]">{{ row.title }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ getTypeLabel(row.type) }}</Badge>
                </td>
                <td class="p-3 text-sm">{{ row.version }}</td>
                <td class="p-3 text-sm">{{ row.effectiveDate }}</td>
                <td class="p-3 text-sm">{{ formatDateTime(row.publishedAt) }}</td>
                <td class="p-3">
                  <Badge :variant="getStatusVariant(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="p-3 text-sm">{{ row.createdAt }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button
                      v-if="row.status === 'draft'"
                      variant="default"
                      class="bg-green-600 hover:bg-green-700"
                      size="sm"
                      @click="confirmPublish(row)"
                    >
                      发布
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      @click="handleViewConsents(row)"
                    >
                      <FileText class="h-3.5 w-3.5 mr-1" />
                      同意记录
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      @click="handleEdit(row)"
                    >
                      <Edit class="h-3.5 w-3.5 mr-1" />
                      编辑
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      @click="confirmDelete(row)"
                    >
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

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">政策标题</label>
            <Input
              v-model="formData.title"
              placeholder="请输入政策标题"
              maxlength="255"
              :class="formErrors.title ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.title" class="text-xs text-red-500">{{ formErrors.title }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">政策类型</label>
            <Select v-model="formData.type">
              <SelectTrigger :class="formErrors.type ? 'border-red-500' : ''">
                <SelectValue placeholder="请选择政策类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="formErrors.type" class="text-xs text-red-500">{{ formErrors.type }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">版本号</label>
            <Input
              v-model="formData.version"
              placeholder="请输入版本号 (例：1.0.0)"
              maxlength="50"
              :class="formErrors.version ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.version" class="text-xs text-red-500">{{ formErrors.version }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">生效日期</label>
            <Input
              v-model="formData.effectiveDate"
              type="date"
              :class="formErrors.effectiveDate ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.effectiveDate" class="text-xs text-red-500">{{ formErrors.effectiveDate }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">政策内容</label>
            <textarea
              v-model="formData.content"
              placeholder="请输入政策内容（支持 HTML 格式）"
              rows="15"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              :class="formErrors.content ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.content" class="text-xs text-red-500">{{ formErrors.content }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="draft" 
                  v-model="formData.status"
                  class="h-4 w-4"
                />
                <span class="text-sm">草稿</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="published" 
                  v-model="formData.status"
                  class="h-4 w-4"
                />
                <span class="text-sm">已发布</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="archived" 
                  v-model="formData.status"
                  class="h-4 w-4"
                />
                <span class="text-sm">已归档</span>
              </label>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :disabled="formLoading" @click="handleSubmit">
            {{ formLoading ? '提交中...' : '确定' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="consentDialogVisible">
      <DialogContent class="max-w-[900px]">
        <DialogHeader>
          <DialogTitle>政策同意记录</DialogTitle>
        </DialogHeader>
        
        <div v-if="selectedPolicy" class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4 border rounded-lg p-4">
            <div>
              <span class="text-sm text-muted-foreground">政策标题：</span>
              <span class="text-sm font-medium">{{ selectedPolicy.title }}</span>
            </div>
            <div>
              <span class="text-sm text-muted-foreground">政策类型：</span>
              <span class="text-sm font-medium">{{ getTypeLabel(selectedPolicy.type) }}</span>
            </div>
            <div>
              <span class="text-sm text-muted-foreground">版本号：</span>
              <span class="text-sm font-medium">{{ selectedPolicy.version }}</span>
            </div>
            <div>
              <span class="text-sm text-muted-foreground">生效日期：</span>
              <span class="text-sm font-medium">{{ selectedPolicy.effectiveDate }}</span>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="p-3 text-left">用户 ID</th>
                  <th class="p-3 text-left">政策版本</th>
                  <th class="p-3 text-left">同意</th>
                  <th class="p-3 text-left">IP 地址</th>
                  <th class="p-3 text-left">同意时间</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in consentRecords" :key="record.id" class="border-b">
                  <td class="p-3 text-sm">{{ record.userId }}</td>
                  <td class="p-3 text-sm">{{ record.policyVersion }}</td>
                  <td class="p-3">
                    <Badge :variant="record.agreed ? 'success' : 'destructive'">
                      {{ record.agreed ? '是' : '否' }}
                    </Badge>
                  </td>
                  <td class="p-3 text-sm">{{ record.ip }}</td>
                  <td class="p-3 text-sm">{{ record.createdAt }}</td>
                </tr>
                <tr v-if="consentRecords.length === 0">
                  <td colspan="5" class="p-8 text-center text-muted-foreground">
                    暂无记录
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <DialogFooter>
          <Button @click="consentDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
          <DialogDescription>
            确定要删除政策 "{{ pendingDeleteRow?.title }}" 吗？此操作不可恢复！
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showPublishConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>发布确认</DialogTitle>
          <DialogDescription>
            确定要发布政策 "{{ pendingPublishRow?.title }}" 吗？发布后将无法直接修改。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showPublishConfirm = false">取消</Button>
          <Button @click="handlePublish">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
