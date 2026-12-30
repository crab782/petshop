// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/content/user-content/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { FileText, Search, RefreshCw, Eye, Check, X, Download } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UserContent {
  id: number
  contentId: string
  userId: string
  userName: string
  contentType: string
  contentTitle: string
  riskLevel: string
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  contentPreview: string
}

const queryForm = reactive({
  contentId: '',
  userName: '',
  contentType: '',
  riskLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<UserContent[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentContent = ref<UserContent | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const contentTypeOptions = [
  { label: '评论', value: 'comment' },
  { label: '帖子', value: 'post' },
  { label: '图片', value: 'image' },
  { label: '视频', value: 'video' },
  { label: '评价', value: 'review' }
]

const riskLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已删除', value: 'deleted' }
]

const getContentTypeText = (type: string) => {
  const option = contentTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getRiskLevelText = (level: string) => {
  const option = riskLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getRiskLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(item => item.value === status)
  return option?.label || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'outline',
    approved: 'secondary',
    rejected: 'destructive',
    deleted: 'outline'
  }
  return tagMap[status] || 'default'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        contentId: 'CNT202401010001',
        userId: '1001',
        userName: 'user001',
        contentType: 'comment',
        contentTitle: '商品评论',
        riskLevel: 'high',
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        contentPreview: '这是一条包含敏感词汇的评论内容...'
      },
      {
        id: 2,
        contentId: 'CNT202401010002',
        userId: '1002',
        userName: 'user002',
        contentType: 'post',
        contentTitle: '社区帖子',
        riskLevel: 'medium',
        status: 'approved',
        createTime: '2024-01-01 11:00:00',
        handleTime: '2024-01-01 12:00:00',
        handler: '审核员A',
        handleResult: '内容正常，已通过审核'
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.contentId = ''
  queryForm.userName = ''
  queryForm.contentType = ''
  queryForm.riskLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: UserContent) => {
  currentContent.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: UserContent) => {
  currentContent.value = row
  handleForm.status = 'approved'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!handleForm.handleResult.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  handleLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('处理成功')
    handleDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    handleLoading.value = false
  }
}

const handleReject = async (row: UserContent) => {
  if (confirm('确定要拒绝该内容吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('已拒绝')
      fetchData()
    } catch (error) {
      toast.error('操作失败')
    }
  }
}

const handleExport = async () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-pibu74 p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><FileText className={"w-5 h-5 text-amber-500"} />
 用户内容管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>内容ID</label>
<Input className={"w-48"} value={queryForm.contentId ?? ''} onChange={(e) => { queryForm.contentId = e.target?.value ?? e }} placeholder={"请输入内容ID"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>用户名</label>
<Input className={"w-36"} value={queryForm.userName ?? ''} onChange={(e) => { queryForm.userName = e.target?.value ?? e }} placeholder={"请输入用户名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>内容类型</label>
<Select value={queryForm.contentType} onValueChange={(v) => { queryForm.contentType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(contentTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>风险级别</label>
<Select value={queryForm.riskLevel} onValueChange={(v) => { queryForm.riskLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(riskLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出数据 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>内容ID</th>
<th className={"p-3 text-left font-medium w-24"}>用户</th>
<th className={"p-3 text-left font-medium w-24"}>内容类型</th>
<th className={"p-3 text-left font-medium"}>内容标题</th>
<th className={"p-3 text-left font-medium w-24"}>风险级别</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>创建时间</th>
<th className={"p-3 text-left font-medium w-48"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-amber-50': row.status === 'pending' })}><td className={"p-3 font-mono text-sm"}>{row.contentId}</td>
<td className={"p-3"}>{row.userName}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getContentTypeText(row.contentType)}</Badge></td>
<td className={"p-3"}>{row.contentTitle}</td>
<td className={"p-3"}><Badge variant={getRiskLevelTag(row.riskLevel)}>{getRiskLevelText(row.riskLevel)}</Badge></td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}>{row.createTime}</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button className={"text-green-600"} variant={"link"} size={"sm"} disabled={row.status !== 'pending'} onClick={(e) => { handleProcess(row) }}><Check className={"w-4 h-4 mr-1"} />
 通过 </Button>
<Button className={"text-orange-600"} variant={"link"} size={"sm"} disabled={row.status !== 'pending'} onClick={(e) => { handleReject(row) }}><X className={"w-4 h-4 mr-1"} />
 拒绝 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between p-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={tableData.value?.length < pagination.pageSize} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >内容详情</DialogTitle></DialogHeader>
{currentContent.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>内容ID</label>
<div className={"font-mono"}>{currentContent.value?.contentId}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>用户</label>
<div >{currentContent.value?.userName}
 (ID: 
{currentContent.value?.userId}
)</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>内容类型</label>
<div ><Badge variant={"outline"}>{getContentTypeText(currentContent.value?.contentType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>风险级别</label>
<div ><Badge variant={getRiskLevelTag(currentContent.value?.riskLevel)}>{getRiskLevelText(currentContent.value?.riskLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentContent.value?.status)}>{getStatusText(currentContent.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>创建时间</label>
<div >{currentContent.value?.createTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>内容标题</label>
<div >{currentContent.value?.contentTitle}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>内容预览</label>
<div className={"p-2 border rounded-md bg-muted"}>{currentContent.value?.contentPreview}</div></div>
{currentContent.value?.handler ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理人</label>
<div >{currentContent.value?.handler}</div></div>) : null}
{currentContent.value?.handleTime ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理时间</label>
<div >{currentContent.value?.handleTime}</div></div>) : null}
{currentContent.value?.handleResult ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理结果</label>
<div >{currentContent.value?.handleResult}</div></div>) : null}</div></div>) : null}</DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >审核内容</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>内容ID</label>
<Input modelValue={currentContent.value?.contentId} disabled={true} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>处理状态</label>
<Select value={handleForm.status} onValueChange={(v) => { handleForm.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择处理状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"approved"}>通过</SelectItem>
<SelectItem value={"rejected"}>拒绝</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>处理结果 
<span className={"text-destructive"}>*</span></label>
<textarea className={"w-full h-28 p-2 border rounded-md resize-none"} value={handleForm.handleResult ?? ''} onChange={(e) => { handleForm.handleResult = e.target.value }} placeholder={"请输入处理结果"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button loading={handleLoading.value} onClick={handleSubmitHandle}>提交</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
