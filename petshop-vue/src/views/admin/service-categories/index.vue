<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Download, Upload, Expand, Fold } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import {
  getServiceCategoryTree,
  deleteServiceCategory,
  exportServiceCategories
} from '@/api/serviceCategory'
import { useRouter } from 'vue-router'
import CategoryTree from './tree.vue'

interface ServiceCategory {
  id: number
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
  hasChildren: boolean
  children?: ServiceCategory[]
}

const router = useRouter()
const loading = ref(false)
const categoryTree = ref<ServiceCategory[]>([])
const selectedCategories = ref<ServiceCategory[]>([])
const isExpandAll = ref(true)
const searchKeyword = ref('')

const loadCategoryTree = async () => {
  loading.value = true
  try {
    const data = await getServiceCategoryTree()
    categoryTree.value = data || []
  } catch (error: any) {
    toast.error(error.message || '加载类目树失败')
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

const handleToggleExpand = () => {
  isExpandAll.value = !isExpandAll.value
}

const handleAddRoot = () => {
  router.push({ path: '/admin/service-categories/edit' })
}

const handleEdit = (row: ServiceCategory) => {
  router.push({ path: '/admin/service-categories/edit', query: { id: row.id } })
}

const handleAddChild = (row: ServiceCategory) => {
  router.push({
    path: '/admin/service-categories/edit',
    query: { parentId: row.id, parentName: row.name }
  })
}

const handleDelete = async (row: ServiceCategory) => {
  if (row.hasChildren) {
    toast.warning('该类目下存在子类目，无法删除')
    return
  }

  if (!confirm(`确定要删除类目"${row.name}"吗？此操作不可恢复！`)) return

  try {
    await deleteServiceCategory(row.id)
    toast.success('删除成功')
    loadCategoryTree()
  } catch (error: any) {
    toast.error(error.message || '删除失败，请重试')
    console.error('Error deleting category:', error)
  }
}

const handleExport = async () => {
  try {
    const blob = await exportServiceCategories({})
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `服务类目_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败')
    console.error('Error exporting categories:', error)
  }
}

const handleImport = () => {
  router.push({ path: '/admin/service-categories/import' })
}

const handleNodeChange = () => {
  loadCategoryTree()
}

onMounted(() => {
  loadCategoryTree()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h2 class="text-2xl font-bold">服务类目管理</h2>
      <div class="flex flex-wrap gap-2">
        <Button @click="handleAddRoot">
          <Plus class="w-4 h-4 mr-2" />
          添加根类目
        </Button>
        <Button variant="outline" @click="handleImport">
          <Upload class="w-4 h-4 mr-2" />
          批量导入
        </Button>
        <Button variant="outline" @click="handleExport">
          <Download class="w-4 h-4 mr-2" />
          批量导出
        </Button>
      </div>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-center">
          <div class="flex-1 min-w-[250px] max-w-[400px]">
            <Input
              v-model="searchKeyword"
              placeholder="请输入类目名称或编码"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
            <Button variant="outline" @click="handleToggleExpand">
              <Expand v-if="!isExpandAll" class="w-4 h-4 mr-2" />
              <Fold v-else class="w-4 h-4 mr-2" />
              {{ isExpandAll ? '折叠全部' : '展开全部' }}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>服务类目树</CardTitle>
      </CardHeader>
      <CardContent class="pt-0">
        <CategoryTree
          ref="categoryTreeRef"
          :data="categoryTree"
          :loading="loading"
          :expand-all="isExpandAll"
          @edit="handleEdit"
          @add-child="handleAddChild"
          @delete="handleDelete"
          @node-change="handleNodeChange"
        />
      </CardContent>
    </Card>
  </div>
</template>
