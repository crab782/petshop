<template>
  <div class="product-categories-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="title">商品类目管理</span>
          <div class="actions">
            <el-button type="primary" @click="handleAddRootCategory">
              <el-icon><Plus /></el-icon>
              添加根类目
            </el-button>
            <el-button @click="handleBatchImport">
              <el-icon><Upload /></el-icon>
              批量导入
            </el-button>
            <el-button @click="handleBatchExport">
              <el-icon><Download /></el-icon>
              批量导出
            </el-button>
          </div>
        </div>
      </template>

      <div class="toolbar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索类目名称或编码"
          clearable
          style="width: 300px"
          @change="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-model="statusFilter"
          placeholder="状态筛选"
          clearable
          style="width: 150px"
          @change="handleFilter"
        >
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>
        <el-button type="primary" @click="loadCategoryTree">刷新</el-button>
      </div>

      <div class="tree-container">
        <el-tree
          ref="treeRef"
          :data="categoryTree"
          :props="defaultProps"
          :load="loadNode"
          lazy
          show-checkbox
          node-key="id"
          default-expand-all
          :expand-on-click-node="false"
        >
          <template #default="{ node, data }">
            <div class="custom-tree-node">
              <span class="node-info">
                <el-icon v-if="data.icon" class="node-icon">
                  <component :is="data.icon" />
                </el-icon>
                <span class="node-name">{{ node.label }}</span>
                <el-tag v-if="data.status === 'enabled'" size="small" type="success">启用</el-tag>
                <el-tag v-else size="small" type="info">禁用</el-tag>
                <span v-if="data.attributeCount" class="attribute-count">
                  属性：{{ data.attributeCount }}
                </span>
              </span>
              <span class="node-actions">
                <el-button link type="primary" size="small" @click="handleAddChild(data)">
                  添加子类
                </el-button>
                <el-button link type="primary" size="small" @click="handleEdit(data)">
                  编辑
                </el-button>
                <el-button link type="primary" size="small" @click="handleAttributes(data)">
                  属性配置
                </el-button>
                <el-button
                  link
                  type="danger"
                  size="small"
                  :disabled="data.hasChildren"
                  @click="handleDelete(data)"
                >
                  删除
                </el-button>
              </span>
            </div>
          </template>
        </el-tree>
      </div>

      <div class="batch-actions" v-if="selectedNodes.length > 0">
        <el-button type="danger" size="small" @click="handleBatchDelete">
          批量删除 ({{ selectedNodes.length }})
        </el-button>
        <el-dropdown @command="handleBatchStatus">
          <el-button size="small">
            批量设置状态
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="enabled">启用</el-dropdown-item>
              <el-dropdown-item command="disabled">禁用</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-card>

    <CategoryEditDialog
      v-model:visible="editDialogVisible"
      :category="currentCategory"
      @success="loadCategoryTree"
    />

    <ImportDialog v-model:visible="importDialogVisible" @success="loadCategoryTree" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Upload,
  Download,
  Search,
  ArrowDown
} from '@element-plus/icons-vue'
import {
  getProductCategoryTree,
  batchDeleteProductCategories,
  batchUpdateProductCategoryStatus,
  exportProductCategories
} from '@/api/productCategory'
import type { ProductCategory } from '@/api/productCategory'
import CategoryEditDialog from './edit.vue'
import ImportDialog from './import.vue'

const treeRef = ref()
const searchKeyword = ref('')
const statusFilter = ref('')
const categoryTree = ref<ProductCategory[]>([])
const editDialogVisible = ref(false)
const importDialogVisible = ref(false)
const currentCategory = ref<ProductCategory | null>(null)
const selectedNodes = ref<ProductCategory[]>([])

const defaultProps = {
  children: 'children',
  label: 'name',
  isLeaf: (data: ProductCategory) => !data.hasChildren
}

const loadNode = (node: any, resolve: (data: ProductCategory[]) => void) => {
  if (node.level === 0) {
    resolve(categoryTree.value)
    return
  }
  resolve(node.data.children || [])
}

const loadCategoryTree = async () => {
  try {
    const res = await getProductCategoryTree()
    categoryTree.value = res.data || []
  } catch (error: any) {
    ElMessage.error('加载类目树失败：' + error.message)
  }
}

const handleSearch = () => {
  loadCategoryTree()
}

const handleFilter = () => {
  loadCategoryTree()
}

const handleAddRootCategory = () => {
  currentCategory.value = null
  editDialogVisible.value = true
}

const handleAddChild = (data: ProductCategory) => {
  currentCategory.value = { ...data }
  editDialogVisible.value = true
}

const handleEdit = (data: ProductCategory) => {
  currentCategory.value = { ...data }
  editDialogVisible.value = true
}

const handleDelete = (data: ProductCategory) => {
  ElMessageBox.confirm(
    `确定要删除类目"${data.name}"吗？删除后无法恢复！`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await batchDeleteProductCategories([data.id])
      ElMessage.success('删除成功')
      loadCategoryTree()
    } catch (error: any) {
      ElMessage.error('删除失败：' + error.message)
    }
  }).catch(() => {})
}

const handleAttributes = (data: ProductCategory) => {
  currentCategory.value = { ...data }
  editDialogVisible.value = false
  setTimeout(() => {
    window.open(`/admin/product-categories/attributes?id=${data.id}`, '_blank')
  }, 300)
}

const handleBatchDelete = async () => {
  if (selectedNodes.value.length === 0) {
    ElMessage.warning('请选择要删除的类目')
    return
  }

  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedNodes.value.length} 个类目吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const ids = selectedNodes.value.map(item => item.id)
      await batchDeleteProductCategories(ids)
      ElMessage.success('批量删除成功')
      selectedNodes.value = []
      loadCategoryTree()
    } catch (error: any) {
      ElMessage.error('批量删除失败：' + error.message)
    }
  }).catch(() => {})
}

const handleBatchStatus = async (command: 'enabled' | 'disabled') => {
  if (selectedNodes.value.length === 0) {
    ElMessage.warning('请选择要设置的类目')
    return
  }

  try {
    const ids = selectedNodes.value.map(item => item.id)
    await batchUpdateProductCategoryStatus(ids, command)
    ElMessage.success('批量设置状态成功')
    selectedNodes.value = []
    loadCategoryTree()
  } catch (error: any) {
    ElMessage.error('批量设置状态失败：' + error.message)
  }
}

const handleBatchImport = () => {
  importDialogVisible.value = true
}

const handleBatchExport = async () => {
  try {
    const params: any = {}
    if (searchKeyword.value) params.keyword = searchKeyword.value
    if (statusFilter.value) params.status = statusFilter.value

    const res = await exportProductCategories(params)
    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `商品类目_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error: any) {
    ElMessage.error('导出失败：' + error.message)
  }
}

onMounted(() => {
  loadCategoryTree()
})
</script>

<style scoped lang="scss">
.product-categories-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      font-size: 18px;
      font-weight: bold;
    }

    .actions {
      display: flex;
      gap: 10px;
    }
  }

  .toolbar {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
  }

  .tree-container {
    min-height: 500px;

    .custom-tree-node {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-right: 8px;

      .node-info {
        display: flex;
        align-items: center;
        gap: 8px;

        .node-icon {
          font-size: 16px;
          color: #409eff;
        }

        .node-name {
          font-weight: 500;
        }

        .attribute-count {
          color: #909399;
          font-size: 12px;
          margin-left: 8px;
        }
      }

      .node-actions {
        display: flex;
        gap: 5px;
        opacity: 0;
        transition: opacity 0.3s;
      }

      &:hover .node-actions {
        opacity: 1;
      }
    }
  }

  .batch-actions {
    margin-top: 20px;
    padding: 10px;
    background: #f5f7fa;
    border-radius: 4px;
  }
}
</style>
