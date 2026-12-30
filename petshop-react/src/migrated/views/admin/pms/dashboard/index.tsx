// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import {
  BarChart3,
  Calendar,
  Settings,
  ClipboardCheck,
  TrendingUp,
  Star,
  AlertTriangle,
  ChevronRight,
  Wrench,
  Gauge,
  FileText,
  Users,
  DollarSign
} from '@/migration/compat/icons'
import { getPmsDashboardData } from '@/api/pms/dashboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
// 统计数据
const dashboardData = ref({
  serviceStats: {
    totalServices: 0,
    pendingAudits: 0,
    activeServices: 0
  },
  appointmentStats: {
    totalToday: 0,
    pendingConfirm: 0,
    exceptions: 0
  },
  projectStats: {
    totalProjects: 0,
    ongoingProjects: 0,
    completedThisMonth: 0
  },
  qualityStats: {
    avgRating: 0,
    totalReviews: 0,
    complaints: 0
  }
})

// 待处理事项
const todoItems = ref([
  { id: 1, title: '待审核服务', count: 5, type: 'service-audit', path: '/pms/service/audit' },
  { id: 2, title: '待处理异常', count: 3, type: 'appointment-exception', path: '/pms/appointment/exception' },
  { id: 3, title: '待处理违规', count: 2, type: 'violation', path: '/pms/service/violation' },
  { id: 4, title: '待处理建议', count: 8, type: 'suggestion', path: '/pms/service/suggestion' }
])

// 快捷操作
const quickActions = ref([
  { icon: Settings, label: '服务审核', path: '/pms/service/audit', color: 'text-blue-500' },
  { icon: Calendar, label: '预约监控', path: '/pms/appointment/monitor', color: 'text-green-500' },
  { icon: Wrench, label: '项目管理', path: '/pms/project/list', color: 'text-amber-500' },
  { icon: Gauge, label: '质量评分', path: '/pms/quality/score', color: 'text-red-500' },
  { icon: TrendingUp, label: '效果统计', path: '/pms/project/statistics', color: 'text-gray-500' },
  { icon: Star, label: '评价汇总', path: '/pms/quality/review-summary', color: 'text-orange-500' }
])

// 模块导航链接
const serviceModuleLinks = [
  { label: '服务审核', path: '/pms/service/audit' },
  { label: '分类管理', path: '/pms/service/category' },
  { label: '服务标准', path: '/pms/service/standard' },
  { label: '定价指导', path: '/pms/service/price-guide' },
  { label: '质量监控', path: '/pms/service/quality-monitor' },
  { label: '违规处理', path: '/pms/service/violation' },
  { label: '优化建议', path: '/pms/service/suggestion' }
]

const appointmentModuleLinks = [
  { label: '预约概览', path: '/pms/appointment/overview' },
  { label: '预约监控', path: '/pms/appointment/monitor' },
  { label: '异常处理', path: '/pms/appointment/exception' },
  { label: '资源统筹', path: '/pms/appointment/resource' }
]

const projectModuleLinks = [
  { label: '项目列表', path: '/pms/project/list' },
  { label: '项目创建', path: '/pms/project/edit' },
  { label: '项目监控', path: '/pms/project/monitor' },
  { label: '效果统计', path: '/pms/project/statistics' }
]

const qualityModuleLinks = [
  { label: '评价汇总', path: '/pms/quality/review-summary' },
  { label: '质量评分', path: '/pms/quality/score' },
  { label: '质量异常', path: '/pms/quality/exception' },
  { label: '标准优化', path: '/pms/quality/standard-optimize' },
  { label: '培训管理', path: '/pms/quality/training' }
]

// 加载数据
const loadDashboardData = async () => {
  try {
    const res = await getPmsDashboardData()
    if (res.code === 200 && res.data) {
      dashboardData.value = res.data
    }
  } catch (error) {
    console.error('加载 PMS 首页数据失败:', error)
    toast.error('加载 PMS 首页数据失败')
  }
}

// 导航到指定路径
const navigateTo = (path: string) => {
  // 这里使用 window.location 或 vue-router，根据实际项目配置
  window.location.href = `#${path}`
}

onMounted(() => {
  loadDashboardData()
})

    return { __jsx: () => (
<div className={"vs-oy2fgy pms-dashboard min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6"}><div className={"page-header mb-6"}><h2 className={"text-3xl font-bold text-gray-900 mb-2"}>PMS 管理平台</h2>
<p className={"text-gray-600"}>平台管理系统 - 统一管控服务项目、预约、运营项目和服务质量</p></div>
<div className={"stats-row grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5"}><Card className={"stat-card service-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300"}><CardContent className={"p-5 flex items-center gap-5"}><div className={"stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><BarChart3 size={40} /></div>
<div className={"stat-content flex-1"}><div className={"stat-title text-sm text-gray-500 mb-2"}>服务项目</div>
<div className={"stat-value text-3xl font-bold text-gray-900 mb-2"}>{dashboardData.value?.serviceStats.totalServices}</div>
<div className={"stat-detail flex gap-4 text-xs text-gray-500"}><span >待审核：
{dashboardData.value?.serviceStats.pendingAudits}</span>
<span >已上架：
{dashboardData.value?.serviceStats.activeServices}</span></div></div></CardContent></Card>
<Card className={"stat-card appointment-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300"}><CardContent className={"p-5 flex items-center gap-5"}><div className={"stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white shrink-0"}><Calendar size={40} /></div>
<div className={"stat-content flex-1"}><div className={"stat-title text-sm text-gray-500 mb-2"}>预约管理</div>
<div className={"stat-value text-3xl font-bold text-gray-900 mb-2"}>{dashboardData.value?.appointmentStats.totalToday}</div>
<div className={"stat-detail flex gap-4 text-xs text-gray-500"}><span >待确认：
{dashboardData.value?.appointmentStats.pendingConfirm}</span>
<span >异常：
{dashboardData.value?.appointmentStats.exceptions}</span></div></div></CardContent></Card>
<Card className={"stat-card project-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300"}><CardContent className={"p-5 flex items-center gap-5"}><div className={"stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Wrench size={40} /></div>
<div className={"stat-content flex-1"}><div className={"stat-title text-sm text-gray-500 mb-2"}>运营项目</div>
<div className={"stat-value text-3xl font-bold text-gray-900 mb-2"}>{dashboardData.value?.projectStats.totalProjects}</div>
<div className={"stat-detail flex gap-4 text-xs text-gray-500"}><span >进行中：
{dashboardData.value?.projectStats.ongoingProjects}</span>
<span >本月完成：
{dashboardData.value?.projectStats.completedThisMonth}</span></div></div></CardContent></Card>
<Card className={"stat-card quality-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300"}><CardContent className={"p-5 flex items-center gap-5"}><div className={"stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><Gauge size={40} /></div>
<div className={"stat-content flex-1"}><div className={"stat-title text-sm text-gray-500 mb-2"}>服务质量</div>
<div className={"stat-value text-3xl font-bold text-gray-900 mb-2"}>{dashboardData.value?.qualityStats.avgRating}</div>
<div className={"stat-detail flex gap-4 text-xs text-gray-500"}><span >评价数：
{dashboardData.value?.qualityStats.totalReviews}</span>
<span >投诉：
{dashboardData.value?.qualityStats.complaints}</span></div></div></CardContent></Card></div>
<div className={"content-row grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5"}><Card className={"lg:col-span-2 shadow-md"}><CardHeader className={"border-b"}><CardTitle className={"flex items-center gap-2 text-lg"}><TrendingUp className={"text-blue-500"} size={20} />
 快捷操作 </CardTitle></CardHeader>
<CardContent className={"p-5"}><div className={"quick-actions grid grid-cols-3 gap-5"}>{(quickActions.value)?.map((action) => (<div className={"quick-action-item flex flex-col items-center p-5 rounded-lg bg-gray-100 cursor-pointer hover:bg-blue-50 hover:-translate-y-1 transition-all duration-300"} key={action.path} onClick={(e) => { navigateTo(action.path) }}><DynamicComponent is={action.icon} size={32} className={cn("", action.color)} />
<span className={"action-label mt-2 text-sm text-gray-700"}>{action.label}</span></div>))}</div></CardContent></Card>
<Card className={"shadow-md"}><CardHeader className={"border-b"}><CardTitle className={"flex items-center gap-2 text-lg"}><AlertTriangle className={"text-amber-500"} size={20} />
 待处理事项 </CardTitle></CardHeader>
<CardContent className={"p-5"}><div className={"space-y-3"}>{(todoItems.value)?.map((item) => (<div className={"todo-item cursor-pointer"} key={item.id} onClick={(e) => { navigateTo(item.path) }}><div className={"todo-content flex justify-between items-center p-3 rounded-md bg-gray-100 hover:bg-blue-50 transition-all duration-300"}><div className={"flex items-center gap-2"}>{item.count > 0 ? (<Badge className={"px-2 py-1"} variant={"destructive"}>{item.count}</Badge>) : null}
<span className={"text-sm text-gray-700"}>{item.title}</span></div>
<ChevronRight className={"text-gray-400"} size={16} /></div></div>))}</div></CardContent></Card></div>
<div className={"module-row grid grid-cols-1 md:grid-cols-2 gap-5"}><Card className={"module-card shadow-md hover:shadow-lg transition-shadow"}><CardHeader className={"border-b"}><CardTitle className={"flex items-center gap-2 text-lg"}><BarChart3 className={"text-blue-500"} size={20} />
 服务项目管控 </CardTitle></CardHeader>
<CardContent className={"p-5"}><div className={"module-links flex flex-wrap gap-2"}>{(serviceModuleLinks)?.map((link) => (<Button className={"hover:bg-blue-100"} key={link.path} variant={"secondary"} size={"sm"} onClick={(e) => { navigateTo(link.path) }}>{link.label}</Button>))}</div></CardContent></Card>
<Card className={"module-card shadow-md hover:shadow-lg transition-shadow"}><CardHeader className={"border-b"}><CardTitle className={"flex items-center gap-2 text-lg"}><Calendar className={"text-green-500"} size={20} />
 预约全局管理 </CardTitle></CardHeader>
<CardContent className={"p-5"}><div className={"module-links flex flex-wrap gap-2"}>{(appointmentModuleLinks)?.map((link) => (<Button className={"hover:bg-green-100"} key={link.path} variant={"secondary"} size={"sm"} onClick={(e) => { navigateTo(link.path) }}>{link.label}</Button>))}</div></CardContent></Card>
<Card className={"module-card shadow-md hover:shadow-lg transition-shadow"}><CardHeader className={"border-b"}><CardTitle className={"flex items-center gap-2 text-lg"}><Wrench className={"text-amber-500"} size={20} />
 运营项目管理 </CardTitle></CardHeader>
<CardContent className={"p-5"}><div className={"module-links flex flex-wrap gap-2"}>{(projectModuleLinks)?.map((link) => (<Button className={"hover:bg-amber-100"} key={link.path} variant={"secondary"} size={"sm"} onClick={(e) => { navigateTo(link.path) }}>{link.label}</Button>))}</div></CardContent></Card>
<Card className={"module-card shadow-md hover:shadow-lg transition-shadow"}><CardHeader className={"border-b"}><CardTitle className={"flex items-center gap-2 text-lg"}><Gauge className={"text-red-500"} size={20} />
 服务质量管控 </CardTitle></CardHeader>
<CardContent className={"p-5"}><div className={"module-links flex flex-wrap gap-2"}>{(qualityModuleLinks)?.map((link) => (<Button className={"hover:bg-red-100"} key={link.path} variant={"secondary"} size={"sm"} onClick={(e) => { navigateTo(link.path) }}>{link.label}</Button>))}</div></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}
