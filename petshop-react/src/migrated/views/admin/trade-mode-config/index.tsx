// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/trade-mode-config/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElPopconfirm, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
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
interface WorkflowStep {
  step: number
  name: string
  description: string
  actor: 'buyer' | 'seller' | 'system'
  actorLabel?: string
}

interface TradeMode {
  id: number
  name: string
  code?: string
  type: 'service' | 'product' | 'appointment'
  typeLabel?: string
  description?: string
  workflow?: string
  workflowSteps?: WorkflowStep[]
  sortOrder: number
  enabled: boolean
  createTime?: string
}

const loading = ref(false)
const tradeModes = ref<TradeMode[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const enabledFilter = ref('')
const selectedTradeModes = ref<TradeMode[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)
const workflowDialogVisible = ref(false)
const currentTradeMode = ref<TradeMode | null>(null)

const formRef = ref<FormInstance>()
const formData = ref<Partial<TradeMode>>({
  name: '',
  code: '',
  type: 'service',
  description: '',
  workflow: '[]',
  sortOrder: 0,
  enabled: true
})

const workflowForm = ref<WorkflowStep[]>([])

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入模式名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择交易类型', trigger: 'change' }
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

const typeOptions = [
  { value: 'service', label: '服务' },
  { value: 'product', label: '商品' },
  { value: 'appointment', label: '预约' }
]

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

const actorOptions = [
  { value: 'buyer', label: '买家' },
  { value: 'seller', label: '卖家' },
  { value: 'system', label: '系统' }
]

const filteredTradeModes = ref<TradeMode[]>([])

const loadTradeModes = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/trade-modes')
    if (!response.ok) throw new Error('获取交易模式列表失败')
    const data = await response.json()
    tradeModes.value = data.map((mode: any) => ({
      id: mode.id,
      name: mode.name,
      code: mode.code,
      type: mode.type,
      typeLabel: getTypeLabel(mode.type),
      description: mode.description,
      workflow: mode.workflow,
      workflowSteps: mode.workflow ? JSON.parse(mode.workflow) : [],
      sortOrder: mode.sortOrder,
      enabled: mode.enabled,
      createTime: mode.createdAt ? new Date(mode.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载交易模式列表失败')
    console.error('Error loading trade modes:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = tradeModes.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(mode =>
      mode.name.toLowerCase().includes(query) ||
      (mode.description && mode.description.toLowerCase().includes(query))
    )
  }
  
  if (typeFilter.value) {
    result = result.filter(mode => mode.type === typeFilter.value)
  }
  
  if (enabledFilter.value !== '') {
    const enabled = enabledFilter.value === 'true'
    result = result.filter(mode => mode.enabled === enabled)
  }
  
  filteredTradeModes.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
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

const handleSelectionChange = (selection: TradeMode[]) => {
  selectedTradeModes.value = selection
  selectedIds.value = selection.map(t => t.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    code: '',
    type: 'service',
    description: '',
    workflow: '[]',
    sortOrder: 0,
    enabled: true
  }
  dialogVisible.value = true
}

const handleEdit = (row: TradeMode) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    code: row.code || '',
    type: row.type,
    description: row.description || '',
    workflow: row.workflow || '[]',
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
        ? `/api/admin/trade-modes/${formData.value.id}`
        : '/api/admin/trade-modes'
      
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
      loadTradeModes()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving trade mode:', error)
    }
  })
}

const handleDelete = async (row: TradeMode) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除交易模式 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/trade-modes/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadTradeModes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting trade mode:', error)
    }
  }
}

const handleToggleEnabled = async (row: TradeMode) => {
  try {
    const response = await fetch(`/api/admin/trade-modes/${row.id}/toggle`, {
      method: 'PUT'
    })
    
    if (!response.ok) throw new Error('状态更新失败')
    
    ElMessage.success('状态更新成功')
    loadTradeModes()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error toggling trade mode:', error)
  }
}

const handleEditWorkflow = (row: TradeMode) => {
  currentTradeMode.value = row
  if (row.workflow) {
    try {
      workflowForm.value = JSON.parse(row.workflow)
    } catch (e) {
      workflowForm.value = []
    }
  } else {
    workflowForm.value = []
  }
  workflowDialogVisible.value = true
}

const handleAddWorkflowStep = () => {
  workflowForm.value.push({
    step: workflowForm.value.length + 1,
    name: '',
    description: '',
    actor: 'buyer'
  })
}

const handleRemoveWorkflowStep = (index: number) => {
  workflowForm.value.splice(index, 1)
  workflowForm.value.forEach((step, i) => {
    step.step = i + 1
  })
}

const handleSaveWorkflow = async () => {
  if (!currentTradeMode.value) return
  
  try {
    const workflowJson = JSON.stringify(workflowForm.value)
    const updateData = {
      workflow: workflowJson
    }
    
    const response = await fetch(`/api/admin/trade-modes/${currentTradeMode.value.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    })
    
    if (!response.ok) throw new Error('保存失败')
    
    ElMessage.success('保存成功')
    workflowDialogVisible.value = false
    loadTradeModes()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving workflow:', error)
  }
}

onMounted(() => {
  loadTradeModes()
})

    return { __jsx: () => (
<div className={"vs-l4q046 trade-mode-config-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >交易模式配置</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"关键词搜索"}><ElInput modelValue={searchQuery.value} onUpdate={(v) => { searchQuery.value = v }} placeholder={"请输入模式名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"交易类型"}><ElSelect modelValue={typeFilter.value} onUpdate={(v) => { typeFilter.value = v }} placeholder={"全部类型"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"服务"} value={"service"} />
<ElOption label={"商品"} value={"product"} />
<ElOption label={"预约"} value={"appointment"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态筛选"}><ElSelect modelValue={enabledFilter.value} onUpdate={(v) => { enabledFilter.value = v }} placeholder={"全部状态"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"启用"} value={"true"} />
<ElOption label={"禁用"} value={"false"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"batch-actions"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAdd}> 添加模式 </ElButton></div>
<ElTable data={filteredTradeModes.value?.slice((pagination.value?.current - 1) * pagination.value?.pageSize, pagination.value?.current * pagination.value?.pageSize)} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"模式 ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"模式名称"} min-width={"150"} />
<ElTableColumn prop={"code"} label={"模式编码"} width={"120"} />
<ElTableColumn prop={"type"} label={"交易类型"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.type === 'service' ? 'primary' : row.type === 'product' ? 'success' : 'warning'} size={"small"}>{row.typeLabel || row.type}</ElTag></>)} />
<ElTableColumn prop={"sortOrder"} label={"排序"} width={"80"} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"enabled"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<>{row.enabled ? (<ElTag type={"success"} size={"small"}> 启用 </ElTag>) : (<ElTag type={"danger"} size={"small"}> 禁用 </ElTag>)}
null</>)} />
<ElTableColumn prop={"createTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"320"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>
<ElButton type={"warning"} size={"small"} icon={View} onClick={(e) => { handleEditWorkflow(row) }}> 流程 </ElButton>
{row.enabled ? (<ElButton type={"warning"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 禁用 </ElButton>) : (<ElButton type={"success"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 启用 </ElButton>)}
null
<ElPopconfirm title={"确定要删除该模式吗？"} onConfirm={(e) => { handleDelete(row) }} vSlotReference={() => (<><ElButton type={"danger"} size={"small"} icon={Delete}> 删除 </ElButton></>)} /></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editMode.value ? '编辑交易模式' : '添加交易模式'} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={formRules} label-width={"120px"}><ElFormItem label={"模式名称"} prop={"name"}><ElInput modelValue={formData.value?.name} onUpdate={(v) => { formData.value.name = v }} placeholder={"请输入模式名称"} /></ElFormItem>
<ElFormItem label={"模式编码"} prop={"code"}><ElInput modelValue={formData.value?.code} onUpdate={(v) => { formData.value.code = v }} placeholder={"请输入模式编码（可选）"} /></ElFormItem>
<ElFormItem label={"交易类型"} prop={"type"}><ElSelect modelValue={formData.value?.type} onUpdate={(v) => { formData.value.type = v }} placeholder={"请选择交易类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"服务"} value={"service"} />
<ElOption label={"商品"} value={"product"} />
<ElOption label={"预约"} value={"appointment"} /></ElSelect></ElFormItem>
<ElFormItem label={"排序"} prop={"sortOrder"}><ElInputNumber modelValue={formData.value?.sortOrder} onUpdate={(v) => { formData.value.sortOrder = v }} min={0} max={999} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"描述"} prop={"description"}><ElInput modelValue={formData.value?.description} onUpdate={(v) => { formData.value.description = v }} type={"textarea"} rows={3} placeholder={"请输入模式描述"} /></ElFormItem>
<ElFormItem label={"状态"} prop={"enabled"}><ElSwitch modelValue={formData.value?.enabled} onUpdate={(v) => { formData.value.enabled = v }} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog>
<ElDialog modelValue={workflowDialogVisible.value} onUpdate={(v) => { workflowDialogVisible.value = v }} title={`工作流程配置 - ${currentTradeMode?.name || ''}`} width={"800px"} vSlotFooter={() => (<><ElButton onClick={(e) => { workflowDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSaveWorkflow}>保存</ElButton></>)}><div className={"workflow-editor"}><div className={"workflow-header"}><h4 >工作流程步骤</h4>
<ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAddWorkflowStep}> 添加步骤 </ElButton></div>
<ElTable data={workflowForm.value} stripe={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"step"} label={"步骤"} width={"80"} />
<ElTableColumn prop={"name"} label={"步骤名称"} min-width={"150"} vSlotDefault={({ row, $index }) => (<><ElInput modelValue={row.name} onUpdate={(v) => { row.name = v }} placeholder={"请输入步骤名称"} size={"small"} /></>)} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} vSlotDefault={({ row, $index }) => (<><ElInput modelValue={row.description} onUpdate={(v) => { row.description = v }} placeholder={"请输入步骤描述"} size={"small"} /></>)} />
<ElTableColumn prop={"actor"} label={"执行角色"} width={"150"} vSlotDefault={({ row, $index }) => (<><ElSelect modelValue={row.actor} onUpdate={(v) => { row.actor = v }} placeholder={"请选择"} size={"small"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"买家"} value={"buyer"} />
<ElOption label={"卖家"} value={"seller"} />
<ElOption label={"系统"} value={"system"} /></ElSelect></>)} />
<ElTableColumn label={"操作"} width={"80"} vSlotDefault={({ $index }) => (<><ElButton type={"danger"} size={"small"} icon={Delete} onClick={(e) => { handleRemoveWorkflowStep($index) }} /></>)} /></ElTable></div></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
