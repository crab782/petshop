<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Upload, Download, Trash2, Eye, Edit, Copy, Check, X } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  getServiceTemplates,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate
} from '@/api/serviceTemplate'

interface ServiceTemplate {
  id: number | string
  name: string
  description: string
  category: string
  serviceItemCount: number
  usageCount: number
  status: 'enabled' | 'disabled'
  createdAt: string
}

interface SearchForm {
  keyword: string
  category: string
  status: string
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

const loading = ref(false)
const templateList = ref<ServiceTemplate[]>([])
const selectedTemplates = ref<Set<number | string>>(new Set())
const allSelected = ref(false)

const searchForm = reactive<SearchForm>({
  keyword: '',
  category: '',
  status: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('')
const dialogContent = ref('')

const categoryMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  grooming: { label: '宠物美容', variant: 'default' },
  medical: { label: '宠物医疗', variant: 'destructive' },
  training: { label: '宠物训练', variant: 'warning' },
  boarding: { label: '宠物寄养', variant: 'secondary' },
  photography: { label: '宠物摄影', variant: 'success' },
  other: { label: '其他', variant: 'outline' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryVariant = (category: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' => {
  return categoryMap[category]?.variant || 'outline'
}

const formatDate = (dateString: string): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchTemplates = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getServiceTemplates(params)
    templateList.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    toast.error('获取模板列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchTemplates()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  pagination.page = 1
  fetchTemplates()
}

const handleCreate = () => {
  window.location.href = '/admin/service-templates/edit'
}

const handleEdit = (row: ServiceTemplate) => {
  window.location.href = `/admin/service-templates/edit?id=${row.id}`
}

const handleViewDetail = (row: ServiceTemplate) => {
  window.location.href = `/admin/service-templates/detail?id=${row.id}`
}

const handleCopy = async (row: ServiceTemplate) => {
  try {
    await copyServiceTemplate(row.id)
    toast.success('复制成功')
    fetchTemplates()
  } catch (error) {
    toast.error('复制失败')
  }
}

const handleToggleStatus = async (row: ServiceTemplate) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  if (!confirm(`确定要${action}该模板吗？`)) return
  
  try {
    await toggleServiceTemplate(row.id, { status: newStatus })
    toast.success(`${action}成功`)
    fetchTemplates()
  } catch (error: any) {
    toast.error(`${action}失败`)
  }
}

const handleDelete = async (row: ServiceTemplate) => {
  if (!confirm('确定要删除该模板吗？此操作不可恢复！')) return
  
  try {
    await deleteServiceTemplate(row.id)
    toast.success('删除成功')
    fetchTemplates()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const handleSelectAll = (checked: boolean) => {
  allSelected.value = checked
  if (checked) {
    templateList.value.forEach(t => selectedTemplates.value.add(t.id))
  } else {
    selectedTemplates.value.clear()
  }
}

const handleSelectRow = (id: number | string, checked: boolean) => {
  if (checked) {
    selectedTemplates.value.add(id)
  } else {
    selectedTemplates.value.delete(id)
  }
  allSelected.value = selectedTemplates.value.size === templateList.value.length && templateList.value.length > 0
}

const handleBatchDelete = async () => {
  if (selectedTemplates.value.size === 0) {
    toast.warning('请选择要删除的模板')
    return
  }

  if (!confirm(`确定要删除选中的 ${selectedTemplates.value.size} 个模板吗？`)) return
  
  try {
    const deletePromises = Array.from(selectedTemplates.value).map(id => 
      deleteServiceTemplate(id)
    )
    
    await Promise.all(deletePromises)
    toast.success('批量删除成功')
    selectedTemplates.value.clear()
    fetchTemplates()
  } catch (error: any) {
    toast.error('批量删除失败')
  }
}

const handleBatchImport = () => {
  dialogTitle.value = '批量导入'
  dialogContent.value = '批量导入功能开发中...'
  dialogVisible.value = true
}

const handleBatchExport = () => {
  dialogTitle.value = '批量导出'
  dialogContent.value = '批量导出功能开发中...'
  dialogVisible.value = true
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchTemplates()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchTemplates()
}

onMounted(() => {
  fetchTemplates()
})
</script>

<template>
  <div class="p-6">
    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">搜索模板</label>
            <Input
              v-model="searchForm.keyword"
              placeholder="搜索模板名称或描述"
              class="w-64"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">类目</label>
            <Select v-model="searchForm.category">
              <SelectTrigger class="w-40">
                <SelectValue placeholder="选择类目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="grooming">宠物美容</SelectItem>
                <SelectItem value="medical">宠物医疗</SelectItem>
                <SelectItem value="training">宠物训练</SelectItem>
                <SelectItem value="boarding">宠物寄养</SelectItem>
                <SelectItem value="photography">宠物摄影</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">状态</label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enabled">启用</SelectItem>
                <SelectItem value="disabled">禁用</SelectItem>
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

    <Card class="mb-4" v-if="selectedTemplates.size > 0">
      <CardContent class="pt-4 pb-4">
        <div class="flex items-center gap-3">
          <span class="text-sm text-muted-foreground">已选择 {{ selectedTemplates.size }} 项</span>
          <Button variant="destructive" size="sm" @click="handleBatchDelete">
            <Trash2 class="h-3 w-3 mr-1" />
            批量删除
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-4">
          <div class="flex gap-2">
            <Button @click="handleCreate">
              <Plus class="h-4 w-4 mr-2" />
              新建模板
            </Button>
            <Button variant="outline" @click="handleBatchImport">
              <Upload class="h-4 w-4 mr-2" />
              批量导入
            </Button>
            <Button variant="outline" @click="handleBatchExport">
              <Download class="h-4 w-4 mr-2" />
              批量导出
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left w-12">
                  <input 
                    type="checkbox" 
                    :checked="allSelected" 
                    @change="handleSelectAll(($event.target as HTMLInputElement).checked)" 
                    class="rounded" 
                  />
                </th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">模板名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">描述</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28">类目</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">服务项数量</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">使用次数</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">状态</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-64">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in templateList" :key="row.id" class="border-b last:border-0 hover:bg-muted/50">
                <td class="py-3 px-4">
                  <input 
                    type="checkbox" 
                    :checked="selectedTemplates.has(row.id)" 
                    @change="handleSelectRow(row.id, ($event.target as HTMLInputElement).checked)" 
                    class="rounded" 
                  />
                </td>
                <td class="py-3 px-4 text-sm font-medium">{{ row.name }}</td>
                <td class="py-3 px-4 text-sm text-muted-foreground">{{ row.description || '-' }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="getCategoryVariant(row.category)">
                    {{ getCategoryLabel(row.category) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-center">{{ row.serviceItemCount }}</td>
                <td class="py-3 px-4 text-sm text-center">{{ row.usageCount }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge :variant="row.status === 'enabled' ? 'success' : 'secondary'">
                    {{ row.status === 'enabled' ? '启用' : '禁用' }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-center">{{ formatDate(row.createdAt) }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                      <Eye class="h-3 w-3 mr-1" />
                      详情
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3 w-3 mr-1" />
                      编辑
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleCopy(row)">
                      <Copy class="h-3 w-3 mr-1" />
                      复制
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      @click="handleToggleStatus(row)"
                    >
                      {{ row.status === 'enabled' ? '禁用' : '启用' }}
                    </Button>
                    <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="handleDelete(row)">
                      <Trash2 class="h-3 w-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="templateList.length === 0">
                <td colspan="9" class="py-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <div class="flex gap-2 items-center">
            <Select :model-value="pagination.pageSize" @update:model-value="handleSizeChange">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-muted-foreground">条/页</span>
            <div class="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="pagination.page <= 1" 
                @click="handlePageChange(pagination.page - 1)"
              >
                上一页
              </Button>
              <span class="px-3 py-1 text-sm text-muted-foreground">{{ pagination.page }}</span>
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="pagination.page * pagination.pageSize >= pagination.total" 
                @click="handlePageChange(pagination.page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <p class="text-muted-foreground">{{ dialogContent }}</p>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="dialogVisible = false">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
