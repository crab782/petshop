<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  getProductCategories,
  deleteProductCategory,
  toggleProductCategory
} from '@/api/productCategory'
import { Plus, Edit, Trash2, Settings, Upload, Download, Search, RefreshCw } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'

interface Category {
  id: number
  name: string
  icon: string
  sort: number
  status: boolean
  children?: Category[]
  productCount: number
  createdAt: string
}

const router = useRouter()
const loading = ref(false)
const categoryTree = ref<Category[]>([])
const searchKeyword = ref('')
const expandedKeys = ref<Set<number>>(new Set())

const loadCategoryTree = async () => {
  loading.value = true
  try {
    const data = await getProductCategories({ keyword: searchKeyword.value })
    categoryTree.value = data || []
    expandedKeys.value = new Set(data.map((c: Category) => c.id))
  } catch (error: any) {
    toast.error(error.message || '加载类目列表失败')
    console.error('Error loading category tree:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  loadCategoryTree()
}

const handleReset = () => {
  searchKeyword.value = ''
  loadCategoryTree()
}

const handleAdd = () => {
  router.push({ path: '/admin/product-categories/edit' })
}

const handleEdit = (row: Category) => {
  router.push({ path: '/admin/product-categories/edit', query: { id: row.id } })
}

const handleManageAttributes = (row: Category) => {
  router.push({ 
    path: '/admin/product-categories/attributes',
    query: { categoryId: row.id }
  })
}

const handleDelete = (row: Category) => {
  if (row.children && row.children.length > 0) {
    toast.warning('该类目下有子类目，无法删除')
    return
  }
  
  if (!confirm(`确定要删除类目"${row.name}"吗？此操作不可恢复！`)) return
  
  const deleteAction = async () => {
    try {
      await deleteProductCategory(row.id)
      toast.success('删除成功')
      loadCategoryTree()
    } catch (error: any) {
      toast.error(error.message || '删除失败，请重试')
      console.error('Error deleting category:', error)
    }
  }
  deleteAction()
}

const handleToggleStatus = async (row: Category) => {
  try {
    await toggleProductCategory(row.id)
    row.status = !row.status
    toast.success(row.status ? '启用成功' : '禁用成功')
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error toggling category:', error)
  }
}

const handleImport = () => {
  router.push({ path: '/admin/product-categories/import' })
}

const handleExport = async () => {
  try {
    const response = await fetch('/api/admin/product-categories/export')
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '商品类目导出.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败，请重试')
    console.error('Error exporting categories:', error)
  }
}

const toggleExpand = (id: number) => {
  if (expandedKeys.value.has(id)) {
    expandedKeys.value.delete(id)
  } else {
    expandedKeys.value.add(id)
  }
}

const isExpanded = (id: number): boolean => {
  return expandedKeys.value.has(id)
}

onMounted(() => {
  loadCategoryTree()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold">商品类目管理</h2>
      <div class="flex gap-3">
        <Button @click="handleAdd">
          <Plus class="h-4 w-4 mr-2" />
          新建类目
        </Button>
        <Button variant="outline" @click="handleImport">
          <Upload class="h-4 w-4 mr-2" />
          导入
        </Button>
        <Button variant="outline" @click="handleExport">
          <Download class="h-4 w-4 mr-2" />
          导出
        </Button>
      </div>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex gap-4 items-end">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">关键字搜索</label>
            <Input
              v-model="searchKeyword"
              placeholder="请输入类目名称"
              class="w-64"
              @keyup.enter="handleSearch"
            />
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
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20">类目 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">类目名称</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">商品数量</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">排序</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">状态</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-64">操作</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="category in categoryTree" :key="category.id">
                <tr class="border-b last:border-0 hover:bg-muted/50">
                  <td class="py-3 px-4 text-sm">{{ category.id }}</td>
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2">
                      <button
                        v-if="category.children && category.children.length > 0"
                        @click="toggleExpand(category.id)"
                        class="text-muted-foreground hover:text-foreground"
                      >
                        <span v-if="isExpanded(category.id)">▼</span>
                        <span v-else>▶</span>
                      </button>
                      <span v-else class="w-4"></span>
                      <span class="font-medium">{{ category.name }}</span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-sm text-center">{{ category.productCount }}</td>
                  <td class="py-3 px-4 text-sm text-center">{{ category.sort }}</td>
                  <td class="py-3 px-4 text-center">
                    <Switch 
                      :model-value="category.status"
                      @update:model-value="handleToggleStatus(category)"
                    />
                  </td>
                  <td class="py-3 px-4 text-sm text-center">{{ category.createdAt }}</td>
                  <td class="py-3 px-4">
                    <div class="flex gap-1">
                      <Button variant="ghost" size="sm" @click="handleEdit(category)">
                        <Edit class="h-3 w-3 mr-1" />
                        编辑
                      </Button>
                      <Button variant="ghost" size="sm" @click="handleManageAttributes(category)">
                        <Settings class="h-3 w-3 mr-1" />
                        属性
                      </Button>
                      <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="handleDelete(category)">
                        <Trash2 class="h-3 w-3 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <template v-if="category.children && category.children.length > 0 && isExpanded(category.id)">
                  <tr 
                    v-for="child in category.children" 
                    :key="child.id"
                    class="border-b last:border-0 hover:bg-muted/50 bg-muted/30"
                  >
                    <td class="py-3 px-4 text-sm pl-8">{{ child.id }}</td>
                    <td class="py-3 px-4 pl-8">
                      <span class="font-medium">└ {{ child.name }}</span>
                    </td>
                    <td class="py-3 px-4 text-sm text-center">{{ child.productCount }}</td>
                    <td class="py-3 px-4 text-sm text-center">{{ child.sort }}</td>
                    <td class="py-3 px-4 text-center">
                      <Switch 
                        :model-value="child.status"
                        @update:model-value="handleToggleStatus(child)"
                      />
                    </td>
                    <td class="py-3 px-4 text-sm text-center">{{ child.createdAt }}</td>
                    <td class="py-3 px-4">
                      <div class="flex gap-1">
                        <Button variant="ghost" size="sm" @click="handleEdit(child)">
                          <Edit class="h-3 w-3 mr-1" />
                          编辑
                        </Button>
                        <Button variant="ghost" size="sm" @click="handleManageAttributes(child)">
                          <Settings class="h-3 w-3 mr-1" />
                          属性
                        </Button>
                        <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="handleDelete(child)">
                          <Trash2 class="h-3 w-3 mr-1" />
                          删除
                        </Button>
                      </div>
                    </td>
                  </tr>
                </template>
              </template>
              <tr v-if="categoryTree.length === 0">
                <td colspan="7" class="py-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
