<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, Grid, List, Upload, Download, Filter } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

interface ServiceCategory {
  id: number
  name: string
  icon?: string
  serviceType?: string
  parentId?: number
  parentName?: string
  sort: number
  status: 'enabled' | 'disabled'
  createTime?: string
  children?: ServiceCategory[]
}

const serviceTypeIcons: Record<string, string> = {
  'grooming': 'Care',
  'medical': 'FirstAidKit',
  'boarding': 'House',
  'training': 'TrendCharts',
  'transportation': 'Van',
  'funeral': 'Ribbon',
  'other': 'Grid'
}

const serviceTypeLabels: Record<string, string> = {
  'grooming': '美容洗护',
  'medical': '医疗服务',
  'boarding': '寄养服务',
  'training': '训练服务',
  'transportation': '出行服务',
  'funeral': '殡葬服务',
  'other': '其他服务'
}

const serviceTypeColors: Record<string, string> = {
  'grooming': '#409EFF',
  'medical': '#F56C6C',
  'boarding': '#67C23A',
  'training': '#E6A23C',
  'transportation': '#909399',
  'funeral': '#606266',
  'other': '#855BC3'
}

const loading = ref(false)
const categories = ref<ServiceCategory[]>([])
const searchQuery = ref('')
const statusFilter = ref('')
const serviceTypeFilter = ref('')
const selectedCategories = ref<ServiceCategory[]>([])
const selectedIds = ref<number[]>([])
const viewMode = ref<'table' | 'tree'>('table')
const dialogVisible = ref(false)
const editMode = ref(false)
const importDialogVisible = ref(false)
const importData = ref('')
const importResults = ref<any[]>([])

const formRef = ref<FormInstance>()
const formData = ref<Partial<ServiceCategory>>({
  name: '',
  icon: '',
  parentId: undefined,
  sort: 0,
  status: 'enabled'
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', message: '排序值必须为数字', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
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
    const matchedIds = categories.value
      .filter(c => c.name.toLowerCase().includes(query))
      .map(c => c.id)
    
    const filterBySearch = (cats: ServiceCategory[]): ServiceCategory[] => {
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
  
  if (statusFilter.value) {
    const filterByStatus = (cats: ServiceCategory[]): ServiceCategory[] => {
      return cats.filter(c => {
        if (c.status === statusFilter.value) {
          if (c.children && c.children.length > 0) {
            c.children = filterByStatus(c.children)
          }
          return true
        }
        if (c.children && c.children.length > 0) {
          c.children = filterByStatus(c.children)
          return c.children.length > 0
        }
        return false
      })
    }
    result = filterByStatus(result)
  }
  
  if (serviceTypeFilter.value) {
    const filterByType = (cats: ServiceCategory[]): ServiceCategory[] => {
      return cats.filter(c => {
        if (c.serviceType === serviceTypeFilter.value) {
          if (c.children && c.children.length > 0) {
            c.children = filterByType(c.children)
          }
          return true
        }
        if (c.children && c.children.length > 0) {
          c.children = filterByType(c.children)
          return c.children.length > 0
        }
        return false
      })
    }
    result = filterByType(result)
  }
  
  return result
})

const loadCategories = async () => {
  loading.value = true
  try {
    let url = '/api/admin/service-categories'
    if (serviceTypeFilter.value) {
      url = `/api/admin/service-categories/by-type/${serviceTypeFilter.value}`
    }
    
    const response = await fetch(url)
    if (!response.ok) throw new Error('获取分类列表失败')
    const data = await response.json()
    categories.value = data.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      serviceType: cat.serviceType || determineServiceType(cat),
      parentId: cat.parentId,
      parentName: cat.parentName,
      sort: cat.sortOrder || cat.sort,
      status: cat.status,
      createTime: cat.createdAt ? new Date(cat.createdAt).toLocaleString('zh-CN') : '',
      children: []
    }))
    
    // Build tree structure
    const tree = buildTree(categories.value)
    categories.value = tree
    pagination.value.total = categories.value.length
  } catch (error) {
    ElMessage.error('加载分类列表失败')
    console.error('Error loading categories:', error)
  } finally {
    loading.value = false
  }
}

const determineServiceType = (cat: any): string => {
  // 根据分类名称或父级分类确定服务类型
  const name = cat.name?.toLowerCase() || ''
  const parentName = cat.parentName?.toLowerCase() || ''
  
  if (name.includes('美容') || name.includes('grooming') || parentName.includes('美容')) {
    return 'grooming'
  }
  if (name.includes('医疗') || name.includes('medical') || parentName.includes('医疗')) {
    return 'medical'
  }
  if (name.includes('寄养') || name.includes('boarding') || parentName.includes('寄养')) {
    return 'boarding'
  }
  if (name.includes('训练') || name.includes('training') || parentName.includes('训练')) {
    return 'training'
  }
  if (name.includes('出行') || name.includes('transport') || parentName.includes('出行')) {
    return 'transportation'
  }
  if (name.includes('殡葬') || name.includes('funeral') || parentName.includes('殡葬')) {
    return 'funeral'
  }
  return 'other'
}

const buildTree = (items: ServiceCategory[], parentId?: number): ServiceCategory[] => {
  const result: ServiceCategory[] = []
  items.forEach(item => {
    if (item.parentId === parentId) {
      const children = buildTree(items, item.id)
      if (children.length > 0) {
        item.children = children
      }
      result.push(item)
    }
  })
  return result
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  serviceTypeFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: ServiceCategory[]) => {
  selectedCategories.value = selection
  selectedIds.value = selection.map(c => c.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    serviceType: 'other',
    icon: '',
    parentId: undefined,
    sort: 0,
    status: 'enabled'
  }
  dialogVisible.value = true
}

const handleEdit = (row: ServiceCategory) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    serviceType: row.serviceType,
    icon: row.icon || '',
    parentId: row.parentId,
    sort: row.sort,
    status: row.status
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const url = editMode.value 
        ? `/api/admin/service-categories/${formData.value.id}`
        : '/api/admin/service-categories'
      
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

const handleDelete = async (row: ServiceCategory) => {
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
    
    const response = await fetch(`/api/admin/service-categories/${row.id}`, {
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

const handleBatchEnable = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要启用的分类')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要启用选中的 ${selectedIds.value.length} 个分类吗？`,
      '批量启用',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch('/api/admin/service-categories/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids: selectedIds.value, status: 'enabled' })
    })
    
    if (!response.ok) throw new Error('批量启用失败')
    
    ElMessage.success('批量启用成功')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量启用失败')
      console.error('Error batch enabling categories:', error)
    }
  }
}

const handleBatchDisable = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要禁用的分类')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要禁用选中的 ${selectedIds.value.length} 个分类吗？`,
      '批量禁用',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch('/api/admin/service-categories/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids: selectedIds.value, status: 'disabled' })
    })
    
    if (!response.ok) throw new Error('批量禁用失败')
    
    ElMessage.success('批量禁用成功')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量禁用失败')
      console.error('Error batch disabling categories:', error)
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的分类')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedIds.value.length} 个分类吗？此操作不可恢复！`,
      '批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch('/api/admin/service-categories/batch', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids: selectedIds.value })
    })
    
    if (!response.ok) throw new Error('批量删除失败')
    
    ElMessage.success('批量删除成功')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
      console.error('Error batch deleting categories:', error)
    }
  }
}

const handleStatusChange = async (row: ServiceCategory) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}分类 "${row.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/service-categories/${row.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    })
    
    if (!response.ok) throw new Error(`${action}失败`)
    
    ElMessage.success(`${action}成功`)
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error(`Error ${action} category:`, error)
    }
  }
}

const flattenTree = (tree: ServiceCategory[]): ServiceCategory[] => {
  let result: ServiceCategory[] = []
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

const handleBatchImport = async () => {
  if (!importData.value.trim()) {
    ElMessage.warning('请输入导入数据')
    return
  }
  
  try {
    const categoriesData = JSON.parse(importData.value)
    if (!Array.isArray(categoriesData)) {
      throw new Error('导入数据必须是 JSON 数组格式')
    }
    
    const response = await fetch('/api/admin/service-categories/batch-import', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(categoriesData)
    })
    
    if (!response.ok) throw new Error('批量导入失败')
    
    const result = await response.json()
    importResults.value = result.details || []
    
    ElMessage.success(`导入成功 ${result.importedCount || 0} 条，失败 ${result.failedCount || 0} 条`)
    loadCategories()
  } catch (error: any) {
    ElMessage.error(`批量导入失败：${error.message}`)
    console.error('Error batch importing categories:', error)
  }
}

const handleExport = () => {
  const dataToExport = flattenTree(filteredCategories.value)
  const exportData = dataToExport.map(cat => ({
    ID: cat.id,
    分类名称: cat.name,
    服务类型: serviceTypeLabels[cat.serviceType || 'other'] || '其他',
    父级分类: cat.parentName || '-',
    排序: cat.sort,
    状态: cat.status === 'enabled' ? '启用' : '禁用',
    创建时间: cat.createTime
  }))
  
  const csvContent = [
    Object.keys(exportData[0] || {}).join(','),
    ...exportData.map(row => Object.values(row).map(v => `"${v}"`).join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `服务分类列表_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  
  ElMessage.success('导出成功')
}

const openImportDialog = () => {
  importData.value = ''
  importResults.value = []
  importDialogVisible.value = true
}

onMounted(() => {
  loadCategories()
})
</script>

<template>
  <div class="service-category-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务分类管理</el-breadcrumb-item>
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
        <el-form-item label="服务类型">
          <el-select 
            v-model="serviceTypeFilter" 
            placeholder="全部类型" 
            clearable 
            style="width: 150px"
            @change="loadCategories"
          >
            <el-option label="全部" value="" />
            <el-option label="美容洗护" value="grooming" />
            <el-option label="医疗服务" value="medical" />
            <el-option label="寄养服务" value="boarding" />
            <el-option label="训练服务" value="training" />
            <el-option label="出行服务" value="transportation" />
            <el-option label="殡葬服务" value="funeral" />
            <el-option label="其他服务" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态筛选">
          <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="enabled" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button-group>
            <el-button
              :type="viewMode === 'table' ? 'primary' : ''"
              @click="viewMode = 'table'"
            >
              <el-icon><Grid /></el-icon> 表格
            </el-button>
            <el-button
              :type="viewMode === 'tree' ? 'primary' : ''"
              @click="viewMode = 'tree'"
            >
              <el-icon><List /></el-icon> 树形
            </el-button>
          </el-button-group>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="batch-actions">
        <el-button type="primary" size="small" :icon="Plus" @click="handleAdd">
          添加分类
        </el-button>
        <el-button type="success" size="small" :icon="Upload" @click="openImportDialog">
          批量导入
        </el-button>
        <el-button type="warning" size="small" :icon="Download" @click="handleExport">
          导出列表
        </el-button>
        <el-button
          type="success"
          size="small"
          :disabled="selectedIds.length === 0"
          @click="handleBatchEnable"
        >
          批量启用
        </el-button>
        <el-button
          type="warning"
          size="small"
          :disabled="selectedIds.length === 0"
          @click="handleBatchDisable"
        >
          批量禁用
        </el-button>
        <el-button
          type="danger"
          size="small"
          :disabled="selectedIds.length === 0"
          @click="handleBatchDelete"
        >
          批量删除
        </el-button>
      </div>

      <el-table
        v-if="viewMode === 'table'"
        :data="getPaginatedData()"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="分类 ID" width="80" />
        <el-table-column prop="name" label="分类名称" min-width="150" />
        <el-table-column prop="serviceType" label="服务类型" width="120">
          <template #default="{ row }">
            <el-tag 
              v-if="row.serviceType" 
              :color="serviceTypeColors[row.serviceType] || '#909399'"
              size="small"
              effect="light"
            >
              {{ serviceTypeLabels[row.serviceType] || '其他' }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.icon" size="20">
              <component :is="row.icon" />
            </el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="parentName" label="父级分类" width="120">
          <template #default="{ row }">
            {{ row.parentName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'enabled'" type="success" size="small">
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
              v-if="row.status === 'enabled'"
              type="warning"
              size="small"
              @click="handleStatusChange(row)"
            >
              禁用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleStatusChange(row)"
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

      <el-tree
        v-else
        :data="filteredCategories"
        node-key="id"
        :props="{ label: 'name', children: 'children' }"
        v-loading="loading"
        default-expand-all
      >
        <template #default="{ node, data }">
          <span class="custom-tree-node">
            <span>
              <el-icon v-if="data.icon" style="margin-right: 8px">
                <component :is="data.icon" />
              </el-icon>
              {{ node.label }}
              <el-tag v-if="data.status === 'enabled'" type="success" size="small" style="margin-left: 8px">
                启用
              </el-tag>
              <el-tag v-else type="danger" size="small" style="margin-left: 8px">
                禁用
              </el-tag>
            </span>
            <span>
              <el-button type="primary" size="small" :icon="Edit" @click="handleEdit(data)" />
              <el-button type="danger" size="small" :icon="Delete" @click="handleDelete(data)" />
            </span>
          </span>
        </template>
      </el-tree>

      <div v-if="viewMode === 'table'" class="pagination-wrapper">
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
      width="500px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="服务类型" prop="serviceType">
          <el-select v-model="formData.serviceType" placeholder="请选择服务类型" style="width: 100%">
            <el-option label="美容洗护" value="grooming" />
            <el-option label="医疗服务" value="medical" />
            <el-option label="寄养服务" value="boarding" />
            <el-option label="训练服务" value="training" />
            <el-option label="出行服务" value="transportation" />
            <el-option label="殡葬服务" value="funeral" />
            <el-option label="其他服务" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="图标" prop="icon">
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
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" :min="0" :max="999" style="width: 100%" />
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
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="importDialogVisible"
      title="批量导入分类"
      width="700px"
    >
      <el-alert
        title="导入说明"
        type="info"
        :closable="false"
        style="margin-bottom: 16px"
      >
        <p>请按照以下 JSON 格式输入分类数据：</p>
        <pre style="background: #f5f7fa; padding: 12px; border-radius: 4px; overflow-x: auto;">
[
  {
    "name": "分类名称",
    "serviceType": "grooming",
    "icon": "Care",
    "parentId": 1,
    "sort": 1,
    "status": "enabled"
  }
]
        </pre>
        <p>服务类型可选值：grooming, medical, boarding, training, transportation, funeral, other</p>
      </el-alert>
      
      <el-form label-width="100px">
        <el-form-item label="JSON 数据">
          <el-input
            v-model="importData"
            type="textarea"
            :rows="10"
            placeholder='请输入 JSON 数组，例如：[{"name": "分类名称", "serviceType": "grooming"}]'
          />
        </el-form-item>
      </el-form>
      
      <div v-if="importResults.length > 0" style="margin-top: 16px; max-height: 300px; overflow-y: auto;">
        <el-table :data="importResults" stripe size="small">
          <el-table-column prop="name" label="名称" width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'success' ? 'success' : 'danger'" size="small">
                {{ row.status === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="error" label="错误信息" />
        </el-table>
      </div>
      
      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleBatchImport" :loading="loading">导入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-category-management {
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

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}
</style>
