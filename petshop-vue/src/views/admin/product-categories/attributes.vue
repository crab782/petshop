<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  getCategoryAttributes,
  deleteCategoryAttribute,
  toggleCategoryAttribute
} from '@/api/productCategory'
import { getProductCategories } from '@/api/productCategory'
import { ArrowLeft, Plus, Edit, Trash2, Search, RefreshCw } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface CategoryAttribute {
  id: number
  name: string
  categoryId: number
  categoryName: string
  type: string
  required: boolean
  searchable: boolean
  sortable: boolean
  filterable: boolean
  valueCount: number
  sort: number
  status: boolean
  createdAt: string
}

interface Category {
  id: number
  name: string
  children?: Category[]
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const attributesList = ref<CategoryAttribute[]>([])
const categoryTree = ref<Category[]>([])
const selectedCategoryId = ref<number | null>(null)
const searchKeyword = ref('')
const selectedType = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const attributeTypeMap: Record<string, string> = {
  text: '文本',
  number: '数字',
  select: '单选',
  multi_select: '多选',
  date: '日期',
  datetime: '日期时间',
  boolean: '布尔值',
  color: '颜色',
  image: '图片'
}

const loadCategoryTree = async () => {
  try {
    const data = await getProductCategories()
    categoryTree.value = data || []
  } catch (error: any) {
    console.error('Error loading category tree:', error)
  }
}

const loadAttributesList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      categoryId: selectedCategoryId.value || undefined,
      type: selectedType.value || undefined
    }
    
    const data = await getCategoryAttributes(params)
    attributesList.value = data.records || []
    total.value = data.total || 0
  } catch (error: any) {
    toast.error(error.message || '加载属性列表失败')
    console.error('Error loading attributes list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadAttributesList()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedType.value = ''
  page.value = 1
  loadAttributesList()
}

const handleBack = () => {
  router.push({ path: '/admin/product-categories' })
}

const handleAdd = () => {
  if (!selectedCategoryId.value) {
    toast.warning('请先选择类目')
    return
  }
  const category = findCategory(categoryTree.value, selectedCategoryId.value)
  router.push({ 
    path: '/admin/product-categories/attribute-edit',
    query: { 
      categoryId: selectedCategoryId.value,
      categoryName: category?.name
    }
  })
}

const findCategory = (categories: Category[], id: number): Category | null => {
  for (const cat of categories) {
    if (cat.id === id) return cat
    if (cat.children) {
      const found = findCategory(cat.children, id)
      if (found) return found
    }
  }
  return null
}

const handleEdit = (row: CategoryAttribute) => {
  router.push({ 
    path: '/admin/product-categories/attribute-edit',
    query: { id: row.id }
  })
}

const handleDelete = (row: CategoryAttribute) => {
  if (!confirm(`确定要删除属性"${row.name}"吗？此操作不可恢复！`)) return
  
  const deleteAction = async () => {
    try {
      await deleteCategoryAttribute(row.id)
      toast.success('删除成功')
      loadAttributesList()
    } catch (error: any) {
      toast.error(error.message || '删除失败，请重试')
      console.error('Error deleting attribute:', error)
    }
  }
  deleteAction()
}

const handleToggleStatus = async (row: CategoryAttribute) => {
  try {
    await toggleCategoryAttribute(row.id)
    row.status = !row.status
    toast.success(row.status ? '启用成功' : '禁用成功')
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error toggling attribute:', error)
  }
}

const handleCategoryChange = () => {
  page.value = 1
  loadAttributesList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadAttributesList()
}

const handleCurrentChange = (currentPage: number) => {
  page.value = currentPage
  loadAttributesList()
}

watch(() => route.query.categoryId, (newVal) => {
  if (newVal) {
    selectedCategoryId.value = Number(newVal)
    loadAttributesList()
  }
}, { immediate: true })

onMounted(() => {
  loadCategoryTree()
  if (route.query.categoryId) {
    selectedCategoryId.value = Number(route.query.categoryId)
  }
  loadAttributesList()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">类目属性管理</h2>
      </div>
      <Button @click="handleAdd" :disabled="!selectedCategoryId">
        <Plus class="h-4 w-4 mr-2" />
        新建属性
      </Button>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">选择类目</label>
            <Select v-model="selectedCategoryId" @update:model-value="handleCategoryChange">
              <SelectTrigger class="w-48">
                <SelectValue placeholder="请选择类目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="category in categoryTree"
                  :key="category.id"
                  :value="category.id"
                >
                  {{ category.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">关键字搜索</label>
            <Input
              v-model="searchKeyword"
              placeholder="请输入属性名称"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">属性类型</label>
            <Select v-model="selectedType">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="(label, value) in attributeTypeMap"
                  :key="value"
                  :value="value"
                >
                  {{ label }}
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
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20">属性 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">属性名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28">所属类目</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24">属性类型</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">必填</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">可搜索</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">可筛选</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">状态</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">排序</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-40">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in attributesList" :key="row.id" class="border-b last:border-0 hover:bg-muted/50">
                <td class="py-3 px-4 text-sm">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm font-medium">{{ row.name }}</td>
                <td class="py-3 px-4 text-sm">{{ row.categoryName }}</td>
                <td class="py-3 px-4">
                  <Badge variant="secondary">
                    {{ attributeTypeMap[row.type] || row.type }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-center">
                  <Badge :variant="row.required ? 'default' : 'secondary'">
                    {{ row.required ? '是' : '否' }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-center">
                  <Badge :variant="row.searchable ? 'success' : 'secondary'">
                    {{ row.searchable ? '是' : '否' }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-center">
                  <Badge :variant="row.filterable ? 'success' : 'secondary'">
                    {{ row.filterable ? '是' : '否' }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-center">
                  <Switch 
                    :model-value="row.status"
                    @update:model-value="handleToggleStatus(row)"
                  />
                </td>
                <td class="py-3 px-4 text-sm text-center">{{ row.sort }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3 w-3 mr-1" />
                      编辑
                    </Button>
                    <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="handleDelete(row)">
                      <Trash2 class="h-3 w-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="attributesList.length === 0">
                <td colspan="10" class="py-8 text-center text-muted-foreground">
                  {{ selectedCategoryId ? '暂无数据' : '请先选择类目' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-muted-foreground">共 {{ total }} 条</span>
          <div class="flex gap-2 items-center">
            <Select :model-value="pageSize" @update:model-value="handleSizeChange">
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
                :disabled="page <= 1" 
                @click="handleCurrentChange(page - 1)"
              >
                上一页
              </Button>
              <span class="px-3 py-1 text-sm text-muted-foreground">{{ page }}</span>
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="page * pageSize >= total" 
                @click="handleCurrentChange(page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
