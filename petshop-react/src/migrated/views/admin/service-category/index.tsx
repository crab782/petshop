// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-category/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElAlert, ElBreadcrumb, ElBreadcrumbItem, ElButton, ElButtonGroup, ElCard, ElCompat, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElPopconfirm, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag, ElTree } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Grid3X3, List, Upload, Download, Filter } from '@/migration/compat/icons'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Delete } from '@/migration/compat/icons'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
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

    return { __jsx: () => (
<div className={"vs-pln13b service-category-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >服务分类管理</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"关键词搜索"}><ElInput modelValue={searchQuery.value} onUpdate={(v) => { searchQuery.value = v }} placeholder={"请输入分类名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"服务类型"}><ElSelect modelValue={serviceTypeFilter.value} onUpdate={(v) => { serviceTypeFilter.value = v }} placeholder={"全部类型"} clearable={true} onChange={loadCategories} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"美容洗护"} value={"grooming"} />
<ElOption label={"医疗服务"} value={"medical"} />
<ElOption label={"寄养服务"} value={"boarding"} />
<ElOption label={"训练服务"} value={"training"} />
<ElOption label={"出行服务"} value={"transportation"} />
<ElOption label={"殡葬服务"} value={"funeral"} />
<ElOption label={"其他服务"} value={"other"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态筛选"}><ElSelect modelValue={statusFilter.value} onUpdate={(v) => { statusFilter.value = v }} placeholder={"全部状态"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"启用"} value={"enabled"} />
<ElOption label={"禁用"} value={"disabled"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton>
<ElButtonGroup ><ElButton type={viewMode.value === 'table' ? 'primary' : ''} onClick={(e) => { viewMode.value = 'table' }}><ElIcon ><ElCompat __tag="Grid"></ElCompat></ElIcon>
 表格 </ElButton>
<ElButton type={viewMode.value === 'tree' ? 'primary' : ''} onClick={(e) => { viewMode.value = 'tree' }}><ElIcon ><List  /></ElIcon>
 树形 </ElButton></ElButtonGroup></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"batch-actions"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAdd}> 添加分类 </ElButton>
<ElButton type={"success"} size={"small"} icon={Upload} onClick={openImportDialog}> 批量导入 </ElButton>
<ElButton type={"warning"} size={"small"} icon={Download} onClick={handleExport}> 导出列表 </ElButton>
<ElButton type={"success"} size={"small"} disabled={selectedIds.value?.length === 0} onClick={handleBatchEnable}> 批量启用 </ElButton>
<ElButton type={"warning"} size={"small"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDisable}> 批量禁用 </ElButton>
<ElButton type={"danger"} size={"small"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDelete}> 批量删除 </ElButton></div>
{viewMode.value === 'table' ? (<ElTable data={getPaginatedData()} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"分类 ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"分类名称"} min-width={"150"} />
<ElTableColumn prop={"serviceType"} label={"服务类型"} width={"120"} vSlotDefault={({ row }) => (<>{row.serviceType ? (<ElTag color={serviceTypeColors[row.serviceType] || '#909399'} size={"small"} effect={"light"}>{serviceTypeLabels[row.serviceType] || '其他'}</ElTag>) : (<span >-</span>)}
null</>)} />
<ElTableColumn prop={"icon"} label={"图标"} width={"100"} vSlotDefault={({ row }) => (<>{row.icon ? (<ElIcon size={"20"}><DynamicComponent is={row.icon} /></ElIcon>) : (<span >-</span>)}
null</>)} />
<ElTableColumn prop={"parentName"} label={"父级分类"} width={"120"} vSlotDefault={({ row }) => (<>{row.parentName || '-'}</>)} />
<ElTableColumn prop={"sort"} label={"排序"} width={"80"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<>{row.status === 'enabled' ? (<ElTag type={"success"} size={"small"}> 启用 </ElTag>) : (<ElTag type={"danger"} size={"small"}> 禁用 </ElTag>)}
null</>)} />
<ElTableColumn prop={"createTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"260"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>
{row.status === 'enabled' ? (<ElButton type={"warning"} size={"small"} onClick={(e) => { handleStatusChange(row) }}> 禁用 </ElButton>) : (<ElButton type={"success"} size={"small"} onClick={(e) => { handleStatusChange(row) }}> 启用 </ElButton>)}
null
<ElPopconfirm title={"确定要删除该分类吗？"} onConfirm={(e) => { handleDelete(row) }} vSlotReference={() => (<><ElButton type={"danger"} size={"small"} icon={Delete}> 删除 </ElButton></>)} /></>)} /></ElTable>) : (<ElTree data={filteredCategories.value} node-key={"id"} props={{ label: 'name', children: 'children' }} loading={loading.value} default-expand-all={true} vSlotDefault={({ node, data }) => (<><span className={"custom-tree-node"}><span >{data.icon ? (<ElIcon style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent is={data.icon} /></ElIcon>) : null}
 
{node.label}
 
{data.status === 'enabled' ? (<ElTag type={"success"} size={"small"} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 启用 </ElTag>) : (<ElTag type={"danger"} size={"small"} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 禁用 </ElTag>)}
null</span>
<span ><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(data) }} />
<ElButton type={"danger"} size={"small"} icon={Delete} onClick={(e) => { handleDelete(data) }} /></span></span></>)} />)}
null
{viewMode.value === 'table' ? (<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div>) : null}</ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editMode.value ? '编辑分类' : '添加分类'} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={formRules} label-width={"100px"}><ElFormItem label={"分类名称"} prop={"name"}><ElInput modelValue={formData.value?.name} onUpdate={(v) => { formData.value.name = v }} placeholder={"请输入分类名称"} /></ElFormItem>
<ElFormItem label={"服务类型"} prop={"serviceType"}><ElSelect modelValue={formData.value?.serviceType} onUpdate={(v) => { formData.value.serviceType = v }} placeholder={"请选择服务类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"美容洗护"} value={"grooming"} />
<ElOption label={"医疗服务"} value={"medical"} />
<ElOption label={"寄养服务"} value={"boarding"} />
<ElOption label={"训练服务"} value={"training"} />
<ElOption label={"出行服务"} value={"transportation"} />
<ElOption label={"殡葬服务"} value={"funeral"} />
<ElOption label={"其他服务"} value={"other"} /></ElSelect></ElFormItem>
<ElFormItem label={"图标"} prop={"icon"}><ElInput modelValue={formData.value?.icon} onUpdate={(v) => { formData.value.icon = v }} placeholder={"请输入图标名称（如：User, Home 等）"} /></ElFormItem>
<ElFormItem label={"父级分类"} prop={"parentId"}><ElSelect modelValue={formData.value?.parentId} onUpdate={(v) => { formData.value.parentId = v }} placeholder={"请选择父级分类"} clearable={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(parentCategories.value)?.map((cat) => (<ElOption key={cat.id} label={cat.name} value={cat.id} disabled={editMode.value && formData.value?.id === cat.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"排序"} prop={"sort"}><ElInputNumber modelValue={formData.value?.sort} onUpdate={(v) => { formData.value.sort = v }} min={0} max={999} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"状态"} prop={"status"}><ElSwitch modelValue={formData.value?.status} onUpdate={(v) => { formData.value.status = v }} active-value={"enabled"} inactive-value={"disabled"} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog>
<ElDialog modelValue={importDialogVisible.value} onUpdate={(v) => { importDialogVisible.value = v }} title={"批量导入分类"} width={"700px"} vSlotFooter={() => (<><ElButton onClick={(e) => { importDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleBatchImport} loading={loading.value}>导入</ElButton></>)}><ElAlert title={"导入说明"} type={"info"} closable={false} style={["margin-bottom: 16px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><p >请按照以下 JSON 格式输入分类数据：</p>
<pre style={["background: #f5f7fa; padding: 12px; border-radius: 4px; overflow-x: auto;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>[
  &#123;
    "name": "分类名称",
    "serviceType": "grooming",
    "icon": "Care",
    "parentId": 1,
    "sort": 1,
    "status": "enabled"
  &#125;
]
        </pre>
<p >服务类型可选值：grooming, medical, boarding, training, transportation, funeral, other</p></ElAlert>
<ElForm label-width={"100px"}><ElFormItem label={"JSON 数据"}><ElInput modelValue={importData.value} onUpdate={(v) => { importData.value = v }} type={"textarea"} rows={10} placeholder={"请输入 JSON 数组，例如：[{\"name\": \"分类名称\", \"serviceType\": \"grooming\"}]"} /></ElFormItem></ElForm>
{importResults.value?.length > 0 ? (<div style={["margin-top: 16px; max-height: 300px; overflow-y: auto;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTable data={importResults.value} stripe={true} size={"small"}><ElTableColumn prop={"name"} label={"名称"} width={"200"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'success' ? 'success' : 'danger'} size={"small"}>{row.status === 'success' ? '成功' : '失败'}</ElTag></>)} />
<ElTableColumn prop={"error"} label={"错误信息"} /></ElTable></div>) : null}</ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
