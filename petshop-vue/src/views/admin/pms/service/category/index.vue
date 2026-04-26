<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getServiceCategoryTree,
  createServiceCategory,
  updateServiceCategory,
  deleteServiceCategory,
  updateServiceCategoryStatus,
  type ServiceCategory,
  type ServiceCategoryRequest
} from '@/api/pms/service-control'
import {
  Plus,
  Edit,
  Delete,
  Search,
  Refresh,
  Check,
  Close,
  Sort
} from '@element-plus/icons-vue'
import draggable from 'vuedraggable'

const loading = ref(false)
const categoryTree = ref<ServiceCategory[]>([])
const searchQuery = ref('')
const expandedKeys = ref<number[]>([])

const dialogVisible = ref(false)
const dialogTitle = computed(() => editingCategory.value ? '编辑分类' : '添加分类')
const editingCategory = ref<ServiceCategory | null>(null)
const submitting = ref(false)

const categoryForm = ref<ServiceCategoryRequest>({
  name: '',
  parentId: undefined,
  level: 1,
  sort: 0,
  icon: '',
  status: 'enabled'
})

const formRef = ref()

const formRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { max: 100, message: '分类名称不能超过 100 个字符', trigger: 'blur' }
  ]
}

const filteredTree = computed(() => {
  if (!searchQuery.value) return categoryTree.value

  const filterNode = (node: ServiceCategory): ServiceCategory | null => {
    const matches = node.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const children = node.children?.map(filterNode).filter(Boolean) as ServiceCategory[]

    if (matches || children.length > 0) {
      return {
        ...node,
        children: children.length > 0 ? children : undefined
      }
    }
    return null
  }

  return categoryTree.value.map(filterNode).filter(Boolean) as ServiceCategory[]
})

const handleSearch = () => {
  // 搜索时自动展开所有节点
  if (searchQuery.value) {
    expandAllNodes(categoryTree.value)
  }
}

const handleReset = () => {
  searchQuery.value = ''
  loadCategories()
}

const expandAllNodes = (nodes: ServiceCategory[]) => {
  nodes.forEach(node => {
    expandedKeys.value.push(node.id)
    if (node.children) {
      expandAllNodes(node.children)
    }
  })
}

const handleAdd = (parent?: ServiceCategory) => {
  editingCategory.value = null
  categoryForm.value = {
    name: '',
    parentId: parent?.id,
    level: parent ? (parent.level || 1) + 1 : 1,
    sort: 0,
    icon: '',
    status: 'enabled'
  }
  dialogVisible.value = true
}

const handleEdit = (category: ServiceCategory) => {
  editingCategory.value = category
  categoryForm.value = {
    name: category.name,
    parentId: category.parentId,
    level: category.level,
    sort: category.sort,
    icon: category.icon,
    status: category.status
  }
  dialogVisible.value = true
}

const handleDelete = async (category: ServiceCategory) => {
  if (category.children && category.children.length > 0) {
    ElMessage.warning('该分类下存在子分类，无法删除')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除分类 "${category.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await deleteServiceCategory(category.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadCategories()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting category:', error)
    }
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()

    submitting.value = true
    let res

    if (editingCategory.value) {
      res = await updateServiceCategory(editingCategory.value.id, categoryForm.value)
    } else {
      res = await createServiceCategory(categoryForm.value)
    }

    if (res.code === 200) {
      ElMessage.success(editingCategory.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadCategories()
    }
  } catch (error: any) {
    if (error.message !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error saving category:', error)
    }
  } finally {
    submitting.value = false
  }
}

const handleStatusChange = async (category: ServiceCategory) => {
  const newStatus = category.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'

  try {
    await ElMessageBox.confirm(
      `确定要${action}分类 "${category.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await updateServiceCategoryStatus(category.id, newStatus)
    if (res.code === 200) {
      ElMessage.success(`${action}成功`)
      loadCategories()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error('Error updating status:', error)
    }
  }
}

const handleSortChange = async (categories: ServiceCategory[]) => {
  categories.forEach((category, index) => {
    category.sort = index
  })
  // TODO: 调用后端 API 批量更新排序
  ElMessage.success('排序已更新')
}

const loadCategories = async () => {
  loading.value = true
  try {
    const res = await getServiceCategoryTree()
    if (res.code === 200 && res.data) {
      categoryTree.value = res.data
    }
  } catch (error) {
    ElMessage.error('加载分类树失败')
    console.error('Error loading categories:', error)
  } finally {
    loading.value = false
  }
}

const getStatusTagType = (status: string) => {
  return status === 'enabled' ? 'success' : 'info'
}

const getStatusText = (status: string) => {
  return status === 'enabled' ? '启用' : '禁用'
}

const getLevelTagType = (level: number) => {
  const types: Record<number, string> = {
    1: '',
    2: 'success',
    3: 'warning'
  }
  return types[level] || 'info'
}

onMounted(() => {
  loadCategories()
})
</script>

<template>
  <div class="service-category">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>分类管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入分类名称"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" @click="handleAdd()">
            <el-icon><Plus /></el-icon> 添加根分类
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="category-tree">
        <el-table
          :data="filteredTree"
          v-loading="loading"
          row-key="id"
          stripe
          style="width: 100%"
          :default-expand-all="true"
        >
          <el-table-column prop="name" label="分类名称" min-width="200">
            <template #default="{ row }">
              <span>{{ row.name }}</span>
              <el-tag v-if="row.icon" size="small" style="margin-left: 8px">
                <el-icon><component :is="row.icon" /></el-icon>
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="level" label="层级" width="100">
            <template #default="{ row }">
              <el-tag :type="getLevelTagType(row.level)" size="small">
                第{{ row.level }}级
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="sort" label="排序" width="80" />

          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-switch
                v-model="row.status"
                :active-value="'enabled'"
                :inactive-value="'disabled'"
                @change="handleStatusChange(row)"
              />
            </template>
          </el-table-column>

          <el-table-column prop="createdAt" label="创建时间" width="180" />

          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                :icon="Plus"
                @click="handleAdd(row)"
              >
                添加子分类
              </el-button>
              <el-button
                type="primary"
                size="small"
                :icon="Edit"
                @click="handleEdit(row)"
              >
                编辑
              </el-button>
              <el-button
                type="danger"
                size="small"
                :icon="Delete"
                @click="handleDelete(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="formRef?.resetFields()"
    >
      <el-form
        ref="formRef"
        :model="categoryForm"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input
            v-model="categoryForm.name"
            placeholder="请输入分类名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="父分类">
          <el-input
            :value="editingCategory?.parentName || '根分类'"
            disabled
          />
        </el-form-item>

        <el-form-item label="分类层级">
          <el-input-number
            v-model="categoryForm.level"
            :min="1"
            :max="3"
            disabled
          />
        </el-form-item>

        <el-form-item label="排序">
          <el-input-number
            v-model="categoryForm.sort"
            :min="0"
          />
        </el-form-item>

        <el-form-item label="分类图标">
          <el-input
            v-model="categoryForm.icon"
            placeholder="请输入图标名称（可选）"
            clearable
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-radio-group v-model="categoryForm.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.service-category {
  padding: 20px;

  .el-breadcrumb {
    margin-bottom: 20px;
  }

  .search-card {
    margin-top: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    margin-top: 20px;

    .category-tree {
      :deep(.el-table__expand-icon) {
        font-size: 16px;
      }

      :deep(.el-table__row) {
        &:hover {
          background-color: #f5f7fa;
        }
      }
    }
  }
}
</style>
