// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/user-management/detail.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from '@/migration/compat'
import { toast } from 'sonner'
import { ArrowLeft, User, ShoppingBag, Clock, TrendingUp, ChartLine, Eye } from '@/migration/compat/icons'
import { useRoute, useRouter } from '@/migration/compat/router'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getUserDetail,
  getUserPortrait,
  getConsumptionBehavior,
  getActivityStats,
  getUserBehaviors,
  getUserViolations
} from '@/api/admin/crm'
import type { CRMUser, UserPortrait, ConsumptionBehavior, ActivityStats, UserBehavior, ViolationRecord } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import { RouterLinkCompat } from '@/migration/compat/jsx'



export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const user = ref<CRMUser | null>(null)
const portrait = ref<UserPortrait | null>(null)
const consumption = ref<ConsumptionBehavior | null>(null)
const activityStats = ref<ActivityStats | null>(null)
const behaviors = ref<UserBehavior[]>([])
const violations = ref<ViolationRecord[]>([])

const consumptionChartRef = ref<HTMLElement | null>(null)
const activityChartRef = ref<HTMLElement | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)
let consumptionChart: echarts.ECharts | null = null
let activityChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null

const behaviorPagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0
})

const loadUserData = async () => {
  const userId = Number(route.params.id)
  if (!userId) {
    toast.error('用户 ID 无效')
    return
  }
  
  loading.value = true
  try {
    user.value = await getUserDetail(userId)
    portrait.value = await getUserPortrait(userId)
    consumption.value = await getConsumptionBehavior(userId)
    activityStats.value = await getActivityStats(userId)
    
    const behaviorResponse = await getUserBehaviors(userId, {
      page: behaviorPagination.current,
      pageSize: behaviorPagination.pageSize
    })
    behaviors.value = behaviorResponse.data
    behaviorPagination.total = behaviorResponse.total
    
    violations.value = await getUserViolations(userId)
    
    await nextTick()
    initCharts()
  } catch (error) {
    toast.error('加载用户数据失败')
    console.error('Error loading user data:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (!consumptionChartRef.value || !activityChartRef.value || !categoryChartRef.value) return
  
  if (consumptionChart) {
    consumptionChart.dispose()
  }
  consumptionChart = echarts.init(consumptionChartRef.value)
  
  const consumptionOption: EChartsOption = {
    title: {
      text: '消费趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['消费金额', '订单数'],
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
      data: consumption.value?.consumptionTrend.map(item => item.date) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '金额 (元)',
        position: 'left'
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '消费金额',
        type: 'bar',
        data: consumption.value?.consumptionTrend.map(item => item.amount) || [],
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: consumption.value?.consumptionTrend.map(item => item.orderCount) || [],
        itemStyle: {
          color: '#67C23A'
        }
      }
    ]
  }
  
  consumptionChart.setOption(consumptionOption)
  
  if (activityChart) {
    activityChart.dispose()
  }
  activityChart = echarts.init(activityChartRef.value)
  
  const activityOption: EChartsOption = {
    title: {
      text: '活跃度趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['登录次数', '行为次数'],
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
      data: activityStats.value?.activityTrend.map(item => item.date) || []
    },
    yAxis: {
      type: 'value',
      name: '次数'
    },
    series: [
      {
        name: '登录次数',
        type: 'line',
        data: activityStats.value?.activityTrend.map(item => item.logins) || [],
        itemStyle: {
          color: '#E6A23C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '行为次数',
        type: 'line',
        data: activityStats.value?.activityTrend.map(item => item.actions) || [],
        itemStyle: {
          color: '#F56C6C'
        },
        areaStyle: {
          opacity: 0.3
        }
      }
    ]
  }
  
  activityChart.setOption(activityOption)
  
  if (categoryChart) {
    categoryChart.dispose()
  }
  categoryChart = echarts.init(categoryChartRef.value)
  
  const categoryOption: EChartsOption = {
    title: {
      text: '消费类别偏好',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}元 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '消费金额',
        type: 'pie',
        radius: '60%',
        data: consumption.value?.categoryPreference.map(item => ({
          name: item.category,
          value: item.amount
        })) || [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  categoryChart.setOption(categoryOption)
  
    const __compatWindowListener1 = () => {
      consumptionChart?.resize()
      activityChart?.resize()
      categoryChart?.resize()
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

const handleBehaviorPageChange = async (page: number) => {
  const userId = Number(route.params.id)
  if (!userId) return
  
  try {
    const response = await getUserBehaviors(userId, {
      page,
      pageSize: behaviorPagination.pageSize
    })
    behaviors.value = response.data
    behaviorPagination.current = page
    behaviorPagination.total = response.total
  } catch (error) {
    toast.error('加载行为记录失败')
  }
}

const getBehaviorTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    login: '登录',
    view: '浏览',
    order: '订单',
    appointment: '预约',
    review: '评价',
    favorite: '收藏',
    cart: '购物车'
  }
  return typeMap[type] || type
}

const getViolationLevelBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    warning: { variant: 'outline', label: '警告' },
    minor: { variant: 'secondary', label: '轻微' },
    serious: { variant: 'destructive', label: '严重' },
    critical: { variant: 'destructive', label: '危急' }
  }
  return map[level] || { variant: 'outline', label: level }
}

const getViolationLevelLabel = (level: string) => {
  const levelMap: Record<string, string> = {
    warning: '警告',
    minor: '轻微',
    serious: '严重',
    critical: '危急'
  }
  return levelMap[level] || level
}

const handleBack = () => {
  router.back()
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' },
    inactive: { variant: 'secondary', label: '不活跃' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: '-' }
}

const getChurnRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: '-' }
}

const totalBehaviorPages = () => Math.ceil(behaviorPagination.total / behaviorPagination.pageSize)

onMounted(() => {
  loadUserData()
})

onBeforeUnmount(() => {
  consumptionChart?.dispose()
  activityChart?.dispose()
  categoryChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-q71wc4 user-detail space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={{ name: 'admin-crm-users' }}>用户管理</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>用户详情</span></nav>
<Card ><CardContent className={"pt-6"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></CardContent></Card>
{loading.value ? (<div className={"text-center py-8 text-muted-foreground"}> 加载中... </div>) : (<><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><User className={"h-5 w-5"} />
 用户基本信息 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>用户 ID</span>
<p className={"font-medium"}>{user.value?.id}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>用户名</span>
<p className={"font-medium"}>{user.value?.username}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>性别</span>
<p className={"font-medium"}>{user.value?.gender === 'male' ? '男' : user.value?.gender === 'female' ? '女' : '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>手机号</span>
<p className={"font-medium"}>{user.value?.phone || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>邮箱</span>
<p className={"font-medium"}>{user.value?.email || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>生日</span>
<p className={"font-medium"}>{user.value?.birthday || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>状态</span>
<Badge variant={getStatusBadge(user.value?.status).variant}>{getStatusBadge(user.value?.status).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>风险等级</span>
{user.value?.riskLevel ? (<Badge variant={getRiskBadge(user.value?.riskLevel).variant}>{getRiskBadge(user.value?.riskLevel).label}</Badge>) : (<span >-</span>)}
null</div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>注册时间</span>
<p className={"font-medium"}>{user.value?.createTime}</p></div></div>
{user.value?.tags && user.value?.tags.length > 0 ? (<div className={"mt-4 pt-4 border-t"}><span className={"text-sm font-medium mr-2"}>用户标签：</span>
<div className={"flex flex-wrap gap-2 mt-2"}>{(user.value?.tags)?.map((tag) => (<Badge key={tag.id} style={[{ backgroundColor: tag.color, color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag.name}</Badge>))}</div></div>) : null}</CardContent></Card>
{portrait.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ChartLine className={"h-5 w-5"} />
 用户画像 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 md:grid-cols-4 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>总消费</span>
<p className={"font-medium text-lg text-red-500"}>¥
{portrait.value?.totalConsumption.toFixed(2)}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>订单数</span>
<p className={"font-medium"}>{portrait.value?.orderCount}
 单</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>平均客单价</span>
<p className={"font-medium"}>¥
{portrait.value?.avgOrderValue.toFixed(2)}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>访问频率</span>
<p className={"font-medium"}>{portrait.value?.visitFrequency || 0}
 次/月</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>流失风险</span>
<Badge variant={getChurnRiskBadge(portrait.value?.churnRisk).variant}>{getChurnRiskBadge(portrait.value?.churnRisk).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>年龄段</span>
<p className={"font-medium"}>{portrait.value?.ageRange || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>活跃时段</span>
<p className={"font-medium"}>{portrait.value?.activeTimeSlots?.join('、') || '-'}</p></div></div></CardContent></Card>) : null}
{consumption.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ShoppingBag className={"h-5 w-5"} />
 消费行为统计 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"}><div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>总消费金额</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.totalConsumption.toFixed(2)}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本月消费</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.monthConsumption.toFixed(2)}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本周消费</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.weekConsumption.toFixed(2)}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>平均订单</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.avgOrderValue.toFixed(2)}</p></div></div>
<div className={"h-[300px]"} ref={__bindRef(consumptionChartRef)} /></CardContent></Card>) : null}
{consumption.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><TrendingUp className={"h-5 w-5"} />
 消费类别偏好 </CardTitle></CardHeader>
<CardContent ><div className={"h-[300px]"} ref={__bindRef(categoryChartRef)} /></CardContent></Card>) : null}
{activityStats.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Clock className={"h-5 w-5"} />
 活跃度统计 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"}><div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>总登录次数</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.totalLogins}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本月登录</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.monthLogins}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本周登录</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.weekLogins}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>活跃天数</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.activeDays}</p></div></div>
<div className={"h-[300px]"} ref={__bindRef(activityChartRef)} /></CardContent></Card>) : null}
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ChartLine className={"h-5 w-5"} />
 用户行为记录 </CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>行为类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>行为描述</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>目标对象</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>IP 地址</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>设备</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时间</th></tr></thead>
<tbody className={"divide-y"}>{(behaviors.value)?.map((behavior) => (<tr className={"hover:bg-muted/50"} key={behavior.id}><td className={"px-4 py-3"}><Badge variant={"outline"}>{getBehaviorTypeLabel(behavior.type)}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{behavior.action}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.targetName || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.ipAddress || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.device || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.createTime}</td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-end gap-2 mt-4"}><Button variant={"outline"} size={"icon"} disabled={behaviorPagination.current === 1} onClick={(e) => { handleBehaviorPageChange(behaviorPagination.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"text-sm"}>{behaviorPagination.current}
 / 
{totalBehaviorPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={behaviorPagination.current >= totalBehaviorPages()} onClick={(e) => { handleBehaviorPageChange(behaviorPagination.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button></div></CardContent></Card>
{violations.value && violations.value?.length > 0 ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Eye className={"h-5 w-5"} />
 违规记录 (
{violations.value?.length}
) </CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>违规类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>描述</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>处罚</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时间</th></tr></thead>
<tbody className={"divide-y"}>{(violations.value)?.map((violation) => (<tr className={"hover:bg-muted/50"} key={violation.id}><td className={"px-4 py-3 text-sm"}>{violation.type}</td>
<td className={"px-4 py-3 text-sm"}>{violation.description}</td>
<td className={"px-4 py-3"}><Badge variant={getViolationLevelBadge(violation.level).variant}>{getViolationLevelLabel(violation.level)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={violation.status === 'processed' ? 'default' : 'secondary'}>{violation.status === 'pending' ? '待处理' : violation.status === 'processed' ? '已处理' : '已申诉'}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{violation.penalty || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{violation.createTime}</td></tr>))}</tbody></table></div></CardContent></Card>) : null}</>)}
<><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><User className={"h-5 w-5"} />
 用户基本信息 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>用户 ID</span>
<p className={"font-medium"}>{user.value?.id}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>用户名</span>
<p className={"font-medium"}>{user.value?.username}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>性别</span>
<p className={"font-medium"}>{user.value?.gender === 'male' ? '男' : user.value?.gender === 'female' ? '女' : '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>手机号</span>
<p className={"font-medium"}>{user.value?.phone || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>邮箱</span>
<p className={"font-medium"}>{user.value?.email || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>生日</span>
<p className={"font-medium"}>{user.value?.birthday || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>状态</span>
<Badge variant={getStatusBadge(user.value?.status).variant}>{getStatusBadge(user.value?.status).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>风险等级</span>
{user.value?.riskLevel ? (<Badge variant={getRiskBadge(user.value?.riskLevel).variant}>{getRiskBadge(user.value?.riskLevel).label}</Badge>) : (<span >-</span>)}
null</div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>注册时间</span>
<p className={"font-medium"}>{user.value?.createTime}</p></div></div>
{user.value?.tags && user.value?.tags.length > 0 ? (<div className={"mt-4 pt-4 border-t"}><span className={"text-sm font-medium mr-2"}>用户标签：</span>
<div className={"flex flex-wrap gap-2 mt-2"}>{(user.value?.tags)?.map((tag) => (<Badge key={tag.id} style={[{ backgroundColor: tag.color, color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag.name}</Badge>))}</div></div>) : null}</CardContent></Card>
{portrait.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ChartLine className={"h-5 w-5"} />
 用户画像 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 md:grid-cols-4 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>总消费</span>
<p className={"font-medium text-lg text-red-500"}>¥
{portrait.value?.totalConsumption.toFixed(2)}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>订单数</span>
<p className={"font-medium"}>{portrait.value?.orderCount}
 单</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>平均客单价</span>
<p className={"font-medium"}>¥
{portrait.value?.avgOrderValue.toFixed(2)}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>访问频率</span>
<p className={"font-medium"}>{portrait.value?.visitFrequency || 0}
 次/月</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>流失风险</span>
<Badge variant={getChurnRiskBadge(portrait.value?.churnRisk).variant}>{getChurnRiskBadge(portrait.value?.churnRisk).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>年龄段</span>
<p className={"font-medium"}>{portrait.value?.ageRange || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>活跃时段</span>
<p className={"font-medium"}>{portrait.value?.activeTimeSlots?.join('、') || '-'}</p></div></div></CardContent></Card>) : null}
{consumption.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ShoppingBag className={"h-5 w-5"} />
 消费行为统计 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"}><div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>总消费金额</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.totalConsumption.toFixed(2)}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本月消费</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.monthConsumption.toFixed(2)}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本周消费</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.weekConsumption.toFixed(2)}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>平均订单</p>
<p className={"text-2xl font-bold text-primary"}>¥
{consumption.value?.avgOrderValue.toFixed(2)}</p></div></div>
<div className={"h-[300px]"} ref={__bindRef(consumptionChartRef)} /></CardContent></Card>) : null}
{consumption.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><TrendingUp className={"h-5 w-5"} />
 消费类别偏好 </CardTitle></CardHeader>
<CardContent ><div className={"h-[300px]"} ref={__bindRef(categoryChartRef)} /></CardContent></Card>) : null}
{activityStats.value ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Clock className={"h-5 w-5"} />
 活跃度统计 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"}><div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>总登录次数</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.totalLogins}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本月登录</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.monthLogins}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>本周登录</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.weekLogins}</p></div>
<div className={"text-center p-4 bg-muted/50 rounded-lg"}><p className={"text-sm text-muted-foreground"}>活跃天数</p>
<p className={"text-2xl font-bold"}>{activityStats.value?.activeDays}</p></div></div>
<div className={"h-[300px]"} ref={__bindRef(activityChartRef)} /></CardContent></Card>) : null}
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ChartLine className={"h-5 w-5"} />
 用户行为记录 </CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>行为类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>行为描述</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>目标对象</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>IP 地址</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>设备</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时间</th></tr></thead>
<tbody className={"divide-y"}>{(behaviors.value)?.map((behavior) => (<tr className={"hover:bg-muted/50"} key={behavior.id}><td className={"px-4 py-3"}><Badge variant={"outline"}>{getBehaviorTypeLabel(behavior.type)}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{behavior.action}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.targetName || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.ipAddress || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.device || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{behavior.createTime}</td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-end gap-2 mt-4"}><Button variant={"outline"} size={"icon"} disabled={behaviorPagination.current === 1} onClick={(e) => { handleBehaviorPageChange(behaviorPagination.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"text-sm"}>{behaviorPagination.current}
 / 
{totalBehaviorPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={behaviorPagination.current >= totalBehaviorPages()} onClick={(e) => { handleBehaviorPageChange(behaviorPagination.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button></div></CardContent></Card>
{violations.value && violations.value?.length > 0 ? (<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Eye className={"h-5 w-5"} />
 违规记录 (
{violations.value?.length}
) </CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>违规类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>描述</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>处罚</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时间</th></tr></thead>
<tbody className={"divide-y"}>{(violations.value)?.map((violation) => (<tr className={"hover:bg-muted/50"} key={violation.id}><td className={"px-4 py-3 text-sm"}>{violation.type}</td>
<td className={"px-4 py-3 text-sm"}>{violation.description}</td>
<td className={"px-4 py-3"}><Badge variant={getViolationLevelBadge(violation.level).variant}>{getViolationLevelLabel(violation.level)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={violation.status === 'processed' ? 'default' : 'secondary'}>{violation.status === 'pending' ? '待处理' : violation.status === 'processed' ? '已处理' : '已申诉'}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{violation.penalty || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{violation.createTime}</td></tr>))}</tbody></table></div></CardContent></Card>) : null}</></div>
    ) }
  })
  return __vm.__jsx()
}
