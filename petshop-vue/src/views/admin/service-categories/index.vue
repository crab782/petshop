<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getServiceCategoryTree,
  deleteServiceCategory,
  exportServiceCategories
} from '@/api/serviceCategory'
import {
  Search,
  Refresh,
  Plus,
  Download,
  Upload,
  Expand,
  Fold
} from '@element-plus/icons-vue'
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
    ElMessage.error(error.message || '加载类目树失败')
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

const handleDelete = (row: ServiceCategory) => {
  if (row.hasChildren) {
    ElMessage.warning('该类目下存在子类目，无法删除')
    return
  }

  ElMessageBox.confirm(
    `确定要删除类目"${row.name}"吗？此操作不可恢复！`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteServiceCategory(row.id)
      ElMessage.success('删除成功')
      loadCategoryTree()
    } catch (error: any) {
      ElMessage.error(error.message || '删除失败，请重试')
      console.error('Error deleting category:', error)
    }
  }).catch(() => {})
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
    ElMessage.success('导出成功')
  } catch (error: any) {
    ElMessage.error(error.message || '导出失败')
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
  <div class="service-categories-container">
    <div class="page-header">
      <h2 class="page-title">服务类目管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddRoot">
          <el-icon><Plus /></el-icon>
          添加根类目
        </el-button>
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon>
          批量导入
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          批量导出
        </el-button>
      </div>
    </div>

    <el-card shadow="hover" class="filter-card">
      <el-form inline>
        <el-form-item label="类目搜索">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入类目名称或编码"
            clearable
            style="width: 300px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button @click="handleToggleExpand">
            <el-icon>
              <Expand v-if="!isExpandAll" />
              <Fold v-else />
            </el-icon>
            {{ isExpandAll ? '折叠全部' : '展开全部' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="tree-card">
      <template #header>
        <div class="card-header">
          <span>服务类目树</span>
        </div>
      </template>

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
    </el-card>
  </div>
</template>

<style scoped>
.service-categories-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.filter-card {
  margin-bottom: 16px;
}

.tree-card {
  background: #fff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
