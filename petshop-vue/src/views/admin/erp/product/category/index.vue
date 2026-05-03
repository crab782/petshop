<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>商品管理</span>
      <span>/</span>
      <span class="text-foreground">分类管理</span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card class="lg:col-span-1">
        <template #header>
          <div class="flex justify-between items-center">
            <span class="text-lg font-semibold">分类树</span>
            <Button size="sm" @click="handleAddRoot">
              <Plus class="w-4 h-4 mr-1" />
              添加根分类
            </Button>
          </div>
        </template>

        <div class="p-4">
          <Input v-model="searchKeyword" placeholder="搜索分类名称" class="mb-4" @keyup.enter="handleSearchCategory" />
          
          <div v-if="loadingTree" class="py-8 text-center text-muted-foreground">
            <svg class="animate-spin h-5 w-5 mx-auto mb-2" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            加载中...
          </div>
          
          <div v-else-if="filteredCategories.length === 0" class="py-8 text-center text-muted-foreground">
            暂无分类数据
          </div>
          
          <div v-else class="space-y-1 max-h-96 overflow-y-auto">
            <template v-for="category in filteredCategories" :key="category.id">
              <div
                class="flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
                :class="{ 'bg-primary/10': selectedCategory?.id === category.id }"
                @click="handleSelectCategory(category)"
              >
                <div class="flex items-center gap-2">
                  <button
                    v-if="category.children && category.children.length > 0"
                    @click.stop="toggleCategory(category.id)"
                    class="p-0.5 hover:bg-muted rounded"
                  >
                    <ChevronRight
                      class="w-4 h-4 transition-transform"
                      :class="{ 'rotate-90': expandedKeys.includes(category.id) }"
                    />
                  </button>
                  <span v-else class="w-5"></span>
                  <Folder class="w-4 h-4 text-muted-foreground" />
                  <span class="text-sm">{{ category.name }}</span>
                  <Badge v-if="category.status === 'inactive'" variant="secondary" class="text-xs">停用</Badge>
                </div>
                <div class="flex items-center gap-1">
                  <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleAddChild(category)">
                    <Plus class="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleEdit(category)">
                    <Pencil class="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-red-500 hover:text-red-600" @click.stop="handleDelete(category)">
                    <Trash2 class="w-3 h-3" />
                  </Button>
                </div>
              </div>
              
              <div v-if="expandedKeys.includes(category.id) && category.children" class="ml-4 space-y-1">
                <div
                  v-for="child in category.children"
                  :key="child.id"
                  class="flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
                  :class="{ 'bg-primary/10': selectedCategory?.id === child.id }"
                  @click="handleSelectCategory(child)"
                >
                  <div class="flex items-center gap-2">
                    <span class="w-5"></span>
                    <Folder class="w-4 h-4 text-muted-foreground" />
                    <span class="text-sm">{{ child.name }}</span>
                    <Badge v-if="child.status === 'inactive'" variant="secondary" class="text-xs">停用</Badge>
                  </div>
                  <div class="flex items-center gap-1">
                    <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleEdit(child)">
                      <Pencil class="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-red-500 hover:text-red-600" @click.stop="handleDelete(child)">
                      <Trash2 class="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </Card>

      <Card class="lg:col-span-2">
        <template #header>
          <div class="flex justify-between items-center">
            <span class="text-lg font-semibold">
              {{ selectedCategory ? `分类详情 - ${selectedCategory.name}` : '分类详情' }}
            </span>
            <Button v-if="selectedCategory" size="sm" variant="outline" @click="selectedCategory = null">
              取消选择
            </Button>
          </div>
        </template>

        <div v-if="!selectedCategory" class="py-16 text-center text-muted-foreground">
          <FolderOpen class="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>请从左侧选择一个分类查看详情</p>
        </div>

        <div v-else class="p-4 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">分类ID</label>
              <p class="text-sm font-medium">{{ selectedCategory.id }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">分类名称</label>
              <p class="text-sm font-medium">{{ selectedCategory.name }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">父级分类</label>
              <p class="text-sm font-medium">{{ selectedCategory.parentName || '无（根分类）' }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">排序</label>
              <p class="text-sm font-medium">{{ selectedCategory.sort }}</p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">状态</label>
              <p>
                <Badge :variant="selectedCategory.status === 'active' ? 'default' : 'secondary'">
                  {{ selectedCategory.status === 'active' ? '启用' : '停用' }}
                </Badge>
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-muted-foreground">创建时间</label>
              <p class="text-sm font-medium">{{ selectedCategory.createdAt }}</p>
            </div>
          </div>
          
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">分类描述</label>
            <p class="text-sm font-medium">{{ selectedCategory.description || '暂无描述' }}</p>
          </div>

          <div class="pt-4 border-t">
            <h4 class="text-sm font-medium mb-3">子分类列表</h4>
            <div v-if="!selectedCategory.children || selectedCategory.children.length === 0" class="py-4 text-center text-muted-foreground text-sm">
              暂无子分类
            </div>
            <div v-else class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="bg-muted/50">
                    <th class="px-4 py-2 text-left text-sm font-medium border-b">名称</th>
                    <th class="px-4 py-2 text-center text-sm font-medium border-b">排序</th>
                    <th class="px-4 py-2 text-center text-sm font-medium border-b">状态</th>
                    <th class="px-4 py-2 text-left text-sm font-medium border-b">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="child in selectedCategory.children" :key="child.id" class="hover:bg-muted/30">
                    <td class="px-4 py-2 text-sm border-b">{{ child.name }}</td>
                    <td class="px-4 py-2 text-sm text-center border-b">{{ child.sort }}</td>
                    <td class="px-4 py-2 text-sm text-center border-b">
                      <Badge :variant="child.status === 'active' ? 'default' : 'secondary'">
                        {{ child.status === 'active' ? '启用' : '停用' }}
                      </Badge>
                    </td>
                    <td class="px-4 py-2 text-sm border-b">
                      <div class="flex gap-2">
                        <Button variant="ghost" size="sm" @click="handleEdit(child)">编辑</Button>
                        <Button variant="ghost" size="sm" class="text-red-500 hover:text-red-600" @click="handleDelete(child)">删除</Button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <Dialog v-model:open="editDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑分类' : '添加分类' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">分类名称 <span class="text-red-500">*</span></label>
            <Input v-model="editForm.name" placeholder="请输入分类名称" maxlength="50" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">父级分类</label>
            <Select v-model="editForm.parentId">
              <SelectTrigger>
                <SelectValue placeholder="请选择父级分类（选填）" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="0">无（根分类）</SelectItem>
                <SelectItem v-for="cat in rootCategories" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">排序</label>
            <Input type="number" v-model="editForm.sort" placeholder="请输入排序值（默认为0）" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="editForm.status">
              <SelectTrigger>
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">启用</SelectItem>
                <SelectItem value="inactive">停用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">分类描述</label>
            <textarea v-model="editForm.description" rows="3" placeholder="请输入分类描述（选填）" maxlength="200" class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="editDialogVisible = false">取消</Button>
          <Button @click="handleSubmit" :disabled="formLoading">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Folder, FolderOpen, ChevronRight } from 'lucide-vue-next'
import {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  type Category
} from '@/api/erp/product-category'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const loadingTree = ref(false)
const categories = ref<Category[]>([])
const selectedCategory = ref<Category | null>(null)
const editDialogVisible = ref(false)
const isEdit = ref(false)
const formLoading = ref(false)
const searchKeyword = ref('')
const expandedKeys = ref<number[]>([])

const editForm = ref({
  id: 0,
  name: '',
  parentId: 0,
  sort: 0,
  status: 'active' as 'active' | 'inactive',
  description: ''
})

const rootCategories = computed(() => {
  return categories.value.filter(cat => !cat.parentId)
})

const filteredCategories = computed(() => {
  if (!searchKeyword.value) {
    return categories.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return categories.value.filter(cat => 
    cat.name.toLowerCase().includes(keyword) ||
    (cat.children && cat.children.some(child => child.name.toLowerCase().includes(keyword)))
  )
})

const fetchCategoryTree = async () => {
  loadingTree.value = true
  try {
    const res = await getCategoryTree()
    categories.value = res.data || []
  } catch {
    toast.error('获取分类树失败')
  } finally {
    loadingTree.value = false
  }
}

const toggleCategory = (id: number) => {
  const index = expandedKeys.value.indexOf(id)
  if (index > -1) {
    expandedKeys.value.splice(index, 1)
  } else {
    expandedKeys.value.push(id)
  }
}

const handleSelectCategory = (category: Category) => {
  selectedCategory.value = category
}

const handleSearchCategory = () => {
  // Search is handled by computed property
}

const handleAddRoot = () => {
  isEdit.value = false
  editForm.value = {
    id: 0,
    name: '',
    parentId: 0,
    sort: 0,
    status: 'active',
    description: ''
  }
  editDialogVisible.value = true
}

const handleAddChild = (parent: Category) => {
  isEdit.value = false
  editForm.value = {
    id: 0,
    name: '',
    parentId: parent.id,
    sort: 0,
    status: 'active',
    description: ''
  }
  editDialogVisible.value = true
}

const handleEdit = (category: Category) => {
  isEdit.value = true
  editForm.value = {
    id: category.id,
    name: category.name,
    parentId: category.parentId || 0,
    sort: category.sort,
    status: category.status,
    description: category.description || ''
  }
  editDialogVisible.value = true
}

const handleDelete = async (category: Category) => {
  if (!confirm(`确定要删除分类"${category.name}"吗？`)) return
  
  try {
    await deleteCategory(category.id)
    toast.success('删除成功')
    fetchCategoryTree()
    if (selectedCategory.value?.id === category.id) {
      selectedCategory.value = null
    }
  } catch {
    toast.error('删除失败')
  }
}

const handleSubmit = async () => {
  if (!editForm.value.name.trim()) {
    toast.warning('请输入分类名称')
    return
  }
  
  try {
    formLoading.value = true
    if (isEdit.value) {
      await updateCategory(editForm.value.id, {
        name: editForm.value.name,
        parentId: editForm.value.parentId || null,
        sort: editForm.value.sort,
        status: editForm.value.status,
        description: editForm.value.description
      })
      toast.success('更新成功')
    } else {
      await createCategory({
        name: editForm.value.name,
        parentId: editForm.value.parentId || null,
        sort: editForm.value.sort,
        status: editForm.value.status,
        description: editForm.value.description
      })
      toast.success('创建成功')
    }
    editDialogVisible.value = false
    fetchCategoryTree()
  } catch {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    formLoading.value = false
  }
}

onMounted(() => {
  fetchCategoryTree()
})
</script>
