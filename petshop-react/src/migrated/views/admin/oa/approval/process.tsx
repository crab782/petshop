// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/approval/process.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCol, ElCompat, ElDialog, ElDivider, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElRadio, ElRadioGroup, ElRow, ElSelect, ElSwitch, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye, Settings, Check, X, ArrowUp, ArrowDown } from '@/migration/compat/icons'
import './process.migrated.css'
import { ElMessageBox, ElMessage } from '@/migration/compat/element'
import { Setting, Delete } from '@/migration/compat/icons'


export const Process = ProcessPage
export default function ProcessPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const processList = ref<any[]>([])
const searchQuery = ref('')
const selectedProcesses = ref<any[]>([])
const filterStatus = ref<'all' | 'enabled' | 'disabled'>('all')
const filterType = ref<string>('all')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredProcesses = ref<any[]>([])

const showProcessDialog = ref(false)
const showNodeDialog = ref(false)
const isEditProcess = ref(false)
const currentProcess = ref<any>({
  id: null,
  processName: '',
  processCode: '',
  processType: 'other',
  description: '',
  icon: '',
  status: 'enabled',
  approvalMode: 'serial',
  timeoutHours: 72,
  timeoutAction: 'remind',
  allowRevoke: true,
  allowDelegate: true,
  visibleScope: 'all'
})

const currentNode = ref<any>({
  id: null,
  processId: null,
  nodeName: '',
  nodeType: 'approver',
  nodeOrder: 1,
  approvalLevel: 1,
  approverType: 'specified_person',
  approverIds: [] as number[],
  approverNames: [] as string[],
  roleIds: [],
  departmentIds: [],
  needAllAgree: true,
  autoPassCondition: 'all_agree',
  timeoutHours: null as number | null,
  reminderHours: 24,
  status: 'enabled'
})

const processNodes = ref<any[]>([])

const processTypes = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '报销审批' },
  { value: 'purchase', label: '采购审批' },
  { value: 'contract', label: '合同审批' },
  { value: 'overtime', label: '加班审批' },
  { value: 'trip', label: '出差审批' },
  { value: 'other', label: '其他审批' }
]

const approvalModes = [
  { value: 'serial', label: '串行审批' },
  { value: 'parallel', label: '并行审批' },
  { value: 'hybrid', label: '混合审批' }
]

const timeoutActions = [
  { value: 'auto_pass', label: '自动通过' },
  { value: 'auto_reject', label: '自动拒绝' },
  { value: 'remind', label: '提醒' }
]

const approverTypes = [
  { value: 'specified_person', label: '指定人员' },
  { value: 'specified_role', label: '指定角色' },
  { value: 'department_head', label: '部门负责人' },
  { value: 'admin', label: '管理员' }
]

const filteredProcessesList = computed(() => {
  let result = processList.value
  
  if (filterStatus.value !== 'all') {
    result = result.filter(p => p.status === filterStatus.value)
  }
  
  if (filterType.value !== 'all') {
    result = result.filter(p => p.processType === filterType.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(p =>
      p.processName.toLowerCase().includes(query) ||
      p.processCode.toLowerCase().includes(query)
    )
  }
  
  return result
})

const handleSearch = () => {
  filteredProcesses.value = filteredProcessesList.value
  pagination.value.total = filteredProcesses.value.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterStatus.value = 'all'
  filterType.value = 'all'
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: any[]) => {
  selectedProcesses.value = selection
}

const handleAddProcess = () => {
  isEditProcess.value = false
  currentProcess.value = {
    id: null,
    processName: '',
    processCode: '',
    processType: 'other',
    description: '',
    icon: '',
    status: 'enabled',
    approvalMode: 'serial',
    timeoutHours: 72,
    timeoutAction: 'remind',
    allowRevoke: true,
    allowDelegate: true,
    visibleScope: 'all'
  }
  processNodes.value = []
  showProcessDialog.value = true
}

const handleEditProcess = (row: any) => {
  isEditProcess.value = true
  currentProcess.value = { ...row }
  loadProcessNodes(row.id)
  showProcessDialog.value = true
}

const handleViewProcess = (row: any) => {
  router.push({ path: `/admin/oa/process/${row.id}/detail` })
}

const handleDeleteProcess = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除审批流程 "${row.processName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/oa/approval-processes/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadProcesses()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting process:', error)
    }
  }
}

const handleSaveProcess = async () => {
  try {
    if (!currentProcess.value.processName || !currentProcess.value.processCode) {
      ElMessage.warning('请填写流程名称和流程编码')
      return
    }
    
    const method = isEditProcess.value ? 'PUT' : 'POST'
    const url = isEditProcess.value 
      ? `/api/admin/oa/approval-processes/${currentProcess.value.id}`
      : '/api/admin/oa/approval-processes'
    
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(currentProcess.value)
    })
    
    if (!response.ok) throw new Error('保存失败')
    
    ElMessage.success(isEditProcess.value ? '更新成功' : '创建成功')
    showProcessDialog.value = false
    loadProcesses()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving process:', error)
  }
}

const handleAddNode = () => {
  currentNode.value = {
    id: null,
    processId: currentProcess.value.id,
    nodeName: '',
    nodeType: 'approver',
    nodeOrder: processNodes.value.length + 1,
    approvalLevel: 1,
    approverType: 'specified_person',
    approverIds: [],
    approverNames: [],
    roleIds: [],
    departmentIds: [],
    needAllAgree: true,
    autoPassCondition: 'all_agree',
    timeoutHours: null,
    reminderHours: 24,
    status: 'enabled'
  }
  showNodeDialog.value = true
}

const handleEditNode = (node: any) => {
  currentNode.value = { ...node }
  showNodeDialog.value = true
}

const handleDeleteNode = async (node: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除节点 "${node.nodeName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (node.id) {
      const response = await fetch(`/api/admin/oa/approval-nodes/${node.id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('删除失败')
    }
    
    processNodes.value = processNodes.value.filter(n => n.id !== node.id && n.tempId !== node.tempId)
    ElMessage.success('删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting node:', error)
    }
  }
}

const handleSaveNode = async () => {
  if (!currentNode.value.nodeName) {
    ElMessage.warning('请填写节点名称')
    return
  }
  
  if (currentNode.value.id) {
    const index = processNodes.value.findIndex(n => n.id === currentNode.value.id)
    if (index !== -1) {
      processNodes.value[index] = { ...currentNode.value }
    }
  } else {
    currentNode.value.tempId = Date.now()
    processNodes.value.push({ ...currentNode.value })
  }
  
  processNodes.value.sort((a, b) => a.nodeOrder - b.nodeOrder)
  showNodeDialog.value = false
}

const handleMoveUp = (index: number) => {
  if (index > 0) {
    const temp = processNodes.value[index]
    processNodes.value[index] = processNodes.value[index - 1]
    processNodes.value[index - 1] = temp
    updateNodeOrders()
  }
}

const handleMoveDown = (index: number) => {
  if (index < processNodes.value.length - 1) {
    const temp = processNodes.value[index]
    processNodes.value[index] = processNodes.value[index + 1]
    processNodes.value[index + 1] = temp
    updateNodeOrders()
  }
}

const updateNodeOrders = () => {
  processNodes.value.forEach((node, index) => {
    node.nodeOrder = index + 1
  })
}

const loadProcesses = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/oa/approval-processes')
    if (!response.ok) throw new Error('获取流程列表失败')
    const processes = await response.json()
    processList.value = processes.map((p: any) => ({
      id: p.id,
      processName: p.processName,
      processCode: p.processCode,
      processType: p.processType,
      description: p.description,
      icon: p.icon,
      status: p.status,
      approvalMode: p.approvalMode,
      timeoutHours: p.timeoutHours,
      timeoutAction: p.timeoutAction,
      allowRevoke: p.allowRevoke,
      allowDelegate: p.allowDelegate,
      visibleScope: p.visibleScope,
      nodeCount: p.nodes?.length || 0,
      createdAt: p.createdAt ? new Date(p.createdAt).toLocaleString('zh-CN') : '',
      updatedAt: p.updatedAt ? new Date(p.updatedAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载流程列表失败')
    console.error('Error loading processes:', error)
  } finally {
    loading.value = false
  }
}

const loadProcessNodes = async (processId: number) => {
  try {
    const response = await fetch(`/api/admin/oa/approval-processes/${processId}/nodes`)
    if (response.ok) {
      const nodes = await response.json()
      processNodes.value = nodes.map((n: any) => ({
        id: n.id,
        nodeName: n.nodeName,
        nodeType: n.nodeType,
        nodeOrder: n.nodeOrder,
        approvalLevel: n.approvalLevel,
        approverType: n.approverType,
        approverIds: n.approverIds || [],
        approverNames: n.approverNames || [],
        roleIds: n.roleIds || [],
        departmentIds: n.departmentIds || [],
        needAllAgree: n.needAllAgree,
        autoPassCondition: n.autoPassCondition,
        timeoutHours: n.timeoutHours,
        reminderHours: n.reminderHours,
        status: n.status
      }))
    }
  } catch (error) {
    console.error('Error loading nodes:', error)
  }
}

const toggleProcessStatus = async (row: any) => {
  try {
    const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
    const response = await fetch(`/api/admin/oa/approval-processes/${row.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    })
    
    if (!response.ok) throw new Error('更新状态失败')
    
    ElMessage.success(newStatus === 'enabled' ? '已启用' : '已禁用')
    row.status = newStatus
  } catch (error) {
    ElMessage.error('更新状态失败')
    console.error('Error toggling status:', error)
  }
}

onMounted(() => {
  loadProcesses()
})

    return { __jsx: () => (
<div className={"vs-63rmxc process-management"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >OA 管理</ElBreadcrumbItem>
<ElBreadcrumbItem >流程配置</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><ElForm className={"search-form"} inline={true}><ElFormItem label={"流程类型"}><ElSelect modelValue={filterType.value} onUpdate={(v) => { filterType.value = v }} placeholder={"请选择"} onChange={handleSearch} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
{(processTypes)?.map((type) => (<ElOption key={type.value} label={type.label} value={type.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={filterStatus.value} onUpdate={(v) => { filterStatus.value = v }} placeholder={"请选择"} onChange={handleSearch} style={["width: 120px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
<ElOption label={"启用"} value={"enabled"} />
<ElOption label={"禁用"} value={"disabled"} /></ElSelect></ElFormItem>
<ElFormItem label={"关键词搜索"}><ElInput modelValue={searchQuery.value} onUpdate={(v) => { searchQuery.value = v }} placeholder={"请输入流程名称或编码"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} shadow={"hover"}><div className={"table-header"}><ElButton type={"primary"} icon={Plus} onClick={handleAddProcess}> 新建流程 </ElButton>
<span className={"selected-info"}>已选择 
{selectedProcesses.value?.length}
 项</span></div>
<ElTable data={filteredProcesses.value?.slice((pagination.value?.current - 1) * pagination.value?.pageSize, pagination.value?.current * pagination.value?.pageSize)} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"processName"} label={"流程名称"} min-width={"150"} />
<ElTableColumn prop={"processCode"} label={"流程编码"} width={"150"} />
<ElTableColumn prop={"processType"} label={"流程类型"} width={"120"} vSlotDefault={({ row }) => (<>{processTypes.find(t => t.value === row.processType)?.label || row.processType}</>)} />
<ElTableColumn prop={"nodeCount"} label={"节点数"} width={"80"} />
<ElTableColumn prop={"approvalMode"} label={"审批方式"} width={"100"} vSlotDefault={({ row }) => (<>{approvalModes.find(m => m.value === row.approvalMode)?.label || row.approvalMode}</>)} />
<ElTableColumn prop={"timeoutHours"} label={"超时时间"} width={"100"} vSlotDefault={({ row }) => (<>{row.timeoutHours}
小时 </>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"80"} vSlotDefault={({ row }) => (<><ElSwitch modelValue={row.status} onUpdate={(v) => { row.status = v }} active-value={"enabled"} inactive-value={"disabled"} onChange={(e) => { toggleProcessStatus(row) }} /></>)} />
<ElTableColumn prop={"createdAt"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Setting} onClick={(e) => { handleEditProcess(row) }}> 配置 </ElButton>
<ElButton type={"danger"} size={"small"} icon={Delete} onClick={(e) => { handleDeleteProcess(row) }}> 删除 </ElButton></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard>
<ElDialog modelValue={showProcessDialog.value} onUpdate={(v) => { showProcessDialog.value = v }} title={isEditProcess.value ? '配置审批流程' : '新建审批流程'} width={"900px"} closeOnClickModal={false} vSlotFooter={() => (<><ElButton onClick={(e) => { showProcessDialog.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSaveProcess}>保存</ElButton></>)}><ElForm model={currentProcess.value} label-width={"120px"}><ElRow gutter={20}><ElCol span={12}><ElFormItem label={"流程名称"} required={true}><ElInput modelValue={currentProcess.value?.processName} onUpdate={(v) => { currentProcess.value.processName = v }} placeholder={"请输入流程名称"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"流程编码"} required={true}><ElInput modelValue={currentProcess.value?.processCode} onUpdate={(v) => { currentProcess.value.processCode = v }} placeholder={"如：LEAVE_APPROVAL"} disabled={isEditProcess.value} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"流程类型"}><ElSelect modelValue={currentProcess.value?.processType} onUpdate={(v) => { currentProcess.value.processType = v }} placeholder={"请选择"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(processTypes)?.map((type) => (<ElOption key={type.value} label={type.label} value={type.value} />))}</ElSelect></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"审批方式"}><ElSelect modelValue={currentProcess.value?.approvalMode} onUpdate={(v) => { currentProcess.value.approvalMode = v }} placeholder={"请选择"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(approvalModes)?.map((mode) => (<ElOption key={mode.value} label={mode.label} value={mode.value} />))}</ElSelect></ElFormItem></ElCol>
<ElCol span={24}><ElFormItem label={"流程描述"}><ElInput modelValue={currentProcess.value?.description} onUpdate={(v) => { currentProcess.value.description = v }} type={"textarea"} rows={2} placeholder={"请输入流程描述"} /></ElFormItem></ElCol>
<ElCol span={8}><ElFormItem label={"超时时间"}><ElInputNumber modelValue={currentProcess.value?.timeoutHours} onUpdate={(v) => { currentProcess.value.timeoutHours = v }} min={1} max={720} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={8}><ElFormItem label={"超时处理"}><ElSelect modelValue={currentProcess.value?.timeoutAction} onUpdate={(v) => { currentProcess.value.timeoutAction = v }} placeholder={"请选择"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(timeoutActions)?.map((action) => (<ElOption key={action.value} label={action.label} value={action.value} />))}</ElSelect></ElFormItem></ElCol>
<ElCol span={8}><ElFormItem label={"状态"}><ElSwitch modelValue={currentProcess.value?.status} onUpdate={(v) => { currentProcess.value.status = v }} active-value={"enabled"} inactive-value={"disabled"} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElCol>
<ElCol span={8}><ElFormItem label={"允许撤回"}><ElSwitch modelValue={currentProcess.value?.allowRevoke} onUpdate={(v) => { currentProcess.value.allowRevoke = v }} /></ElFormItem></ElCol>
<ElCol span={8}><ElFormItem label={"允许委托"}><ElSwitch modelValue={currentProcess.value?.allowDelegate} onUpdate={(v) => { currentProcess.value.allowDelegate = v }} /></ElFormItem></ElCol></ElRow>
<ElDivider content-position={"left"}>审批节点</ElDivider>
<div className={"nodes-header"}><ElButton type={"primary"} size={"small"} icon={Plus} onClick={handleAddNode} disabled={!isEditProcess.value && !currentProcess.value.id}> 添加节点 </ElButton>
{!isEditProcess.value && !currentProcess.value.id ? (<span className={"tips-text"}>（保存流程后可添加节点）</span>) : null}</div>
<ElTable data={processNodes.value} stripe={true} style={["width: 100%; margin-top: 10px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"nodeOrder"} label={"顺序"} width={"60"} />
<ElTableColumn prop={"nodeName"} label={"节点名称"} min-width={"120"} />
<ElTableColumn prop={"nodeType"} label={"节点类型"} width={"100"} vSlotDefault={({ row }) => (<>{row.nodeType === 'approver' ? '审批人' : row.nodeType === 'cc' ? '抄送人' : '发起人'}</>)} />
<ElTableColumn prop={"approverType"} label={"审批人类型"} width={"120"} vSlotDefault={({ row }) => (<>{approverTypes.find(t => t.value === row.approverType)?.label || row.approverType}</>)} />
<ElTableColumn prop={"approverNames"} label={"审批人"} min-width={"150"} vSlotDefault={({ row }) => (<>{row.approverNames?.join(', ') || '-'}</>)} />
<ElTableColumn label={"操作"} width={"150"} fixed={"right"} vSlotDefault={({ row, $index }) => (<><ElButton type={"text"} size={"small"} onClick={(e) => { handleMoveUp($index) }} disabled={$index === 0}><ElIcon ><ArrowUp  /></ElIcon></ElButton>
<ElButton type={"text"} size={"small"} onClick={(e) => { handleMoveDown($index) }} disabled={$index === processNodes.value?.length - 1}><ElIcon ><ArrowDown  /></ElIcon></ElButton>
<ElButton type={"text"} size={"small"} onClick={(e) => { handleEditNode(row) }}><ElIcon ><Edit  /></ElIcon></ElButton>
<ElButton type={"text"} size={"small"} onClick={(e) => { handleDeleteNode(row) }}><ElIcon ><ElCompat __tag="Delete"></ElCompat></ElIcon></ElButton></>)} /></ElTable></ElForm></ElDialog>
<ElDialog modelValue={showNodeDialog.value} onUpdate={(v) => { showNodeDialog.value = v }} title={currentNode.value?.id ? '编辑节点' : '添加节点'} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { showNodeDialog.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSaveNode}>保存</ElButton></>)}><ElForm model={currentNode.value} label-width={"120px"}><ElFormItem label={"节点名称"} required={true}><ElInput modelValue={currentNode.value?.nodeName} onUpdate={(v) => { currentNode.value.nodeName = v }} placeholder={"如：部门经理审批"} /></ElFormItem>
<ElFormItem label={"节点类型"}><ElRadioGroup modelValue={currentNode.value?.nodeType} onUpdate={(v) => { currentNode.value.nodeType = v }}><ElRadio label={"approver"}>审批人</ElRadio>
<ElRadio label={"cc"}>抄送人</ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"审批人类型"}><ElSelect modelValue={currentNode.value?.approverType} onUpdate={(v) => { currentNode.value.approverType = v }} placeholder={"请选择"} disabled={currentNode.value?.nodeType === 'cc'} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(approverTypes)?.map((type) => (<ElOption key={type.value} label={type.label} value={type.value} />))}</ElSelect></ElFormItem>
{currentNode.value?.approverType === 'specified_person' ? (<ElFormItem label={"指定审批人"}><ElSelect modelValue={currentNode.value?.approverIds} onUpdate={(v) => { currentNode.value.approverIds = v }} multiple={true} placeholder={"请选择审批人"} disabled={currentNode.value?.nodeType === 'cc'} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"管理员1"} value={1} />
<ElOption label={"管理员2"} value={2} />
<ElOption label={"管理员3"} value={3} /></ElSelect></ElFormItem>) : null}
{currentNode.value?.approverType === 'specified_person' ? (<ElFormItem label={"需要全部同意"}><ElSwitch modelValue={currentNode.value?.needAllAgree} onUpdate={(v) => { currentNode.value.needAllAgree = v }} disabled={currentNode.value?.nodeType === 'cc'} /></ElFormItem>) : null}
<ElFormItem label={"超时时间"}><ElInputNumber modelValue={currentNode.value?.timeoutHours} onUpdate={(v) => { currentNode.value.timeoutHours = v }} min={1} max={720} placeholder={"小时"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"提醒间隔"}><ElInputNumber modelValue={currentNode.value?.reminderHours} onUpdate={(v) => { currentNode.value.reminderHours = v }} min={1} max={168} placeholder={"小时"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"状态"}><ElSwitch modelValue={currentNode.value?.status} onUpdate={(v) => { currentNode.value.status = v }} active-value={"enabled"} inactive-value={"disabled"} active-text={"启用"} inactive-text={"禁用"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
