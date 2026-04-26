<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

interface SpecialRules {
  needExpiryManagement: boolean
  needColdChain: boolean
  needPrescription: boolean
  needSizeSelection: boolean
  isLargeItem: boolean
  returnAfterOpen: boolean
  purchaseLimit: number
  restrictedRegions: string[]
  customPrompt: string
}

interface Category {
  id: number
  name: string
  code?: string
  icon?: string
  parentId?: number
  parentName?: string
  level: number
  sortOrder: number
  description?: string
  enabled: boolean
  specialRules?: string
  metadata?: string
  createTime?: string
  children?: Category[]
}

const loading = ref(false)
const categories = ref<Category[]>([])
const searchQuery = ref('')
const enabledFilter = ref('')
const selectedCategories = ref<Category[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)
const rulesDialogVisible = ref(false)
const currentCategory = ref<Category | null>(null)

const formRef = ref<FormInstance>()
const formData = ref<Partial<Category>>({
  name: '',
  code: '',
  icon: '',
  parentId: undefined,
  level: 1,
  sortOrder: 0,
  description: '',
  enabled: true,
  specialRules: '{}'
})

const specialRulesForm = ref<SpecialRules>({
  needExpiryManagement: false,
  needColdChain: false,
  needPrescription: false,
  needSizeSelection: false,
  isLargeItem: false,
  returnAfterOpen: false,
  purchaseLimit: 0,
  restrictedRegions: [],
  customPrompt: ''
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '请选择分类层级', trigger: 'change' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', message: '排序值必须为数字', trigger: 'blur' }
  ]
}

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const parentCategories = computed(() => {
  return categories.value.filter(c => !c.parentId)
})

const filteredCategories = computed(() => {
  let result = categories.value.filter(c => !c.parentId)
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    const filterBySearch = (cats: Category[]): Category[] => {
      return cats.filter(c => {
        if (c.name.toLowerCase().includes(query)) return true
        if (c.children && c.children.length > 0) {
          c.children = filterBySearch(c.children)
          return c.children.length > 0
        }
        return false
      })
    }
    result = filterBySearch(result)
  }
  
  if (enabledFilter.value !== '') {
    const enabled = enabledFilter.value === 'true'
    const filterByEnabled = (cats: Category[]): Category[] => {
      return cats.filter(c => {
        if (c.enabled === enabled) {
          if (c.children && c.children.length > 0) {
            c.children = filterByEnabled(c.children)
          }
          return true
        }
        if (c.children && c.children.length > 0) {
          c.children = filterByEnabled(c.children)
          return c.children.length > 0
        }
        return false
      })
    }
    result = filterByEnabled(result)
  }
  
  return result
})

const loadCategories = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/categories/tree')
    if (!response.ok) throw new Error('获取分类列表失败')
    const data = await response.json()
    categories.value = data.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      code: cat.code,
      icon: cat.icon,
      parentId: cat.parentId,
      parentName: cat.parentName,
      level: cat.level,
      sortOrder: cat.sortOrder,
      description: cat.description,
      enabled: cat.enabled,
      specialRules: cat.specialRules,
      metadata: cat.metadata,
      createTime: cat.createdAt ? new Date(cat.createdAt).toLocaleString('zh-CN') : '',
      children: cat.children || []
    }))
    pagination.value.total = categories.value.length
  } catch (error) {
    ElMessage.error('加载分类列表失败')
    console.error('Error loading categories:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  enabledFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: Category[]) => {
  selectedCategories.value = selection
  selectedIds.value = selection.map(c => c.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    code: '',
    icon: '',
    parentId: undefined,
    level: 1,
    sortOrder: 0,
    description: '',
    enabled: true,
    specialRules: '{}'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Category) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    code: row.code || '',
    icon: row.icon || '',
    parentId: row.parentId,
    level: row.level,
    sortOrder: row.sortOrder,
    description: row.description || '',
    enabled: row.enabled,
    specialRules: row.specialRules || '{}'
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const url = editMode.value 
        ? `/api/admin/categories/${formData.value.id}`
        : '/api/admin/categories'
      
      const method = editMode.value ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData.value)
      })
      
      if (!response.ok) throw new Error(editMode.value ? '更新失败' : '创建失败')
      
      ElMessage.success(editMode.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadCategories()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving category:', error)
    }
  })
}

const handleDelete = async (row: Category) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分类 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/categories/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting category:', error)
    }
  }
}

const handleToggleEnabled = async (row: Category) => {
  try {
    const response = await fetch(`/api/admin/categories/${row.id}/toggle`, {
      method: 'PUT'
    })
    
    if (!response.ok) throw new Error('状态更新失败')
    
    ElMessage.success('状态更新成功')
    loadCategories()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error toggling category:', error)
  }
}

const handleEditRules = (row: Category) => {
  currentCategory.value = row
  if (row.specialRules) {
    try {
      const rules = JSON.parse(row.specialRules)
      specialRulesForm.value = {
        needExpiryManagement: rules.needExpiryManagement || false,
        needColdChain: rules.needColdChain || false,
        needPrescription: rules.needPrescription || false,
        needSizeSelection: rules.needSizeSelection || false,
        isLargeItem: rules.isLargeItem || false,
        returnAfterOpen: rules.returnAfterOpen || false,
        purchaseLimit: rules.purchaseLimit || 0,
        restrictedRegions: rules.restrictedRegions || [],
        customPrompt: rules.customPrompt || ''
      }
    } catch (e) {
      specialRulesForm.value = {
        needExpiryManagement: false,
        needColdChain: false,
        needPrescription: false,
        needSizeSelection: false,
        isLargeItem: false,
        returnAfterOpen: false,
        purchaseLimit: 0,
        restrictedRegions: [],
        customPrompt: ''
      }
    }
  } else {
    specialRulesForm.value = {
      needExpiryManagement: false,
      needColdChain: false,
      needPrescription: false,
      needSizeSelection: false,
      isLargeItem: false,
      returnAfterOpen: false,
      purchaseLimit: 0,
      restrictedRegions: [],
      customPrompt: ''
    }
  }
  rulesDialogVisible.value = true
}

const handleSaveRules = async () => {
  if (!currentCategory.value) return
  
  try {
    const rulesJson = JSON.stringify(specialRulesForm.value)
    const response = await fetch(`/api/admin/categories/${currentCategory.value.id}/rules`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ specialRules: rulesJson })
    })
    
    if (!response.ok) throw new Error('保存失败')
    
    ElMessage.success('保存成功')
    rulesDialogVisible.value = false
    loadCategories()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving rules:', error)
  }
}

const handleDragEnd = async (data: any) => {
  const { draggedNode, dropNode, dropInner } = data
  
  try {
    const items = categories.value.map((cat, index) => ({
      id: cat.id,
      sortOrder: index
    }))
    
    const response = await fetch('/api/admin/categories/batch/sort', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(items)
    })
    
    if (!response.ok) throw new Error('排序更新失败')
    
    ElMessage.success('排序更新成功')
    loadCategories()
  } catch (error) {
    ElMessage.error('排序更新失败')
    console.error('Error updating sort:', error)
    loadCategories()
  }
}

const flattenTree = (tree: Category[]): Category[] => {
  let result: Category[] = []
  tree.forEach(item => {
    result.push(item)
    if (item.children && item.children.length > 0) {
      result = result.concat(flattenTree(item.children))
    }
  })
  return result
}

const getPaginatedData = () => {
  const flat = flattenTree(filteredCategories.value)
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return flat.slice(start, end)
}

onMounted(() => {
  loadCategories()
})
</script>

<template>
  <div class="category-config-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>分类配置管理</el-breadcrumb-item>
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
        <el-form-item label="状态筛选">
          <el-select v-model="enabledFilter" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="true" />
            <el-option label="禁用" value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="batch-actions">
        <el-button type="primary" size="small" :icon="Plus" @click="handleAdd">
          添加分类
        </el-button>
      </div>

      <el-table
        :data="getPaginatedData()"
        v-loading="loading"
        stripe
        style="width: 100%"
        row-key="id"
        :tree-props="{ children: 'children' }"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="分类 ID" width="80" />
        <el-table-column prop="name" label="分类名称" min-width="150" />
        <el-table-column prop="code" label="分类编码" width="120" />
        <el-table-column prop="level" label="层级" width="80">
          <template #default="{ row }">
            <el-tag :type="row.level === 1 ? 'primary' : row.level === 2 ? 'success' : 'warning'" size="small">
              L{{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.enabled" type="success" size="small">
              启用
            </el-tag>
            <el-tag v-else type="danger" size="small">
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="warning"
              size="small"
              :icon="View"
              @click="handleEditRules(row)"
            >
              规则
            </el-button>
            <el-button
              v-if="row.enabled"
              type="warning"
              size="small"
              @click="handleToggleEnabled(row)"
            >
              禁用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleToggleEnabled(row)"
            >
              启用
            </el-button>
            <el-popconfirm
              title="确定要删除该分类吗？"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button type="danger" size="small" :icon="Delete">
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑分类' : '添加分类'"
      width="600px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入分类编码（可选）" />
        </el-form-item>
        <el-form-item label="分类图标" prop="icon">
          <el-input v-model="formData.icon" placeholder="请输入图标名称（如：User, Home 等）" />
        </el-form-item>
        <el-form-item label="父级分类" prop="parentId">
          <el-select v-model="formData.parentId" placeholder="请选择父级分类" clearable style="width: 100%">
            <el-option
              v-for="cat in parentCategories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
              :disabled="editMode && formData.id === cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="分类层级" prop="level">
          <el-select v-model="formData.level" placeholder="请选择分类层级" style="width: 100%">
            <el-option :value="1" label="一级分类" />
            <el-option :value="2" label="二级分类" />
            <el-option :value="3" label="三级分类" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="分类描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
          />
        </el-form-item>
        <el-form-item label="状态" prop="enabled">
          <el-switch
            v-model="formData.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="rulesDialogVisible"
      :title="`特殊规则配置 - ${currentCategory?.name || ''}`"
      width="700px"
    >
      <el-form label-width="150px">
        <el-form-item label="效期管理">
          <el-switch
            v-model="specialRulesForm.needExpiryManagement"
            active-text="需要"
            inactive-text="不需要"
          />
        </el-form-item>
        <el-form-item label="冷链运输">
          <el-switch
            v-model="specialRulesForm.needColdChain"
            active-text="需要"
            inactive-text="不需要"
          />
        </el-form-item>
        <el-form-item label="处方审核">
          <el-switch
            v-model="specialRulesForm.needPrescription"
            active-text="需要"
            inactive-text="不需要"
          />
        </el-form-item>
        <el-form-item label="尺码选择">
          <el-switch
            v-model="specialRulesForm.needSizeSelection"
            active-text="需要"
            inactive-text="不需要"
          />
        </el-form-item>
        <el-form-item label="大件商品">
          <el-switch
            v-model="specialRulesForm.isLargeItem"
            active-text="是"
            inactive-text="否"
          />
        </el-form-item>
        <el-form-item label="开封可退">
          <el-switch
            v-model="specialRulesForm.returnAfterOpen"
            active-text="支持"
            inactive-text="不支持"
          />
        </el-form-item>
        <el-form-item label="限购数量">
          <el-input-number
            v-model="specialRulesForm.purchaseLimit"
            :min="0"
            :max="999"
            style="width: 100%"
            placeholder="0 表示不限购"
          />
        </el-form-item>
        <el-form-item label="区域限售">
          <el-select
            v-model="specialRulesForm.restrictedRegions"
            multiple
            placeholder="请选择限售区域"
            style="width: 100%"
          >
            <el-option label="北京市" value="北京市" />
            <el-option label="上海市" value="上海市" />
            <el-option label="广东省" value="广东省" />
            <el-option label="浙江省" value="浙江省" />
            <el-option label="江苏省" value="江苏省" />
            <el-option label="西藏自治区" value="西藏自治区" />
            <el-option label="新疆维吾尔自治区" value="新疆维吾尔自治区" />
            <el-option label="内蒙古自治区" value="内蒙古自治区" />
          </el-select>
        </el-form-item>
        <el-form-item label="特殊提示">
          <el-input
            v-model="specialRulesForm.customPrompt"
            type="textarea"
            :rows="3"
            placeholder="请输入特殊提示信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rulesDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRules">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.category-config-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
