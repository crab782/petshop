// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/approvals/process.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Edit, Delete, RefreshCw, X } from '@/migration/compat/icons'
import type {
  ApprovalProcess,
  ApprovalProcessNode,
  ApprovalProcessQuery,
  CreateApprovalProcessData,
  Staff
} from '@/api/oa'
import {
  getApprovalProcesses,
  getApprovalProcessById,
  createApprovalProcess,
  updateApprovalProcess,
  deleteApprovalProcess,
  getStaffList
} from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'

export const Process = ProcessPage
export default function ProcessPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const dialogOpen = ref(false)
const dialogTitle = ref('新增流程')
const formRef = ref<HTMLFormElement>()

const processList = ref<ApprovalProcess[]>([])
const total = ref(0)

const queryParams = reactive<ApprovalProcessQuery>({
  page: 1,
  pageSize: 10,
  keyword: undefined,
  status: undefined
})

const statusOptions = [
  { value: 'active', label: '启用中' },
  { value: 'inactive', label: '已禁用' }
]

const formData = ref<CreateApprovalProcessData>({
  name: '',
  description: '',
  type: '',
  status: 'active',
  nodes: []
})

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

const staffList = ref<Staff[]>([])

const getProcessList = async () => {
  loading.value = true
  try {
    const res = await getApprovalProcesses(queryParams)
    processList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取流程列表失败:', error)
  } finally {
    loading.value = false
  }
}

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res || []
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.keyword = undefined
  queryParams.status = undefined
  getProcessList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getProcessList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getProcessList()
}

const handleAdd = () => {
  dialogTitle.value = '新增流程'
  formData.value = {
    name: '',
    description: '',
    type: '',
    status: 'active',
    nodes: [{ order: 1, nodeName: '审批节点 1', approverId: 0 }]
  }
  dialogOpen.value = true
}

const handleEdit = async (row: ApprovalProcess) => {
  dialogTitle.value = '编辑流程'
  try {
    const data = await getApprovalProcessById(row.id)
    formData.value = {
      name: data.name,
      description: data.description || '',
      type: data.type,
      status: data.status,
      nodes: data.nodes || []
    }
    dialogOpen.value = true
  } catch (error) {
    console.error('获取流程详情失败:', error)
  }
}

const handleDelete = async (row: ApprovalProcess) => {
  if (!confirm('确定要删除该流程吗？')) return

  try {
    await deleteApprovalProcess(row.id)
    toast.success('删除成功')
    getProcessList()
  } catch (error: any) {
    console.error('删除流程失败:', error)
  }
}

const addNode = () => {
  const order = formData.value.nodes.length + 1
  formData.value.nodes.push({
    order,
    approverId: 0,
    nodeName: `审批节点 ${order}`
  })
}

const removeNode = (index: number) => {
  if (formData.value.nodes.length <= 1) {
    toast.warning('至少保留一个节点')
    return
  }
  formData.value.nodes.splice(index, 1)
  formData.value.nodes.forEach((node, idx) => {
    node.order = idx + 1
    node.nodeName = `审批节点 ${idx + 1}`
  })
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.value.name || formData.value.name.length < 2 || formData.value.name.length > 100) {
    toast.error('请输入2到100个字符的流程名称')
    return
  }
  if (!formData.value.type) {
    toast.error('请选择流程类型')
    return
  }
  if (formData.value.nodes.length === 0) {
    toast.warning('请至少添加一个审批节点')
    return
  }

  try {
    if (formData.value.id) {
      await updateApprovalProcess(formData.value.id, formData.value)
      toast.success('更新成功')
    } else {
      await createApprovalProcess(formData.value)
      toast.success('创建成功')
    }
    dialogOpen.value = false
    getProcessList()
  } catch (error) {
    console.error('提交流程失败:', error)
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getProcessList()
  getStaffListData()
})

    return { __jsx: () => (
<div className={"vs-spiazu p-6"}><Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center justify-between pb-4"}><CardTitle className={"text-xl"}>审批流程配置</CardTitle>
<Button variant={"default"} onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增流程 </Button></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-6"}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>关键字</label>
<Input className={"w-[200px]"} value={queryParams.keyword ?? ''} onChange={(e) => { queryParams.keyword = e.target?.value ?? e }} placeholder={"搜索流程名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (getProcessList)(e) }} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={(queryParams.status)} onValueChange={(v) => { (queryParams.status) = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={getProcessList}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetQuery}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border overflow-hidden"}>{loading.value ? (<div className={"flex items-center justify-center h-40"}><div className={"text-muted-foreground"}>加载中...</div></div>) : (<table className={"w-full"}><thead className={"bg-muted"}><tr ><th className={"text-left px-4 py-3 text-sm font-medium"}>ID</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>流程名称</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>类型</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>节点数</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>状态</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>创建时间</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(processList.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm"}>{typeOptions.find(opt => opt.value === row.type)?.label || row.type}</td>
<td className={"px-4 py-3 text-sm"}>{row.nodeCount}</td>
<td className={"px-4 py-3 text-sm"}><Badge variant={row.status === 'active' ? 'outline' : 'secondary'}>{statusOptions.find(opt => opt.value === row.status)?.label || row.status}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{formatDate(row.createdAt)}</td>
<td className={"px-4 py-3 text-sm"}><div className={"flex gap-1"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-3 h-3 mr-1"} />
 编辑 </Button>
<Button className={"text-destructive"} variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Delete className={"w-3 h-3 mr-1"} />
 删除 </Button></div></td></tr>))}
{processList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"7"}>暂无数据</td></tr>) : null}</tbody></table>)}
null</div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录，每页 
<Select value={(queryParams.pageSize)} onValueChange={(v) => { (queryParams.pageSize) = v }}><SelectTrigger className={"w-[80px] mx-1"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
 条 </div>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={queryParams.page <= 1} onClick={(e) => { handlePageChange(queryParams.page - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{queryParams.page}
 / 
{Math.ceil(total.value / queryParams.pageSize) || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={queryParams.page >= Math.ceil(total.value / queryParams.pageSize)} onClick={(e) => { handlePageChange(queryParams.page + 1) }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={dialogOpen.value} onOpenChange={(e) => { (val) => { if (!val) dialogOpen.value = false } }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle>
<DialogDescription >配置审批流程基本信息和审批节点</DialogDescription></DialogHeader>
<form className={"space-y-4 max-h-[60vh] overflow-y-auto pr-2"} ref={__bindRef(formRef)}><div className={"space-y-2"}><label className={"text-sm font-medium"}>流程名称</label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入流程名称"} maxLength={"100"} />
<p className={"text-xs text-muted-foreground"}>{(formData.value?.name || '').length}
/100</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>流程类型</label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择流程类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>流程描述</label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入流程描述（选填）"} maxLength={"500"} />
<p className={"text-xs text-muted-foreground"}>{(formData.value?.description || '').length}
/500</p></div>
<div className={"flex items-center justify-between"}><label className={"text-sm font-medium"}>状态</label>
<div className={"flex items-center gap-2"}><Switch modelValue={formData.value?.status === 'active'} onUpdate={(val) => formData.value.status = val ? 'active' : 'inactive'} />
<span className={"text-sm text-muted-foreground"}>{formData.value?.status === 'active' ? '启用' : '禁用'}</span></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审批节点配置</label>
<div className={"space-y-3"}>{(formData.value?.nodes)?.map((node, index) => (<div className={"flex items-center gap-3 p-3 rounded-md bg-muted"} key={index}><span className={"text-sm font-semibold min-w-[100px]"}>{node.nodeName}</span>
<Select value={(node.approverId)} onValueChange={(v) => { (node.approverId) = v }}><SelectTrigger className={"w-[200px]"}><SelectValue placeholder={"请选择审批人"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={(staff.id as any)}>{staff.name}</SelectItem>))}</SelectContent></Select>
<Input className={"w-[150px]"} value={node.nodeName ?? ''} onChange={(e) => { node.nodeName = e.target?.value ?? e }} placeholder={"节点名称"} />
<Button className={"text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { removeNode(index) }}><X className={"w-4 h-4"} /></Button></div>))}
<Button type={"button"} variant={"outline"} onClick={addNode}><Plus className={"w-4 h-4 mr-2"} />
 添加节点 </Button></div></div></form>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogOpen.value = false }}>取消</Button>
<Button onClick={submitForm}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
