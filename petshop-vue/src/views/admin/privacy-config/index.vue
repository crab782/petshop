<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'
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
  getPrivacyConfigs,
  createPrivacyConfig,
  updatePrivacyConfig,
  deletePrivacyConfig,
  type PrivacyConfig
} from '@/api/platform-operations'

defineOptions({
  name: 'PrivacyConfig'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加配置')
const formLoading = ref(false)

const searchForm = ref({
  type: '',
  category: ''
})

const configList = ref<PrivacyConfig[]>([])
const selectedRows = ref<PrivacyConfig[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref<Partial<PrivacyConfig>>({
  type: '',
  key: '',
  value: '',
  description: '',
  required: false,
  status: 'enabled'
})

const typeOptions = [
  { label: '隐私政策', value: 'privacy_policy' },
  { label: '用户协议', value: 'user_agreement' },
  { label: '数据收集', value: 'data_collection' },
  { label: '数据共享', value: 'data_sharing' },
  { label: 'Cookie 政策', value: 'cookie_policy' },
  { label: '儿童隐私', value: 'children_privacy' },
  { label: '其他', value: 'other' }
]

const categoryOptions = [
  { label: '用户隐私', value: 'user_privacy' },
  { label: '数据安全', value: 'data_security' },
  { label: '第三方共享', value: 'third_party' },
  { label: '法律法规', value: 'legal' },
  { label: '其他', value: 'other' }
]

const filteredList = computed(() => {
  let result = configList.value
  
  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadConfigs = async () => {
  loading.value = true
  try {
    const res = await getPrivacyConfigs({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.category || undefined
    })
    
    if (res.code === 200 && res.data) {
      configList.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = configList.value.length
    }
  } catch (error) {
    toast.error('加载配置列表失败')
    console.error('Error loading privacy configs:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadConfigs()
}

const handleReset = () => {
  searchForm.value = {
    type: '',
    category: ''
  }
  pagination.value.current = 1
  loadConfigs()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleRowSelect = (row: PrivacyConfig, checked: boolean) => {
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

const isRowSelected = (row: PrivacyConfig) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleAdd = () => {
  dialogTitle.value = '添加配置'
  formData.value = {
    type: '',
    key: '',
    value: '',
    description: '',
    required: false,
    status: 'enabled'
  }
  dialogVisible.value = true
}

const handleEdit = (row: PrivacyConfig) => {
  dialogTitle.value = '编辑配置'
  formData.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formData.value.type) {
    toast.warning('请选择配置类型')
    return
  }
  if (!formData.value.key) {
    toast.warning('请输入配置键')
    return
  }
  if (!formData.value.value) {
    toast.warning('请输入配置值')
    return
  }
  
  formLoading.value = true
  try {
    if (formData.value.id) {
      await updatePrivacyConfig(formData.value.id, formData.value)
      toast.success('更新成功')
    } else {
      await createPrivacyConfig(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadConfigs()
  } catch (error) {
    toast.error(formData.value.id ? '更新失败' : '添加失败')
    console.error('Error saving privacy config:', error)
  } finally {
    formLoading.value = false
  }
}

const handleDelete = async (row: PrivacyConfig) => {
  if (!confirm(`确定要删除配置 "${row.key}" 吗？此操作不可恢复！`)) return
  try {
    await deletePrivacyConfig(row.id)
    toast.success('删除成功')
    loadConfigs()
  } catch (error) {
    if (error !== 'cancel') {
      toast.error('删除失败')
      console.error('Error deleting privacy config:', error)
    }
  }
}

const handleStatusChange = async (row: PrivacyConfig) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  try {
    await updatePrivacyConfig(row.id, { status: newStatus })
    toast.success(newStatus === 'enabled' ? '启用成功' : '禁用成功')
    row.status = newStatus
  } catch (error) {
    toast.error('操作失败')
    console.error('Error updating status:', error)
    row.status = newStatus === 'enabled' ? 'disabled' : 'enabled'
  }
}

const getTypeLabel = (type: string) => {
  return typeOptions.find(opt => opt.value === type)?.label || type
}

const getCategoryLabel = (category: string) => {
  return categoryOptions.find(opt => opt.value === category)?.label || category
}

onMounted(() => {
  loadConfigs()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-gray-600">
      <RouterLink to="/admin/dashboard" class="hover:text-blue-600 transition-colors">首页</RouterLink>
      <span>/</span>
      <span>合规运营</span>
      <span>/</span>
      <span class="text-gray-900 font-medium">隐私配置</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>搜索条件</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <Label>配置类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="opt in typeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>分类</Label>
            <Select v-model="searchForm.category">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="opt in categoryOptions"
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
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>隐私保护配置</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" /> 添加配置
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="selectedRows.length > 0" class="mb-4 pb-4 border-b flex items-center gap-3">
          <span class="text-sm text-gray-500">已选择 {{ selectedRows.length }} 项</span>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[55px]">
                <Checkbox
                  :checked="paginatedList.length > 0 && paginatedList.every(r => isRowSelected(r))"
                  @update:checked="handleSelectAll($event)"
                />
              </TableHead>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead class="w-[120px]">配置类型</TableHead>
              <TableHead>配置键</TableHead>
              <TableHead class="w-[200px]">配置值</TableHead>
              <TableHead class="w-[180px]">描述</TableHead>
              <TableHead class="w-[80px]">必需</TableHead>
              <TableHead class="w-[80px]">状态</TableHead>
              <TableHead class="w-[180px]">创建时间</TableHead>
              <TableHead class="w-[180px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in paginatedList" :key="row.id">
              <TableCell>
                <Checkbox
                  :checked="isRowSelected(row)"
                  @update:checked="handleRowSelect(row, $event)"
                />
              </TableCell>
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>
                <Badge variant="outline">{{ getTypeLabel(row.type) }}</Badge>
              </TableCell>
              <TableCell>{{ row.key }}</TableCell>
              <TableCell class="max-w-[200px] truncate">{{ row.value }}</TableCell>
              <TableCell class="max-w-[180px] truncate">{{ row.description }}</TableCell>
              <TableCell>
                <Badge :variant="row.required ? 'success' : 'secondary'" size="sm">
                  {{ row.required ? '是' : '否' }}
                </Badge>
              </TableCell>
              <TableCell>
                <Switch
                  :checked="row.status === 'enabled'"
                  @update:checked="handleStatusChange(row)"
                />
              </TableCell>
              <TableCell>{{ row.createdAt }}</TableCell>
              <TableCell class="text-right space-x-2">
                <Button size="sm" @click="handleEdit(row)">
                  <Edit class="w-4 h-4" />
                  <span class="ml-1">编辑</span>
                </Button>
                <Button size="sm" variant="destructive" @click="handleDelete(row)">
                  <Trash2 class="w-4 h-4" />
                  <span class="ml-1">删除</span>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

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

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>配置类型 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择配置类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="opt in typeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>配置键 <span class="text-red-500">*</span></Label>
            <Input v-model="formData.key" placeholder="请输入配置键" maxlength="100" />
          </div>
          <div class="space-y-2">
            <Label>配置值 <span class="text-red-500">*</span></Label>
            <textarea
              v-model="formData.value"
              class="w-full min-h-[80px] p-2 border rounded-md resize-none"
              rows="3"
              placeholder="请输入配置值"
            ></textarea>
          </div>
          <div class="space-y-2">
            <Label>描述</Label>
            <textarea
              v-model="formData.description"
              class="w-full min-h-[60px] p-2 border rounded-md resize-none"
              rows="2"
              maxlength="500"
              placeholder="请输入描述信息"
            ></textarea>
          </div>
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <Switch v-model="formData.required" />
              <Label>是否必需</Label>
            </div>
            <p class="text-xs text-gray-500">必需配置项用户必须同意才能使用服务</p>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="formData.status" value="enabled" class="w-4 h-4" />
                <span>启用</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="formData.status" value="disabled" class="w-4 h-4" />
                <span>禁用</span>
              </label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :disabled="formLoading" @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
