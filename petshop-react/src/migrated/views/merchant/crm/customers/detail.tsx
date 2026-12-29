// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/customers/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { ArrowLeft, Phone, Mail, Calendar, Star, Wallet, Clock, ShoppingBag, FileText, Pencil } from '@/migration/compat/icons'
import { getMemberDetail, type Member } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()

const memberId = ref(Number(route.params.id) || 0)
const loading = ref(false)
const member = ref<Member | null>(null)

const stats = ref({
  totalPoints: 0,
  availablePoints: 0,
  consumedPoints: 0,
  consumedAmount: 0,
  orderCount: 0
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-700' },
  inactive: { text: '不活跃', class: 'bg-orange-100 text-orange-700' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-700' }
}

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
    stats.value = {
      totalPoints: res.totalPoints || 0,
      availablePoints: res.points || 0,
      consumedPoints: (res.totalPoints || 0) - (res.points || 0),
      consumedAmount: res.consumedAmount || 0,
      orderCount: res.orderCount || 0
    }
  } catch (error) {
    console.error('获取会员详情失败:', error)
    toast.error('获取会员详情失败')
  } finally {
    loading.value = false
  }
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (date: string | undefined) => {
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

const handleEdit = () => {
  router.push(`/merchant/crm/members/edit/${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
})

    return { __jsx: () => (
<div className={"vs-ins3rn customer-detail-page p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} size={"sm"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-1"} />
 返回 </Button>
<h1 className={"text-xl font-semibold"}>会员详情</h1></div>
<div className={"animate-pulse space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}>{(4)?.map((i) => (<div className={"h-24 bg-gray-200 rounded-lg"} key={i} />))}</div></div>
<><div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"}><Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center"}><Star className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>总积分</div>
<div className={"text-2xl font-bold"}>{stats.value?.totalPoints}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center"}><Wallet className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>可用积分</div>
<div className={"text-2xl font-bold text-green-600"}>{stats.value?.availablePoints}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center"}><ShoppingBag className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>消费金额</div>
<div className={"text-2xl font-bold text-blue-600"}>¥
{stats.value?.consumedAmount.toFixed(2)}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center"}><FileText className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>订单数量</div>
<div className={"text-2xl font-bold text-purple-600"}>{stats.value?.orderCount}</div></div></CardContent></Card></div>
<Tabs default-value={"basic"}><TabsList className={"mb-4"}><TabsTrigger value={"basic"}>基本信息</TabsTrigger>
<TabsTrigger value={"orders"}>订单记录</TabsTrigger>
<TabsTrigger value={"followups"}>回访记录</TabsTrigger></TabsList>
<TabsContent value={"basic"}><Card className={"rounded-xl"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle >基本信息</CardTitle>
<Button variant={"default"} size={"sm"} onClick={handleEdit}><Pencil className={"h-4 w-4 mr-1"} />
 编辑 </Button></CardHeader>
<CardContent ><div className={"flex items-center gap-6 mb-6 pb-6 border-b"}><Avatar className={"h-20 w-20"}><img src={member.value?.avatar} alt={member.value?.username} />
null</Avatar>
<div className={"flex items-center gap-3"}><h3 className={"text-2xl font-semibold"}>{member.value?.username}</h3>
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
<div className={"flex items-start gap-3 text-sm col-span-2"}><span className={"text-gray-500 w-24"}>备注：</span>
<span >{member.value?.remark || '-'}</span></div></div></CardContent></Card></TabsContent>
<TabsContent value={"orders"}><Card className={"rounded-xl"}><CardContent className={"p-6"}><p className={"text-gray-500 text-center py-8"}>订单记录功能开发中...</p></CardContent></Card></TabsContent>
<TabsContent value={"followups"}><Card className={"rounded-xl"}><CardContent className={"p-6"}><p className={"text-gray-500 text-center py-8"}>回访记录功能开发中...</p></CardContent></Card></TabsContent></Tabs></></div>
    ) }
  })
  return __vm.__jsx()
}
