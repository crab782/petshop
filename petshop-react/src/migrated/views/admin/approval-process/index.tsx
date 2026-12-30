// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/approval-process/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getProcessList,
  createProcess,
  updateProcess,
  deleteProcess,
  updateProcessStatus,
  type ApprovalProcess,
  type ApprovalProcessNode,
  type ProcessQuery
} from '@/api/admin/oa'
import { Plus, Edit, Trash2, Search, RefreshCw, Check, X } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const processList = ref<ApprovalProcess[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const selectedIds = ref<number[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formData = ref({
  name: '',
  code: '',
  type: '',
  description: '',
  nodes: [] as ApprovalProcessNode[]
})

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  leave: { label: '请假', variant: 'default' },
  expense: { label: '报销', variant: 'default' },
  purchase: { label: '采购', variant: 'outline' },
  contract: { label: '合同', variant: 'destructive' },
  overtime: { label: '加班', variant: 'secondary' },
  trip: { label: '出差', variant: 'secondary' },
  other: { label: '其他', variant: 'secondary' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  active: { label: '启用', variant: 'default' },
  inactive: { label: '禁用', variant: 'secondary' }
}

const filteredProcesses = computed(() => {
  let result = processList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query)
    )
  }

  if (typeFilter.value) {
    result = result.filter(item => item.type === typeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  return result
})

const paginatedProcesses = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredProcesses.value.slice(start, end)
})

const loadProcesses = async () => {
  loading.value = true
  try {
    const params: ProcessQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (typeFilter.value) params.type = typeFilter.value
    if (statusFilter.value) params.status = statusFilter.value

    const response = await getProcessList(params)
    processList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载流程列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadProcesses()
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
  loadProcesses()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadProcesses()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadProcesses()
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedIds.value = paginatedProcesses.value.map(p => p.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectOne = (id: number, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  }
}

const isAllSelected = computed(() => {
  return paginatedProcesses.value.length > 0 && 
    paginatedProcesses.value.every(p => selectedIds.value.includes(p.id))
})

const handleAdd = () => {
  dialogTitle.value = '新增流程'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    name: '',
    code: '',
    type: '',
    description: '',
    nodes: []
  }
  dialogVisible.value = true
}

const handleEdit = (row: ApprovalProcess) => {
  dialogTitle.value = '编辑流程'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    name: row.name,
    code: row.code,
    type: row.type,
    description: row.description || '',
    nodes: [...row.nodes]
  }
  dialogVisible.value = true
}

const confirmDialogVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmCallback = ref<() => void>(() => {})

const showConfirm = (title: string, message: string, callback: () => void) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmCallback.value = callback
  confirmDialogVisible.value = true
}

const handleConfirmAction = () => {
  confirmDialogVisible.value = false
  confirmCallback.value()
}

const handleDelete = (row: ApprovalProcess) => {
  showConfirm('删除确认', `确定要删除流程 "${row.name}" 吗？`, async () => {
    try {
      await deleteProcess(row.id)
      toast.success('删除成功')
      loadProcesses()
    } catch (error) {
      toast.error('删除失败')
    }
  })
}

const handleStatusChange = (row: ApprovalProcess) => {
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'

  showConfirm(`${action}确认`, `确定要${action}流程 "${row.name}" 吗？`, async () => {
    try {
      await updateProcessStatus(row.id, newStatus)
      toast.success(`${action}成功`)
      loadProcesses()
    } catch (error) {
      toast.error(`${action}失败`)
    }
  })
}

const handleSave = async () => {
  if (!formData.value.name.trim()) {
    toast.warning('请输入流程名称')
    return
  }
  if (!formData.value.code.trim()) {
    toast.warning('请输入流程编码')
    return
  }
  if (!formData.value.type) {
    toast.warning('请选择流程类型')
    return
  }

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateProcess(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await createProcess(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadProcesses()
  } catch (error) {
    toast.error('保存失败')
  }
}

const addNode = () => {
  formData.value.nodes.push({
    nodeId: Date.now(),
    name: '新节点',
    type: 'approver',
    approverType: 'user',
    approverIds: [],
    sort: formData.value.nodes.length
  })
}

const removeNode = (index: number) => {
  formData.value.nodes.splice(index, 1)
  formData.value.nodes.forEach((node, i) => {
    node.sort = i
  })
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

onMounted(() => {
  loadProcesses()
})

    return { __jsx: () => (
<div className={"vs-atnsjc p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>审批流程配置</span></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col gap-2"}><Label >关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"w-[200px] pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入流程名称或编码"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex flex-col gap-2"}><Label >流程类型</Label>
<Select value={typeFilter.value} onValueChange={(v) => { typeFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部类型</SelectItem>
<SelectItem value={"leave"}>请假</SelectItem>
<SelectItem value={"expense"}>报销</SelectItem>
<SelectItem value={"purchase"}>采购</SelectItem>
<SelectItem value={"contract"}>合同</SelectItem>
<SelectItem value={"overtime"}>加班</SelectItem>
<SelectItem value={"trip"}>出差</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><Label >状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"active"}>启用</SelectItem>
<SelectItem value={"inactive"}>禁用</SelectItem></SelectContent></Select></div>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex gap-2"}><Button disabled={selectedIds.value?.length > 0} onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增流程 </Button></div>
{selectedIds.value?.length > 0 ? (<div className={"text-sm text-blue-500"}> 已选择 
{selectedIds.value?.length}
 项 </div>) : null}</div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12"}><Checkbox checked={isAllSelected.value} onCheckedChange={handleSelectAll} /></th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程 ID</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程编码</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>类型</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>节点数</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>更新时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>加载中...</td></tr>) : ((paginatedProcesses.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>暂无数据</td></tr>) : null))}
{paginatedProcesses.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>暂无数据</td></tr>) : null}
{(paginatedProcesses.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap"}><Checkbox checked={selectedIds.value?.includes(row.id)} onCheckedChange={(e) => { handleSelectOne(row.id, e) }} /></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.id}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.name}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.code}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={typeMap[row.type]?.variant || 'secondary'}>{typeMap[row.type]?.label || row.type}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.nodes.length}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={statusMap[row.status]?.variant || 'secondary'}>{statusMap[row.status]?.label || row.status}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.updatedAt}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}>{row.status === 'inactive' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} onClick={(e) => { handleStatusChange(row) }}><Check className={"w-4 h-4 mr-1"} />
 启用 </Button>) : (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleStatusChange(row) }}><X className={"w-4 h-4 mr-1"} />
 禁用 </Button>)}
null
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></td></tr>))}</tbody></table></div>
<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-gray-500"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center space-x-2"}><select className={"border border-gray-300 rounded-md px-2 py-1 text-sm"} value={pagination.value?.pageSize ?? ''} onChange={(e) => { pagination.value.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.value?.pageSize) }}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm text-gray-500"}>第 
{pagination.value?.current}
 / 
{totalPages()}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-6"}><div className={"space-y-2"}><Label >流程名称 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入流程名称"} maxLength={"100"} /></div>
<div className={"space-y-2"}><Label >流程编码 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.value?.code ?? ''} onChange={(e) => { formData.value.code = e.target?.value ?? e }} placeholder={"请输入流程编码（如：LEAVE_001）"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label >流程类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择流程类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"leave"}>请假</SelectItem>
<SelectItem value={"expense"}>报销</SelectItem>
<SelectItem value={"purchase"}>采购</SelectItem>
<SelectItem value={"contract"}>合同</SelectItem>
<SelectItem value={"overtime"}>加班</SelectItem>
<SelectItem value={"trip"}>出差</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >流程描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入流程描述"} rows={"3"} maxLength={"500"} /></div>
<div className={"space-y-2"}><Label >审批节点</Label>
<div className={"space-y-3"}>{(formData.value?.nodes)?.map((node, index) => (<div className={"p-4 border rounded-md bg-gray-50"} key={node.nodeId}><div className={"flex justify-between items-center mb-3"}><span className={"font-semibold text-gray-900"}>节点 
{index + 1}
: 
{node.name}</span>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { removeNode(index) }} disabled={formData.value?.nodes.length === 1}> 删除 </Button></div>
<div className={"flex flex-wrap gap-4"}><div className={"space-y-1"}><Label className={"text-xs"}>节点名称</Label>
<Input className={"w-[150px]"} value={node.name ?? ''} onChange={(e) => { node.name = e.target?.value ?? e }} placeholder={"节点名称"} /></div>
<div className={"space-y-1"}><Label className={"text-xs"}>节点类型</Label>
<Select value={node.type} onValueChange={(v) => { node.type = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"approver"}>审批人</SelectItem>
<SelectItem value={"cc"}>抄送</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><Label className={"text-xs"}>审批人类型</Label>
<Select value={node.approverType} onValueChange={(v) => { node.approverType = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"user"}>用户</SelectItem>
<SelectItem value={"role"}>角色</SelectItem>
<SelectItem value={"department"}>部门</SelectItem>
<SelectItem value={"manager"}>主管</SelectItem></SelectContent></Select></div></div></div>))}
<Button variant={"outline"} onClick={addNode}><Plus className={"w-4 h-4 mr-2"} />
 添加节点 </Button></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSave}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialogVisible.value} onOpenChange={(e) => { confirmDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{confirmTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
