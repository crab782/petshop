// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/approval-todo/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getTodoList,
  approve,
  reject,
  getInstanceRecords,
  type ApprovalTodo,
  type ApprovalRecord,
  type TodoQuery
} from '@/api/admin/oa'
import { Search, RefreshCw, Eye, Check, X } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const todoList = ref<ApprovalTodo[]>([])
const searchQuery = ref('')
const processTypeFilter = ref('')
const priorityFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const approvalDialogVisible = ref(false)
const currentTodo = ref<ApprovalTodo | null>(null)
const approvalAction = ref<'approve' | 'reject'>('approve')
const approvalOpinion = ref('')
const approvalRecords = ref<ApprovalRecord[]>([])

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { label: '低', variant: 'secondary' },
  medium: { label: '中', variant: 'default' },
  high: { label: '高', variant: 'outline' },
  urgent: { label: '紧急', variant: 'destructive' }
}

const filteredTodos = computed(() => {
  let result = todoList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.processName.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query) ||
      item.reason.toLowerCase().includes(query)
    )
  }

  if (processTypeFilter.value) {
    result = result.filter(item => item.processName.includes(processTypeFilter.value))
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  return result
})

const paginatedTodos = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredTodos.value.slice(start, end)
})

const loadTodos = async () => {
  loading.value = true
  try {
    const params: TodoQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (processTypeFilter.value) params.processType = processTypeFilter.value
    if (priorityFilter.value) params.priority = priorityFilter.value

    const response = await getTodoList(params)
    todoList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载待办审批失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTodos()
}

const handleReset = () => {
  searchQuery.value = ''
  processTypeFilter.value = ''
  priorityFilter.value = ''
  pagination.value.current = 1
  loadTodos()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTodos()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTodos()
}

const handleViewDetail = async (row: ApprovalTodo) => {
  currentTodo.value = row
  try {
    const records = await getInstanceRecords(row.instanceId)
    approvalRecords.value = records
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('加载审批记录失败')
  }
}

const handleApprove = (row: ApprovalTodo) => {
  currentTodo.value = row
  approvalAction.value = 'approve'
  approvalOpinion.value = ''
  approvalDialogVisible.value = true
}

const handleReject = (row: ApprovalTodo) => {
  currentTodo.value = row
  approvalAction.value = 'reject'
  approvalOpinion.value = ''
  approvalDialogVisible.value = true
}

const submitApproval = async () => {
  if (!currentTodo.value) return

  try {
    if (approvalAction.value === 'reject' && !approvalOpinion.value.trim()) {
      toast.warning('请输入拒绝原因')
      return
    }

    if (approvalAction.value === 'approve') {
      await approve(currentTodo.value.instanceId, 0, { opinion: approvalOpinion.value })
      toast.success('审批通过')
    } else {
      await reject(currentTodo.value.instanceId, 0, { opinion: approvalOpinion.value })
      toast.success('已拒绝')
    }

    approvalDialogVisible.value = false
    loadTodos()
  } catch (error) {
    toast.error('审批操作失败')
  }
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

onMounted(() => {
  loadTodos()
})

    return { __jsx: () => (
<div className={"vs-8rd5p p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>我的待办审批</span></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col gap-2"}><Label >关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"w-[250px] pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入流程名称、申请人或事由"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex flex-col gap-2"}><Label >流程类型</Label>
<Select value={processTypeFilter.value} onValueChange={(v) => { processTypeFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部类型</SelectItem>
<SelectItem value={"请假"}>请假</SelectItem>
<SelectItem value={"报销"}>报销</SelectItem>
<SelectItem value={"采购"}>采购</SelectItem>
<SelectItem value={"合同"}>合同</SelectItem>
<SelectItem value={"加班"}>加班</SelectItem>
<SelectItem value={"出差"}>出差</SelectItem>
<SelectItem value={"其他"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><Label >紧急程度</Label>
<Select value={priorityFilter.value} onValueChange={(v) => { priorityFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部程度"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部程度</SelectItem>
<SelectItem value={"low"}>低</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"high"}>高</SelectItem>
<SelectItem value={"urgent"}>紧急</SelectItem></SelectContent></Select></div>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>待办 ID</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>申请人</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>部门</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>事由</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>紧急程度</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>截止时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>创建时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>加载中...</td></tr>) : ((paginatedTodos.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>暂无数据</td></tr>) : null))}
{paginatedTodos.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>暂无数据</td></tr>) : null}
{(paginatedTodos.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.id}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.processName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.applicantName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.applicantDepartment}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.reason}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={priorityMap[row.priority]?.variant || 'secondary'}>{priorityMap[row.priority]?.label || row.priority}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.deadline}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.createdAt}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} onClick={(e) => { handleApprove(row) }}><Check className={"w-4 h-4 mr-1"} />
 通过 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleReject(row) }}><X className={"w-4 h-4 mr-1"} />
 拒绝 </Button></td></tr>))}</tbody></table></div>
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
<Dialog open={detailDialogVisible.value} onOpenChange={(e) => { detailDialogVisible.value = e }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >审批详情</DialogTitle></DialogHeader>
{currentTodo.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>流程名称</div>
<div className={"font-medium"}>{currentTodo.value?.processName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>申请人</div>
<div className={"font-medium"}>{currentTodo.value?.applicantName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>部门</div>
<div className={"font-medium"}>{currentTodo.value?.applicantDepartment || '-'}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>紧急程度</div>
<Badge variant={priorityMap[currentTodo.value?.priority]?.variant || 'secondary'}>{priorityMap[currentTodo.value?.priority]?.label || currentTodo.value?.priority}</Badge></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>创建时间</div>
<div className={"font-medium"}>{currentTodo.value?.createdAt}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>截止时间</div>
<div className={"font-medium"}>{currentTodo.value?.deadline || '-'}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>事由</div>
<div className={"font-medium"}>{currentTodo.value?.reason}</div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-semibold mb-4"}>审批记录</h4>
{approvalRecords.value?.length > 0 ? (<div className={"space-y-4"}>{(approvalRecords.value)?.map((record) => (<div key={record.id} className={cn("border-l-4 pl-4 py-2", {
                  'border-green-500': record.action === 'approve',
                  'border-red-500': record.action === 'reject',
                  'border-gray-300': record.action !== 'approve' && record.action !== 'reject'
                })}><div className={"flex items-center gap-2 mb-1"}><span className={"font-medium"}>{record.nodeName}</span>
<span className={"text-gray-500"}>-</span>
<span >{record.operatorName}</span></div>
<div className={"text-sm text-gray-500"}>{record.action === 'approve' ? '同意' : record.action === 'reject' ? '拒绝' : '转交'}</div>
{record.opinion ? (<div className={"text-sm text-gray-600 mt-1"}> 意见：
{record.opinion}</div>) : null}
<div className={"text-xs text-gray-400 mt-1"}>{record.operatedAt}</div></div>))}</div>) : (<div className={"text-center text-gray-500 py-4"}>暂无审批记录</div>)}
null</div></div>) : null}</DialogContent></Dialog>
<Dialog open={approvalDialogVisible.value} onOpenChange={(e) => { approvalDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{approvalAction.value === 'approve' ? '审批通过' : '审批拒绝'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><Alert variant={approvalAction.value === 'approve' ? 'default' : 'destructive'}><AlertDescription >{approvalAction.value === 'approve' ? '确认要通过此审批吗？' : '确认要拒绝此审批吗？'}</AlertDescription></Alert>
<div className={"space-y-2"}><Label >{approvalAction.value === 'approve' ? '审批意见' : '拒绝原因'}
 
{approvalAction.value === 'reject' ? (<span className={"text-red-500"}>*</span>) : null}</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={approvalOpinion.value ?? ''} onChange={(e) => { approvalOpinion.value = e.target.value }} placeholder={approvalAction.value === 'approve' ? '请输入审批意见（可选）' : '请输入拒绝原因'} rows={"4"} maxLength={"500"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { approvalDialogVisible.value = false }}>取消</Button>
<Button variant={approvalAction.value === 'approve' ? 'default' : 'destructive'} onClick={submitApproval}> 确认 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
