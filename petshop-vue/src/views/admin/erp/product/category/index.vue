<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Search, Plus, Download, Folder, ChevronRight, Edit, Trash2, Upload, Eye, Save } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Input from '@/components/ui/input/Input.vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'
import { getCategoryList, getCategoryTree, toggleCategoryStatus, deleteCategory, addCategory, updateCategory, importCategories, exportCategories, type CategoryData } from '@/api/admin/erp/productCategory'

const router = useRouter()

const searchQuery = ref('')
const filterStatus = ref<string>('')
const selectedCategories = ref<number[]>([])
const categoryTree = ref<CategoryData[]>([])
const categoryList = ref<CategoryData[]>([])
const pagination = ref({ page: 1, pageSize: 10, total: 0 })
const expandedRows = ref<Set<number>>(new Set())

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const categoryForm = ref({
  id: 0,
  name: '',
  icon: '',
  sortOrder: 0,
  parentId: 0,
  status: 1,
  description: ''
})

const statusColor = (status: number) => {
  return status === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
}

const statusText = (status: number) => {
  return status === 1 ? '启用' : '禁用'
}

const loadCategories = async () => {
  try {
    const result = await getCategoryList({
      name: searchQuery.value || undefined,
      status: filterStatus.value || undefined,
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    })
    categoryList.value = result.list
    pagination.value.total = result.total
  } catch (error) {
    toast.error('加载分类列表失败')
  }
}

const loadCategoryTree = async () => {
  try {
    categoryTree.value = await getCategoryTree()
  } catch (error) {
    toast.error('加载分类树失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  loadCategories()
}

const toggleStatus = async (id: number) => {
  try {
    await toggleCategoryStatus(id)
    toast.success('状态更新成功')
    loadCategories()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handleDelete = async (id: number) => {
  if (!confirm('确定要删除该分类吗？')) return
  try {
    await deleteCategory(id)
    toast.success('删除成功')
    loadCategories()
    loadCategoryTree()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleAdd = (parentId = 0) => {
  isEdit.value = false
  dialogTitle.value = parentId === 0 ? '添加分类' : '添加子分类'
  categoryForm.value = {
    id: 0,
    name: '',
    icon: '',
    sortOrder: 0,
    parentId,
    status: 1,
    description: ''
  }
  dialogVisible.value = true
}

const handleEdit = (category: CategoryData) => {
  isEdit.value = true
  dialogTitle.value = '编辑分类'
  categoryForm.value = { ...category }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!categoryForm.value.name) {
    toast.warning('请输入分类名称')
    return
  }
  try {
    if (isEdit.value) {
      await updateCategory(categoryForm.value.id, categoryForm.value)
    } else {
      await addCategory(categoryForm.value)
    }
    toast.success(isEdit.value ? '更新成功' : '添加成功')
    dialogVisible.value = false
    loadCategories()
    loadCategoryTree()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleImport = async () => {
  const fileInput = document.createElement('input')
  fileInput.type = 'file'
  fileInput.accept = '.xlsx,.xls'
  fileInput.onchange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    try {
      await importCategories(file)
      toast.success('导入成功')
      loadCategories()
      loadCategoryTree()
    } catch (error) {
      toast.error('导入失败')
    }
  }
  fileInput.click()
}

const handleExport = async () => {
  try {
    const blob = await exportCategories()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'product_categories.xlsx'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

const toggleExpand = (id: number) => {
  const newSet = new Set(expandedRows.value)
  if (newSet.has(id)) {
    newSet.delete(id)
  } else {
    newSet.add(id)
  }
  expandedRows.value = newSet
}

const batchEnable = async () => {
  if (selectedCategories.value.length === 0) {
    toast.warning('请选择要操作的分类')
    return
  }
  for (const id of selectedCategories.value) {
    await toggleCategoryStatus(id)
  }
  toast.success('批量启用成功')
  selectedCategories.value = []
  loadCategories()
}

const batchDisable = async () => {
  if (selectedCategories.value.length === 0) {
    toast.warning('请选择要操作的分类')
    return
  }
  for (const id of selectedCategories.value) {
    await toggleCategoryStatus(id)
  }
  toast.success('批量禁用成功')
  selectedCategories.value = []
  loadCategories()
}

onMounted(() => {
  loadCategories()
  loadCategoryTree()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle class="text-2xl font-bold">商品分类管理</CardTitle>
          <p class="text-sm text-muted-foreground mt-1">管理平台商品分类体系</p>
        </div>
        <Button variant="outline" @click="router.back()">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
      </CardHeader>
    </Card>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-white rounded-lg border p-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-blue-100 rounded-lg">
            <Folder class="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p class="text-sm text-muted-foreground">分类总数</p>
            <p class="text-2xl font-bold">{{ pagination.total }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg border p-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-green-100 rounded-lg">
            <Folder class="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p class="text-sm text-muted-foreground">启用分类</p>
            <p class="text-2xl font-bold">{{ categoryList.filter(c => c.status === 1).length }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg border p-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-red-100 rounded-lg">
            <Folder class="w-6 h-6 text-red-600" />
          </div>
          <div>
            <p class="text-sm text-muted-foreground">禁用分类</p>
            <p class="text-2xl font-bold">{{ categoryList.filter(c => c.status === 0).length }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg border p-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-purple-100 rounded-lg">
            <Folder class="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p class="text-sm text-muted-foreground">一级分类</p>
            <p class="text-2xl font-bold">{{ categoryTree.length }}</p>
          </div>
        </div>
      </div>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 mb-6">
          <Input
            v-model="searchQuery"
            placeholder="搜索分类名称"
            class="w-64"
            @keyup.enter="handleSearch"
          />
          <Select v-model="filterStatus">
            <SelectTrigger class="w-40">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部状态</SelectItem>
              <SelectItem value="1">启用</SelectItem>
              <SelectItem value="0">禁用</SelectItem>
            </SelectContent>
          </Select>
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            查询
          </Button>
          <div class="ml-auto flex gap-2">
            <Button @click="handleAdd">
              <Plus class="w-4 h-4 mr-2" />
              添加分类
            </Button>
            <Button variant="outline" @click="handleImport">
              <Upload class="w-4 h-4 mr-2" />
              导入
            </Button>
            <Button variant="outline" @click="handleExport">
              <Download class="w-4 h-4 mr-2" />
              导出
            </Button>
          </div>
        </div>

        <div v-if="selectedCategories.length > 0" class="flex gap-2 mb-4">
          <Button variant="outline" size="sm" @click="batchEnable">批量启用</Button>
          <Button variant="outline" size="sm" @click="batchDisable">批量禁用</Button>
          <span class="text-sm text-muted-foreground ml-2">
            已选择 {{ selectedCategories.length }} 项
          </span>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-12">
                <Checkbox />
              </TableHead>
              <TableHead>名称</TableHead>
              <TableHead>图标</TableHead>
              <TableHead>排序</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-for="category in categoryList" :key="category.id">
              <TableRow>
                <TableCell>
                  <Checkbox
                    :checked="selectedCategories.includes(category.id)"
                    @update:checked="(checked: boolean) => {
                      if (checked) selectedCategories.push(category.id)
                      else selectedCategories = selectedCategories.filter(id => id !== category.id)
                    }"
                  />
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-2">
                    <button
                      v-if="category.children && category.children.length > 0"
                      @click="toggleExpand(category.id)"
                      class="p-1 hover:bg-gray-100 rounded"
                    >
                      <ChevronRight
                        :class="['w-4 h-4 transition-transform', expandedRows.has(category.id) ? 'rotate-90' : '']"
                      />
                    </button>
                    <span v-else class="w-6"></span>
                    {{ category.name }}
                  </div>
                </TableCell>
                <TableCell>{{ category.icon || '-' }}</TableCell>
                <TableCell>{{ category.sortOrder }}</TableCell>
                <TableCell>
                  <Badge :class="statusColor(category.status)">
                    {{ statusText(category.status) }}
                  </Badge>
                </TableCell>
                <TableCell>{{ new Date(category.createTime).toLocaleString('zh-CN') }}</TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button variant="ghost" size="sm" @click="handleEdit(category)">
                      <Edit class="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="toggleStatus(category.id)">
                      {{ category.status === 1 ? '禁用' : '启用' }}
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleDelete(category.id)">
                      <Trash2 class="w-4 h-4 text-red-600" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleAdd(category.id)">
                      <Plus class="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              <template v-if="category.children && expandedRows.has(category.id)">
                <TableRow
                  v-for="child in category.children"
                  :key="child.id"
                  class="bg-gray-50"
                >
                  <TableCell>
                    <Checkbox
                      :checked="selectedCategories.includes(child.id)"
                      @update:checked="(checked: boolean) => {
                        if (checked) selectedCategories.push(child.id)
                        else selectedCategories = selectedCategories.filter(id => id !== child.id)
                      }"
                    />
                  </TableCell>
                  <TableCell class="pl-12">{{ child.name }}</TableCell>
                  <TableCell>{{ child.icon || '-' }}</TableCell>
                  <TableCell>{{ child.sortOrder }}</TableCell>
                  <TableCell>
                    <Badge :class="statusColor(child.status)">
                      {{ statusText(child.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ new Date(child.createTime).toLocaleString('zh-CN') }}</TableCell>
                  <TableCell>
                    <div class="flex gap-2">
                      <Button variant="ghost" size="sm" @click="handleEdit(child)">
                        <Edit class="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" @click="toggleStatus(child.id)">
                        {{ child.status === 1 ? '禁用' : '启用' }}
                      </Button>
                      <Button variant="ghost" size="sm" @click="handleDelete(child.id)">
                        <Trash2 class="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </template>
            </template>
          </TableBody>
        </Table>

        <div class="flex justify-end mt-4 gap-2">
          <Button
            variant="outline"
            :disabled="pagination.page <= 1"
            @click="pagination.page--; loadCategories()"
          >
            上一页
          </Button>
          <span class="px-3 py-2 text-sm">
            第 {{ pagination.page }} / {{ Math.ceil(pagination.total / pagination.pageSize) }} 页
          </span>
          <Button
            variant="outline"
            :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)"
            @click="pagination.page++; loadCategories()"
          >
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>分类名称</Label>
            <Input v-model="categoryForm.name" placeholder="请输入分类名称" />
          </div>
          <div class="space-y-2">
            <Label>图标</Label>
            <Input v-model="categoryForm.icon" placeholder="请输入图标 class" />
          </div>
          <div class="space-y-2">
            <Label>排序</Label>
            <Input v-model.number="categoryForm.sortOrder" type="number" placeholder="数值越小越靠前" />
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="categoryForm.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="1">启用</SelectItem>
                <SelectItem :value="0">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>描述</Label>
            <Input v-model="categoryForm.description" placeholder="请输入分类描述" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">
            <Save class="w-4 h-4 mr-2" />
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
