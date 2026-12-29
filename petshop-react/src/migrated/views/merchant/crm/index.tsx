// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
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
import {
  Users,
  UserCheck,
  TrendingUp,
  Megaphone,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Phone,
  Mail,
  Calendar,
  User
} from '@/migration/compat/icons'
import {
  getMembers,
  getFollowups,
  type Member,
  type Followup
} from '@/api/crm'
import { createPagination } from '@/migration/compat/hooks'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import dayjs from 'dayjs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const memberList = ref<Member[]>([])
const followupList = ref<Followup[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const currentMember = ref<Member | null>(null)

const searchForm = ref({
  keyword: '',
  levelId: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = createPagination(1, 10)

const quickFollowupForm = ref({
  type: 'phone' as 'phone' | 'visit' | 'wechat' | 'email',
  content: '',
  customerId: 0,
  customerName: ''
})

const stats = ref({
  totalMembers: 0,
  activeMembers: 0,
  newMembersThisMonth: 0,
  totalRevenue: 0
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-700' },
  inactive: { text: '不活跃', class: 'bg-orange-100 text-orange-700' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-700' }
}

const fetchMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      status: searchForm.value.status || undefined
    })
    memberList.value = res.data || []
    setTotal(res.total || 0)

    stats.value = {
      totalMembers: res.total || 0,
      activeMembers: (res.data || []).filter(m => m.status === 'active').length,
      newMembersThisMonth: 0,
      totalRevenue: (res.data || []).reduce((sum, m) => sum + (m.consumedAmount || 0), 0)
    }
  } catch (error) {
    console.error('获取会员列表失败:', error)
    toast.error('获取会员列表失败，请稍后重试')
    memberList.value = []
  } finally {
    loading.value = false
  }
}

const fetchRecentFollowups = async () => {
  try {
    const res = await getFollowups({ page: 1, pageSize: 5 })
    followupList.value = res.data || []
  } catch (error) {
    console.error('获取回访记录失败:', error)
  }
}

const handleSearch = () => {
  setPage(1)
  fetchMembers()
}

const handleReset = () => {
  searchForm.value = { keyword: '', levelId: '', status: '' }
  resetPagination()
  fetchMembers()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchMembers()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
  fetchMembers()
}

const handleViewDetail = (row: Member) => {
  router.push(`/merchant/crm/members/detail/${row.id}`)
}

const handleQuickFollowup = (row: Member) => {
  currentMember.value = row
  quickFollowupForm.value = {
    type: 'phone',
    content: '',
    customerId: row.id,
    customerName: row.username
  }
  dialogOpen.value = true
}

const handleSubmitFollowup = async () => {
  if (!quickFollowupForm.value.content) {
    toast.warning('请填写回访内容')
    return
  }

  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('回访记录已添加')
    dialogOpen.value = false
    fetchRecentFollowups()
  } catch (error: any) {
    console.error('添加回访记录失败:', error)
    toast.error('添加回访记录失败')
  }
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

onMounted(() => {
  fetchMembers()
  fetchRecentFollowups()
})

    return { __jsx: () => (
<div className={"vs-cid45i crm-dashboard p-6"}><div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"}><Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center"}><Users className={"h-7 w-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>会员总数</div>
<div className={"text-2xl font-bold"}>{stats.value?.totalMembers}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center"}><UserCheck className={"h-7 w-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>活跃会员</div>
<div className={"text-2xl font-bold text-green-600"}>{stats.value?.activeMembers}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-orange-500 flex items-center justify-center"}><TrendingUp className={"h-7 w-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>本月新增</div>
<div className={"text-2xl font-bold text-orange-600"}>{stats.value?.newMembersThisMonth}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-purple-500 flex items-center justify-center"}><Megaphone className={"h-7 w-7 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>累计消费</div>
<div className={"text-2xl font-bold text-purple-600"}>¥
{stats.value?.totalRevenue.toFixed(2)}</div></div></CardContent></Card></div>
<Card className={"rounded-xl mb-6"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle >会员列表</CardTitle>
<Button variant={"default"} onClick={(e) => { router.push('/merchant/crm/members') }}><Plus className={"h-4 w-4 mr-1"} />
 添加会员 </Button></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg"}><Input className={"max-w-xs"} placeholder={"搜索会员名称/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<select className={"px-3 py-2 border rounded-md text-sm"}><option value={true}>全部状态</option>
<option value={"active"}>活跃</option>
<option value={"inactive"}>不活跃</option>
<option value={"frozen"}>冻结</option></select>
<Button variant={"default"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[220px]"}>会员信息</TableHead>
<TableHead className={"w-[100px]"}>等级</TableHead>
<TableHead className={"w-[80px] text-right"}>积分</TableHead>
<TableHead className={"w-[120px] text-right"}>累计消费</TableHead>
<TableHead className={"w-[120px]"}>最后消费</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(memberList.value)?.map((row) => (<TableRow key={row.id}><TableCell ><div className={"flex items-center gap-3"}><Avatar className={"h-10 w-10"}><img src={row.avatar} alt={row.username} />
null</Avatar>
<div ><div className={"font-medium text-sm"}>{row.username}</div>
<div className={"text-xs text-gray-500"}>{row.phone}</div></div></div></TableCell>
<TableCell ><Badge variant={"outline"}>{row.levelName || '普通会员'}</Badge></TableCell>
<TableCell className={"text-right"}>{row.points}</TableCell>
<TableCell className={"text-right"}>¥
{row.consumedAmount?.toFixed(2)}</TableCell>
<TableCell >{row.lastOrderTime ? formatDate(row.lastOrderTime) : '-'}</TableCell>
<TableCell ><Badge className={cn("", statusMap[row.status]?.class)}>{statusMap[row.status]?.text}</Badge></TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<Button className={"text-blue-600"} variant={"link"} size={"sm"} onClick={(e) => { handleQuickFollowup(row) }}><Phone className={"h-4 w-4 mr-1"} />
 回访 </Button></div></TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"7"}>暂无会员数据</TableCell></TableRow></TableBody></Table>
<div className={"flex justify-end items-center gap-2 mt-4"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条</span>
<select className={"px-2 py-1 border rounded text-sm"} onChange={(e) => { handleSizeChange(Number(pageSize.value)) }}><option value={10}>10 条/页</option>
<option value={20}>20 条/页</option>
<option value={50}>50 条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handlePageChange(page.value - 1) }}>上一页</Button>
<span className={"text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value * pageSize.value >= total.value} onClick={(e) => { handlePageChange(page.value + 1) }}>下一页</Button></div></CardContent></Card>
<Card className={"rounded-xl"}><CardHeader ><CardTitle >最近回访记录</CardTitle></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[150px]"}>客户</TableHead>
<TableHead className={"w-[120px]"}>回访方式</TableHead>
<TableHead className={"min-w-[200px]"}>内容</TableHead>
<TableHead className={"w-[160px]"}>时间</TableHead></TableRow></TableHeader>
<TableBody >{(followupList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.customerName}</TableCell>
<TableCell ><Badge variant={"outline"}>{row.type === 'phone' ? '电话' : row.type === 'visit' ? '上门' : row.type === 'wechat' ? '微信' : '邮件'}</Badge></TableCell>
<TableCell className={"truncate max-w-[200px]"} title={row.content}>{row.content}</TableCell>
<TableCell >{dayjs(row.followUpTime).format('YYYY-MM-DD HH:mm')}</TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"4"}>暂无回访记录</TableCell></TableRow></TableBody></Table></CardContent></Card>
<Dialog ><DialogContent ><DialogHeader ><DialogTitle >快速回访 - 
{currentMember.value?.username}</DialogTitle></DialogHeader>
<div className={"py-4 space-y-4"}><div ><label className={"text-sm font-medium mb-1 block"}>回访方式</label>
<select className={"w-full px-3 py-2 border rounded-md"}><option value={"phone"}>电话回访</option>
<option value={"wechat"}>微信回访</option>
<option value={"visit"}>上门拜访</option>
<option value={"email"}>邮件回访</option></select></div>
<div ><label className={"text-sm font-medium mb-1 block"}>回访内容</label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none"} rows={"4"} placeholder={"请输入回访内容"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogOpen.value = false }}>取消</Button>
<Button onClick={handleSubmitFollowup}>提交</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
