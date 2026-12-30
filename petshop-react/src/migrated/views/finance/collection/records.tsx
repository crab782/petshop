// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/collection/records.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Search, RefreshCw, Plus, Trash2 } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  getRecords,
  getStatistics,
  createRecord,
  updateStatus,
  deleteRecord,
  batchDeleteRecords,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  COLLECTION_METHODS,
  LOAN_TYPES,
  type CollectionRecord,
  type CollectionStatistics,
  type CollectionQueryParams
} from '@/api/finance/collection'

export const Records = RecordsPage
export default function RecordsPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const statsLoading = ref(false)
const submitting = ref(false)
const recordList = ref<CollectionRecord[]>([])
const statistics = ref<CollectionStatistics>({} as CollectionStatistics)
const selectedIds = ref<number[]>([])

const queryParams = reactive<CollectionQueryParams>({
  status: '',
  method: '',
  userId: undefined,
  merchantId: undefined
})

const createDialogVisible = ref(false)
const statusDialogVisible = ref(false)

const createForm = reactive({
  loanType: '',
  loanId: 0,
  userId: 0,
  merchantId: 0,
  overdueAmount: 0,
  overdueDays: 0,
  collectionMethod: '',
  collectionNote: ''
})

const statusForm = reactive({
  id: 0,
  status: '',
  note: ''
})

const loadStatistics = async () => {
  statsLoading.value = true
  try {
    statistics.value = await getStatistics()
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

const loadRecords = async () => {
  loading.value = true
  try {
    const params: CollectionQueryParams = {}
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.method) params.method = queryParams.method
    if (queryParams.userId) params.userId = queryParams.userId
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId
    
    recordList.value = await getRecords(params)
  } catch (error) {
    console.error('加载催收记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  loadRecords()
}

const handleReset = () => {
  queryParams.status = ''
  queryParams.method = ''
  queryParams.userId = undefined
  queryParams.merchantId = undefined
  loadRecords()
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedIds.value = recordList.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

const handleCreate = () => {
  Object.assign(createForm, {
    loanType: '',
    loanId: 0,
    userId: 0,
    merchantId: 0,
    overdueAmount: 0,
    overdueDays: 0,
    collectionMethod: '',
    collectionNote: ''
  })
  createDialogVisible.value = true
}

const handleSubmitCreate = async () => {
  submitting.value = true
  try {
    await createRecord(createForm as any)
    alert('创建成功')
    createDialogVisible.value = false
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('创建失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleView = (row: CollectionRecord) => {
  router.push(`/admin/finance/collection/detail/${row.id}`)
}

const handleUpdateStatus = (row: CollectionRecord) => {
  statusForm.id = row.id
  statusForm.status = row.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  submitting.value = true
  try {
    await updateStatus(statusForm.id, statusForm.status, statusForm.note)
    alert('状态更新成功')
    statusDialogVisible.value = false
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row: CollectionRecord) => {
  if (!confirm('确定要删除该催收记录吗？')) return
  
  try {
    await deleteRecord(row.id)
    alert('删除成功')
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('删除失败:', error)
  }
}

const handleBatchDelete = async () => {
  if (!confirm(`确定要删除选中的 ${selectedIds.value.length} 条记录吗？`)) return
  
  try {
    await batchDeleteRecords(selectedIds.value)
    alert('批量删除成功')
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('批量删除失败:', error)
  }
}

const formatAmount = (amount: number) => {
  return amount.toFixed(2)
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const getOverdueDaysVariant = (days: number) => {
  if (days <= 30) return 'default'
  if (days <= 60) return 'secondary'
  return 'destructive'
}

onMounted(() => {
  loadStatistics()
  loadRecords()
})

    return { __jsx: () => (
<div className={"vs-g1vc3q p-5"}><Card className={"mb-5"}><CardHeader ><CardTitle >催收统计</CardTitle></CardHeader>
<CardContent >{statsLoading.value ? (<div className={"flex justify-center items-center py-6"}><svg className={"animate-spin h-6 w-6 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"grid grid-cols-4 gap-5"}><div className={"text-center py-2"}><div className={"text-3xl font-bold text-primary mb-1"}>{statistics.value?.totalRecords || 0}</div>
<div className={"text-sm text-muted-foreground"}>总记录数</div></div>
<div className={"text-center py-2"}><div className={"text-3xl font-bold text-yellow-500 mb-1"}>¥
{formatAmount(statistics.value?.totalOverdueAmount || 0)}</div>
<div className={"text-sm text-muted-foreground"}>总逾期金额</div></div>
<div className={"text-center py-2"}><div className={"text-3xl font-bold text-red-500 mb-1"}>{statistics.value?.pendingCount || 0}</div>
<div className={"text-sm text-muted-foreground"}>待处理</div></div>
<div className={"text-center py-2"}><div className={"text-3xl font-bold text-green-500 mb-1"}>{statistics.value?.completedCount || 0}</div>
<div className={"text-sm text-muted-foreground"}>已完成</div></div></div>)}
null</CardContent></Card>
<Card className={"mb-5"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><Label >催收状态</Label>
<Select value={queryParams.status} onValueChange={(v) => { queryParams.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(COLLECTION_STATUS)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >催收方式</Label>
<Select value={queryParams.method} onValueChange={(v) => { queryParams.method = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(COLLECTION_METHODS)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >用户ID</Label>
<Input className={"w-[150px]"} value={queryParams.userId ?? ''} onChange={(e) => { queryParams.userId = e.target?.value ?? e }} placeholder={"请输入用户ID"} /></div>
<div className={"space-y-2"}><Label >商家ID</Label>
<Input className={"w-[150px]"} value={queryParams.merchantId ?? ''} onChange={(e) => { queryParams.merchantId = e.target?.value ?? e }} placeholder={"请输入商家ID"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >催收记录列表</CardTitle>
<div className={"flex gap-2"}><Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 新增记录 </Button>
<Button variant={"destructive"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDelete}><Trash2 className={"w-4 h-4 mr-2"} />
 批量删除 </Button></div></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-12"}><Checkbox checked={selectedIds.value?.length === recordList.value?.length && recordList.value?.length > 0} onCheckedChange={handleSelectAll} /></th>
<th className={"p-3 text-left text-sm font-medium"}>ID</th>
<th className={"p-3 text-left text-sm font-medium"}>贷款类型</th>
<th className={"p-3 text-left text-sm font-medium"}>用户ID</th>
<th className={"p-3 text-left text-sm font-medium"}>商家ID</th>
<th className={"p-3 text-right text-sm font-medium"}>逾期金额</th>
<th className={"p-3 text-center text-sm font-medium"}>逾期天数</th>
<th className={"p-3 text-left text-sm font-medium"}>催收方式</th>
<th className={"p-3 text-center text-sm font-medium"}>催收状态</th>
<th className={"p-3 text-left text-sm font-medium"}>承诺还款日</th>
<th className={"p-3 text-left text-sm font-medium"}>创建时间</th>
<th className={"p-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(recordList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3"}><Checkbox checked={selectedIds.value?.includes(row.id)} onCheckedChange={(e) => { handleSelectRow(row.id) }} /></td>
<td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm"}>{getLoanTypeLabel(row.loanType)}</td>
<td className={"p-3 text-sm"}>{row.userId}</td>
<td className={"p-3 text-sm"}>{row.merchantId}</td>
<td className={"p-3 text-sm text-right text-red-500 font-bold"}>¥
{formatAmount(row.overdueAmount)}</td>
<td className={"p-3 text-center"}><Badge variant={getOverdueDaysVariant(row.overdueDays)}>{row.overdueDays}
天 </Badge></td>
<td className={"p-3 text-sm"}>{getMethodLabel(row.collectionMethod)}</td>
<td className={"p-3 text-center"}><Badge style={[{ backgroundColor: getStatusColor(row.collectionStatus), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getStatusLabel(row.collectionStatus)}</Badge></td>
<td className={"p-3 text-sm"}>{formatDate(row.promisedPaymentDate)}</td>
<td className={"p-3 text-sm"}>{formatDateTime(row.createdAt)}</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button className={"p-0 h-auto text-primary"} variant={"link"} onClick={(e) => { handleView(row) }}>详情</Button>
<Button className={"p-0 h-auto text-yellow-600"} variant={"link"} onClick={(e) => { handleUpdateStatus(row) }}>更新状态</Button>
<Button className={"p-0 h-auto text-red-600"} variant={"link"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>))}</tbody></table></div>)}
null</CardContent></Card>
<Dialog open={createDialogVisible.value} onOpenChange={(v) => { createDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >新增催收记录</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >贷款类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={createForm.loanType} onValueChange={(v) => { createForm.loanType = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(LOAN_TYPES)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >贷款ID 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.loanId ?? ''} onChange={(e) => { createForm.loanId = e.target?.value ?? e }} type={"number"} placeholder={"请输入贷款ID"} /></div>
<div className={"space-y-2"}><Label >用户ID 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.userId ?? ''} onChange={(e) => { createForm.userId = e.target?.value ?? e }} type={"number"} placeholder={"请输入用户ID"} /></div>
<div className={"space-y-2"}><Label >商家ID 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.merchantId ?? ''} onChange={(e) => { createForm.merchantId = e.target?.value ?? e }} type={"number"} placeholder={"请输入商家ID"} /></div>
<div className={"space-y-2"}><Label >逾期金额 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.overdueAmount ?? ''} onChange={(e) => { createForm.overdueAmount = e.target?.value ?? e }} type={"number"} step={"0.01"} placeholder={"请输入逾期金额"} /></div>
<div className={"space-y-2"}><Label >逾期天数 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.overdueDays ?? ''} onChange={(e) => { createForm.overdueDays = e.target?.value ?? e }} type={"number"} placeholder={"请输入逾期天数"} /></div>
<div className={"space-y-2"}><Label >催收方式 
<span className={"text-red-500"}>*</span></Label>
<Select value={createForm.collectionMethod} onValueChange={(v) => { createForm.collectionMethod = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(COLLECTION_METHODS)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"space-y-2"}><Label >催收备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={createForm.collectionNote ?? ''} onChange={(e) => { createForm.collectionNote = e.target.value }} placeholder={"请输入备注"} rows={3} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { createDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitCreate}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={statusDialogVisible.value} onOpenChange={(v) => { statusDialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >更新催收状态</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >催收状态</Label>
<Select value={statusForm.status} onValueChange={(v) => { statusForm.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(COLLECTION_STATUS)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={statusForm.note ?? ''} onChange={(e) => { statusForm.note = e.target.value }} placeholder={"请输入备注"} rows={3} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { statusDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitStatus}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
