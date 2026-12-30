// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/department/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElPopconfirm, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Delete } from '@/migration/compat/icons'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
interface Department {
  id: number
  name: string
  petType: 'cat' | 'dog' | 'exotic' | 'all'
  petTypeLabel?: string
  icon?: string
  description?: string
  status: 'enabled' | 'disabled'
  createTime?: string
}

const loading = ref(false)
const departments = ref<Department[]>([])
const searchQuery = ref('')
const petTypeFilter = ref('')
const statusFilter = ref('')
const selectedDepartments = ref<Department[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)

const formRef = ref<FormInstance>()
const formData = ref<Partial<Department>>({
  name: '',
  petType: 'all',
  icon: '',
  description: '',
  status: 'enabled'
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入科室名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  petType: [
    { required: true, message: '请选择宠物类型', trigger: 'change' }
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

const petTypeOptions = [
  { value: 'cat', label: '猫' },
  { value: 'dog', label: '狗' },
  { value: 'exotic', label: '异宠' },
  { value: 'all', label: '通用' }
]

const getPetTypeLabel = (petType: string) => {
  const option = petTypeOptions.find(opt => opt.value === petType)
  return option ? option.label : petType
}

const filteredDepartments = ref<Department[]>([])

const loadDepartments = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/departments')
    if (!response.ok) throw new Error('获取科室列表失败')
    const data = await response.json()
    departments.value = data.map((dept: any) => ({
      id: dept.id,
      name: dept.name,
      petType: dept.petType,
      petTypeLabel: getPetTypeLabel(dept.petType),
      icon: dept.icon,
      description: dept.description,
      status: dept.status,
      createTime: dept.createdAt ? new Date(dept.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载科室列表失败')
    console.error('Error loading departments:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = departments.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(dept =>
      dept.name.toLowerCase().includes(query) ||
      (dept.description && dept.description.toLowerCase().includes(query))
    )
  }
  
  if (petTypeFilter.value) {
    result = result.filter(dept => dept.petType === petTypeFilter.value)
  }
  
  if (statusFilter.value) {
    result = result.filter(dept => dept.status === statusFilter.value)
  }
  
  filteredDepartments.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  petTypeFilter.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: Department[]) => {
  selectedDepartments.value = selection
  selectedIds.value = selection.map(d => d.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    petType: 'all',
    icon: '',
    description: '',
    status: 'enabled'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Department) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    petType: row.petType,
    icon: row.icon || '',
    description: row.description || '',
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
        ? `/api/admin/departments/${formData.value.id}`
        : '/api/admin/departments'
      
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
      loadDepartments()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving department:', error)
    }
  })
}

const handleDelete = async (row: Department) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除科室 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/departments/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadDepartments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting department:', error)
    }
  }
}

const handleBatchEnable = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要启用的科室')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要启用选中的 ${selectedIds.value.length} 个科室吗？`,
      '批量启用',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch('/api/admin/departments/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids: selectedIds.value, status: 'enabled' })
    })
    
    if (!response.ok) throw new Error('批量启用失败')
    
    ElMessage.success('批量启用成功')
    loadDepartments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量启用失败')
      console.error('Error batch enabling departments:', error)
    }
  }
}

const handleBatchDisable = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要禁用的科室')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要禁用选中的 ${selectedIds.value.length} 个科室吗？`,
      '批量禁用',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch('/api/admin/departments/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids: selectedIds.value, status: 'disabled' })
    })
    
    if (!response.ok) throw new Error('批量禁用失败')
    
    ElMessage.success('批量禁用成功')
    loadDepartments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量禁用失败')
      console.error('Error batch disabling departments:', error)
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的科室')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedIds.value.length} 个科室吗？此操作不可恢复！`,
      '批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch('/api/admin/departments/batch', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids: selectedIds.value })
    })
    
    if (!response.ok) throw new Error('批量删除失败')
    
    ElMessage.success('批量删除成功')
    loadDepartments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
      console.error('Error batch deleting departments:', error)
    }
  }
}

const handleStatusChange = async (row: Department) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}科室 "${row.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/departments/${row.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    })
    
    if (!response.ok) throw new Error(`${action}失败`)
    
    ElMessage.success(`${action}成功`)
    loadDepartments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error(`Error ${action} department:`, error)
    }
  }
}

onMounted(() => {
  loadDepartments()
})

    return { __jsx: () => (
<div className={"vs-edfkl1 department-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >科室管理</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"关键词搜索"}><ElInput modelValue={searchQuery.value} onUpdate={(v) => { searchQuery.value = v }} placeholder={"请输入科室名称或描述"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"宠物类型"}><ElSelect modelValue={petTypeFilter.value} onUpdate={(v) => { petTypeFilter.value = v }} placeholder={"全部类型"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"异宠"} value={"exotic"} />
<ElOption label={"通用"} value={"all"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态筛选"}><ElSelect modelValue={statusFilter.value} onUpdate={(v) => { statusFilter.value = v }} placeholder={"全部状态"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"启用"} value={"enabled"} />
<ElOption label={"禁用"} value={"disabled"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"batch-actions"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAdd}> 添加科室 </ElButton>
<ElButton type={"success"} size={"small"} disabled={selectedIds.value?.length === 0} onClick={handleBatchEnable}> 批量启用 </ElButton>
<ElButton type={"warning"} size={"small"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDisable}> 批量禁用 </ElButton>
<ElButton type={"danger"} size={"small"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDelete}> 批量删除 </ElButton></div>
<ElTable data={filteredDepartments.value?.slice((pagination.value?.current - 1) * pagination.value?.pageSize, pagination.value?.current * pagination.value?.pageSize)} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"科室 ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"科室名称"} min-width={"150"} />
<ElTableColumn prop={"icon"} label={"图标"} width={"100"} vSlotDefault={({ row }) => (<>{row.icon ? (<ElIcon size={"20"}><DynamicComponent is={row.icon} /></ElIcon>) : (<span >-</span>)}
null</>)} />
<ElTableColumn prop={"petType"} label={"宠物类型"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.petType === 'cat' ? 'info' : row.petType === 'dog' ? 'primary' : row.petType === 'exotic' ? 'warning' : ''} size={"small"}>{row.petTypeLabel || row.petType}</ElTag></>)} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<>{row.status === 'enabled' ? (<ElTag type={"success"} size={"small"}> 启用 </ElTag>) : (<ElTag type={"danger"} size={"small"}> 禁用 </ElTag>)}
null</>)} />
<ElTableColumn prop={"createTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"260"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>
{row.status === 'enabled' ? (<ElButton type={"warning"} size={"small"} onClick={(e) => { handleStatusChange(row) }}> 禁用 </ElButton>) : (<ElButton type={"success"} size={"small"} onClick={(e) => { handleStatusChange(row) }}> 启用 </ElButton>)}
null
<ElPopconfirm title={"确定要删除该科室吗？"} onConfirm={(e) => { handleDelete(row) }} vSlotReference={() => (<><ElButton type={"danger"} size={"small"} icon={Delete}> 删除 </ElButton></>)} /></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editMode.value ? '编辑科室' : '添加科室'} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={formRules} label-width={"100px"}><ElFormItem label={"科室名称"} prop={"name"}><ElInput modelValue={formData.value?.name} onUpdate={(v) => { formData.value.name = v }} placeholder={"请输入科室名称"} /></ElFormItem>
<ElFormItem label={"图标"} prop={"icon"}><ElInput modelValue={formData.value?.icon} onUpdate={(v) => { formData.value.icon = v }} placeholder={"请输入图标名称（如：User, Home 等）"} /></ElFormItem>
<ElFormItem label={"宠物类型"} prop={"petType"}><ElSelect modelValue={formData.value?.petType} onUpdate={(v) => { formData.value.petType = v }} placeholder={"请选择宠物类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"异宠"} value={"exotic"} />
<ElOption label={"通用"} value={"all"} /></ElSelect></ElFormItem>
<ElFormItem label={"描述"} prop={"description"}><ElInput modelValue={formData.value?.description} onUpdate={(v) => { formData.value.description = v }} type={"textarea"} rows={3} placeholder={"请输入科室描述"} /></ElFormItem>
<ElFormItem label={"状态"} prop={"status"}><ElSwitch modelValue={formData.value?.status} onUpdate={(v) => { formData.value.status = v }} active-value={"enabled"} inactive-value={"disabled"} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
