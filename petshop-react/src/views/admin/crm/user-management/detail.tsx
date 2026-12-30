import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, User, ShoppingBag, Clock, TrendingUp, ChartLine, Eye } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getUserDetail,
  getUserPortrait,
  getConsumptionBehavior,
  getActivityStats,
  getUserBehaviors,
  getUserViolations,
  updateUserStatus,
} from '@/api/admin/crm'
import type {
  CRMUser,
  UserPortrait,
  ConsumptionBehavior,
  ActivityStats,
  UserBehavior,
  ViolationRecord,
} from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' },
    inactive: { variant: 'secondary', label: '不活跃' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' },
  }
  return map[level] || { variant: 'outline', label: '-' }
}

const getViolationLevelBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    warning: { variant: 'outline', label: '警告' },
    minor: { variant: 'secondary', label: '轻微' },
    serious: { variant: 'destructive', label: '严重' },
    critical: { variant: 'destructive', label: '危急' },
  }
  return map[level] || { variant: 'outline', label: level }
}

const getBehaviorTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    login: '登录',
    view: '浏览',
    order: '订单',
    appointment: '预约',
    review: '评价',
    favorite: '收藏',
    cart: '购物车',
  }
  return typeMap[type] || type
}

export default function UserDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const userId = Number(id)

  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<CRMUser | null>(null)
  const [portrait, setPortrait] = useState<UserPortrait | null>(null)
  const [consumption, setConsumption] = useState<ConsumptionBehavior | null>(null)
  const [activityStats, setActivityStats] = useState<ActivityStats | null>(null)
  const [behaviors, setBehaviors] = useState<UserBehavior[]>([])
  const [violations, setViolations] = useState<ViolationRecord[]>([])

  const [behaviorPage, setBehaviorPage] = useState(1)
  const [behaviorPageSize, setBehaviorPageSize] = useState(10)
  const [behaviorTotal, setBehaviorTotal] = useState(0)
  const [behaviorType, setBehaviorType] = useState('all')

  const consumptionChartRef = useRef<HTMLDivElement | null>(null)
  const activityChartRef = useRef<HTMLDivElement | null>(null)
  const categoryChartRef = useRef<HTMLDivElement | null>(null)
  const chartInstances = useRef<echarts.ECharts[]>([])
  const resizeHandlerRef = useRef<(() => void) | null>(null)

  const loadBehaviors = useCallback(async () => {
    if (!userId) return
    try {
      const response: any = await getUserBehaviors(userId, {
        page: behaviorPage,
        pageSize: behaviorPageSize,
        type: behaviorType === 'all' ? undefined : behaviorType,
      })
      setBehaviors(Array.isArray(response) ? response : response?.data ?? [])
      setBehaviorTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载行为记录失败')
    }
  }, [userId, behaviorPage, behaviorPageSize, behaviorType])

  const loadUserData = useCallback(async () => {
    if (!userId) {
      toast.error('用户 ID 无效')
      return
    }
    setLoading(true)
    try {
      const [userRes, portraitRes, consumptionRes, activityRes, violationsRes] = await Promise.all([
        getUserDetail(userId),
        getUserPortrait(userId),
        getConsumptionBehavior(userId),
        getActivityStats(userId),
        getUserViolations(userId),
      ])
      setUser(userRes as any)
      setPortrait(portraitRes as any)
      setConsumption(consumptionRes as any)
      setActivityStats(activityRes as any)
      const list: any = violationsRes
      setViolations(Array.isArray(list) ? list : list?.data ?? [])
    } catch (error) {
      toast.error('加载用户数据失败')
      console.error('Error loading user data:', error)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadUserData()
  }, [loadUserData])

  useEffect(() => {
    loadBehaviors()
  }, [loadBehaviors])

  useEffect(() => {
    chartInstances.current.forEach((chart) => chart.dispose())
    chartInstances.current = []
    if (resizeHandlerRef.current) {
      window.removeEventListener('resize', resizeHandlerRef.current)
      resizeHandlerRef.current = null
    }

    if (consumption && consumptionChartRef.current && categoryChartRef.current) {
      const consumptionChart = echarts.init(consumptionChartRef.current)
      const consumptionOption: EChartsOption = {
        title: { text: '消费趋势', left: 'center' },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { data: ['消费金额', '订单数'], bottom: 10 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', data: consumption.consumptionTrend?.map((item) => item.date) || [] },
        yAxis: [
          { type: 'value', name: '金额 (元)', position: 'left' },
          { type: 'value', name: '订单数', position: 'right' },
        ],
        series: [
          {
            name: '消费金额',
            type: 'bar',
            data: consumption.consumptionTrend?.map((item) => item.amount) || [],
            itemStyle: { color: '#409EFF' },
          },
          {
            name: '订单数',
            type: 'line',
            yAxisIndex: 1,
            data: consumption.consumptionTrend?.map((item) => item.orderCount) || [],
            itemStyle: { color: '#67C23A' },
          },
        ],
      }
      consumptionChart.setOption(consumptionOption)

      const categoryChart = echarts.init(categoryChartRef.current)
      const categoryOption: EChartsOption = {
        title: { text: '消费类别偏好', left: 'center' },
        tooltip: { trigger: 'item', formatter: '{b}: {c}元 ({d}%)' },
        legend: { orient: 'vertical', left: 'left', top: 'middle' },
        series: [
          {
            name: '消费金额',
            type: 'pie',
            radius: '60%',
            data:
              consumption.categoryPreference?.map((item) => ({
                name: item.category,
                value: item.amount,
              })) || [],
          },
        ],
      }
      categoryChart.setOption(categoryOption)
      chartInstances.current.push(consumptionChart, categoryChart)
    }

    if (activityStats && activityChartRef.current) {
      const activityChart = echarts.init(activityChartRef.current)
      const activityOption: EChartsOption = {
        title: { text: '活跃度趋势', left: 'center' },
        tooltip: { trigger: 'axis' },
        legend: { data: ['登录次数', '行为次数'], bottom: 10 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', data: activityStats.activityTrend?.map((item) => item.date) || [] },
        yAxis: { type: 'value', name: '次数' },
        series: [
          {
            name: '登录次数',
            type: 'line',
            data: activityStats.activityTrend?.map((item) => item.logins) || [],
            itemStyle: { color: '#E6A23C' },
            areaStyle: { opacity: 0.3 },
          },
          {
            name: '行为次数',
            type: 'line',
            data: activityStats.activityTrend?.map((item) => item.actions) || [],
            itemStyle: { color: '#F56C6C' },
            areaStyle: { opacity: 0.3 },
          },
        ],
      }
      activityChart.setOption(activityOption)
      chartInstances.current.push(activityChart)
    }

    if (chartInstances.current.length > 0) {
      const handler = () => chartInstances.current.forEach((chart) => chart.resize())
      resizeHandlerRef.current = handler
      window.addEventListener('resize', handler)
    }

    return () => {
      chartInstances.current.forEach((chart) => chart.dispose())
      chartInstances.current = []
      if (resizeHandlerRef.current) {
        window.removeEventListener('resize', resizeHandlerRef.current)
        resizeHandlerRef.current = null
      }
    }
  }, [consumption, activityStats])

  const handleStatusChange = async () => {
    if (!user) return
    const newStatus = user.status === 'active' ? 'frozen' : 'active'
    const action = newStatus === 'frozen' ? '冻结' : '解封'
    try {
      await updateUserStatus(user.id, newStatus)
      toast.success(`${action}成功`)
      loadUserData()
    } catch (error) {
      toast.error(`${action}失败`)
    }
  }

  return (
    <div className="user-detail space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span className="cursor-pointer hover:text-foreground" onClick={() => navigate('/admin/crm/users')}>
          用户管理
        </span>
        <span>/</span>
        <span className="text-foreground">用户详情</span>
      </nav>

      <Card>
        <CardContent className="flex items-center gap-2 pt-6">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> 返回
          </Button>
          {user && (
            <Button variant={user.status === 'active' ? 'destructive' : 'default'} onClick={handleStatusChange}>
              {user.status === 'active' ? '冻结用户' : '解封用户'}
            </Button>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <div className="py-8 text-center text-muted-foreground">加载中...</div>
      ) : user ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" /> 用户基本信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">用户 ID</span>
                  <p className="font-medium">{user.id}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">用户名</span>
                  <p className="font-medium">{user.username}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">性别</span>
                  <p className="font-medium">
                    {user.gender === 'male' ? '男' : user.gender === 'female' ? '女' : '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">手机号</span>
                  <p className="font-medium">{user.phone || '-'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">邮箱</span>
                  <p className="font-medium">{user.email || '-'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">生日</span>
                  <p className="font-medium">{user.birthday || '-'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">状态</span>
                  <Badge variant={getStatusBadge(user.status).variant}>{getStatusBadge(user.status).label}</Badge>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">风险等级</span>
                  {user.riskLevel ? (
                    <Badge variant={getRiskBadge(user.riskLevel).variant}>{getRiskBadge(user.riskLevel).label}</Badge>
                  ) : (
                    <span>-</span>
                  )}
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">注册时间</span>
                  <p className="font-medium">{user.createTime}</p>
                </div>
              </div>
              {user.tags && user.tags.length > 0 && (
                <div className="mt-4 border-t pt-4">
                  <span className="mr-2 text-sm font-medium">用户标签：</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {user.tags.map((tag) => (
                      <Badge key={tag.id} style={{ backgroundColor: tag.color, color: '#fff' }}>
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {portrait && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChartLine className="h-5 w-5" /> 用户画像
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">总消费</span>
                    <p className="text-lg font-medium text-red-500">¥{(portrait.totalConsumption || 0).toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">订单数</span>
                    <p className="font-medium">{portrait.orderCount || 0} 单</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">平均客单价</span>
                    <p className="font-medium">¥{(portrait.avgOrderValue || 0).toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">访问频率</span>
                    <p className="font-medium">{portrait.visitFrequency || 0} 次/月</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">流失风险</span>
                    <Badge variant={getRiskBadge(portrait.churnRisk || '').variant}>
                      {getRiskBadge(portrait.churnRisk || '').label}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">年龄段</span>
                    <p className="font-medium">{portrait.ageRange || '-'}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">活跃时段</span>
                    <p className="font-medium">{portrait.activeTimeSlots?.join('、') || '-'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {consumption && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" /> 消费行为统计
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="rounded-lg bg-muted/50 p-4 text-center">
                    <p className="text-sm text-muted-foreground">总消费金额</p>
                    <p className="text-2xl font-bold text-primary">¥{(consumption.totalConsumption || 0).toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-4 text-center">
                    <p className="text-sm text-muted-foreground">本月消费</p>
                    <p className="text-2xl font-bold text-primary">¥{(consumption.monthConsumption || 0).toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-4 text-center">
                    <p className="text-sm text-muted-foreground">本周消费</p>
                    <p className="text-2xl font-bold text-primary">¥{(consumption.weekConsumption || 0).toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-4 text-center">
                    <p className="text-sm text-muted-foreground">平均订单</p>
                    <p className="text-2xl font-bold text-primary">¥{(consumption.avgOrderValue || 0).toFixed(2)}</p>
                  </div>
                </div>
                <div ref={consumptionChartRef} className="h-[300px]"></div>
              </CardContent>
            </Card>
          )}

          {consumption && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" /> 消费类别偏好
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={categoryChartRef} className="h-[300px]"></div>
              </CardContent>
            </Card>
          )}

          {activityStats && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" /> 活跃度统计
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { label: '总登录次数', value: activityStats.totalLogins },
                    { label: '本月登录', value: activityStats.monthLogins },
                    { label: '本周登录', value: activityStats.weekLogins },
                    { label: '活跃天数', value: activityStats.activeDays },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg bg-muted/50 p-4 text-center">
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className="text-2xl font-bold">{item.value || 0}</p>
                    </div>
                  ))}
                </div>
                <div ref={activityChartRef} className="h-[300px]"></div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ChartLine className="h-5 w-5" /> 用户行为记录
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 w-48">
                <Select
                  value={behaviorType}
                  onValueChange={(v) => {
                    setBehaviorType(v)
                    setBehaviorPage(1)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="全部类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    {['login', 'view', 'order', 'appointment', 'review', 'favorite', 'cart'].map((t) => (
                      <SelectItem key={t} value={t}>
                        {getBehaviorTypeLabel(t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">行为类型</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">行为描述</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">目标对象</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">IP 地址</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">设备</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {behaviors.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      behaviors.map((behavior) => (
                        <tr key={behavior.id} className="hover:bg-muted/50">
                          <td className="px-4 py-3">
                            <Badge variant="outline">{getBehaviorTypeLabel(behavior.type)}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{behavior.action}</td>
                          <td className="px-4 py-3 text-sm">{behavior.targetName || '-'}</td>
                          <td className="px-4 py-3 text-sm">{behavior.ipAddress || '-'}</td>
                          <td className="px-4 py-3 text-sm">{behavior.device || '-'}</td>
                          <td className="px-4 py-3 text-sm">{behavior.createTime}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-4">
                <DataPagination
                  currentPage={behaviorPage}
                  pageSize={behaviorPageSize}
                  total={behaviorTotal}
                  onPageChange={setBehaviorPage}
                  onSizeChange={(size) => {
                    setBehaviorPageSize(size)
                    setBehaviorPage(1)
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {violations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" /> 违规记录 ({violations.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium">违规类型</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">处罚</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {violations.map((violation) => (
                        <tr key={violation.id} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm">{violation.type}</td>
                          <td className="px-4 py-3 text-sm">{violation.description}</td>
                          <td className="px-4 py-3">
                            <Badge variant={getViolationLevelBadge(violation.level).variant}>
                              {getViolationLevelBadge(violation.level).label}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={violation.status === 'processed' ? 'default' : 'secondary'}>
                              {violation.status === 'pending' ? '待处理' : violation.status === 'processed' ? '已处理' : '已申诉'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{violation.penalty || '-'}</td>
                          <td className="px-4 py-3 text-sm">{violation.createTime}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : null}
    </div>
  )
}
