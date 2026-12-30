// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/meetings/minutes.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Edit, Search, RefreshCw, Upload } from '@/migration/compat/icons'
import type { Meeting } from '@/api/oa'
import { getMeetings } from '@/api/oa'
import { addMeetingMinutes } from '@/api/merchant/oa/meeting'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/ui/file-upload'

export const Minutes = MinutesPage
export default function MinutesPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)

const meetingList = ref<Meeting[]>([])
const total = ref(0)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  status: 'completed',
  keyword: ''
})

const dialogOpen = ref(false)
const formRef = ref<HTMLFormElement>()
const currentMeetingId = ref<number | null>(null)
const currentMeetingTheme = ref('')

const formData = reactive({
  summary: '',
  attachments: [] as string[]
})

const getMeetingListData = async () => {
  loading.value = true
  try {
    const res = await getMeetings(queryParams)
    meetingList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取会议列表失败:', error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.keyword = ''
  getMeetingListData()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getMeetingListData()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMeetingListData()
}

const openMinutesDialog = (row: Meeting) => {
  currentMeetingId.value = row.id
  currentMeetingTheme.value = row.theme
  formData.summary = ''
  formData.attachments = []
  dialogOpen.value = true
}

const submitMinutes = async () => {
  if (!formData.summary || formData.summary.length < 10) {
    toast.error('会议纪要至少 10 个字符')
    return
  }

  submitting.value = true
  try {
    if (currentMeetingId.value) {
      await addMeetingMinutes(currentMeetingId.value, {
        summary: formData.summary,
        attachments: formData.attachments
      })
      toast.success('提交成功')
      dialogOpen.value = false
      getMeetingListData()
    }
  } catch (error) {
    console.error('提交会议纪要失败:', error)
  } finally {
    submitting.value = false
  }
}

const closeDialog = () => {
  dialogOpen.value = false
  formData.summary = ''
  formData.attachments = []
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', { 
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    scheduled: 'default',
    in_progress: 'secondary',
    completed: 'outline',
    cancelled: 'destructive'
  }
  return variantMap[status] || 'outline'
}

const handleFileUpload = (files: File | File[] | null) => {
  if (Array.isArray(files)) {
    files.forEach(file => {
      formData.attachments.push(URL.createObjectURL(file))
    })
  } else if (files) {
    formData.attachments.push(URL.createObjectURL(files))
  }
}

onMounted(() => {
  getMeetingListData()
})

    return { __jsx: () => (
<div className={"vs-545cu p-6"}><Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { $router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl"}>会议纪要录入</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-6"}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>会议状态</label>
<Select value={queryParams.status} onValueChange={(v) => { queryParams.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"in_progress"}>进行中</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={queryParams.keyword ?? ''} onChange={(e) => { queryParams.keyword = e.target?.value ?? e }} placeholder={"搜索会议主题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (getMeetingListData)(e) }} /></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={getMeetingListData}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetQuery}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border overflow-hidden"}>{loading.value ? (<div className={"flex items-center justify-center h-40"}><div className={"text-muted-foreground"}>加载中...</div></div>) : (<table className={"w-full"}><thead className={"bg-muted"}><tr ><th className={"text-left px-4 py-3 text-sm font-medium"}>会议 ID</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>会议主题</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>会议地点</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>开始时间</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>结束时间</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>组织者</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>状态</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>纪要状态</th>
<th className={"text-left px-4 py-3 text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(meetingList.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm truncate max-w-[200px]"} title={row.theme}>{row.theme}</td>
<td className={"px-4 py-3 text-sm"}>{row.location}</td>
<td className={"px-4 py-3 text-sm"}>{formatDateTime(row.startTime)}</td>
<td className={"px-4 py-3 text-sm"}>{formatDateTime(row.endTime)}</td>
<td className={"px-4 py-3 text-sm"}>{row.organizerName}</td>
<td className={"px-4 py-3 text-sm"}><Badge variant={getStatusVariant(row.status)}>{getStatusName(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.summary ? (<Badge variant={"outline"}>已录入</Badge>) : (<Badge variant={"secondary"}>待录入</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm"}><Button variant={"link"} size={"sm"} onClick={(e) => { openMinutesDialog(row) }}>{row.summary ? (<Edit className={"w-4 h-4 mr-1"} />) : (<Plus className={"w-4 h-4 mr-1"} />)}
null
 
{row.summary ? '编辑纪要' : '录入纪要'}</Button></td></tr>))}
{meetingList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : null}</tbody></table>)}
null</div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录，每页 
<Select value={queryParams.pageSize} onValueChange={(v) => { queryParams.pageSize = v }}><SelectTrigger className={"w-[80px] mx-1"}><SelectValue  /></SelectTrigger>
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
<Dialog open={dialogOpen.value} onOpenChange={closeDialog}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >录入会议纪要 - 
{currentMeetingTheme.value}</DialogTitle>
<DialogDescription >请输入会议纪要内容，包括会议决议、待办事项等</DialogDescription></DialogHeader>
<form className={"space-y-4"} ref={__bindRef(formRef)}><div className={"space-y-2"}><label className={"text-sm font-medium"}>会议主题</label>
<Input value={currentMeetingTheme.value} disabled={true} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>会议纪要</label>
<textarea className={"flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={formData.summary ?? ''} onChange={(e) => { formData.summary = e.target.value }} placeholder={"请输入会议纪要内容，包括会议决议、待办事项等"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>附件上传</label>
<FileUpload multiple={true} maxSize={10 * 1024 * 1024} onChange={handleFileUpload} />
<p className={"text-xs text-muted-foreground"}>支持图片、文档等格式，单个文件不超过 10MB</p></div></form>
<DialogFooter ><Button variant={"outline"} onClick={closeDialog}>取消</Button>
<Button loading={submitting.value} onClick={submitMinutes}> 提交纪要 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
