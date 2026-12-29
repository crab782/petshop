// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/points/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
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
import {
  Wallet,
  TrendingUp,
  Plus,
  Minus,
  RefreshCw,
  ArrowLeft,
  Calendar,
  FileText
} from '@/migration/compat/icons'
import {
  getMemberDetail,
  getMemberPoints,
  adjustMemberPoints,
  type Member,
  type MemberPointLog
} from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const memberId = computed(() => Number(route.query.memberId || 0))

const member = ref<Member | null>(null)
const pointLogs = ref<MemberPointLog[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)

const formRef = ref()
const formData = ref({
  points: 0,
  type: 'earn' as 'earn' | 'spend' | 'adjust',
  source: 'manual',
  description: ''
})

const sourceOptions = [
  { value: 'manual', label: '手动调整' },
  { value: 'order', label: '订单奖励' },
  { value: 'activity', label: '活动赠送' },
  { value: 'compensation', label: '赔偿补偿' },
  { value: 'other', label: '其他' }
]

const typeMap: Record<string, { text: string; color: string }> = {
  earn: { text: '获得积分', color: 'bg-green-100 text-green-700' },
  spend: { text: '消耗积分', color: 'bg-red-100 text-red-700' },
  adjust: { text: '调整积分', color: 'bg-blue-100 text-blue-700' },
  expire: { text: '积分过期', color: 'bg-gray-100 text-gray-700' }
}

const stats = computed(() => {
  if (!member.value) return null

  const totalEarned = pointLogs.value
    .filter(log => log.type === 'earn' || log.type === 'adjust')
    .reduce((sum, log) => sum + log.points, 0)

  const totalSpent = pointLogs.value
    .filter(log => log.type === 'spend' || log.type === 'expire')
    .reduce((sum, log) => sum + log.points, 0)

  return {
    totalPoints: member.value.totalPoints || 0,
    availablePoints: member.value.points || 0,
    consumedPoints: totalSpent,
    earnedPoints: totalEarned
  }
})

const fetchMemberDetail = async () => {
  if (!memberId.value) return

  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
  } catch (error) {
    console.error('获取会员信息失败:', error)
    toast.error('获取会员信息失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchPointLogs = async () => {
  if (!memberId.value) return

  try {
    const res = await getMemberPoints(memberId.value)
    pointLogs.value = res || []
  } catch (error) {
    console.error('获取积分流水失败:', error)
    toast.error('获取积分流水失败，请稍后重试')
    pointLogs.value = []
  }
}

const handleAddPoints = () => {
  formData.value = {
    points: 0,
    type: 'earn',
    source: 'manual',
    description: ''
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formData.value.points || formData.value.points <= 0) {
    toast.warning('请输入有效的积分数量')
    return
  }
  if (!formData.value.description || formData.value.description.length < 5) {
    toast.warning('积分说明至少 5 个字符')
    return
  }
  if (!formData.value.source) {
    toast.warning('请选择积分来源')
    return
  }

  submitting.value = true
  try {
    await adjustMemberPoints(memberId.value, formData.value)
    toast.success('积分调整成功')
    dialogVisible.value = false
    fetchMemberDetail()
    fetchPointLogs()
  } catch (error: any) {
    console.error('积分调整失败:', error)
    toast.error('积分调整失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const handleBack = () => {
  if (memberId.value) {
    router.push(`/merchant/crm/members/detail/${memberId.value}`)
  } else {
    router.push('/merchant/crm/members')
  }
}

onMounted(() => {
  if (memberId.value) {
    fetchMemberDetail()
    fetchPointLogs()
  } else {
    toast.warning('未指定会员，请从会员列表进入')
    setTimeout(() => {
      router.push('/merchant/crm/members')
    }, 1500)
  }
})

    return { __jsx: () => (
<div className={"vs-fva6mq crm-points p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} size={"sm"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-1"} />
 返回 </Button>
<h1 className={"text-xl font-semibold text-gray-900"}>积分管理</h1></div>
<div className={"animate-pulse space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"}>{(4)?.map((i) => (<div className={"h-24 bg-gray-200 rounded-lg"} key={i} />))}</div></div>
<><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"}><Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center"}><Wallet className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>总积分</div>
<div className={"text-2xl font-bold text-gray-900"}>{stats.value?.totalPoints}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center"}><Plus className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>可用积分</div>
<div className={"text-2xl font-bold text-green-600"}>{stats.value?.availablePoints}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center"}><TrendingUp className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>已获得积分</div>
<div className={"text-2xl font-bold text-blue-600"}>{stats.value?.earnedPoints}</div></div></CardContent></Card>
<Card className={"rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"}><CardContent className={"p-4 flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center"}><Minus className={"h-6 w-6 text-white"} /></div>
<div ><div className={"text-sm text-gray-500"}>已消耗积分</div>
<div className={"text-2xl font-bold text-red-600"}>{stats.value?.consumedPoints}</div></div></CardContent></Card></div>
<Card className={"rounded-xl"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><div className={"flex items-center gap-4"}><CardTitle >积分流水</CardTitle>
<span className={"text-sm text-gray-500"}>会员：
{member.value?.username}</span></div>
<div className={"flex gap-2"}><Button variant={"default"} size={"sm"} onClick={handleAddPoints}><Plus className={"h-4 w-4 mr-1"} />
 调整积分 </Button>
<Button variant={"outline"} size={"sm"} onClick={fetchPointLogs}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[90px]"}>流水 ID</TableHead>
<TableHead className={"w-[120px]"}>类型</TableHead>
<TableHead className={"w-[120px] text-right"}>积分</TableHead>
<TableHead className={"w-[120px] text-right"}>调整后余额</TableHead>
<TableHead className={"w-[150px]"}>来源</TableHead>
<TableHead className={"min-w-[200px]"}>描述</TableHead>
<TableHead className={"w-[120px]"}>操作人</TableHead>
<TableHead className={"w-[160px]"}>时间</TableHead></TableRow></TableHeader>
<TableBody >{(pointLogs.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell ><Badge className={cn("", typeMap[row.type]?.color)}>{typeMap[row.type]?.text}</Badge></TableCell>
<TableCell className={"text-right"}><span className={cn("font-bold text-sm", row.type === 'earn' || row.type === 'adjust' ? 'text-green-600' : 'text-red-600')}>{row.type === 'earn' || row.type === 'adjust' ? '+' : '-'}
{row.points}</span></TableCell>
<TableCell className={"text-right"}><span className={"text-blue-600 font-medium"}>{row.balance}</span></TableCell>
<TableCell >{sourceOptions.find(opt => opt.value === row.source)?.label || row.source}</TableCell>
<TableCell className={"truncate max-w-[200px]"} title={row.description}>{row.description}</TableCell>
<TableCell >{row.operatorName}</TableCell>
<TableCell ><div className={"flex items-center gap-1 text-sm text-gray-500"}><Calendar className={"h-3 w-3"} />
 
{formatDate(row.createTime)}</div></TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"8"}> 暂无积分流水 </TableCell></TableRow></TableBody></Table></CardContent></Card></>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >调整积分</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>操作类型</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"text-green-600"} type={"radio"} value={"earn"} />
<Plus className={"h-4 w-4 text-green-600"} />
<span >增加积分</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"text-red-600"} type={"radio"} value={"spend"} />
<Minus className={"h-4 w-4 text-red-600"} />
<span >减少积分</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"text-blue-600"} type={"radio"} value={"adjust"} />
<TrendingUp className={"h-4 w-4 text-blue-600"} />
<span >手动调整</span></label></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>积分数量</label>
<input className={"w-full px-3 py-2 border border-gray-300 rounded-md"} type={"number"} min={"1"} max={"100000"} step={"10"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>积分来源</label>
<select className={"w-full px-3 py-2 border border-gray-300 rounded-md"}>{(sourceOptions)?.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}</select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>说明</label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md resize-none"} rows={"4"} maxLength={"200"} placeholder={"请输入积分调整说明"} />
<div className={"text-xs text-gray-400 text-right"}>{formData.value?.description.length}
/200</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit} disabled={submitting.value}>{submitting.value ? '提交中...' : '确认调整'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
