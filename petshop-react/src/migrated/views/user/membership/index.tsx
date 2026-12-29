// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/membership/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getMembershipLevels, type MembershipLevel } from '@/api/medical'
import { Star, Ticket, Percent, Calendar, Gem, ArrowUpRight } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UserMembership {
  levelId: number
  levelName: string
  discount: number
  startDate: string
  endDate: string
  points: number
  status: 'active' | 'expired'
}

const loading = ref(false)
const membershipLevels = ref<MembershipLevel[]>([])
const activeTab = ref('my-membership')

const userMembership = ref<UserMembership | null>({
  levelId: 2,
  levelName: '黄金会员',
  discount: 0.88,
  startDate: '2025-01-01',
  endDate: '2026-12-31',
  points: 2580,
  status: 'active'
})

const purchaseDialogVisible = ref(false)
const selectedLevel = ref<MembershipLevel | null>(null)

const benefits = [
  { icon: Percent, title: '会员折扣', description: '享受专属折扣优惠' },
  { icon: Ticket, title: '积分加倍', description: '消费积分翻倍累计' },
  { icon: Star, title: '优先服务', description: '预约服务优先安排' },
  { icon: Calendar, title: '生日礼包', description: '会员生日专属礼包' },
  { icon: Gem, title: '专属客服', description: 'VIP 专属客服支持' },
  { icon: ArrowUpRight, title: '免费升级', description: '优先体验新服务' }
]

const sortedLevels = computed(() => {
  return [...membershipLevels.value].sort((a, b) => b.discount - a.discount)
})

const daysUntilExpiry = computed(() => {
  if (!userMembership.value || userMembership.value.status === 'expired') return 0
  const endDate = new Date(userMembership.value.endDate)
  const now = new Date()
  const diff = endDate.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
})

const progressToNextLevel = computed(() => {
  if (!userMembership.value) return 0
  const currentLevel = membershipLevels.value.find(l => l.id === userMembership.value?.levelId)
  const nextLevel = membershipLevels.value.find(l => l.minPoints > (currentLevel?.minPoints || 0))
  if (!nextLevel) return 100
  const progress = ((userMembership.value.points - (currentLevel?.minPoints || 0)) / (nextLevel.minPoints - (currentLevel?.minPoints || 0))) * 100
  return Math.min(100, Math.max(0, progress))
})

const fetchMembershipLevels = async () => {
  loading.value = true
  try {
    const res = await getMembershipLevels()
    membershipLevels.value = res || []
  } catch {
    toast.error('获取会员等级失败')
  } finally {
    loading.value = false
  }
}

const handlePurchase = (level: MembershipLevel) => {
  selectedLevel.value = level
  purchaseDialogVisible.value = true
}

const handleUpgrade = () => {
  if (!userMembership.value) return
  const currentLevel = membershipLevels.value.find(l => l.id === userMembership.value?.levelId)
  const nextLevel = membershipLevels.value.find(l => l.minPoints > (currentLevel?.minPoints || 0))
  if (nextLevel) {
    handlePurchase(nextLevel)
  } else {
    toast.info('您已是最高等级会员')
  }
}

const confirmPurchase = async () => {
  if (!selectedLevel.value) return

  try {
    if (confirm(`确认购买${selectedLevel.value.name}？价格：¥${selectedLevel.value.name === '白银会员' ? '99' : selectedLevel.value.name === '黄金会员' ? '199' : '399'}`)) {
      toast.success('购买成功')
      purchaseDialogVisible.value = false
      selectedLevel.value = null
    }
  } catch (err: any) {
    if (err !== 'cancel') {
      toast.error('购买失败')
    }
  }
}

const getLevelIcon = (index: number) => {
  const icons = ['Bronze', 'Silver', 'Gold', 'Diamond']
  return icons[index] || 'Star'
}

const getLevelColor = (index: number) => {
  const colors = ['#CD7F32', '#C0C0C0', '#FFD700', '#b9f2ff']
  return colors[index] || '#999999'
}

const getPrice = (level: MembershipLevel) => {
  if (level.name === '白银会员') return '99'
  if (level.name === '黄金会员') return '199'
  return '399'
}

onMounted(() => {
  fetchMembershipLevels()
})

    return { __jsx: () => (
<div className={"vs-ib6hoz min-h-screen bg-gray-50 px-4 py-8"}><div className={"text-center mb-8 pt-4"}><h1 className={"text-3xl font-bold text-gray-900 mb-3"}>会员中心</h1>
<p className={"text-gray-600"}>尊享会员服务，享受更多优惠</p></div>
<div className={"max-w-7xl mx-auto"}><Tabs className={"space-y-6"}><div className={"bg-white rounded-lg p-2 inline-flex"}><TabsList ><TabsTrigger value={"my-membership"}>我的会员</TabsTrigger>
<TabsTrigger value={"levels"}>会员等级</TabsTrigger>
<TabsTrigger value={"history"}>会员历史</TabsTrigger></TabsList></div>
<div className={"flex justify-center py-20"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>
null
<TabsContent value={"levels"}><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"}>{(sortedLevels.value)?.map((level, index) => (<Card key={level.id} className={cn("overflow-hidden hover:shadow-xl transition-all hover:-translate-y-2", { 'ring-2 ring-green-500': userMembership.value?.levelId === level.id })}><div className={"text-center p-6 text-white"} style={[{ backgroundColor: getLevelColor(index) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"mb-3"}><DynamicComponent className={"w-10 h-10 inline-block"} is={getLevelIcon(index)} /></div>
<h3 className={"text-xl font-bold"}>{level.name}</h3>
<div className={"text-3xl font-bold mt-2"}>{level.discount * 100}
折</div></div>
<CardContent className={"p-6 space-y-4"}><div className={"flex justify-between"}><span className={"text-gray-500"}>所需积分</span>
<span className={"text-xl font-bold text-green-500"}>{level.minPoints}</span></div>
<p className={"text-sm text-gray-600 leading-relaxed"}>{level.description || '暂无描述'}</p>
<div className={"border-t pt-4"}><div className={"font-medium text-gray-900 mb-3"}>包含权益</div>
<ul className={"space-y-2"}>{(level.benefits)?.map((benefit, i) => (<li className={"flex items-center gap-2 text-sm text-gray-600"} key={i}><Star className={"w-4 h-4 text-green-500"} />
 
{benefit}</li>))}</ul></div>
<Button block={true} onClick={(e) => { handlePurchase(level) }}>{userMembership.value && level.minPoints > userMembership.value?.points ? '购买' : '升级'}</Button>
null</CardContent></Card>))}</div></TabsContent>
<TabsContent value={"history"}><Card ><CardContent className={"p-6"}><Table ><TableHeader ><TableRow ><TableHead >会员等级</TableHead>
<TableHead >开始日期</TableHead>
<TableHead >结束日期</TableHead>
<TableHead >折扣率</TableHead>
<TableHead >积分</TableHead>
<TableHead >状态</TableHead></TableRow></TableHeader>
<TableBody ><TableRow ><TableCell >{userMembership.value?.levelName}</TableCell>
<TableCell >{userMembership.value?.startDate}</TableCell>
<TableCell >{userMembership.value?.endDate}</TableCell>
<TableCell >{userMembership.value?.discount * 100}
%</TableCell>
<TableCell >{userMembership.value?.points}</TableCell>
<TableCell ><Badge variant={userMembership.value?.status === 'active' ? 'success' : 'secondary'}>{userMembership.value?.status === 'active' ? '生效中' : '已过期'}</Badge></TableCell></TableRow></TableBody></Table>
null</CardContent></Card></TabsContent></Tabs></div>
<Dialog ><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >购买会员</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"text-center"}><DynamicComponent className={"w-12 h-12 inline-block"} is={getLevelIcon(2)} color={getLevelColor(2)} />
<h3 className={"text-xl font-bold text-gray-900 mt-2"}>{selectedLevel.value?.name}</h3></div>
<div className={"text-center"}><span className={"text-sm text-gray-500 block mb-2"}>价格</span>
<span className={"text-4xl font-bold text-red-500"}>¥
{getPrice(selectedLevel.value)}</span></div>
<div className={"border-t pt-4"}><div className={"font-medium text-gray-900 mb-3"}>会员权益</div>
<ul className={"space-y-2"}>{(selectedLevel.value?.benefits)?.map((benefit, i) => (<li className={"flex items-center gap-2 text-sm text-gray-600"} key={i}><Star className={"w-4 h-4 text-green-500"} />
 
{benefit}</li>))}</ul></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { purchaseDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmPurchase}>确定购买</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
