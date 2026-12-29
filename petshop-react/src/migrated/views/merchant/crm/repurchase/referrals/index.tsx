// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/repurchase/referrals/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Gift } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getReferrals, sendReferralReward, type Referral } from '@/api/crm'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const referrals = ref<Referral[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const selectedReferral = ref<Referral | null>(null)
const queryParams = ref({ status: '', startDate: '', endDate: '' })
const pagination = ref({ page: 1, pageSize: 10, total: 0 })
const stats = ref({ total: 0, pending: 0, completed: 0, invalid: 0, totalReward: 0 })

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = { pending: { text: '待处理', variant: 'destructive' }, completed: { text: '已完成', variant: 'secondary' }, invalid: { text: '无效', variant: 'outline' } }
const rewardStatusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = { pending: { text: '待发放', variant: 'destructive' }, sent: { text: '已发放', variant: 'secondary' }, failed: { text: '发放失败', variant: 'destructive' } }

const fetchReferrals = async () => {
  loading.value = true
  try {
    const params: any = { page: pagination.value.page - 1, pageSize: pagination.value.pageSize, status: queryParams.value.status || undefined, startDate: queryParams.value.startDate || undefined, endDate: queryParams.value.endDate || undefined }
    const res = await getReferrals(params)
    referrals.value = res.data || []
    pagination.value.total = res.total || 0
    stats.value = { total: referrals.value.length, pending: referrals.value.filter(r => r.status === 'pending').length, completed: referrals.value.filter(r => r.status === 'completed').length, invalid: referrals.value.filter(r => r.status === 'invalid').length, totalReward: referrals.value.filter(r => r.status === 'completed').reduce((sum, r) => sum + (r.rewardAmount || 0), 0) }
  } catch { toast.error('获取推荐记录失败') } finally { loading.value = false }
}

const handleSearch = () => { pagination.value.page = 1; fetchReferrals() }
const handleReset = () => { queryParams.value = { status: '', startDate: '', endDate: '' }; pagination.value = { page: 1, pageSize: 10, total: 0 }; fetchReferrals() }
const handleSendReward = (row: Referral) => { selectedReferral.value = row; dialogVisible.value = true }
const handleConfirmReward = async () => { if (!selectedReferral.value) return; try { await sendReferralReward(selectedReferral.value.id); toast.success('奖励发放成功'); dialogVisible.value = false; fetchReferrals() } catch { toast.error('奖励发放失败') } }

onMounted(() => fetchReferrals())

    return { __jsx: () => (
<div className={"vs-nt3p0m referrals-page max-w-7xl mx-auto space-y-4"}><Card ><CardHeader ><h2 className={"text-xl font-semibold"}>推荐管理</h2></CardHeader></Card>
<div className={"grid grid-cols-5 gap-4"}><Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-2xl font-bold"}>{stats.value?.total}</div>
<div className={"text-sm text-muted-foreground mt-2"}>总推荐数</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-2xl font-bold text-yellow-500"}>{stats.value?.pending}</div>
<div className={"text-sm text-muted-foreground mt-2"}>待处理</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-2xl font-bold text-green-500"}>{stats.value?.completed}</div>
<div className={"text-sm text-muted-foreground mt-2"}>已完成</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-2xl font-bold text-muted-foreground"}>{stats.value?.invalid}</div>
<div className={"text-sm text-muted-foreground mt-2"}>无效推荐</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-2xl font-bold text-blue-500"}>¥
{stats.value?.totalReward.toFixed(2)}</div>
<div className={"text-sm text-muted-foreground mt-2"}>已发奖励</div></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4"}><select className={"h-10 rounded-md border px-3 text-sm w-28"}><option value={true}>全部状态</option>
<option value={"pending"}>待处理</option>
<option value={"completed"}>已完成</option>
<option value={"invalid"}>无效</option></select>
<input className={"h-10 rounded-md border px-3 text-sm"} type={"date"} />
<span className={"self-center text-muted-foreground"}>至</span>
<input className={"h-10 rounded-md border px-3 text-sm"} type={"date"} />
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
查询</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
重置</Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条</span>
<div className={"flex gap-2"}><select className={"rounded-md border px-2 py-1 text-sm"} onChange={fetchReferrals}><option value={10}>10条/页</option>
<option value={20}>20条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.page <= 1} onClick={(e) => { pagination.value.page --; fetchReferrals() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.page >= Math.ceil(pagination.value?.total / pagination.value?.pageSize)} onClick={(e) => { pagination.value.page ++; fetchReferrals() }}>下一页</Button></div></div></CardContent></Card>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; dialogVisible.value = false }}><div className={"bg-background rounded-lg shadow-lg max-w-sm w-full p-6 text-center"}><div className={"w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4"}><Gift className={"w-8 h-8"} /></div>
<h3 className={"text-lg font-semibold mb-2"}>确认发放奖励</h3>
<p className={"text-muted-foreground mb-6"}>向 
{selectedReferral.value?.referrerName}
 发放奖励 ¥
{(selectedReferral.value?.rewardAmount || 0).toFixed(2)}</p>
<div className={"flex justify-center gap-2"}><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmReward}><Gift className={"w-4 h-4 mr-2"} />
确认发放</Button></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
