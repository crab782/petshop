// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/members/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from '@/components/ui/tabs'
import {
  User,
  Phone,
  Mail,
  Calendar,
  TrendingUp,
  ShoppingBag,
  Star,
  ArrowLeft,
  Wallet,
  Clock,
  FileText
} from '@/migration/compat/icons'
import {
  getMemberDetail,
  getMemberPoints,
  type Member,
  type MemberPointLog,
  type MemberLevel
} from '@/api/crm'
import { getMemberLevels } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()

const memberId = computed(() => Number(route.params.id))

const member = ref<Member | null>(null)
const levels = ref<MemberLevel[]>([])
const pointLogs = ref<MemberPointLog[]>([])
const loading = ref(false)
const pointsLoading = ref(false)

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-700' },
  inactive: { text: '不活跃', class: 'bg-orange-100 text-orange-700' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-700' }
}

const typeMap: Record<string, { text: string; class: string }> = {
  earn: { text: '获得积分', class: 'bg-green-100 text-green-700' },
  spend: { text: '消耗积分', class: 'bg-red-100 text-red-700' },
  adjust: { text: '调整积分', class: 'bg-blue-100 text-blue-700' },
  expire: { text: '积分过期', class: 'bg-gray-100 text-gray-700' }
}

const stats = computed(() => {
  if (!member.value) return null
  return {
    totalPoints: member.value.totalPoints || 0,
    availablePoints: member.value.points || 0,
    consumedPoints: (member.value.totalPoints || 0) - (member.value.points || 0),
    consumedAmount: member.value.consumedAmount || 0,
    orderCount: member.value.orderCount || 0
  }
})

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
  } catch (error) {
    console.error('获取会员详情失败:', error)
    toast.error('获取会员详情失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchLevels = async () => {
  try {
    const res = await getMemberLevels()
    levels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchPointLogs = async () => {
  pointsLoading.value = true
  try {
    const res = await getMemberPoints(memberId.value)
    pointLogs.value = res || []
  } catch (error) {
    console.error('获取积分流水失败:', error)
    toast.error('获取积分流水失败，请稍后重试')
    pointLogs.value = []
  } finally {
    pointsLoading.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const formatDateTime = (date?: string) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const getLevelColor = (levelName?: string): string => {
  if (!levelName) return '#909399'
  const colors: Record<string, string> = {
    '普通会员': '#909399',
    '白银会员': '#C0C4CC',
    '黄金会员': '#E6A23C',
    '铂金会员': '#409EFF',
    '钻石会员': '#67C23A'
  }
  return colors[levelName] || '#909399'
}

const handleBack = () => {
  router.back()
}

const handleEditMember = () => {
  router.push(`/merchant/crm/members/edit/${memberId.value}`)
}

const handleViewPoints = () => {
  router.push(`/merchant/crm/points?memberId=${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
  fetchLevels()
  fetchPointLogs()
})

    return { __jsx: () => (
<div className={"vs-4ratan member-detail p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} size={"sm"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-1"} />
 返回 </Button>
<h1 className={"text-xl font-semibold text-gray-900"}>会员详情</h1></div>
<div className={"animate-pulse space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}>{(4)?.map((i) => (<div className={"h-24 bg-gray-200 rounded-lg"} key={i} />))}</div></div>
<><div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"}><Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center"}><Star className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>总积分</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.value?.totalPoints || 0}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center"}><Wallet className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>可用积分</div>
<div className={"text-2xl font-bold text-green-600"}>{stats.value?.availablePoints || 0}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center"}><TrendingUp className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>已消耗积分</div>
<div className={"text-2xl font-bold text-red-600"}>{stats.value?.consumedPoints || 0}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center"}><ShoppingBag className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>消费金额</div>
<div className={"text-2xl font-bold text-blue-600"}>{stats.value?.consumedAmount?.toFixed(2)}
元</div></div></CardContent></Card></div>
<Card className={"rounded-xl mb-6"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle >基本信息</CardTitle>
<div className={"flex gap-2"}><Button variant={"default"} size={"sm"} onClick={handleEditMember}>编辑</Button>
<Button variant={"outline"} size={"sm"} onClick={handleViewPoints}>积分管理</Button></div></CardHeader>
<CardContent ><div className={"flex items-center gap-6 mb-6 pb-6 border-b"}><Avatar className={"h-20 w-20"}><img src={member.value?.avatar} alt={member.value?.username} />
null</Avatar>
<div className={"flex items-center gap-3"}><h3 className={"text-2xl font-semibold text-gray-900"}>{member.value?.username}</h3>
<Badge className={"text-white"} style={[{ backgroundColor: getLevelColor(member.value?.levelName) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{member.value?.levelName || '普通会员'}</Badge>
<Badge className={cn("", statusMap[member.value?.status]?.class)}>{statusMap[member.value?.status]?.text}</Badge></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex items-center gap-3 text-sm"}><span className={"text-gray-500 w-24"}>会员 ID：</span>
<span >{member.value?.id}</span></div>
<div className={"flex items-center gap-3 text-sm"}><Phone className={"h-4 w-4 text-gray-400"} />
<span className={"text-gray-500 w-24"}>手机号：</span>
<span >{member.value?.phone}</span></div>
<div className={"flex items-center gap-3 text-sm"}><Mail className={"h-4 w-4 text-gray-400"} />
<span className={"text-gray-500 w-24"}>邮箱：</span>
<span >{member.value?.email || '-'}</span></div>
<div className={"flex items-center gap-3 text-sm"}><Calendar className={"h-4 w-4 text-gray-400"} />
<span className={"text-gray-500 w-24"}>生日：</span>
<span >{member.value?.birthday ? formatDate(member.value?.birthday) : '-'}</span></div>
<div className={"flex items-center gap-3 text-sm"}><Clock className={"h-4 w-4 text-gray-400"} />
<span className={"text-gray-500 w-24"}>注册时间：</span>
<span >{formatDateTime(member.value?.createTime)}</span></div>
<div className={"flex items-center gap-3 text-sm"}><ShoppingBag className={"h-4 w-4 text-gray-400"} />
<span className={"text-gray-500 w-24"}>最后消费：</span>
<span >{member.value?.lastOrderTime ? formatDate(member.value?.lastOrderTime) : '-'}</span></div>
<div className={"flex items-center gap-3 text-sm col-span-2"}><FileText className={"h-4 w-4 text-gray-400"} />
<span className={"text-gray-500 w-24"}>订单数量：</span>
<span >{member.value?.orderCount}
 单</span></div>
<div className={"flex items-start gap-3 text-sm col-span-2"}><span className={"text-gray-500 w-24"}>备注：</span>
<span >{member.value?.remark || '-'}</span></div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle >积分流水</CardTitle>
<Button variant={"default"} size={"sm"} onClick={handleViewPoints}>查看全部</Button></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><Clock className={"h-8 w-8 animate-spin text-blue-500"} /></div>
null</CardContent></Card></></div>
    ) }
  })
  return __vm.__jsx()
}
