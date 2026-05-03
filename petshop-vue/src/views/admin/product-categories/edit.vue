<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getProductCategoryDetail,
  createProductCategory,
  updateProductCategory,
  getProductCategories
} from '@/api/productCategory'

interface FormData {
  name: string
  parentId: number | null
  parentName: string
  icon: string
  sort: number
  status: boolean
  description: string
}

interface Category {
  id: number
  name: string
  children?: Category[]
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const submitLoading = ref(false)
const categoryTree = ref<Category[]>([])

const isEdit = computed(() => !!route.query.id)

const formData = reactive<FormData>({
  name: '',
  parentId: null,
  parentName: '',
  icon: '',
  sort: 0,
  status: true,
  description: ''
})

const loadCategoryTree = async () => {
  try {
    const data = await getProductCategories()
    categoryTree.value = data || []
  } catch (error: any) {
    console.error('Error loading category tree:', error)
  }
}

const loadCategoryDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getProductCategoryDetail(id)
    Object.assign(formData, data)
  } catch (error: any) {
    toast.error(error.message || '加载类目详情失败')
    console.error('Error loading category detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ path: '/admin/product-categories' })
}

const handleSubmit = async () => {
  if (!formData.name) {
    toast.warning('请输入类目名称')
    return
  }

  submitLoading.value = true
  try {
    const data = { ...formData }

    if (isEdit.value && route.query.id) {
      await updateProductCategory(route.query.id, data)
      toast.success('更新成功')
    } else {
      await createProductCategory(data)
      toast.success('创建成功')
    }

    handleBack()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
    console.error('Error saving category:', error)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  loadCategoryTree()
  if (isEdit.value) {
    loadCategoryDetail()
  }
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
      <h2 class="text-xl font-semibold">{{ isEdit ? '编辑类目' : '新建类目' }}</h2>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <form v-else class="space-y-6 max-w-[600px]">
          <div class="space-y-2">
            <Label required>类目名称</Label>
            <Input
              v-model="formData.name"
              placeholder="请输入类目名称"
              maxlength="50"
            />
          </div>

          <div class="space-y-2">
            <Label>上级类目</Label>
            <Select v-model="formData.parentId">
              <SelectTrigger>
                <SelectValue placeholder="请选择上级类目（不选则为一级类目）" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="0">无（一级类目）</SelectItem>
                <template v-for="category in categoryTree" :key="category.id">
                  <SelectItem :value="category.id">{{ category.name }}</SelectItem>
                  <template v-if="category.children && category.children.length > 0">
                    <SelectItem 
                      v-for="child in category.children" 
                      :key="child.id" 
                      :value="child.id"
                    >
                      └ {{ child.name }}
                    </SelectItem>
                  </template>
                </template>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>类目图标</Label>
            <Input
              v-model="formData.icon"
              placeholder="请输入图标 URL 或图标类名"
            />
          </div>

          <div class="space-y-2">
            <Label>排序</Label>
            <Input
              v-model.number="formData.sort"
              type="number"
              placeholder="请输入排序值（数值越大越靠前）"
              min="0"
            />
          </div>

          <div class="flex items-center justify-between p-4 border rounded-lg w-48">
            <Label class="cursor-pointer">启用状态</Label>
            <Switch v-model="formData.status" />
          </div>

          <div class="space-y-2">
            <Label>类目描述</Label>
            <textarea
              v-model="formData.description"
              placeholder="请输入类目描述"
              rows="4"
              maxlength="200"
              class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <hr class="border-border" />

          <div class="flex gap-3">
            <Button type="button" :disabled="submitLoading" @click="handleSubmit">
              {{ submitLoading ? '保存中...' : '保存' }}
            </Button>
            <Button type="button" variant="outline" @click="handleBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
