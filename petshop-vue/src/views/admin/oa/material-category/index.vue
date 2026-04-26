<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategorySort,
  moveCategory
} from '@/api/admin/oa/material'
import type { MaterialCategory } from '@/api/admin/oa/material'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  Top,
  Bottom,
  FolderAdd
} from '@element-plus/icons-vue'

const loading = ref(false)
const categoryList = ref<MaterialCategory[]>([])
const searchQuery = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增分类')
const isEdit = ref(false)

const formRef = ref()

const formData = ref({
  id: undefined as number | undefined,
  name: '',
  code: '',
  parentId: undefined as number | undefined,
  icon: '',
  description: '',
  sort: 0
})

const rules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 2, max: 50, message: '名称长度在 2 到 50 个字符之间', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入分类编码', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_-]+$/, message: '编码只能包含字母、数字、下划线和短横线', trigger: 'blur' }
  ]
}

const iconOptions = [
  { value: 'Folder', label: '文件夹' },
  { value: 'Document', label: '文档' },
  { value: 'Picture', label: '图片' },
  { value: 'VideoCamera', label: '视频' },
  { value: 'Microphone', label: '音频' },
  { value: 'Collection', label: '合集' },
  { value: 'Setting', label: '设置' },
  { value: 'Star', label: '星标' }
]

const loadCategories = async () => {
  loading.value = true
  try {
    const response = await getCategoryTree()
    categoryList.value = response.list
  } catch (error) {
    ElMessage.error('加载分类列表失败')
    console.error('Error loading categories:', error)
  } finally {
    loading.value = false
  }
}

const filterCategories = (node: MaterialCategory) => {
  if (!searchQuery.value) return true
  return node.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
         node.code.toLowerCase().includes(searchQuery.value.toLowerCase())
}

const handleAdd = (parent?: MaterialCategory) => {
  isEdit.value = false
  dialogTitle.value = parent ? '新增子分类' : '新增分类'
  formData.value = {
    id: undefined,
    name: '',
    code: '',
    parentId: parent?.id,
    icon: '',
    description: '',
    sort: 0
  }
  dialogVisible.value = true
}

const handleEdit = (category: MaterialCategory) => {
  isEdit.value = true
  dialogTitle.value = '编辑分类'
  formData.value = {
    id: category.id,
    name: category.name,
    code: category.code,
    parentId: category.parentId,
    icon: category.icon || '',
    description: category.description || '',
    sort: category.sort
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    try {
      if (isEdit.value) {
        await updateCategory(formData.value.id!, formData.value)
        ElMessage.success('更新成功')
      } else {
        await createCategory(formData.value)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadCategories()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
      console.error('Error saving category:', error)
    }
  })
}

const handleDelete = async (category: MaterialCategory) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分类 "${category.name}" 吗？删除后该分类下的所有资料将被移到根分类。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteCategory(category.id)
    ElMessage.success('删除成功')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting category:', error)
    }
  }
}

const handleMoveUp = async (category: MaterialCategory) => {
  const index = categoryList.value.findIndex(c => c.id === category.id)
  if (index > 0) {
    const newSort = categoryList.value[index - 1].sort - 1
    try {
      await updateCategorySort(category.id, newSort)
      loadCategories()
      ElMessage.success('排序更新成功')
    } catch (error) {
      ElMessage.error('排序更新失败')
      console.error('Error updating sort:', error)
    }
  }
}

const handleMoveDown = async (category: MaterialCategory) => {
  const index = categoryList.value.findIndex(c => c.id === category.id)
  if (index < categoryList.value.length - 1) {
    const newSort = categoryList.value[index + 1].sort + 1
    try {
      await updateCategorySort(category.id, newSort)
      loadCategories()
      ElMessage.success('排序更新成功')
    } catch (error) {
      ElMessage.error('排序更新失败')
      console.error('Error updating sort:', error)
    }
  }
}

const handleMoveToParent = async (category: MaterialCategory, parent?: MaterialCategory) => {
  try {
    await moveCategory(category.id, parent?.id)
    ElMessage.success('移动成功')
    loadCategories()
  } catch (error) {
    ElMessage.error('移动失败')
    console.error('Error moving category:', error)
  }
}

const getIconComponent = (iconName?: string) => {
  if (!iconName) return FolderAdd
  const icons: Record<string, any> = {
    Folder: FolderAdd,
    Document: 'Document',
    Picture: 'Picture',
    VideoCamera: 'VideoCamera',
    Microphone: 'Microphone',
    Collection: 'Collection',
    Setting: 'Setting',
    Star: 'Star'
  }
  return icons[iconName] || FolderAdd
}

onMounted(() => {
  loadCategories()
})
</script>

<template>
  <div class="material-category">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/material' }">资料管理</el-breadcrumb-item>
      <el-breadcrumb-item>分类管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <div class="toolbar">
        <el-form :inline="true" class="search-form">
          <el-form-item label="关键词">
            <el-input
              v-model="searchQuery"
              placeholder="请输入分类名称或编码"
              clearable
              style="width: 250px"
              @keyup.enter="loadCategories"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadCategories">
              <el-icon><Search /></el-icon> 搜索
            </el-button>
            <el-button @click="loadCategories">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-form-item>
        </el-form>

        <el-button type="primary" :icon="Plus" @click="handleAdd()">
          新增根分类
        </el-button>
      </div>
    </el-card>

    <el-card shadow="hover" class="tree-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>分类树</span>
          <el-text type="info" size="small">
            提示：右键点击分类可进行更多操作
          </el-text>
        </div>
      </template>

      <div v-loading="loading" class="category-tree-container">
        <el-tree
          v-if="categoryList.length > 0"
          :data="categoryList"
          :props="{ label: 'name', children: 'children', value: 'id' }"
          :filter-node-method="filterCategories"
          node-key="id"
          default-expand-all
          :expand-on-click-node="false"
        >
          <template #default="{ node, data }">
            <div class="category-node">
              <span class="node-icon">
                <el-icon :size="18">
                  <component :is="getIconComponent(data.icon)" />
                </el-icon>
              </span>
              <span class="node-name">{{ node.label }}</span>
              <span class="node-code">({{ data.code }})</span>
              <span v-if="data.materialCount" class="node-count">
                资料：{{ data.materialCount }}
              </span>
              <div class="node-actions">
                <el-button
                  type="primary"
                  size="small"
                  :icon="Plus"
                  @click.stop="handleAdd(data)"
                >
                  子分类
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  :icon="Edit"
                  @click.stop="handleEdit(data)"
                >
                  编辑
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  :icon="Top"
                  @click.stop="handleMoveUp(data)"
                  :disabled="!data.parentId && categoryList.indexOf(data) === 0"
                >
                  上移
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  :icon="Bottom"
                  @click.stop="handleMoveDown(data)"
                  :disabled="!data.parentId && categoryList.indexOf(data) === categoryList.length - 1"
                >
                  下移
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  :icon="Delete"
                  @click.stop="handleDelete(data)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </template>
        </el-tree>

        <el-empty v-else description="暂无分类数据" />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入分类名称"
            maxlength="50"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="分类编码" prop="code">
          <el-input
            v-model="formData.code"
            placeholder="请输入分类编码（英文）"
            maxlength="50"
            clearable
          />
        </el-form-item>

        <el-form-item
          v-if="isEdit"
          label="父分类"
        >
          <el-tree-select
            v-model="formData.parentId"
            :data="categoryList"
            placeholder="选择父分类"
            clearable
            style="width: 100%"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            check-strictly
            :check-on-click-node="false"
          />
        </el-form-item>

        <el-form-item label="分类图标" prop="icon">
          <el-select
            v-model="formData.icon"
            placeholder="选择图标"
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="option in iconOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            >
              <el-icon :size="18">
                <component :is="option.value" />
              </el-icon>
              <span style="margin-left: 8px">{{ option.label }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="排序值" prop="sort">
          <el-input-number
            v-model="formData.sort"
            :min="0"
            :max="9999"
            :step="1"
            style="width: 100%"
          />
          <el-text type="info" size="small" style="margin-top: 4px">
            数值越小越靠前
          </el-text>
        </el-form-item>

        <el-form-item label="分类描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述（选填）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.material-category {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 0;
}

.tree-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-tree-container {
  min-height: 400px;
}

.category-node {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.node-icon {
  display: flex;
  align-items: center;
  color: #409EFF;
}

.node-name {
  font-weight: 500;
  color: #303133;
}

.node-code {
  color: #909399;
  font-size: 12px;
}

.node-count {
  color: #67C23A;
  font-size: 12px;
  margin-left: 8px;
}

.node-actions {
  margin-left: auto;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s;
}

.category-node:hover .node-actions {
  opacity: 1;
}
</style>
