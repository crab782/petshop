// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/data-statistics/warning.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { ArrowLeft, Search, Settings, Plus, AlertTriangle, Bell, Wrench, CircleCheck } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useRouter } from '@/migration/compat/router'
import {
  getWarningList,
  getWarningStats,
  getWarningRules,
  processWarning,
  toggleWarningRule,
  deleteWarningRule,
  type WarningData,
  type WarningRule
} from '@/api/admin/dataStatistics'
import { defineOptions } from '@/migration/compat'


export const Warning = WarningPage
export default function WarningPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'DataWarning'
})

const router = useRouter()

const filterLevel = ref<string>('')
const filterType = ref<string>('')
const filterStatus = ref<string>('')

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const warningList = ref<WarningData[]>([])
const warningStats = ref({
  total: 0,
  pending: 0,
  processing: 0,
  resolved: 0
})

const warningRules = ref<WarningRule[]>([])
const showRuleDialog = ref(false)

const processDialogVisible = ref(false)
const processForm = ref({
  id: 0,
  note: ''
})

const currentWarning = ref<WarningData | null>(null)

const levelBadgeMap: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
}

const statusBadgeMap: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800'
}

const levelTypeMap: Record<string, string> = {
  low: 'info',
  medium: 'warning',
  high: 'destructive',
  critical: 'destructive'
}

const statusTypeMap: Record<string, string> = {
  pending: 'warning',
  processing: 'secondary',
  resolved: 'success'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

const getTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    revenue: '营收预警',
    order: '订单预警',
    user: '用户预警',
    product: '商品预警',
    system: '系统预警'
  }
  return textMap[type] || type
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决'
  }
  return textMap[status] || status
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const loadWarnings = async () => {
  try {
    const result = await getWarningList({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      level: filterLevel.value || undefined,
      type: filterType.value || undefined,
      status: filterStatus.value || undefined
    })
    
    warningList.value = result.list
    pagination.value.total = result.total
  } catch (error) {
    toast.error('加载预警列表失败')
    console.error('Error loading warnings:', error)
  }
}

const loadWarningStats = async () => {
  try {
    warningStats.value = await getWarningStats()
  } catch (error) {
    toast.error('加载预警统计失败')
    console.error('Error loading warning stats:', error)
  }
}

const loadWarningRules = async () => {
  try {
    warningRules.value = await getWarningRules()
  } catch (error) {
    toast.error('加载预警规则失败')
    console.error('Error loading warning rules:', error)
  }
}

const handleProcess = (row: WarningData) => {
  currentWarning.value = row
  processForm.value = {
    id: row.id,
    note: ''
  }
  processDialogVisible.value = true
}

const submitProcess = async () => {
  try {
    await processWarning(processForm.value.id, processForm.value.note)
    toast.success('处理成功')
    processDialogVisible.value = false
    loadWarnings()
    loadWarningStats()
  } catch (error) {
    toast.error('处理失败')
  }
}

const handleResolve = async (row: WarningData) => {
  if (!confirm('确认已解决该预警？')) return
  try {
    await processWarning(row.id, '已解决')
    toast.success('标记为已解决')
    loadWarnings()
    loadWarningStats()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleViewDetail = (row: WarningData) => {
  currentWarning.value = row
}

const handleAddRule = () => {
  toast.info('添加规则功能待实现')
}

const handleEditRule = (row: WarningRule) => {
  toast.info('编辑规则功能待实现')
}

const handleDeleteRule = async (row: WarningRule) => {
  if (!confirm('确认删除该预警规则？')) return
  try {
    await deleteWarningRule(row.id)
    toast.success('删除成功')
    loadWarningRules()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleRule = async (row: WarningRule) => {
  try {
    await toggleWarningRule(row.id, row.enabled)
    toast.success('更新成功')
  } catch (error) {
    toast.error('更新失败')
    row.enabled = !row.enabled
  }
}

const handlePageChange = (page: number) => {
  pagination.value.page = page
  loadWarnings()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.page = 1
  loadWarnings()
}

onMounted(() => {
  loadWarnings()
  loadWarningStats()
  loadWarningRules()
})

    return { __jsx: () => (
<div className={"vs-y49y65 p-6 space-y-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><div ><CardTitle >数据预警</CardTitle>
<p className={"text-sm text-gray-500 mt-1"}>平台数据异常监控与预警</p></div>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></CardHeader></Card>
<div className={"grid grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0"}><AlertTriangle className={"w-7 h-7 text-white"} /></div>
<div className={"flex-1"}><p className={"text-sm text-gray-500"}>总预警数</p>
<p className={"text-2xl font-bold"}>{warningStats.value?.total}</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-yellow-500 flex items-center justify-center flex-shrink-0"}><Bell className={"w-7 h-7 text-white"} /></div>
<div className={"flex-1"}><p className={"text-sm text-gray-500"}>待处理</p>
<p className={"text-2xl font-bold"}>{warningStats.value?.pending}</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0"}><Wrench className={"w-7 h-7 text-white"} /></div>
<div className={"flex-1"}><p className={"text-sm text-gray-500"}>处理中</p>
<p className={"text-2xl font-bold"}>{warningStats.value?.processing}</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0"}><CircleCheck className={"w-7 h-7 text-white"} /></div>
<div className={"flex-1"}><p className={"text-sm text-gray-500"}>已解决</p>
<p className={"text-2xl font-bold"}>{warningStats.value?.resolved}</p></div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle >筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><Label >预警级别</Label>
<Select value={filterLevel.value} onValueChange={(v) => { filterLevel.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部级别"} /></SelectTrigger>
<SelectContent ><SelectItem value={"low"}>低</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"high"}>高</SelectItem>
<SelectItem value={"critical"}>严重</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >预警类型</Label>
<Select value={filterType.value} onValueChange={(v) => { filterType.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"revenue"}>营收预警</SelectItem>
<SelectItem value={"order"}>订单预警</SelectItem>
<SelectItem value={"user"}>用户预警</SelectItem>
<SelectItem value={"product"}>商品预警</SelectItem>
<SelectItem value={"system"}>系统预警</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >处理状态</Label>
<Select value={filterStatus.value} onValueChange={(v) => { filterStatus.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"processing"}>处理中</SelectItem>
<SelectItem value={"resolved"}>已解决</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={loadWarnings}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"warning"} onClick={(e) => { showRuleDialog.value = true }}><Settings className={"w-4 h-4 mr-2"} />
 预警规则 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>ID</TableHead>
<TableHead className={"w-[100px]"}>预警级别</TableHead>
<TableHead className={"w-[120px]"}>类型</TableHead>
<TableHead className={"w-[200px]"}>标题</TableHead>
<TableHead >内容</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[160px]"}>时间</TableHead>
<TableHead className={"w-[180px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(warningList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell ><Badge className={cn("", levelBadgeMap[row.level] || 'bg-gray-100 text-gray-800')}>{getLevelText(row.level)}</Badge></TableCell>
<TableCell >{getTypeText(row.type)}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"max-w-[300px] truncate"}>{row.content}</TableCell>
<TableCell ><Badge className={cn("", statusBadgeMap[row.status] || 'bg-gray-100 text-gray-800')}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell >{formatTime(row.createTime)}</TableCell>
<TableCell className={"text-right space-x-2"}>{row.status === 'pending' ? (<Button size={"sm"} onClick={(e) => { handleProcess(row) }}> 处理 </Button>) : null}
{row.status === 'processing' ? (<Button size={"sm"} variant={"success"} onClick={(e) => { handleResolve(row) }}> 解决 </Button>) : null}
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(row) }}> 详情 </Button></TableCell></TableRow>))}</TableBody></Table>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select modelValue={String(pagination.value?.pageSize)} onValueChange={(v) => { handlePageSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.page === 1} onClick={(e) => { handlePageChange(pagination.value?.page - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.value?.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.page * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.page + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={processDialogVisible.value} onOpenChange={(v) => { processDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >处理预警</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >处理说明</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md resize-none"} value={processForm.value?.note ?? ''} onChange={(e) => { processForm.value.note = e.target.value }} rows={"4"} placeholder={"请输入处理说明"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { processDialogVisible.value = false }}>取消</Button>
<Button onClick={submitProcess}>提交</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showRuleDialog.value} onOpenChange={(v) => { showRuleDialog.value = v }}><DialogContent className={"max-w-[800px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >预警规则设置</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"mb-4"}><Button size={"sm"} onClick={handleAddRule}><Plus className={"w-4 h-4 mr-2"} />
 添加规则 </Button></div>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[150px]"}>规则名称</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[120px]"}>指标</TableHead>
<TableHead className={"w-[150px]"}>阈值</TableHead>
<TableHead className={"w-[80px]"}>级别</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[150px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(warningRules.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.name}</TableCell>
<TableCell >{getTypeText(row.type)}</TableCell>
<TableCell >{row.metric}</TableCell>
<TableCell >{row.operator}
 
{row.threshold}</TableCell>
<TableCell ><Badge size={"sm"} className={cn("", levelBadgeMap[row.level] || 'bg-gray-100 text-gray-800')}>{getLevelText(row.level)}</Badge></TableCell>
<TableCell ><Switch modelValue={row.enabled} onUpdate={(v) => { row.enabled = v }} onUpdate={(v) => { handleToggleRule(row) }} /></TableCell>
<TableCell className={"text-right space-x-2"}><Button size={"sm"} onClick={(e) => { handleEditRule(row) }}>编辑</Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDeleteRule(row) }}>删除</Button></TableCell></TableRow>))}</TableBody></Table></div></DialogContent></Dialog>
<Dialog open={!!currentWarning.value && !!currentWarning.value.id} onOpenChange={(e) => { (open: boolean) => { if (!open) currentWarning.value = null } }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >预警详情</DialogTitle></DialogHeader>
{currentWarning.value ? (<div className={"py-4 space-y-3"}><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>标题</span>
<p className={"font-medium"}>{currentWarning.value?.title}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>内容</span>
<p className={"font-medium"}>{currentWarning.value?.content}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>处理说明</span>
<p className={"font-medium"}>{currentWarning.value?.resolveNote || '暂无'}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>解决时间</span>
<p className={"font-medium"}>{currentWarning.value?.resolveTime ? formatTime(currentWarning.value?.resolveTime) : '未解决'}</p></div></div>) : null}
<DialogFooter ><Button onClick={(e) => { currentWarning.value = null }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
