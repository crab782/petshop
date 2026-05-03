<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { useAsync, useForm } from '@/composables'
import { getAllServiceCategories, type Category, type CategoryFormData } from '@/api/merchant'
import { Plus, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import Badge from '@/components/ui/badge/Badge.vue'
import { deleteServiceCategory, createServiceCategory, updateServiceCategory } from '@/api/merchant'

const router = useRouter()

const categoryListAsync = useAsync<Category[]>(async () => {
  try {
    const data = await getAllServiceCategories()
    return data
  } catch (error) {
    toast.error('获取分类列表失败')
    return []
  }
})

const categoryList = ref<Category[]>([])

const createDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const currentCategory = ref<Category | null>(null)

const createForm = useForm<CategoryFormData>({
  name: '',
  description: '',
  icon: '',
  sort: 0,
  status: 1
})

const editForm = useForm<CategoryFormData>({
  name: '',
  description: '',
  icon: '',
  sort: 0,
  status: 1
})

const formErrors = ref<Record<string, string>>({})

const validate = (data: CategoryFormData) => {
  const errors: Record<string, string> = {}
  if (!data.name || !data.name.trim()) {
    errors.name = '请输入分类名称'
  }
  if (data.description && data.description.length > 255) {
    errors.description = '描述内容不能超过255个字符'
  }
  if (data.icon && data.icon.length > 50) {
    errors.icon = '图标名称不能超过50个字符'
  }
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const fetchCategories = async () => {
  const data = await categoryListAsync.execute()
  if (data) {
    categoryList.value = data
  }
}

const openCreateDialog = () => {
  createForm.reset()
  formErrors.value = {}
  createDialogVisible.value = true
}

const handleCreate = async () => {
  if (!validate(createForm.formData)) {
    return
  }

  try {
    await createServiceCategory(createForm.formData)
    toast.success('创建成功')
    createDialogVisible.value = false
    fetchCategories()
  } catch (error) {
    toast.error('创建失败')
  }
}

const openEditDialog = (category: Category) => {
  editForm.formData = {
    name: category.name,
    description: category.description || '',
    icon: category.icon || '',
    sort: category.sort,
    status: category.status
  }
  formErrors.value = {}
  currentCategory.value = category
}

const handleEdit = async () => {
  if (!validate(editForm.formData) || !currentCategory.value) {
    return
  }

  try {
    await updateServiceCategory(currentCategory.value.id, editForm.formData)
    toast.success('更新成功')
    fetchCategories()
  } catch (error) {
    toast.error('更新失败')
  }
}

const openDeleteDialog = (category: Category) => {
  currentCategory.value = category
  deleteDialogVisible.value = true
}

const handleDelete = async () => {
  if (!currentCategory.value) {
    return
  }

  try {
    await deleteServiceCategory(currentCategory.value.id)
    toast.success('删除成功')
    deleteDialogVisible.value = false
    fetchCategories()
  } catch (error) {
    toast.error('删除失败')
  }
}

const toggleStatus = async (category: Category) => {
  const newStatus = category.status === 1 ? 0 : 1

  try {
    await updateServiceCategory(category.id, {
      name: category.name,
      description: category.description || '',
      icon: category.icon || '',
      sort: category.sort,
      status: newStatus
    })
    toast.success('状态更新成功')
    fetchCategories()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchCategories()
})
</script>

<template>
  <div class="categories-page">
    <div class="page-header">
      <h1 class="page-title">分类管理</h1>
      <Button variant="default" @click="openCreateDialog">
        <Plus class="w-4 h-4 mr-1" />
        添加分类
      </Button>
    </div>

    <div v-if="categoryListAsync.loading.value" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else>
      <div class="rounded-md border">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b bg-gray-50/50">
                <th class="h-10 px-4 text-left font-medium text-gray-500">分类名称</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">描述</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">排序</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">创建时间</th>
                <th class="h-10 px-4 text-right font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="categoryList.length === 0">
                <td colspan="6" class="h-24 text-center text-gray-500">
                  暂无分类数据
                </td>
              </tr>
              <tr v-for="category in categoryList" :key="category.id" class="border-b transition-colors hover:bg-gray-50/30">
                <td class="px-4 py-3 font-medium">{{ category.name }}</td>
                <td class="px-4 py-3 max-w-[200px] truncate">{{ category.description || '-' }}</td>
                <td class="px-4 py-3">{{ category.sort }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="category.status === 1 ? 'default' : 'secondary'">
                    {{ category.status === 1 ? '启用' : '禁用' }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ formatDate(category.createdAt) }}</td>
                <td class="px-4 py-3 text-right">
                  <div class="flex gap-1 justify-end">
                    <Button variant="ghost" size="sm" @click="toggleStatus(category)">
                      <CheckCircle v-if="category.status === 0" class="w-4 h-4" />
                      <XCircle v-else class="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="openEditDialog(category)">
                      <Pencil class="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="openDeleteDialog(category)">
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <Dialog v-model:open="createDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>添加分类</DialogTitle>
        </DialogHeader>

        <form @submit.prevent="handleCreate" class="space-y-4">
          <div class="space-y-2">
            <Label for="create-name">分类名称 <span class="text-red-500">*</span></Label>
            <Input
              id="create-name"
              v-model="createForm.formData.name"
              placeholder="请输入分类名称"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</p>
          </div>

          <div class="space-y-2">
            <Label for="create-description">描述</Label>
            <textarea
              id="create-description"
              v-model="createForm.formData.description"
              placeholder="请输入分类描述（可选）"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              :class="{ 'border-red-500': formErrors.description }"
            />
            <p v-if="formErrors.description" class="text-sm text-red-500">{{ formErrors.description }}</p>
          </div>

          <div class="space-y-2">
            <Label for="create-icon">图标</Label>
            <Input
              id="create-icon"
              v-model="createForm.formData.icon"
              placeholder="请输入图标名称（可选）"
              :class="{ 'border-red-500': formErrors.icon }"
            />
            <p v-if="formErrors.icon" class="text-sm text-red-500">{{ formErrors.icon }}</p>
          </div>

          <div class="space-y-2">
            <Label for="create-sort">排序</Label>
            <Input
              id="create-sort"
              v-model.number="createForm.formData.sort"
              type="number"
              placeholder="请输入排序值"
            />
          </div>
        </form>

        <DialogFooter>
          <Button variant="outline" @click="createDialogVisible = false">取消</Button>
          <Button variant="default" @click="handleCreate">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="!!currentCategory && !deleteDialogVisible" @update:open="(open: boolean) => { if (!open) currentCategory = null }">
      <DialogContent v-if="currentCategory" class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>编辑分类</DialogTitle>
        </DialogHeader>

        <form @submit.prevent="handleEdit" class="space-y-4">
          <div class="space-y-2">
            <Label for="edit-name">分类名称 <span class="text-red-500">*</span></Label>
            <Input
              id="edit-name"
              v-model="editForm.formData.name"
              placeholder="请输入分类名称"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</p>
          </div>

          <div class="space-y-2">
            <Label for="edit-description">描述</Label>
            <textarea
              id="edit-description"
              v-model="editForm.formData.description"
              placeholder="请输入分类描述（可选）"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              :class="{ 'border-red-500': formErrors.description }"
            />
            <p v-if="formErrors.description" class="text-sm text-red-500">{{ formErrors.description }}</p>
          </div>

          <div class="space-y-2">
            <Label for="edit-icon">图标</Label>
            <Input
              id="edit-icon"
              v-model="editForm.formData.icon"
              placeholder="请输入图标名称（可选）"
              :class="{ 'border-red-500': formErrors.icon }"
            />
            <p v-if="formErrors.icon" class="text-sm text-red-500">{{ formErrors.icon }}</p>
          </div>

          <div class="space-y-2">
            <Label for="edit-sort">排序</Label>
            <Input
              id="edit-sort"
              v-model.number="editForm.formData.sort"
              type="number"
              placeholder="请输入排序值"
            />
          </div>
        </form>

        <DialogFooter>
          <Button variant="outline" @click="currentCategory = null">取消</Button>
          <Button variant="default" @click="handleEdit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <AlertDialog v-model:open="deleteDialogVisible">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>
            确定要删除分类 "{{ currentCategory?.name }}" 吗？此操作不可恢复。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteDialogVisible = false">取消</AlertDialogCancel>
          <AlertDialogAction @click="handleDelete">确定</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<style scoped>
.categories-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}
</style>
