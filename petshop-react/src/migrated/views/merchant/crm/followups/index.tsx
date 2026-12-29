// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/followups/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Search, RefreshCw, Clock, Calendar, User } from '@/migration/compat/icons'
import {
  getFollowups,
  createFollowup,
  type Followup,
  type FollowupListParams
} from '@/api/crm'
import { createPagination } from '@/migration/compat/hooks'
import { toast } from 'sonner'
import dayjs from 'dayjs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const followupList = ref<Followup[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const submitting = ref(false)

const searchForm = ref<FollowupListParams>({
  keyword: '',
  status: undefined
})

const form = ref({
  customerId: 0,
  customerName: '',
  type: 'phone' as 'phone' | 'visit' | 'wechat' | 'email',
  content: '',
  followUpTime: '',
  nextFollowUpTime: ''
})

const typeOptions = [
  { value: 'phone', label: '电话回访' },
  { value: 'visit', label: '上门拜访' },
  { value: 'wechat', label: '微信回访' },
  { value: 'email', label: '邮件回访' }
]

const statusOptions = [
  { value: undefined, label: '全部状态' },
  { value: 'pending', label: '待回访' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = createPagination(1, 10)

const fetchFollowups = async () => {
  loading.value = true
  try {
    const res = await getFollowups({
      page: page.value,
      pageSize: pageSize.value,
      ...searchForm.value
    })
    followupList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取回访记录失败:', error)
    toast.error('获取回访记录失败，请稍后重试')
    followupList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchFollowups()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: undefined
  }
  resetPagination()
  fetchFollowups()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchFollowups()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
  fetchFollowups()
}

const handleAdd = () => {
  form.value = {
    customerId: 0,
    customerName: '',
    type: 'phone',
    content: '',
    followUpTime: dayjs().format('YYYY-MM-DD HH:mm'),
    nextFollowUpTime: ''
  }
  dialogOpen.value = true
}

const handleSubmit = async () => {
  if (!form.value.customerName) {
    toast.warning('请填写客户名称')
    return
  }
  if (!form.value.content) {
    toast.warning('请填写回访内容')
    return
  }

  submitting.value = true
  try {
    await createFollowup({
      ...form.value,
      status: 'completed'
    })
    toast.success('回访记录添加成功')
    dialogOpen.value = false
    fetchFollowups()
  } catch (error: any) {
    console.error('添加回访记录失败:', error)
    toast.error('添加回访记录失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    phone: '电话回访',
    visit: '上门拜访',
    wechat: '微信回访',
    email: '邮件回访'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-700'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待回访',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

onMounted(() => {
  fetchFollowups()
})

    return { __jsx: () => (
<div className={"vs-sh9xn6 followups-page p-6"}><Card className={"rounded-xl mb-4"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle className={"text-xl"}>回访记录</CardTitle>
<Button variant={"default"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 添加回访 </Button></CardHeader></Card>
<Card className={"rounded-xl mb-4"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-3"}><Input className={"max-w-[180px]"} placeholder={"请输入客户名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<select className={"px-3 py-2 border rounded-md text-sm max-w-[140px]"}>{(statusOptions)?.map((option) => (<option key={String(option.value)} value={option.value}>{option.label}</option>))}</select>
<Button variant={"default"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-0"}><div className={"flex justify-center py-12"}><RefreshCw className={"h-8 w-8 animate-spin text-blue-500"} /></div>
null
<div className={"flex justify-end items-center gap-2 p-4"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条</span>
<select className={"px-2 py-1 border rounded text-sm"} onChange={(e) => { handleSizeChange(Number(pageSize.value)) }}><option value={10}>10 条/页</option>
<option value={20}>20 条/页</option>
<option value={50}>50 条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handlePageChange(page.value - 1) }}> 上一页 </Button>
<span className={"text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value * pageSize.value >= total.value} onClick={(e) => { handlePageChange(page.value + 1) }}> 下一页 </Button></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >添加回访记录</DialogTitle></DialogHeader>
<div className={"py-4 space-y-4"}><div ><label className={"text-sm font-medium mb-1 block"}> 客户名称 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入客户名称"} /></div>
<div ><label className={"text-sm font-medium mb-1 block"}>回访方式</label>
<select className={"w-full px-3 py-2 border rounded-md"}>{(typeOptions)?.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}> 回访内容 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none"} rows={"4"} placeholder={"请输入回访内容"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div ><label className={"text-sm font-medium mb-1 block"}>回访时间</label>
<input className={"w-full px-3 py-2 border rounded-md"} type={"datetime-local"} /></div>
<div ><label className={"text-sm font-medium mb-1 block"}>下次回访时间</label>
<input className={"w-full px-3 py-2 border rounded-md"} type={"datetime-local"} /></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogOpen.value = false }}>取消</Button>
<Button onClick={handleSubmit} disabled={submitting.value}>{submitting.value ? '保存中...' : '保存'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
