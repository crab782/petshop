// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-config/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElPopconfirm, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { View, Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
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

    return { __jsx: () => (
<div className={"vs-5v9kxo category-config-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >分类配置管理</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"关键词搜索"}><ElInput modelValue={searchQuery.value} onUpdate={(v) => { searchQuery.value = v }} placeholder={"请输入分类名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"状态筛选"}><ElSelect modelValue={enabledFilter.value} onUpdate={(v) => { enabledFilter.value = v }} placeholder={"全部状态"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"启用"} value={"true"} />
<ElOption label={"禁用"} value={"false"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"batch-actions"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAdd}> 添加分类 </ElButton></div>
<ElTable data={getPaginatedData()} loading={loading.value} stripe={true} row-key={"id"} treeProps={{ children: 'children' }} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"分类 ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"分类名称"} min-width={"150"} />
<ElTableColumn prop={"code"} label={"分类编码"} width={"120"} />
<ElTableColumn prop={"level"} label={"层级"} width={"80"} vSlotDefault={({ row }) => (<><ElTag type={row.level === 1 ? 'primary' : row.level === 2 ? 'success' : 'warning'} size={"small"}> L
{row.level}</ElTag></>)} />
<ElTableColumn prop={"sortOrder"} label={"排序"} width={"80"} />
<ElTableColumn prop={"enabled"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<>{row.enabled ? (<ElTag type={"success"} size={"small"}> 启用 </ElTag>) : (<ElTag type={"danger"} size={"small"}> 禁用 </ElTag>)}
null</>)} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"createTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"320"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>
<ElButton type={"warning"} size={"small"} icon={View} onClick={(e) => { handleEditRules(row) }}> 规则 </ElButton>
{row.enabled ? (<ElButton type={"warning"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 禁用 </ElButton>) : (<ElButton type={"success"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 启用 </ElButton>)}
null
<ElPopconfirm title={"确定要删除该分类吗？"} onConfirm={(e) => { handleDelete(row) }} vSlotReference={() => (<><ElButton type={"danger"} size={"small"} icon={Delete}> 删除 </ElButton></>)} /></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editMode.value ? '编辑分类' : '添加分类'} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={formRules} label-width={"120px"}><ElFormItem label={"分类名称"} prop={"name"}><ElInput modelValue={formData.value?.name} onUpdate={(v) => { formData.value.name = v }} placeholder={"请输入分类名称"} /></ElFormItem>
<ElFormItem label={"分类编码"} prop={"code"}><ElInput modelValue={formData.value?.code} onUpdate={(v) => { formData.value.code = v }} placeholder={"请输入分类编码（可选）"} /></ElFormItem>
<ElFormItem label={"分类图标"} prop={"icon"}><ElInput modelValue={formData.value?.icon} onUpdate={(v) => { formData.value.icon = v }} placeholder={"请输入图标名称（如：User, Home 等）"} /></ElFormItem>
<ElFormItem label={"父级分类"} prop={"parentId"}><ElSelect modelValue={formData.value?.parentId} onUpdate={(v) => { formData.value.parentId = v }} placeholder={"请选择父级分类"} clearable={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(parentCategories.value)?.map((cat) => (<ElOption key={cat.id} label={cat.name} value={cat.id} disabled={editMode.value && formData.value?.id === cat.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"分类层级"} prop={"level"}><ElSelect modelValue={formData.value?.level} onUpdate={(v) => { formData.value.level = v }} placeholder={"请选择分类层级"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption value={1} label={"一级分类"} />
<ElOption value={2} label={"二级分类"} />
<ElOption value={3} label={"三级分类"} /></ElSelect></ElFormItem>
<ElFormItem label={"排序"} prop={"sortOrder"}><ElInputNumber modelValue={formData.value?.sortOrder} onUpdate={(v) => { formData.value.sortOrder = v }} min={0} max={999} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"分类描述"} prop={"description"}><ElInput modelValue={formData.value?.description} onUpdate={(v) => { formData.value.description = v }} type={"textarea"} rows={3} placeholder={"请输入分类描述"} /></ElFormItem>
<ElFormItem label={"状态"} prop={"enabled"}><ElSwitch modelValue={formData.value?.enabled} onUpdate={(v) => { formData.value.enabled = v }} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog>
<ElDialog modelValue={rulesDialogVisible.value} onUpdate={(v) => { rulesDialogVisible.value = v }} title={`特殊规则配置 - ${currentCategory?.name || ''}`} width={"700px"} vSlotFooter={() => (<><ElButton onClick={(e) => { rulesDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSaveRules}>保存</ElButton></>)}><ElForm label-width={"150px"}><ElFormItem label={"效期管理"}><ElSwitch modelValue={specialRulesForm.value?.needExpiryManagement} onUpdate={(v) => { specialRulesForm.value.needExpiryManagement = v }} active-text={"需要"} inactive-text={"不需要"} /></ElFormItem>
<ElFormItem label={"冷链运输"}><ElSwitch modelValue={specialRulesForm.value?.needColdChain} onUpdate={(v) => { specialRulesForm.value.needColdChain = v }} active-text={"需要"} inactive-text={"不需要"} /></ElFormItem>
<ElFormItem label={"处方审核"}><ElSwitch modelValue={specialRulesForm.value?.needPrescription} onUpdate={(v) => { specialRulesForm.value.needPrescription = v }} active-text={"需要"} inactive-text={"不需要"} /></ElFormItem>
<ElFormItem label={"尺码选择"}><ElSwitch modelValue={specialRulesForm.value?.needSizeSelection} onUpdate={(v) => { specialRulesForm.value.needSizeSelection = v }} active-text={"需要"} inactive-text={"不需要"} /></ElFormItem>
<ElFormItem label={"大件商品"}><ElSwitch modelValue={specialRulesForm.value?.isLargeItem} onUpdate={(v) => { specialRulesForm.value.isLargeItem = v }} active-text={"是"} inactive-text={"否"} /></ElFormItem>
<ElFormItem label={"开封可退"}><ElSwitch modelValue={specialRulesForm.value?.returnAfterOpen} onUpdate={(v) => { specialRulesForm.value.returnAfterOpen = v }} active-text={"支持"} inactive-text={"不支持"} /></ElFormItem>
<ElFormItem label={"限购数量"}><ElInputNumber modelValue={specialRulesForm.value?.purchaseLimit} onUpdate={(v) => { specialRulesForm.value.purchaseLimit = v }} min={0} max={999} placeholder={"0 表示不限购"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"区域限售"}><ElSelect modelValue={specialRulesForm.value?.restrictedRegions} onUpdate={(v) => { specialRulesForm.value.restrictedRegions = v }} multiple={true} placeholder={"请选择限售区域"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"北京市"} value={"北京市"} />
<ElOption label={"上海市"} value={"上海市"} />
<ElOption label={"广东省"} value={"广东省"} />
<ElOption label={"浙江省"} value={"浙江省"} />
<ElOption label={"江苏省"} value={"江苏省"} />
<ElOption label={"西藏自治区"} value={"西藏自治区"} />
<ElOption label={"新疆维吾尔自治区"} value={"新疆维吾尔自治区"} />
<ElOption label={"内蒙古自治区"} value={"内蒙古自治区"} /></ElSelect></ElFormItem>
<ElFormItem label={"特殊提示"}><ElInput modelValue={specialRulesForm.value?.customPrompt} onUpdate={(v) => { specialRulesForm.value.customPrompt = v }} type={"textarea"} rows={3} placeholder={"请输入特殊提示信息"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
