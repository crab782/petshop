<script setup lang="ts">
defineOptions({
  name: 'ProductCategory'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getProductCategoryTree,
  createProductCategory,
  updateProductCategory,
  deleteProductCategory,
  type ProductCategory
} from '@/api/erp/product-category'
import { Plus, Edit, Delete, Search, Refresh } from '@element-plus/icons-vue'

const loading = ref(false)
const categories = ref<ProductCategory[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增分类')
const selectedCategory = ref<ProductCategory | null>(null)
const formLoading = ref(false)

// 搜索关键词
const searchKeyword = ref('')

// 表单数据
const formData = ref<Partial<ProductCategory>>({
  categoryName: '',
  parentId: undefined,
  level: 1,
  icon: '',
  description: '',
  sortOrder: 0,
  status: 'enabled'
})

// 表单验证规则
const formRules = {
  categoryName: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { max: 100, message: '分类名称不能超过 100 个字符', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '请选择层级', trigger: 'change' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序值', trigger: 'blur' }
  ]
}

// 表单引用
const formRef = ref()

// 获取分类树形结构
const fetchCategoryTree = async () => {
  loading.value = true
  try {
    const res = await getProductCategoryTree()
    categories.value = res.data || []
  } catch {
    ElMessage.error('获取分类树失败')
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  fetchCategoryTree()
}

// 重置搜索
const handleReset = () => {
  searchKeyword.value = ''
  fetchCategoryTree()
}

// 打开新增对话框
const handleAdd = (parent?: ProductCategory) => {
  dialogTitle.value = parent ? '新增子分类' : '新增分类'
  formData.value = {
    categoryName: '',
    parentId: parent ? parent.id : undefined,
    parentName: parent ? parent.categoryName : undefined,
    level: parent ? parent.level + 1 : 1,
    icon: '',
    description: '',
    sortOrder: 0,
    status: 'enabled'
  }
  dialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: ProductCategory) => {
  dialogTitle.value = '编辑分类'
  selectedCategory.value = row
  formData.value = {
    categoryName: row.categoryName,
    parentId: row.parentId,
    level: row.level,
    icon: row.icon || '',
    description: row.description || '',
    sortOrder: row.sortOrder,
    status: row.status
  }
  dialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    try {
      formLoading.value = true
      
      if (selectedCategory.value) {
        // 更新
        await updateProductCategory(selectedCategory.value.id, formData.value)
        ElMessage.success('分类更新成功')
      } else {
        // 新增
        await createProductCategory(formData.value)
        ElMessage.success('分类创建成功')
      }
      
      dialogVisible.value = false
      fetchCategoryTree()
    } catch {
      ElMessage.error('操作失败')
    } finally {
      formLoading.value = false
    }
  })
}

// 删除分类
const handleDelete = async (row: ProductCategory) => {
  try {
    await ElMessageBox.confirm(
      `确认删除分类"${row.categoryName}"？删除后无法恢复`,
      '删除确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await deleteProductCategory(row.id)
    ElMessage.success('删除成功')
    fetchCategoryTree()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

// 切换状态
const handleToggleStatus = async (row: ProductCategory) => {
  try {
    const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
    await updateProductCategory(row.id, { status: newStatus })
    ElMessage.success('状态更新成功')
    row.status = newStatus
  } catch {
    ElMessage.error('状态更新失败')
  }
}

// 关闭对话框时重置
const handleDialogClose = () => {
  selectedCategory.value = null
  formData.value = {
    categoryName: '',
    parentId: undefined,
    level: 1,
    icon: '',
    description: '',
    sortOrder: 0,
    status: 'enabled'
  }
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 状态标签类型
const getStatusTagType = (status: string) => {
  return status === 'enabled' ? 'success' : 'info'
}

// 状态文本转换
const getStatusText = (status: string) => {
  return status === 'enabled' ? '启用' : '禁用'
}

// 层级标签类型
const getLevelTagType = (level: number) => {
  const types = ['primary', 'success', 'warning', 'danger']
  return types[level - 1] || 'info'
}

onMounted(() => {
  fetchCategoryTree()
})
</script>

<template>
  <div class="category-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>商品分类</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索分类名称"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <el-button type="success" :icon="Plus" @click="handleAdd()">新增分类</el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">商品分类列表</span>
          <el-button type="primary" @click="fetchCategoryTree" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="categories"
        v-loading="loading"
        row-key="id"
        border
        style="width: 100%"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="categoryName" label="分类名称" min-width="200">
          <template #default="{ row }">
            <span v-if="row.icon" style="margin-right: 8px;">{{ row.icon }}</span>
            {{ row.categoryName }}
          </template>
        </el-table-column>
        <el-table-column prop="level" label="层级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ row.level }}级
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="parentName" label="父分类" min-width="150">
          <template #default="{ row }">
            {{ row.parentName || '顶级分类' }}
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Plus"
              @click="handleAdd(row)"
            >
              新增子分类
            </el-button>
            <el-button
              type="success"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              :type="row.status === 'enabled' ? 'warning' : 'success'"
              size="small"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'enabled' ? '禁用' : '启用' }}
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

      <el-empty v-if="!loading && categories.length === 0" description="暂无商品分类" />
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="categoryName">
          <el-input
            v-model="formData.categoryName"
            placeholder="请输入分类名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="父分类" prop="parentId">
          <el-select
            v-model="formData.parentId"
            placeholder="请选择父分类（不选则为顶级分类）"
            clearable
            style="width: 100%"
            :disabled="formData.parentId !== undefined"
          >
            <el-option
              v-for="item in categories"
              :key="item.id"
              :label="item.categoryName"
              :value="item.id"
              :disabled="selectedCategory?.id === item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="层级" prop="level">
          <el-input-number
            v-model="formData.level"
            :min="1"
            :max="5"
            :disabled="true"
          />
          <span style="margin-left: 10px; color: #909399;">
            {{ formData.parentId ? '自动根据父分类计算' : '顶级分类为 1 级' }}
          </span>
        </el-form-item>

        <el-form-item label="分类图标" prop="icon">
          <el-input
            v-model="formData.icon"
            placeholder="请输入图标（emoji 或图标类名）"
            clearable
          />
        </el-form-item>

        <el-form-item label="分类描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述（选填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="排序" prop="sortOrder">
          <el-input-number
            v-model="formData.sortOrder"
            :min="0"
            placeholder="请输入排序值（数字越小越靠前）"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="formData.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="formLoading"
            @click="handleSubmit"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.category-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
