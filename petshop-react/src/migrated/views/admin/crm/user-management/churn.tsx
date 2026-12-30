// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/user-management/churn.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, Mail, Gift, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getChurnUsers,
  getChurnStats,
  sendRetentionMessage,
  createRetentionCoupon
} from '@/api/admin/crm'
import type { CRMUser, ChurnStats, UserListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Churn = ChurnPage
export default function ChurnPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const churnUsers = ref<CRMUser[]>([])
const churnStats = ref<ChurnStats | null>(null)
const selectedUsers = ref<CRMUser[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  churnRisk: '',
  lastActiveDays: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const messageDialogVisible = ref(false)
const couponDialogVisible = ref(false)
const messageForm = reactive({
  title: '',
  content: ''
})
const couponForm = reactive({
  name: '',
  discountType: 'fixed' as 'fixed' | 'percent',
  discountValue: 0,
  minAmount: 0,
  validDays: 30
})

const churnChartRef = ref<HTMLElement | null>(null)
let churnChart: echarts.ECharts | null = null

const churnRiskOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' }
]

const lastActiveOptions = [
  { label: '7天未活跃', value: '7' },
  { label: '14天未活跃', value: '14' },
  { label: '30天未活跃', value: '30' },
  { label: '60天未活跃', value: '60' },
  { label: '90天未活跃', value: '90' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadChurnUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.churnRisk = ''
  searchForm.lastActiveDays = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadChurnUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadChurnUsers()
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === churnUsers.value.length) {
    selectedIds.value = []
    selectedUsers.value = []
  } else {
    selectedIds.value = churnUsers.value.map(u => u.id)
    selectedUsers.value = [...churnUsers.value]
  }
}

const toggleSelect = (user: CRMUser) => {
  const index = selectedIds.value.indexOf(user.id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
    selectedUsers.value = selectedUsers.value.filter(u => u.id !== user.id)
  } else {
    selectedIds.value.push(user.id)
    selectedUsers.value.push(user)
  }
}

const loadChurnUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      churnRisk: searchForm.churnRisk || undefined
    }
    
    const response = await getChurnUsers(params)
    churnUsers.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载流失用户列表失败')
    console.error('Error loading churn users:', error)
  } finally {
    loading.value = false
  }
}

const loadChurnStats = async () => {
  try {
    churnStats.value = await getChurnStats()
    await nextTick()
    initChurnChart()
  } catch (error) {
    console.error('Error loading churn stats:', error)
  }
}

const initChurnChart = () => {
  if (!churnChartRef.value || !churnStats.value) return
  
  if (churnChart) {
    churnChart.dispose()
  }
  churnChart = echarts.init(churnChartRef.value)
  
  const option: EChartsOption = {
    title: {
      text: '流失用户趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增流失', '挽回用户', '累计流失'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: churnStats.value.churnTrend.map(item => item.date)
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '新增流失',
        type: 'bar',
        data: churnStats.value.churnTrend.map(item => item.newChurn),
        itemStyle: {
          color: '#F56C6C'
        }
      },
      {
        name: '挽回用户',
        type: 'bar',
        data: churnStats.value.churnTrend.map(item => item.retained),
        itemStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '累计流失',
        type: 'line',
        data: churnStats.value.churnTrend.map(item => item.totalChurn),
        itemStyle: {
          color: '#E6A23C'
        }
      }
    ]
  }
  
  churnChart.setOption(option)
  
    const __compatWindowListener1 = () => {
      churnChart?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

const handleOpenMessageDialog = () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要发送消息的用户')
    return
  }
  messageForm.title = ''
  messageForm.content = ''
  messageDialogVisible.value = true
}

const handleSendMessage = async () => {
  if (!messageForm.title.trim() || !messageForm.content.trim()) {
    toast.warning('请填写消息标题和内容')
    return
  }
  
  try {
    await sendRetentionMessage({
      userIds: selectedIds.value,
      title: messageForm.title,
      content: messageForm.content
    })
    toast.success('消息发送成功')
    messageDialogVisible.value = false
    selectedIds.value = []
    selectedUsers.value = []
  } catch (error) {
    toast.error('消息发送失败')
    console.error('Error sending message:', error)
  }
}

const handleOpenCouponDialog = () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要发放优惠券的用户')
    return
  }
  couponForm.name = ''
  couponForm.discountType = 'fixed'
  couponForm.discountValue = 0
  couponForm.minAmount = 0
  couponForm.validDays = 30
  couponDialogVisible.value = true
}

const handleSendCoupon = async () => {
  if (!couponForm.name.trim()) {
    toast.warning('请输入优惠券名称')
    return
  }
  if (couponForm.discountValue <= 0) {
    toast.warning('请输入有效的优惠金额/折扣')
    return
  }
  
  try {
    await createRetentionCoupon({
      userIds: selectedIds.value,
      name: couponForm.name,
      discountType: couponForm.discountType,
      discountValue: couponForm.discountValue,
      minAmount: couponForm.minAmount,
      validDays: couponForm.validDays
    })
    toast.success('优惠券发放成功')
    couponDialogVisible.value = false
    selectedIds.value = []
    selectedUsers.value = []
  } catch (error) {
    toast.error('优惠券发放失败')
    console.error('Error sending coupon:', error)
  }
}

const getChurnRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: level }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadChurnUsers()
  loadChurnStats()
})

onBeforeUnmount(() => {
  churnChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-t6001 churn-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>流失管理</span></nav>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-red-100"}><AlertTriangle className={"h-6 w-6 text-red-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{churnStats.value?.totalChurnUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>流失用户总数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-orange-100"}><AlertTriangle className={"h-6 w-6 text-orange-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{churnStats.value?.highRiskUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>高风险流失</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-yellow-100"}><AlertTriangle className={"h-6 w-6 text-yellow-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{churnStats.value?.mediumRiskUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>中风险流失</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-green-100"}><Eye className={"h-6 w-6 text-green-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{churnStats.value?.retainedUsers || 0}</p>
<p className={"text-sm text-muted-foreground"}>已挽回用户</p></div></div></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(churnChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"用户名/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >流失风险</Label>
<Select value={searchForm.churnRisk} onValueChange={(v) => { searchForm.churnRisk = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(churnRiskOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >未活跃时间</Label>
<Select value={searchForm.lastActiveDays} onValueChange={(v) => { searchForm.lastActiveDays = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(lastActiveOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center justify-between mb-4"}><div className={"flex items-center gap-4"}><span className={"text-sm text-muted-foreground"}>已选择 
{selectedUsers.value?.length}
 项</span>
<Button variant={"outline"} size={"sm"} onClick={handleOpenMessageDialog}><Mail className={"h-4 w-4 mr-2"} />
 发送关怀消息 </Button>
<Button variant={"outline"} size={"sm"} onClick={handleOpenCouponDialog}><Gift className={"h-4 w-4 mr-2"} />
 发放优惠券 </Button></div></div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"w-12 px-4 py-3 text-left"}><Checkbox checked={selectedIds.value?.length === churnUsers.value?.length && churnUsers.value?.length > 0} onCheckedChange={toggleSelectAll} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户名</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>手机号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>邮箱</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>流失风险</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>最后活跃</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>消费统计</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>注册时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 加载中... </td></tr>) : ((churnUsers.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null))}
{churnUsers.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null}
{(churnUsers.value)?.map((user) => (<tr className={"hover:bg-muted/50"} key={user.id}><td className={"px-4 py-3"}><Checkbox checked={selectedIds.value?.includes(user.id)} onCheckedChange={(e) => { toggleSelect(user) }} /></td>
<td className={"px-4 py-3 text-sm"}>{user.id}</td>
<td className={"px-4 py-3 text-sm"}>{user.username}</td>
<td className={"px-4 py-3 text-sm"}>{user.phone || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{user.email || '-'}</td>
<td className={"px-4 py-3"}><Badge variant={getChurnRiskBadge(user.churnRisk || 'low').variant}>{getChurnRiskBadge(user.churnRisk || 'low').label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{user.lastActiveTime || '-'}</td>
<td className={"px-4 py-3 text-sm"}><div >订单：
{user.orderCount || 0}</div>
<div >金额：¥
{(user.totalConsumption || 0).toFixed(2)}</div></td>
<td className={"px-4 py-3 text-sm"}>{user.createTime}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={messageDialogVisible.value} onOpenChange={(v) => { messageDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >发送关怀消息</DialogTitle>
<DialogDescription > 将向 
{selectedUsers.value?.length}
 位用户发送消息 </DialogDescription></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >消息标题</Label>
<Input value={messageForm.title ?? ''} onChange={(e) => { messageForm.title = e.target?.value ?? e }} placeholder={"请输入消息标题"} /></div>
<div className={"space-y-2"}><Label >消息内容</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md"} value={messageForm.content ?? ''} onChange={(e) => { messageForm.content = e.target.value }} placeholder={"请输入消息内容"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { messageDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSendMessage}>发送</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={couponDialogVisible.value} onOpenChange={(v) => { couponDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >发放优惠券</DialogTitle>
<DialogDescription > 将向 
{selectedUsers.value?.length}
 位用户发放优惠券 </DialogDescription></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >优惠券名称</Label>
<Input value={couponForm.name ?? ''} onChange={(e) => { couponForm.name = e.target?.value ?? e }} placeholder={"请输入优惠券名称"} /></div>
<div className={"space-y-2"}><Label >优惠类型</Label>
<Select value={couponForm.discountType} onValueChange={(v) => { couponForm.discountType = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"fixed"}>固定金额</SelectItem>
<SelectItem value={"percent"}>百分比折扣</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >{couponForm.discountType === 'fixed' ? '优惠金额 (元)' : '折扣比例 (%)'}</Label>
<Input value={couponForm.discountValue ?? ''} onChange={(e) => { couponForm.discountValue = e.target?.value ?? e }} type={"number"} placeholder={couponForm.discountType === 'fixed' ? '请输入优惠金额' : '请输入折扣比例'} /></div>
<div className={"space-y-2"}><Label >最低消费金额 (元)</Label>
<Input value={couponForm.minAmount ?? ''} onChange={(e) => { couponForm.minAmount = e.target?.value ?? e }} type={"number"} placeholder={"请输入最低消费金额"} /></div>
<div className={"space-y-2"}><Label >有效天数</Label>
<Input value={couponForm.validDays ?? ''} onChange={(e) => { couponForm.validDays = e.target?.value ?? e }} type={"number"} placeholder={"请输入有效天数"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { couponDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSendCoupon}>发放</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
