// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/approval-done/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getDoneList,
  getInstanceRecords,
  type ApprovalDone,
  type ApprovalRecord,
  type DoneQuery
} from '@/api/admin/oa'
import { Search, RefreshCw, Eye, FileText, Check, X } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const doneList = ref<ApprovalDone[]>([])
const searchQuery = ref('')
const actionFilter = ref('')
const dateRange = ref<[string, string] | null>(null)
const selectedRow = ref<ApprovalDone | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const currentDone = ref<ApprovalDone | null>(null)
const approvalRecords = ref<ApprovalRecord[]>([])

const actionMap: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' }> = {
  approve: { label: '已同意', variant: 'default' },
  reject: { label: '已拒绝', variant: 'destructive' }
}

const filteredDones = computed(() => {
  let result = doneList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.processName.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query)
    )
  }

  if (actionFilter.value) {
    result = result.filter(item => item.action === actionFilter.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0]).getTime()
    const endDate = new Date(dateRange.value[1]).getTime() + 24 * 60 * 60 * 1000
    result = result.filter(item => {
      const itemTime = new Date(item.operatedAt).getTime()
      return itemTime >= startDate && itemTime <= endDate
    })
  }

  return result
})

const paginatedDones = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredDones.value.slice(start, end)
})

const loadDones = async () => {
  loading.value = true
  try {
    const params: DoneQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (actionFilter.value) params.action = actionFilter.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }

    const response = await getDoneList(params)
    doneList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载已办审批失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadDones()
}

const handleReset = () => {
  searchQuery.value = ''
  actionFilter.value = ''
  dateRange.value = null
  pagination.value.current = 1
  loadDones()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadDones()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadDones()
}

const handleViewDetail = async (row: ApprovalDone) => {
  currentDone.value = row
  try {
    const records = await getInstanceRecords(row.instanceId)
    approvalRecords.value = records
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('加载审批记录失败')
  }
}

onMounted(() => {
  loadDones()
})

    return { __jsx: () => (
<div className={"vs-pvm9jz p-6 space-y-6"}><Card ><CardHeader ><CardTitle className={"text-xl"}>已办审批</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4"}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>关键词搜索</label>
<Input className={"w-[200px]"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入流程名称或申请人"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>审批操作</label>
<Select value={actionFilter.value} onValueChange={(v) => { actionFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部操作"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部操作</SelectItem>
<SelectItem value={"approve"}>已同意</SelectItem>
<SelectItem value={"reject"}>已拒绝</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>审批时间</label>
<input className={"border rounded px-3 py-2 text-sm"} value={dateRange.value ?? ''} onChange={(e) => { dateRange.value = e.target.value }} type={"date"} onChange={handleSearch} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>记录 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>流程名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>申请人</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>审批操作</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>审批意见</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>审批时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(paginatedDones.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.processName}</td>
<td className={"px-4 py-3 text-sm"}>{row.applicantName}</td>
<td className={"px-4 py-3 text-sm"}><Badge variant={actionMap[row.action]?.variant || 'secondary'}>{actionMap[row.action]?.label || row.action}</Badge></td>
<td className={"px-4 py-3 text-sm max-w-[200px] truncate"}>{row.opinion || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{row.operatedAt}</td>
<td className={"px-4 py-3 text-sm"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : null}
<div className={"flex items-center justify-between px-4 py-3 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"border rounded px-2 py-1 text-sm"} value={pagination.value?.pageSize ?? ''} onChange={(e) => { pagination.value.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.value?.pageSize) }}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current <= 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.value?.current}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >审批详情</DialogTitle></DialogHeader>
{currentDone.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-muted-foreground"}>流程名称</label>
<p className={"text-sm"}>{currentDone.value?.processName}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-muted-foreground"}>申请人</label>
<p className={"text-sm"}>{currentDone.value?.applicantName}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-muted-foreground"}>审批操作</label>
<Badge variant={actionMap[currentDone.value?.action]?.variant || 'secondary'}>{actionMap[currentDone.value?.action]?.label || currentDone.value?.action}</Badge></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-muted-foreground"}>审批时间</label>
<p className={"text-sm"}>{currentDone.value?.operatedAt}</p></div>
<div className={"space-y-2 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>审批意见</label>
<p className={"text-sm"}>{currentDone.value?.opinion || '-'}</p></div></div>
<Separator  />
<div className={"space-y-4"}><h3 className={"text-lg font-medium"}>完整审批记录</h3>
{approvalRecords.value?.length > 0 ? (<div className={"space-y-3"}>{(approvalRecords.value)?.map((record) => (<div className={"border rounded-lg p-4 space-y-2"} key={record.id}><div className={"flex justify-between"}><span className={"font-medium"}>{record.nodeName}</span>
<span className={"text-sm text-muted-foreground"}>{record.operatedAt}</span></div>
<p className={"text-sm"}>{record.operatorName}</p>
<p className={"text-sm"}>{record.action === 'approve' ? '同意' : record.action === 'reject' ? '拒绝' : '转交'}</p>
{record.opinion ? (<p className={"text-sm text-muted-foreground"}>意见：
{record.opinion}</p>) : null}</div>))}</div>) : (<div className={"text-center py-8 text-muted-foreground"}><FileText className={"w-12 h-12 mx-auto mb-3 opacity-50"} />
<p >暂无审批记录</p></div>)}
null</div></div>) : null}
<DialogFooter ><Button onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
