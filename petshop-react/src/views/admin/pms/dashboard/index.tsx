import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  LayoutDashboard,
  Calendar,
  Briefcase,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  DollarSign,
  Users,
  GraduationCap,
  ClipboardList,
} from 'lucide-react'
import { getPmsDashboardData } from '@/api/pms/dashboard'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const quickActions = [
  { label: '服务审核', path: '/pms/service/audit' },
  { label: '服务分类', path: '/pms/service/category' },
  { label: '服务标准', path: '/pms/service/standard' },
  { label: '价格指南', path: '/pms/service/price-guide' },
  { label: '预约总览', path: '/pms/appointment/overview' },
  { label: '预约监控', path: '/pms/appointment/monitor' },
  { label: '异常处理', path: '/pms/appointment/exception' },
  { label: '资源排班', path: '/pms/appointment/resource' },
  { label: '运营项目', path: '/pms/project/list' },
  { label: '项目监控', path: '/pms/project/monitor' },
  { label: '质量异常', path: '/pms/quality/exception' },
  { label: '质量培训', path: '/pms/quality/training' },
]

const moduleCards = [
  { title: '服务项目管理', desc: '服务审核、分类、标准与价格指南', path: '/pms/service/audit', icon: ShieldCheck },
  { title: '预约管理', desc: '预约总览、实时监控、异常与资源排班', path: '/pms/appointment/overview', icon: Calendar },
  { title: '运营项目管理', desc: '项目计划、任务跟踪与效果统计', path: '/pms/project/list', icon: Briefcase },
  { title: '质量管理', desc: '评价汇总、质量评分、异常与培训', path: '/pms/quality/review-summary', icon: ClipboardList },
]

export default function PmsDashboardPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<any>({})

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getPmsDashboardData()
      setStats(res?.stats ?? res ?? {})
    } catch (error) {
      toast.error('加载 PMS 首页数据失败')
      console.error('Error loading PMS dashboard:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const service = stats.serviceItemStats || {}
  const appointment = stats.appointmentStats || {}
  const merchant = stats.merchantStats || {}
  const quality = stats.qualityStats || {}
  const revenue = stats.revenueStats || {}
  const training = stats.trainingStats || {}

  const todos = [
    { label: '待审核服务项目', count: Number(service.pendingAuditItems || 0), path: '/pms/service/audit' },
    { label: '待确认预约', count: Number(appointment.pendingAppointments || 0), path: '/pms/appointment/overview' },
    { label: '待处理预约异常', count: Number(appointment.exceptionAppointments || 0), path: '/pms/appointment/exception' },
    { label: '待处理违规记录', count: Number(quality.violationRecords || 0), path: '/pms/service/violation' },
    { label: '待处理改进建议', count: Number(quality.pendingSuggestions || 0), path: '/pms/service/suggestion' },
    { label: '待审核商家', count: Number(merchant.pendingAuditMerchants || 0), path: '/pms/service/audit' },
  ]

  const mainCards = [
    {
      title: '服务项目',
      icon: ShieldCheck,
      color: 'text-blue-600 bg-blue-50',
      items: [
        { label: '服务总数', value: service.totalServiceItems ?? 0 },
        { label: '启用中', value: service.activeServiceItems ?? 0 },
        { label: '待审核', value: service.pendingAuditItems ?? 0 },
        { label: '本月新增', value: service.newItemsThisMonth ?? 0 },
      ],
    },
    {
      title: '预约管理',
      icon: Calendar,
      color: 'text-green-600 bg-green-50',
      items: [
        { label: '预约总数', value: appointment.totalAppointments ?? 0 },
        { label: '今日预约', value: appointment.todayAppointments ?? 0 },
        { label: '完成率', value: `${Number(appointment.completionRate ?? 0).toFixed(1)}%` },
        { label: '满意度', value: `${Number(appointment.satisfactionRate ?? 0).toFixed(1)}%` },
      ],
    },
    {
      title: '商家与运营',
      icon: Users,
      color: 'text-purple-600 bg-purple-50',
      items: [
        { label: '商家总数', value: merchant.totalMerchants ?? 0 },
        { label: '活跃商家', value: merchant.activeMerchants ?? 0 },
        { label: '待审核商家', value: merchant.pendingAuditMerchants ?? 0 },
        { label: '本月新增', value: merchant.newMerchantsThisMonth ?? 0 },
      ],
    },
    {
      title: '质量与培训',
      icon: GraduationCap,
      color: 'text-orange-600 bg-orange-50',
      items: [
        { label: '质量检查', value: quality.totalQualityChecks ?? 0 },
        { label: '合格率', value: `${Number(quality.passRate ?? 0).toFixed(1)}%` },
        { label: '培训总数', value: training.totalTrainings ?? 0 },
        { label: '进行中培训', value: training.ongoingTrainings ?? 0 },
      ],
    },
  ]

  return (
    <div className="pms-dashboard space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <LayoutDashboard className="h-6 w-6" /> PMS 管理首页
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">服务项目、预约、运营项目与质量管理全局概览</p>
        </div>
        <Button onClick={loadData} disabled={loading}>
          {loading ? '加载中...' : '刷新数据'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <div className="text-sm text-muted-foreground">今日预约</div>
              <div className="text-2xl font-bold">{appointment.todayAppointments ?? 0}</div>
              <div className="text-xs text-muted-foreground">总预约 {appointment.totalAppointments ?? 0}</div>
            </div>
            <div className="rounded-full bg-green-50 p-3">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <div className="text-sm text-muted-foreground">总营收</div>
              <div className="text-2xl font-bold">¥{Number(revenue.totalRevenue ?? 0).toFixed(2)}</div>
              <div className="text-xs text-muted-foreground">
                本月 ¥{Number(revenue.monthRevenue ?? 0).toFixed(2)}
              </div>
            </div>
            <div className="rounded-full bg-blue-50 p-3">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <div className="text-sm text-muted-foreground">客单价</div>
              <div className="text-2xl font-bold">¥{Number(revenue.avgOrderValue ?? 0).toFixed(2)}</div>
              <div className="text-xs text-muted-foreground">
                环比 {Number(revenue.revenueGrowthRate ?? 0).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-full bg-purple-50 p-3">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <div className="text-sm text-muted-foreground">质量合格率</div>
              <div className="text-2xl font-bold">{Number(quality.passRate ?? 0).toFixed(1)}%</div>
              <div className="text-xs text-muted-foreground">异常 {quality.failedChecks ?? 0} 项</div>
            </div>
            <div className="rounded-full bg-orange-50 p-3">
              <ShieldCheck className="h-6 w-6 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        {mainCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base">{card.title}</CardTitle>
                <div className={`rounded-full p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {card.items.map((item) => (
                    <div key={item.label} className="rounded-md bg-muted/50 p-2">
                      <div className="text-xs text-muted-foreground">{item.label}</div>
                      <div className="text-lg font-semibold">{item.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-4 w-4" /> 待办事项
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {todos.map((todo) => (
                <button
                  key={todo.label}
                  className="flex items-center justify-between rounded-lg border p-3 text-left transition hover:bg-muted/50"
                  onClick={() => navigate(todo.path)}
                >
                  <div>
                    <div className="text-sm font-medium">{todo.label}</div>
                    <div className="text-xs text-muted-foreground">点击前往处理</div>
                  </div>
                  <span className={`text-xl font-bold ${todo.count > 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                    {todo.count}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">快捷入口</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {quickActions.map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className="justify-between"
                  onClick={() => navigate(action.path)}
                >
                  {action.label}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {moduleCards.map((card) => {
          const Icon = card.icon
          return (
            <Card
              key={card.title}
              className="cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md"
              onClick={() => navigate(card.path)}
            >
              <CardContent className="pt-6">
                <div className="mb-3 flex items-center gap-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="font-semibold">{card.title}</span>
                </div>
                <p className="text-sm text-muted-foreground">{card.desc}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
