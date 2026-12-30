// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/delivery-method-config/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElPopconfirm, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
interface DeliveryMethod {
  id: number
  name: string
  code?: string
  type: 'pickup' | 'delivery' | 'shipping' | 'virtual'
  typeLabel?: string
  description?: string
  buyerInstructions?: string
  sellerInstructions?: string
  fee?: number
  freeThreshold?: number
  sortOrder: number
  enabled: boolean
  createTime?: string
}

const loading = ref(false)
const deliveryMethods = ref<DeliveryMethod[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const enabledFilter = ref('')
const selectedDeliveryMethods = ref<DeliveryMethod[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)

const formRef = ref<FormInstance>()
const formData = ref<Partial<DeliveryMethod>>({
  name: '',
  code: '',
  type: 'delivery',
  description: '',
  buyerInstructions: '',
  sellerInstructions: '',
  fee: 0,
  freeThreshold: 0,
  sortOrder: 0,
  enabled: true
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入方式名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择交付类型', trigger: 'change' }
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
  { value: 'pickup', label: '自提' },
  { value: 'delivery', label: '配送' },
  { value: 'shipping', label: '快递' },
  { value: 'virtual', label: '虚拟交付' }
]

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

const filteredDeliveryMethods = ref<DeliveryMethod[]>([])

const loadDeliveryMethods = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/delivery-methods')
    if (!response.ok) throw new Error('获取交付方式列表失败')
    const data = await response.json()
    deliveryMethods.value = data.map((method: any) => ({
      id: method.id,
      name: method.name,
      code: method.code,
      type: method.type,
      typeLabel: getTypeLabel(method.type),
      description: method.description,
      buyerInstructions: method.buyerInstructions,
      sellerInstructions: method.sellerInstructions,
      fee: method.fee,
      freeThreshold: method.freeThreshold,
      sortOrder: method.sortOrder,
      enabled: method.enabled,
      createTime: method.createdAt ? new Date(method.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载交付方式列表失败')
    console.error('Error loading delivery methods:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = deliveryMethods.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(method =>
      method.name.toLowerCase().includes(query) ||
      (method.description && method.description.toLowerCase().includes(query))
    )
  }
  
  if (typeFilter.value) {
    result = result.filter(method => method.type === typeFilter.value)
  }
  
  if (enabledFilter.value !== '') {
    const enabled = enabledFilter.value === 'true'
    result = result.filter(method => method.enabled === enabled)
  }
  
  filteredDeliveryMethods.value = result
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

const handleSelectionChange = (selection: DeliveryMethod[]) => {
  selectedDeliveryMethods.value = selection
  selectedIds.value = selection.map(d => d.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    code: '',
    type: 'delivery',
    description: '',
    buyerInstructions: '',
    sellerInstructions: '',
    fee: 0,
    freeThreshold: 0,
    sortOrder: 0,
    enabled: true
  }
  dialogVisible.value = true
}

const handleEdit = (row: DeliveryMethod) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    code: row.code || '',
    type: row.type,
    description: row.description || '',
    buyerInstructions: row.buyerInstructions || '',
    sellerInstructions: row.sellerInstructions || '',
    fee: row.fee,
    freeThreshold: row.freeThreshold,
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
        ? `/api/admin/delivery-methods/${formData.value.id}`
        : '/api/admin/delivery-methods'
      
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
      loadDeliveryMethods()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving delivery method:', error)
    }
  })
}

const handleDelete = async (row: DeliveryMethod) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除交付方式 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/delivery-methods/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadDeliveryMethods()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting delivery method:', error)
    }
  }
}

const handleToggleEnabled = async (row: DeliveryMethod) => {
  try {
    const response = await fetch(`/api/admin/delivery-methods/${row.id}/toggle`, {
      method: 'PUT'
    })
    
    if (!response.ok) throw new Error('状态更新失败')
    
    ElMessage.success('状态更新成功')
    loadDeliveryMethods()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error toggling delivery method:', error)
  }
}

onMounted(() => {
  loadDeliveryMethods()
})

    return { __jsx: () => (
<div className={"vs-wvbu6g delivery-method-config-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >交付方式配置</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"关键词搜索"}><ElInput modelValue={searchQuery.value} onUpdate={(v) => { searchQuery.value = v }} placeholder={"请输入方式名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"交付类型"}><ElSelect modelValue={typeFilter.value} onUpdate={(v) => { typeFilter.value = v }} placeholder={"全部类型"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"自提"} value={"pickup"} />
<ElOption label={"配送"} value={"delivery"} />
<ElOption label={"快递"} value={"shipping"} />
<ElOption label={"虚拟交付"} value={"virtual"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态筛选"}><ElSelect modelValue={enabledFilter.value} onUpdate={(v) => { enabledFilter.value = v }} placeholder={"全部状态"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={true} />
<ElOption label={"启用"} value={"true"} />
<ElOption label={"禁用"} value={"false"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"batch-actions"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAdd}> 添加方式 </ElButton></div>
<ElTable data={filteredDeliveryMethods.value?.slice((pagination.value?.current - 1) * pagination.value?.pageSize, pagination.value?.current * pagination.value?.pageSize)} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"方式 ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"方式名称"} min-width={"150"} />
<ElTableColumn prop={"code"} label={"方式编码"} width={"120"} />
<ElTableColumn prop={"type"} label={"交付类型"} width={"120"} vSlotDefault={({ row }) => (<><ElTag type={row.type === 'pickup' ? 'info' : row.type === 'delivery' ? 'primary' : row.type === 'shipping' ? 'success' : 'warning'} size={"small"}>{row.typeLabel || row.type}</ElTag></>)} />
<ElTableColumn prop={"fee"} label={"费用"} width={"100"} vSlotDefault={({ row }) => (<>{row.fee === 0 || row.fee === null ? (<span >免费</span>) : (<span >¥
{row.fee.toFixed(2)}</span>)}
null</>)} />
<ElTableColumn prop={"sortOrder"} label={"排序"} width={"80"} />
<ElTableColumn prop={"buyerInstructions"} label={"买家说明"} min-width={"150"} show-overflow-tooltip={true} />
<ElTableColumn prop={"enabled"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<>{row.enabled ? (<ElTag type={"success"} size={"small"}> 启用 </ElTag>) : (<ElTag type={"danger"} size={"small"}> 禁用 </ElTag>)}
null</>)} />
<ElTableColumn prop={"createTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"260"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>
{row.enabled ? (<ElButton type={"warning"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 禁用 </ElButton>) : (<ElButton type={"success"} size={"small"} onClick={(e) => { handleToggleEnabled(row) }}> 启用 </ElButton>)}
null
<ElPopconfirm title={"确定要删除该方式吗？"} onConfirm={(e) => { handleDelete(row) }} vSlotReference={() => (<><ElButton type={"danger"} size={"small"} icon={Delete}> 删除 </ElButton></>)} /></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editMode.value ? '编辑交付方式' : '添加交付方式'} width={"700px"} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={formRules} label-width={"120px"}><ElFormItem label={"方式名称"} prop={"name"}><ElInput modelValue={formData.value?.name} onUpdate={(v) => { formData.value.name = v }} placeholder={"请输入方式名称"} /></ElFormItem>
<ElFormItem label={"方式编码"} prop={"code"}><ElInput modelValue={formData.value?.code} onUpdate={(v) => { formData.value.code = v }} placeholder={"请输入方式编码（可选）"} /></ElFormItem>
<ElFormItem label={"交付类型"} prop={"type"}><ElSelect modelValue={formData.value?.type} onUpdate={(v) => { formData.value.type = v }} placeholder={"请选择交付类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"自提"} value={"pickup"} />
<ElOption label={"配送"} value={"delivery"} />
<ElOption label={"快递"} value={"shipping"} />
<ElOption label={"虚拟交付"} value={"virtual"} /></ElSelect></ElFormItem>
<ElFormItem label={"排序"} prop={"sortOrder"}><ElInputNumber modelValue={formData.value?.sortOrder} onUpdate={(v) => { formData.value.sortOrder = v }} min={0} max={999} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"费用"} prop={"fee"}><ElInputNumber modelValue={formData.value?.fee} onUpdate={(v) => { formData.value.fee = v }} min={0} precision={2} step={0.1} placeholder={"0 表示免费"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"包邮门槛"} prop={"freeThreshold"}><ElInputNumber modelValue={formData.value?.freeThreshold} onUpdate={(v) => { formData.value.freeThreshold = v }} min={0} precision={2} step={10} placeholder={"0 表示不包邮"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"描述"} prop={"description"}><ElInput modelValue={formData.value?.description} onUpdate={(v) => { formData.value.description = v }} type={"textarea"} rows={2} placeholder={"请输入方式描述"} /></ElFormItem>
<ElFormItem label={"买家说明"} prop={"buyerInstructions"}><ElInput modelValue={formData.value?.buyerInstructions} onUpdate={(v) => { formData.value.buyerInstructions = v }} type={"textarea"} rows={3} placeholder={"请输入买家操作说明"} /></ElFormItem>
<ElFormItem label={"卖家说明"} prop={"sellerInstructions"}><ElInput modelValue={formData.value?.sellerInstructions} onUpdate={(v) => { formData.value.sellerInstructions = v }} type={"textarea"} rows={3} placeholder={"请输入卖家操作说明"} /></ElFormItem>
<ElFormItem label={"状态"} prop={"enabled"}><ElSwitch modelValue={formData.value?.enabled} onUpdate={(v) => { formData.value.enabled = v }} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
