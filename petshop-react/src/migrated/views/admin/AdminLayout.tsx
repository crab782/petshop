// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/AdminLayout.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, watch, type Component } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import {
  Home,
  User,
  Store,
  Wrench,
  Calendar,
  Grid3x3,
  Star,
  Bell,
  Settings,
  List,
  Package,
  FileText,
  TrendingUp,
  BarChart3,
  FolderOpen,
  CheckCircle,
  Clock,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Headphones,
  LayoutDashboard,
  Users,
  Banknote,
  UserCircle,
  MessageCircle,
  Award,
  Menu,
  Settings2,
  ShieldCheck,
  Building2,
  Warehouse,
  Box,
  Truck,
  Snowflake,
  Files,
  Coins,
  Wallet,
  RotateCcw,
  AlertTriangle,
  Shield,
  Key,
  Lock,
  Image,
  Notebook,
  Archive,
  LineChart,
  CloudRain,
  ShoppingCart,
  Share2,
  Download,
  Link,
  Monitor
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { DropdownMenuContent } from '@/components/ui/dropdown-menu'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import { DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Avatar } from '@/components/ui/avatar'
import './AdminLayout.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const AdminLayout = AdminLayoutPage
export default function AdminLayoutPage() {
  const __vm = useCompatSetup(() => {
interface MenuItem {
  key: string
  icon: Component
  label: string
  children?: MenuItem[]
}

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)
const expandedMenus = ref<Set<string>>(new Set())

const menuItems: MenuItem[] = [
  { key: '/admin/dashboard', icon: Home, label: '后台首页' },
  { key: '/admin/users', icon: User, label: '用户管理' },
  { key: '/admin/merchants', icon: Store, label: '商家管理' },
  { key: '/admin/merchants/audit', icon: CheckCircle, label: '商家审核' },
  { key: '/admin/services', icon: Wrench, label: '服务管理' },
  {
    key: 'category',
    icon: List,
    label: '类目管理',
    children: [
      { key: '/admin/service-categories', icon: List, label: '服务类目管理' },
      { key: '/admin/product-categories', icon: Package, label: '商品类目管理' },
      { key: '/admin/category-access-rules', icon: CheckCircle, label: '准入规则管理' },
      { key: '/admin/service-templates', icon: FileText, label: '服务模板库' },
      { key: '/admin/category-logs', icon: FolderOpen, label: '操作日志' }
    ]
  },
  { key: '/admin/products', icon: Package, label: '商品管理' },
  { key: '/admin/adoption-pets', icon: Package, label: '领养宠物管理' },
  { key: '/admin/crm/users', icon: UserCircle, label: '用户管理' },
  { key: '/admin/crm/member-management', icon: Award, label: '会员管理' },
  { key: '/admin/crm/marketing/campaigns', icon: BarChart3, label: '营销管理' },
  { key: '/admin/crm/service/tickets', icon: Headphones, label: '客服工单' },
  { key: '/admin/crm/service/agents', icon: Users, label: '客服团队' },
  { key: '/admin/crm/service/performance', icon: LayoutDashboard, label: '客服绩效' },
  { key: '/admin/crm/reputation/reviews', icon: MessageCircle, label: '口碑管理' },
  { key: '/admin/reviews', icon: Star, label: '评价管理' },
  { key: '/admin/reviews/audit', icon: CheckCircle, label: '评价审核' },
  { key: '/admin/announcements', icon: Bell, label: '公告管理' },
  { key: '/admin/shop/audit', icon: CheckCircle, label: '店铺审核' },
  { key: '/admin/activities', icon: BarChart3, label: '活动管理' },
  { key: '/admin/tasks', icon: Clock, label: '任务管理' },
  {
    key: 'oa',
    icon: Building2,
    label: 'OA 管理',
    children: [
      { key: '/admin/oa/approval-process', icon: FileText, label: '审批流程' },
      { key: '/admin/oa/approval-todo', icon: CheckCircle, label: '我的待办' },
      { key: '/admin/oa/approval-done', icon: CheckCircle, label: '已办审批' },
      { key: '/admin/oa/document', icon: FileText, label: '公文管理' },
      { key: '/admin/oa/meeting-room', icon: Building2, label: '会议室管理' },
      { key: '/admin/oa/meeting', icon: Calendar, label: '会议管理' },
      { key: '/admin/oa/task', icon: Clock, label: '任务管理' },
      { key: '/admin/oa/my-tasks', icon: User, label: '我的任务' },
      {
        key: '/admin/oa/material',
        icon: FolderOpen,
        label: '资料管理',
        children: [
          { key: '/admin/oa/material', icon: FolderOpen, label: '资料列表' },
          { key: '/admin/oa/material-category', icon: List, label: '分类管理' }
        ]
      }
    ]
  },
  {
    key: 'pms',
    icon: Menu,
    label: 'PMS 管理',
    children: [
      { key: '/pms/dashboard', icon: LayoutDashboard, label: 'PMS 首页' },
      {
        key: 'pms-service',
        icon: Wrench,
        label: '服务项目管控',
        children: [
          { key: '/pms/service/audit', icon: CheckCircle, label: '服务审核' },
          { key: '/pms/service/category', icon: List, label: '分类管理' },
          { key: '/pms/service/standard', icon: FileText, label: '服务标准' },
          { key: '/pms/service/price-guide', icon: Banknote, label: '定价指导' },
          { key: '/pms/service/quality-monitor', icon: Monitor, label: '质量监控' },
          { key: '/pms/service/violation', icon: AlertTriangle, label: '违规处理' },
          { key: '/pms/service/suggestion', icon: MessageCircle, label: '优化建议' }
        ]
      },
      {
        key: 'pms-appointment',
        icon: Calendar,
        label: '预约全局管理',
        children: [
          { key: '/pms/appointment/overview', icon: TrendingUp, label: '预约数据汇总' },
          { key: '/pms/appointment/monitor', icon: Monitor, label: '预约监控' },
          { key: '/pms/appointment/exception', icon: AlertTriangle, label: '异常处理' },
          { key: '/pms/appointment/resource', icon: Grid3x3, label: '资源统筹' }
        ]
      },
      {
        key: 'pms-project',
        icon: Settings2,
        label: '运营项目管理',
        children: [
          { key: '/pms/project/list', icon: List, label: '项目列表' },
          { key: '/pms/project/edit', icon: FolderOpen, label: '项目创建/编辑' },
          { key: '/pms/project/monitor', icon: Monitor, label: '项目监控' },
          { key: '/pms/project/statistics', icon: BarChart3, label: '效果统计' }
        ]
      },
      {
        key: 'pms-quality',
        icon: ShieldCheck,
        label: '服务质量管控',
        children: [
          { key: '/pms/quality/review-summary', icon: Star, label: '评价汇总' },
          { key: '/pms/quality/score', icon: Award, label: '质量评分' },
          { key: '/pms/quality/exception', icon: AlertTriangle, label: '质量异常' },
          { key: '/pms/quality/standard-optimize', icon: BarChart3, label: '标准优化' },
          { key: '/pms/quality/training', icon: User, label: '培训管理' }
        ]
      }
    ]
  },
  {
    key: 'erp',
    icon: Warehouse,
    label: 'ERP 管理',
    children: [
      {
        key: 'erp-shop',
        icon: Store,
        label: '店铺管理',
        children: [
          { key: '/admin/erp/shop/audit', icon: CheckCircle, label: '店铺审核' },
          { key: '/admin/erp/shop/qualification', icon: FileText, label: '店铺资质' },
          { key: '/admin/erp/shop/level', icon: Award, label: '店铺等级' },
          { key: '/admin/erp/shop/violation', icon: AlertTriangle, label: '店铺违规' },
          { key: '/admin/erp/shop/closure', icon: LogOut, label: '店铺关闭' }
        ]
      },
      {
        key: 'erp-product',
        icon: Package,
        label: '商品管控',
        children: [
          { key: '/admin/erp/product/audit', icon: CheckCircle, label: '商品审核' },
          { key: '/admin/erp/product/category', icon: List, label: '商品分类' },
          { key: '/admin/erp/product/quality', icon: ShieldCheck, label: '商品质量' },
          { key: '/admin/erp/product/price', icon: Banknote, label: '商品价格' }
        ]
      },
      {
        key: 'erp-supply',
        icon: Truck,
        label: '供应链管理',
        children: [
          { key: '/admin/erp/supplier', icon: Users, label: '供应商管理' },
          { key: '/admin/erp/purchase', icon: Box, label: '采购管理' },
          { key: '/admin/erp/logistics', icon: Truck, label: '物流管理' },
          { key: '/admin/erp/cold-chain', icon: Snowflake, label: '冷链监控' }
        ]
      },
      {
        key: 'erp-finance',
        icon: Banknote,
        label: '财务管理',
        children: [
          { key: '/admin/erp/finance/revenue', icon: BarChart3, label: '平台营收' },
          { key: '/admin/erp/finance/commission', icon: Coins, label: '佣金结算' },
          { key: '/admin/erp/finance/deposit', icon: Wallet, label: '保证金' },
          { key: '/admin/erp/finance/refund', icon: RotateCcw, label: '退款管理' },
          { key: '/admin/erp/finance/statement', icon: Files, label: '财务报表' }
        ]
      },
      {
        key: 'erp-inventory',
        icon: Warehouse,
        label: '库存管理',
        children: [
          { key: '/admin/erp/inventory/summary', icon: LayoutDashboard, label: '库存汇总' },
          { key: '/admin/erp/inventory/warning', icon: AlertTriangle, label: '库存预警' },
          { key: '/admin/erp/inventory/transfer', icon: RotateCcw, label: '库存调拨' },
          { key: '/admin/erp/inventory/slow-moving', icon: Box, label: '滞销品' },
          { key: '/admin/erp/inventory/expiring', icon: Clock, label: '临期商品' }
        ]
      }
    ]
  },
  {
    key: 'risk',
    icon: Shield,
    label: '风控管理',
    children: [
      { key: '/admin/risk/dashboard', icon: LayoutDashboard, label: '风控首页' },
      {
        key: 'risk-transaction',
        icon: Wallet,
        label: '交易风控',
        children: [
          { key: '/admin/risk/transaction/false-trade', icon: AlertTriangle, label: '虚假交易检测' },
          { key: '/admin/risk/transaction/malicious-order', icon: AlertTriangle, label: '恶意下单识别' },
          { key: '/admin/risk/transaction/brush-order', icon: AlertTriangle, label: '刷单检测' },
          { key: '/admin/risk/transaction/abnormal-warning', icon: Bell, label: '交易异常预警' }
        ]
      },
      {
        key: 'risk-content',
        icon: FileText,
        label: '内容风控',
        children: [
          { key: '/admin/risk/content/user-content', icon: Notebook, label: '用户内容审核' },
          { key: '/admin/risk/content/shop-content', icon: Store, label: '店铺宣传审核' },
          { key: '/admin/risk/content/product-content', icon: Package, label: '商品描述审核' }
        ]
      },
      {
        key: 'risk-qualification',
        icon: Files,
        label: '资质风控',
        children: [
          { key: '/admin/risk/qualification/shop', icon: Store, label: '店铺资质审核' },
          { key: '/admin/risk/qualification/expiry-reminder', icon: Clock, label: '资质到期提醒' },
          { key: '/admin/risk/qualification/fake-detection', icon: AlertTriangle, label: '虚假资质检测' }
        ]
      },
      {
        key: 'risk-data',
        icon: TrendingUp,
        label: '数据风控',
        children: [
          { key: '/admin/risk/data/access-monitor', icon: Monitor, label: '数据访问监控' },
          { key: '/admin/risk/data/anomaly-detection', icon: AlertTriangle, label: '数据异常检测' },
          { key: '/admin/risk/data/compliance', icon: CheckCircle, label: '数据合规管控' }
        ]
      },
      {
        key: 'risk-security',
        icon: Lock,
        label: '安全风控',
        children: [
          { key: '/admin/risk/security/account-security', icon: User, label: '账号安全监控' },
          { key: '/admin/risk/security/payment-security', icon: Key, label: '支付安全监控' },
          { key: '/admin/risk/security/system-security', icon: Settings, label: '系统安全监控' },
          { key: '/admin/risk/security/attack-detection', icon: AlertTriangle, label: '攻击检测拦截' }
        ]
      },
      {
        key: 'risk-rule',
        icon: Settings,
        label: '规则管理',
        children: [
          { key: '/admin/risk/rule/rule-config', icon: FileText, label: '风控规则管理' },
          { key: '/admin/risk/rule/risk-model', icon: LayoutDashboard, label: '风控模型管理' }
        ]
      },
      {
        key: 'risk-warning',
        icon: Bell,
        label: '预警管理',
        children: [
          { key: '/admin/risk/warning/config', icon: Settings, label: '预警配置管理' },
          { key: '/admin/risk/warning/record', icon: FileText, label: '预警记录管理' }
        ]
      }
    ]
  },
  {
    key: 'audit',
    icon: Shield,
    label: '安全审计',
    children: [
      { key: '/admin/audit/dashboard', icon: LayoutDashboard, label: '审计概览' },
      { key: '/admin/audit/operation-log', icon: FileText, label: '操作日志' },
      { key: '/admin/audit/login-log', icon: User, label: '登录行为' },
      { key: '/admin/audit/api-log', icon: Link, label: 'API 审计' },
      { key: '/admin/audit/security-alert', icon: AlertTriangle, label: '安全告警' },
      { key: '/admin/audit/ip-blacklist', icon: Lock, label: 'IP 黑名单' },
      { key: '/admin/audit/rate-limit', icon: Clock, label: '限流配置' }
    ]
  },
  {
    key: 'bi',
    icon: LayoutDashboard,
    label: '商业智能',
    children: [
      { key: '/admin/bi/dashboard', icon: LayoutDashboard, label: 'BI 首页' },
      { key: '/admin/bi/collection', icon: Archive, label: '数据采集' },
      { key: '/admin/bi/analysis', icon: LineChart, label: '数据分析' },
      { key: '/admin/bi/reports', icon: Files, label: '报表中心' },
      { key: '/admin/bi/recommendations', icon: CloudRain, label: '决策支持' },
      { key: '/admin/bi/alerts', icon: Bell, label: '预警中心' }
    ]
  },
  {
    key: 'platform-info',
    icon: Building2,
    label: '平台信息管理',
    children: [
      { key: '/admin/platform/info', icon: Building2, label: '平台信息' },
      { key: '/admin/platform/announcement', icon: Bell, label: '公告管理' },
      { key: '/admin/platform/rule', icon: FileText, label: '规则政策' }
    ]
  },
  {
    key: 'operation',
    icon: Users,
    label: '运营人员管理',
    children: [
      { key: '/admin/operation/users', icon: UserCircle, label: '运营人员' },
      { key: '/admin/operation/roles', icon: User, label: '角色管理' },
      { key: '/admin/operation/attendance', icon: Calendar, label: '考勤管理' },
      { key: '/admin/operation/salary', icon: Banknote, label: '薪资管理' },
      { key: '/admin/operation/performance', icon: BarChart3, label: '绩效考核' }
    ]
  },
  {
    key: 'platform-settings',
    icon: Settings,
    label: '平台设置',
    children: [
      { key: '/admin/platform/settings', icon: Settings, label: '平台设置' },
      { key: '/admin/platform/pricing-rules', icon: Banknote, label: '定价规则' },
      { key: '/admin/platform/promotion-rules', icon: Coins, label: '优惠规则' },
      { key: '/admin/platform/appointment-rules', icon: Calendar, label: '预约规则' },
      { key: '/admin/platform/transaction-rules', icon: Wallet, label: '交易规则' }
    ]
  },
  {
    key: 'data-statistics',
    icon: LayoutDashboard,
    label: '数据统计',
    children: [
      { key: '/admin/data-statistics', icon: LayoutDashboard, label: '数据统计' },
      { key: '/admin/data-statistics/revenue', icon: Banknote, label: '营收统计' },
      { key: '/admin/data-statistics/orders', icon: List, label: '订单统计' },
      { key: '/admin/data-statistics/users', icon: User, label: '用户统计' },
      { key: '/admin/data-statistics/shops', icon: Store, label: '店铺统计' },
      { key: '/admin/data-statistics/products', icon: Package, label: '商品统计' },
      { key: '/admin/data-statistics/warning', icon: AlertTriangle, label: '数据预警' }
    ]
  },
  {
    key: 'operations',
    icon: Settings2,
    label: '运营管理',
    children: [
      {
        key: 'operations-marketing',
        icon: BarChart3,
        label: '营销运营',
        children: [
          { key: '/admin/operations/marketing-channel', icon: BarChart3, label: '推广渠道管理' },
          { key: '/admin/operations/group-buying', icon: ShoppingCart, label: '拼团活动管理' },
          { key: '/admin/operations/flash-sale', icon: Clock, label: '秒杀活动管理' },
          { key: '/admin/operations/distribution', icon: Share2, label: '分销管理' }
        ]
      },
      {
        key: 'operations-compliance',
        icon: Shield,
        label: '合规运营',
        children: [
          { key: '/admin/operations/privacy-config', icon: Lock, label: '隐私保护配置' },
          { key: '/admin/operations/compliance-policy', icon: FileText, label: '合规政策管理' },
          { key: '/admin/operations/compliance-audit', icon: CheckCircle, label: '合规审核' }
        ]
      },
      {
        key: 'operations-service',
        icon: Wrench,
        label: '服务运营',
        children: [
          { key: '/admin/operations/technician-qualification', icon: Award, label: '技师/兽医资质审核' },
          { key: '/admin/operations/service-dispute', icon: MessageCircle, label: '服务纠纷处理' }
        ]
      },
      {
        key: 'operations-shop',
        icon: Store,
        label: '店铺运营',
        children: [
          { key: '/admin/operations/shop-qualification', icon: Files, label: '店铺资质管理' },
          { key: '/admin/operations/shop-closure', icon: LogOut, label: '店铺关闭管理' }
        ]
      },
      {
        key: 'operations-user',
        icon: User,
        label: '用户运营',
        children: [
          { key: '/admin/operations/marketing-activity', icon: BarChart3, label: '营销活动管理' },
          { key: '/admin/operations/satisfaction-survey', icon: MessageCircle, label: '满意度调查管理' },
          { key: '/admin/operations/data-export', icon: Download, label: '数据导出' }
        ]
      }
    ]
  },
  { key: '/admin/system', icon: Settings, label: '系统设置' },
  { key: '/admin/system/roles', icon: User, label: '角色管理' },
  { key: '/admin/system/logs', icon: FileText, label: '操作日志' },
  {
    key: 'api-management',
    icon: Box,
    label: 'API 管理',
    children: [
      { key: '/admin/api-management/applications', icon: FileText, label: '应用审核' },
      { key: '/admin/api-management/permissions', icon: Key, label: '权限配置' },
      { key: '/admin/api-management/webhook-events', icon: Bell, label: '事件监控' },
      { key: '/admin/api-management/sdk-versions', icon: Box, label: 'SDK 管理' }
    ]
  }
]

const routePath = ref(route.path)
watch(() => route.path, (newPath) => {
  routePath.value = newPath
}, { deep: false })

const toggleMenu = (key: string) => {
  if (expandedMenus.value.has(key)) {
    expandedMenus.value.delete(key)
  } else {
    expandedMenus.value.add(key)
  }
}

const isMenuExpanded = (key: string) => {
  return expandedMenus.value.has(key)
}

const isActive = (key: string) => {
  return routePath.value === key
}

const hasActiveChild = (item: MenuItem): boolean => {
  if (!item.children) return false
  return item.children.some(child => isActive(child.key) || hasActiveChild(child))
}

const handleMenuSelect = (path: string) => {
  router.push(path)
}

const handleLogout = () => {
  localStorage.removeItem('admin_token')
  sessionStorage.removeItem('admin_token')
  localStorage.removeItem('adminInfo')
  sessionStorage.removeItem('adminInfo')
  router.push('/admin/login')
}

    return { __jsx: () => (
<div className={"vs-8g99yv flex h-screen bg-gray-100"}><aside className={cn("", [
        'bg-white border-r border-gray-200 shadow-md transition-all duration-300 overflow-hidden flex flex-col',
        isCollapse.value ? 'w-16' : 'w-52'
      ])}><div className={"h-[60px] flex items-center justify-center gap-2 text-green-500 text-lg font-bold border-b border-gray-200 bg-white shadow-sm shrink-0"}><i className={"fa fa-paw text-2xl"} />
{!isCollapse.value ? (<span className={"whitespace-nowrap"}>宠物家园</span>) : null}</div>
<nav className={"flex-1 overflow-y-auto py-2"}><ul className={"space-y-1 px-2"}>{(menuItems)?.map((item) => (<>{item.children && item.children.length > 0 ? (<li ><button onClick={(e) => { toggleMenu(item.key) }} className={cn("", [
                  'w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-left',
                  hasActiveChild(item) ? 'bg-green-500 text-white' : 'text-gray-700 hover:bg-gray-100'
                ])}><DynamicComponent is={item.icon} size={20} className={cn("", ['shrink-0', isCollapse.value && 'mx-auto'])} />
{!isCollapse.value ? (<span className={"flex-1 whitespace-nowrap"}>{item.label}</span>) : null}
{!isCollapse.value ? (<svg fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"} className={cn("", [
                    'w-4 h-4 transition-transform duration-200',
                    isMenuExpanded(item.key) ? 'rotate-180' : ''
                  ])}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M19 9l-7 7-7-7"} /></svg>) : null}</button>
<ul className={"mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"}>{(item.children)?.map((child) => (<>{child.children && child.children.length > 0 ? (<li ><button onClick={(e) => { toggleMenu(child.key) }} className={cn("", [
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-left text-sm',
                        hasActiveChild(child) ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                      ])}><DynamicComponent className={"shrink-0"} is={child.icon} size={18} />
<span className={"flex-1 whitespace-nowrap"}>{child.label}</span>
<svg fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"} className={cn("", [
                          'w-3 h-3 transition-transform duration-200',
                          isMenuExpanded(child.key) ? 'rotate-180' : ''
                        ])}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M19 9l-7 7-7-7"} /></svg></button>
<ul className={"mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"}>{(child.children)?.map((grandchild) => (<li key={grandchild.key}><ElCompat __tag="RouterLink"><DynamicComponent className={"shrink-0"} is={grandchild.icon} size={16} />
<span className={"whitespace-nowrap"}>{grandchild.label}</span></ElCompat></li>))}</ul></li>) : (<li ><ElCompat __tag="RouterLink"><DynamicComponent className={"shrink-0"} is={child.icon} size={18} />
<span className={"whitespace-nowrap"}>{child.label}</span></ElCompat></li>)}
null</>))}</ul></li>) : (<li ><ElCompat __tag="RouterLink"><DynamicComponent is={item.icon} size={20} className={cn("", ['shrink-0', isCollapse.value && 'mx-auto'])} />
{!isCollapse.value ? (<span className={"whitespace-nowrap"}>{item.label}</span>) : null}</ElCompat></li>)}
null</>))}
<li ><button className={"w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-gray-100"} onClick={handleLogout}><LogOut size={20} className={cn("", ['shrink-0', isCollapse.value && 'mx-auto'])} />
{!isCollapse.value ? (<span className={"whitespace-nowrap"}>退出登录</span>) : null}</button></li></ul></nav></aside>
<div className={"flex-1 flex flex-col min-w-0"}><header className={"h-[60px] bg-green-500 text-white flex items-center justify-between px-6 shadow-lg shrink-0"}><div className={"flex items-center"}><Button className={"text-white hover:bg-white/20"} variant={"ghost"} size={"icon"} onClick={(e) => { isCollapse.value = !isCollapse.value }}><DynamicComponent is={isCollapse.value ? ChevronsRight : ChevronsLeft} size={20} /></Button></div>
<div className={"flex items-center gap-4"}><div className={"relative"}><Button className={"text-white hover:bg-white/20 relative"} variant={"ghost"} size={"icon"}><Bell size={20} />
<span className={"absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center"}> 8 </span></Button></div>
<DropdownMenu ><DropdownMenuTrigger as-child={true}><button className={"flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/20"}><Avatar className={"w-8 h-8"} src={"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20admin%20avatar%2C%20business%20professional&image_size=square"} alt={"管理员头像"} />
<span className={"hidden sm:inline"}>管理员</span>
<i className={"fa fa-caret-down text-white ml-1"} /></button></DropdownMenuTrigger>
<DropdownMenuContent className={"w-48"} align={"end"}><DropdownMenuLabel >我的账户</DropdownMenuLabel>
<DropdownMenuSeparator  />
<DropdownMenuItem className={"cursor-pointer"}><Settings className={"mr-2"} size={16} />
 个人设置 </DropdownMenuItem>
<DropdownMenuItem className={"cursor-pointer"} onSelect={handleLogout}><LogOut className={"mr-2"} size={16} />
 退出登录 </DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></header>
<main className={"flex-1 overflow-y-auto p-6 bg-gray-100"}><router-view  /></main></div></div>
    ) }
  })
  return __vm.__jsx()
}
