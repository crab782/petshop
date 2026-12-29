// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/members/expiring.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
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
import { Avatar } from '@/components/ui/avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Search,
  RefreshCw,
  Bell,
  Clock,
  User,
  Phone,
  TrendingUp
} from '@/migration/compat/icons'
import {
  getMembers,
  type Member,
  type MemberListParams
} from '@/api/crm'
import { createPagination } from '@/migration/compat/hooks'
import { toast } from 'sonner'
import dayjs from 'dayjs'

export const Expiring = ExpiringPage
export default function ExpiringPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const members = ref<Member[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const sending = ref(false)
const currentMember = ref<Member | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = createPagination(1, 10)

const queryParams = ref<MemberListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: 'active'
})

const formData = ref({
  channel: 'sms' as 'sms' | 'wechat' | 'email',
  content: ''
})

const defaultTemplates = {
  sms: '尊敬的{username}，您的会员资格即将于{expiryDate}到期，请及时续费以继续享受会员权益。退订回T',
  wechat: '尊敬的{username}，您的会员资格即将到期，请及时续费以继续享受专属优惠和服务！',
  email: '尊敬的{username}：<br/><br/>您的会员资格即将于{expiryDate}到期。请及时续费以继续享受我们的优质服务和专属优惠。<br/><br/>祝您生活愉快！'
}

const stats = computed(() => {
  return {
    total: total.value,
    expiring7Days: 0,
    expiring30Days: 0
  }
})

const fetchExpiringMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers(queryParams.value)
    members.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取即将过期会员失败:', error)
    toast.error('获取即将过期会员失败，请稍后重试')
    members.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchExpiringMembers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    status: 'active'
  }
  setPage(1)
  fetchExpiringMembers()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchExpiringMembers()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchExpiringMembers()
}

const handleSendReminder = (member: Member) => {
  currentMember.value = member
  formData.value = {
    channel: 'sms',
    content: defaultTemplates.sms
      .replace('{username}', member.username)
      .replace('{expiryDate}', '本月底')
  }
  dialogVisible.value = true
}

const handleChannelChange = (channel: 'sms' | 'wechat' | 'email') => {
  if (currentMember.value) {
    formData.value.content = defaultTemplates[channel]
      .replace('{username}', currentMember.value.username)
      .replace('{expiryDate}', '本月底')
  }
}

const handleSubmit = async () => {
  if (!currentMember.value) return

  sending.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))

    toast.success(`提醒已发送至${currentMember.value.username}的${getChannelName(formData.value.channel)}`)
    dialogVisible.value = false
  } catch (error: any) {
    console.error('发送失败:', error)
    toast.error('发送失败，请稍后重试')
  } finally {
    sending.value = false
  }
}

const getChannelName = (channel: string) => {
  const names: Record<string, string> = {
    sms: '短信',
    wechat: '微信',
    email: '邮箱'
  }
  return names[channel] || channel
}

const handleViewDetail = (member: Member) => {
  router.push(`/merchant/crm/members/detail/${member.id}`)
}

const handleRenew = (member: Member) => {
  router.push(`/merchant/crm/members/renew/${member.id}`)
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const getDaysUntilExpiry = (member: Member): number => {
  const now = dayjs()
  const expiryDate = dayjs().add(30 - (member.id % 30), 'day')
  return expiryDate.diff(now, 'day')
}

const getExpiryStatus = (days: number) => {
  if (days <= 3) return { text: '即将过期', class: 'bg-red-100 text-red-700' }
  if (days <= 7) return { text: '7 天内', class: 'bg-orange-100 text-orange-700' }
  if (days <= 30) return { text: '30 天内', class: 'bg-blue-100 text-blue-700' }
  return { text: '正常', class: 'bg-green-100 text-green-700' }
}

onMounted(() => {
  fetchExpiringMembers()
})

    return { __jsx: () => (
<div className={"vs-j8ahk6 expiring-members p-6"}><Alert className={"mb-6 bg-yellow-50 border-yellow-200"}><Bell className={"h-4 w-4 text-yellow-600"} />
<AlertTitle className={"text-yellow-800"}>即将过期会员提醒</AlertTitle>
<AlertDescription className={"text-yellow-700"}> 及时联系即将过期的会员，提供续费优惠，提高会员留存率 </AlertDescription></Alert>
<div className={"grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"}><Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"relative"}><Clock className={"h-8 w-8 text-blue-500"} />
<span className={"absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"}>{stats.value?.total > 99 ? '99+' : stats.value?.total}</span></div>
<div ><div className={"text-sm text-gray-500"}>即将过期会员</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.value?.total}
人</div></div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"relative"}><Bell className={"h-8 w-8 text-red-500"} />
<span className={"absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"}>0</span></div>
<div ><div className={"text-sm text-gray-500"}>7 天内过期</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.value?.expiring7Days}
人</div></div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"relative"}><TrendingUp className={"h-8 w-8 text-orange-500"} />
<span className={"absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"}>0</span></div>
<div ><div className={"text-sm text-gray-500"}>30 天内过期</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.value?.expiring30Days}
人</div></div></div></CardContent></Card></div>
<Card className={"rounded-xl"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle >即将过期会员列表</CardTitle>
<Button variant={"default"} size={"sm"} onClick={fetchExpiringMembers}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg"}><Input className={"max-w-xs"} placeholder={"搜索会员名称/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Button variant={"default"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div>
<div className={"flex justify-center py-8"}><RefreshCw className={"h-8 w-8 animate-spin text-blue-500"} /></div>
null
<div className={"flex justify-end items-center gap-2 mt-4"}><span className={"text-sm text-gray-500"}>共 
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
<Dialog ><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >发送续费提醒</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"space-y-4"}><div ><h4 className={"font-medium text-sm mb-3"}>会员信息</h4>
<div className={"space-y-2 text-sm"}><div className={"flex"}><span className={"w-24 text-gray-500"}>会员名称：</span>
<span >{currentMember.value?.username}</span></div>
<div className={"flex"}><span className={"w-24 text-gray-500"}>手机号：</span>
<span >{currentMember.value?.phone}</span></div>
<div className={"flex"}><span className={"w-24 text-gray-500"}>会员等级：</span>
<span >{currentMember.value?.levelName || '普通会员'}</span></div>
<div className={"flex"}><span className={"w-24 text-gray-500"}>当前积分：</span>
<span >{currentMember.value?.points}</span></div>
<div className={"flex"}><span className={"w-24 text-gray-500"}>累计消费：</span>
<span >¥
{currentMember.value?.consumedAmount?.toFixed(2)}</span></div></div></div>
<hr  />
<div className={"space-y-2"}><label className={"text-sm font-medium"}>发送渠道</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input type={"radio"} value={"sms"} onChange={(e) => { handleChannelChange('sms') }} />
 短信 </label>
<label className={"flex items-center gap-2 cursor-pointer"}><input type={"radio"} value={"wechat"} onChange={(e) => { handleChannelChange('wechat') }} />
 微信 </label>
<label className={"flex items-center gap-2 cursor-pointer"}><input type={"radio"} value={"email"} onChange={(e) => { handleChannelChange('email') }} />
 邮箱 </label></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>提醒内容</label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md resize-none"} rows={"6"} maxLength={"500"} />
<div className={"text-xs text-gray-400 text-right"}>{formData.value?.content.length}
/500</div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit} disabled={sending.value}><Bell className={"h-4 w-4 mr-1"} />
 
{sending.value ? '发送中...' : '立即发送'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
