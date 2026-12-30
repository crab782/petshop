// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pet-type-config/index.vue */
import * as React from 'react'
import { __bindRef, useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElPopconfirm, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Delete } from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'




export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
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

    return { __jsx: () => (
<div className={"vs-9l9kpy pet-type-config-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >宠物类型配置</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"关键词搜索"}><ElInput placeholder={"请输入类型名称或描述"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={({ row }) => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"宠物类型"}><ElSelect placeholder={"全部类型"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"异宠"} value={"exotic"} />
<ElOption label={"鸟类"} value={"bird"} />
<ElOption label={"水族"} value={"aquatic"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态筛选"}><ElSelect placeholder={"全部状态"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"启用"} value={"true"} />
<ElOption label={"禁用"} value={"false"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"batch-actions"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAdd}> 添加类型 </ElButton></div>
<ElTable data={filteredPetTypes.value?.slice((pagination.value?.current - 1) * pagination.value?.pageSize, pagination.value?.current * pagination.value?.pageSize)} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"类型 ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"类型名称"} min-width={"120"} />
<ElTableColumn prop={"code"} label={"类型编码"} width={"120"} />
<ElTableColumn prop={"icon"} label={"图标"} width={"100"} vSlotDefault={({ row }) => (<><ElIcon size={"20"}><DynamicComponent is={row.icon} /></ElIcon>
null</>)} />
<ElTableColumn prop={"category"} label={"宠物分类"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.category === 'cat' ? 'info' : row.category === 'dog' ? 'primary' : 'warning'} size={"small"}>{row.categoryLabel || row.category}</ElTag></>)} />
<ElTableColumn prop={"sortOrder"} label={"排序"} width={"80"} />
<ElTableColumn prop={"specialRequirements"} label={"特殊要求"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"enabled"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={"success"} size={"small"}> 启用 </ElTag>
null</>)} />
<ElTableColumn prop={"createTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"260"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>
<ElButton type={"warning"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 禁用 </ElButton>
null
<ElPopconfirm title={"确定要删除该类型吗？"} onConfirm={(e) => { handleDelete(row) }} vSlotReference={({ row }) => (<><ElButton type={"danger"} size={"small"} icon={Delete}> 删除 </ElButton></>)} /></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard>
<ElDialog title={editMode.value ? '编辑类型' : '添加类型'} width={"600px"} vSlotFooter={({ row }) => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={formRules} label-width={"120px"}><ElFormItem label={"类型名称"} prop={"name"}><ElInput placeholder={"请输入类型名称"} /></ElFormItem>
<ElFormItem label={"类型编码"} prop={"code"}><ElInput placeholder={"请输入类型编码（可选）"} /></ElFormItem>
<ElFormItem label={"图标"} prop={"icon"}><ElInput placeholder={"请输入图标名称（如：User, Home 等）"} /></ElFormItem>
<ElFormItem label={"宠物分类"} prop={"category"}><ElSelect placeholder={"请选择宠物分类"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"异宠"} value={"exotic"} />
<ElOption label={"鸟类"} value={"bird"} />
<ElOption label={"水族"} value={"aquatic"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem>
<ElFormItem label={"排序"} prop={"sortOrder"}><ElInputNumber min={0} max={999} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"描述"} prop={"description"}><ElInput type={"textarea"} rows={3} placeholder={"请输入类型描述"} /></ElFormItem>
<ElFormItem label={"特殊要求"} prop={"specialRequirements"}><ElInput type={"textarea"} rows={4} placeholder={"请输入特殊要求说明"} /></ElFormItem>
<ElFormItem label={"状态"} prop={"enabled"}><ElSwitch active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
