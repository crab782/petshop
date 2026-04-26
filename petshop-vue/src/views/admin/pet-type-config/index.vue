<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

interface PetType {
  id: number
  name: string
  code?: string
  icon?: string
  category: 'cat' | 'dog' | 'exotic' | 'bird' | 'aquatic' | 'other'
  categoryLabel?: string
  description?: string
  specialRequirements?: string
  sortOrder: number
  enabled: boolean
  createTime?: string
}

const loading = ref(false)
const petTypes = ref<PetType[]>([])
const searchQuery = ref('')
const categoryFilter = ref('')
const enabledFilter = ref('')
const selectedPetTypes = ref<PetType[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)

const formRef = ref<FormInstance>()
const formData = ref<Partial<PetType>>({
  name: '',
  code: '',
  icon: '',
  category: 'dog',
  description: '',
  specialRequirements: '',
  sortOrder: 0,
  enabled: true
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入类型名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择宠物类型', trigger: 'change' }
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

const categoryOptions = [
  { value: 'cat', label: '猫' },
  { value: 'dog', label: '狗' },
  { value: 'exotic', label: '异宠' },
  { value: 'bird', label: '鸟类' },
  { value: 'aquatic', label: '水族' },
  { value: 'other', label: '其他' }
]

const getCategoryLabel = (category: string) => {
  const option = categoryOptions.find(opt => opt.value === category)
  return option ? option.label : category
}

const filteredPetTypes = ref<PetType[]>([])

const loadPetTypes = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/pet-types')
    if (!response.ok) throw new Error('获取宠物类型列表失败')
    const data = await response.json()
    petTypes.value = data.map((type: any) => ({
      id: type.id,
      name: type.name,
      code: type.code,
      icon: type.icon,
      category: type.category,
      categoryLabel: getCategoryLabel(type.category),
      description: type.description,
      specialRequirements: type.specialRequirements,
      sortOrder: type.sortOrder,
      enabled: type.enabled,
      createTime: type.createdAt ? new Date(type.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载宠物类型列表失败')
    console.error('Error loading pet types:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = petTypes.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(type =>
      type.name.toLowerCase().includes(query) ||
      (type.description && type.description.toLowerCase().includes(query)) ||
      (type.specialRequirements && type.specialRequirements.toLowerCase().includes(query))
    )
  }
  
  if (categoryFilter.value) {
    result = result.filter(type => type.category === categoryFilter.value)
  }
  
  if (enabledFilter.value !== '') {
    const enabled = enabledFilter.value === 'true'
    result = result.filter(type => type.enabled === enabled)
  }
  
  filteredPetTypes.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  categoryFilter.value = ''
  enabledFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: PetType[]) => {
  selectedPetTypes.value = selection
  selectedIds.value = selection.map(t => t.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    code: '',
    icon: '',
    category: 'dog',
    description: '',
    specialRequirements: '',
    sortOrder: 0,
    enabled: true
  }
  dialogVisible.value = true
}

const handleEdit = (row: PetType) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    code: row.code || '',
    icon: row.icon || '',
    category: row.category,
    description: row.description || '',
    specialRequirements: row.specialRequirements || '',
    sortOrder: row.sortOrder,
    enabled: row.enabled
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const url = editMode.value 
        ? `/api/admin/pet-types/${formData.value.id}`
        : '/api/admin/pet-types'
      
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
      loadPetTypes()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving pet type:', error)
    }
  })
}

const handleDelete = async (row: PetType) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除宠物类型 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/pet-types/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadPetTypes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting pet type:', error)
    }
  }
}

const handleToggleEnabled = async (row: PetType) => {
  try {
    const response = await fetch(`/api/admin/pet-types/${row.id}/toggle`, {
      method: 'PUT'
    })
    
    if (!response.ok) throw new Error('状态更新失败')
    
    ElMessage.success('状态更新成功')
    loadPetTypes()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error toggling pet type:', error)
  }
}

onMounted(() => {
  loadPetTypes()
})
</script>

<template>
  <div class="pet-type-config-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>宠物类型配置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入类型名称或描述"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="宠物类型">
          <el-select v-model="categoryFilter" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="猫" value="cat" />
            <el-option label="狗" value="dog" />
            <el-option label="异宠" value="exotic" />
            <el-option label="鸟类" value="bird" />
            <el-option label="水族" value="aquatic" />
            <el-option label="其他" value="other" />
          </el-select>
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
          添加类型
        </el-button>
      </div>

      <el-table
        :data="filteredPetTypes.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="类型 ID" width="80" />
        <el-table-column prop="name" label="类型名称" min-width="120" />
        <el-table-column prop="code" label="类型编码" width="120" />
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.icon" size="20">
              <component :is="row.icon" />
            </el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="宠物分类" width="100">
          <template #default="{ row }">
            <el-tag :type="row.category === 'cat' ? 'info' : row.category === 'dog' ? 'primary' : 'warning'" size="small">
              {{ row.categoryLabel || row.category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="specialRequirements" label="特殊要求" min-width="200" show-overflow-tooltip />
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
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="260" fixed="right">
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
              title="确定要删除该类型吗？"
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
      :title="editMode ? '编辑类型' : '添加类型'"
      width="600px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-form-item label="类型名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入类型名称" />
        </el-form-item>
        <el-form-item label="类型编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入类型编码（可选）" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="formData.icon" placeholder="请输入图标名称（如：User, Home 等）" />
        </el-form-item>
        <el-form-item label="宠物分类" prop="category">
          <el-select v-model="formData.category" placeholder="请选择宠物分类" style="width: 100%">
            <el-option label="猫" value="cat" />
            <el-option label="狗" value="dog" />
            <el-option label="异宠" value="exotic" />
            <el-option label="鸟类" value="bird" />
            <el-option label="水族" value="aquatic" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入类型描述"
          />
        </el-form-item>
        <el-form-item label="特殊要求" prop="specialRequirements">
          <el-input
            v-model="formData.specialRequirements"
            type="textarea"
            :rows="4"
            placeholder="请输入特殊要求说明"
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
  </div>
</template>

<style scoped>
.pet-type-config-management {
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
