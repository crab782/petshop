import {
  House,
  Store,
  Calendar,
  LayoutGrid,
  NotebookPen,
  Star,
  List,
  Package,
  FileText,
  FolderOpen,
  ChartLine,
  TrendingUp,
  Gauge,
  BarChart3,
  Menu,
  Timer,
  User,
  Settings,
  Building2,
  Wallet,
  Ticket,
  Headphones,
  Link2,
  LayoutDashboard,
  ClipboardCheck,
  TriangleAlert,
  ArrowLeftRight,
  Download,
  Upload,
  Coins,
  Trophy,
  CircleX,
  MapPin,
  Snowflake,
  Copy,
  Grid3x3
} from 'lucide-react'
import type { MenuItem } from './types'

const doc = FileText

/**
 * 与 Vue MerchantLayout.vue 的 el-menu 渲染结构对齐。
 * Vue 模板中对嵌套 menuItems 使用了顶层 find，导致 ERP/PMS 子菜单为空；
 * React 侧按 menuItems 声明数据补齐子项，保证菜单与已迁移路由一致。
 */
export const merchantMenuConfig: MenuItem[] = [
  { key: '/merchant/home', icon: House, label: '后台首页' },
  { key: '/merchant/appointments', icon: Calendar, label: '预约订单列表' },
  { key: '/merchant/services', icon: LayoutGrid, label: '服务管理' },
  { key: '/merchant/medical-record', icon: NotebookPen, label: '病历管理' },
  { key: '/merchant/reviews', icon: Star, label: '服务评价列表' },
  { key: '/merchant/orders', icon: List, label: '服务订单' },
  { key: '/merchant/products', icon: Package, label: '商品管理' },
  { key: '/merchant/product-orders', icon: doc, label: '商品订单' },
  { key: '/merchant/categories', icon: FolderOpen, label: '分类管理' },
  { key: '/merchant/stats/appointments', icon: ChartLine, label: '预约统计' },
  { key: '/merchant/stats/revenue', icon: TrendingUp, label: '营收统计' },
  {
    key: '/merchant/shop',
    icon: Store,
    label: '店铺管理',
    children: [
      { key: '/merchant/shop/info', icon: doc, label: '店铺信息' },
      { key: '/merchant/shop/staff', icon: doc, label: '人员管理' },
      { key: '/merchant/shop/settings', icon: doc, label: '店铺设置' },
      { key: '/merchant/shop/statistics', icon: doc, label: '数据统计' }
    ]
  },
  {
    key: '/merchant/his',
    icon: Gauge,
    label: 'HIS 系统',
    children: [
      { key: '/merchant/his', icon: doc, label: 'HIS 系统首页' },
      { key: '/merchant/his/medical-record', icon: doc, label: '病历管理' },
      { key: '/merchant/his/treatment', icon: doc, label: '诊疗管理' },
      { key: '/merchant/his/examination', icon: doc, label: '检查检验' },
      { key: '/merchant/his/operating-room', icon: doc, label: '手术室管理' },
      { key: '/merchant/his/medicine', icon: doc, label: '药品管理' },
      { key: '/merchant/his/hospitalization', icon: doc, label: '住院管理' }
    ]
  },
  {
    key: '/merchant/crm-main',
    icon: User,
    label: 'CRM 管理',
    children: [
      { key: '/merchant/crm/dashboard', icon: BarChart3, label: 'CRM 数据看板' },
      {
        key: '/merchant/crm/customers-parent',
        icon: User,
        label: '客户管理',
        children: [
          { key: '/merchant/crm/customers', icon: doc, label: '客户列表' },
          { key: '/merchant/crm/tags', icon: doc, label: '标签管理' },
          { key: '/merchant/crm/followups', icon: doc, label: '跟进记录' }
        ]
      },
      {
        key: '/merchant/crm/members-parent',
        icon: Wallet,
        label: '会员管理',
        children: [
          { key: '/merchant/crm/members', icon: doc, label: '会员列表' },
          { key: '/merchant/crm/members/expiring', icon: doc, label: '即将过期' },
          { key: '/merchant/crm/levels', icon: doc, label: '会员等级' },
          { key: '/merchant/crm/points', icon: doc, label: '积分管理' }
        ]
      },
      {
        key: '/merchant/crm/marketing-parent',
        icon: Ticket,
        label: '营销管理',
        children: [
          { key: '/merchant/crm/marketing/campaigns', icon: doc, label: '营销活动' },
          { key: '/merchant/crm/marketing/coupons', icon: doc, label: '优惠券管理' },
          { key: '/merchant/crm/marketing/promotions', icon: doc, label: '促销活动' },
          { key: '/merchant/crm/marketing/stats', icon: doc, label: '营销统计' }
        ]
      },
      {
        key: '/merchant/crm/service-parent',
        icon: Headphones,
        label: '客户服务',
        children: [
          { key: '/merchant/crm/service/requests', icon: doc, label: '服务请求' },
          { key: '/merchant/crm/service/satisfaction', icon: doc, label: '满意度调查' },
          { key: '/merchant/crm/service/complaints', icon: doc, label: '投诉处理' },
          { key: '/merchant/crm/service/surveys', icon: doc, label: '调查问卷' }
        ]
      },
      {
        key: '/merchant/crm/repurchase-parent',
        icon: Link2,
        label: '复购管理',
        children: [
          { key: '/merchant/crm/repurchase/analysis', icon: doc, label: '复购分析' },
          { key: '/merchant/crm/repurchase/reminder', icon: doc, label: '复购提醒' },
          { key: '/merchant/crm/repurchase/recommendation', icon: doc, label: '推荐管理' },
          { key: '/merchant/crm/repurchase/referrals', icon: doc, label: '推荐奖励' },
          { key: '/merchant/crm/repurchase/reminders', icon: doc, label: '提醒记录' }
        ]
      }
    ]
  },
  {
    key: '/merchant/oa',
    icon: Building2,
    label: 'OA 管理',
    children: [
      { key: '/merchant/oa/approvals', icon: doc, label: '流程审批' },
      { key: '/merchant/oa/documents', icon: doc, label: '公文管理' },
      { key: '/merchant/oa/meetings', icon: doc, label: '会议管理' },
      { key: '/merchant/oa/tasks', icon: doc, label: '任务管理' },
      { key: '/merchant/oa/materials', icon: doc, label: '资料管理' }
    ]
  },
  {
    key: '/merchant/erp',
    icon: Settings,
    label: 'ERP 系统',
    children: [
      {
        key: '/merchant/erp/inventory',
        icon: Package,
        label: '库存管理',
        children: [
          { key: '/merchant/erp/inventory', icon: LayoutDashboard, label: '库存概览' },
          { key: '/merchant/erp/inventory/product-list', icon: Package, label: '商品库存' },
          { key: '/merchant/erp/inventory/check', icon: ClipboardCheck, label: '库存盘点' },
          { key: '/merchant/erp/inventory/warning', icon: TriangleAlert, label: '库存预警' },
          { key: '/merchant/erp/inventory/transfer', icon: ArrowLeftRight, label: '库存调拨' },
          { key: '/merchant/erp/inventory/in-record', icon: Download, label: '入库记录' },
          { key: '/merchant/erp/inventory/out-record', icon: Upload, label: '出库记录' },
          { key: '/merchant/erp/inventory/ledger', icon: NotebookPen, label: '库存台账' },
          { key: '/merchant/erp/inventory/report', icon: TrendingUp, label: '库存报表' }
        ]
      },
      {
        key: '/merchant/erp/purchase',
        icon: doc,
        label: '采购管理',
        children: [
          { key: '/merchant/erp/purchase', icon: LayoutDashboard, label: '采购概览' },
          { key: '/merchant/erp/purchase/supplier-list', icon: User, label: '供应商管理' },
          { key: '/merchant/erp/purchase/order-list', icon: doc, label: '采购订单' },
          { key: '/merchant/erp/purchase/plan', icon: Calendar, label: '采购计划' },
          { key: '/merchant/erp/purchase/check', icon: ClipboardCheck, label: '采购验收' },
          { key: '/merchant/erp/purchase/report', icon: TrendingUp, label: '采购报表' }
        ]
      },
      {
        key: '/merchant/erp/sales',
        icon: BarChart3,
        label: '销售管理',
        children: [
          { key: '/merchant/erp/sales', icon: LayoutDashboard, label: '销售概览' },
          { key: '/merchant/erp/sales/statistics', icon: BarChart3, label: '销售统计' },
          { key: '/merchant/erp/sales/analysis', icon: TrendingUp, label: '销售分析' },
          { key: '/merchant/erp/sales/average-order', icon: Coins, label: '客单价分析' },
          { key: '/merchant/erp/sales/ranking', icon: Trophy, label: '销量排行' },
          { key: '/merchant/erp/sales/discount', icon: Ticket, label: '销售优惠' },
          { key: '/merchant/erp/sales/exception', icon: CircleX, label: '销售异常' }
        ]
      },
      {
        key: '/merchant/erp/warehouse',
        icon: Building2,
        label: '仓储管理',
        children: [
          { key: '/merchant/erp/warehouse', icon: LayoutDashboard, label: '仓储概览' },
          { key: '/merchant/erp/warehouse/warehouse-list', icon: Building2, label: '仓库管理' },
          { key: '/merchant/erp/warehouse/shelf-list', icon: Grid3x3, label: '货架管理' },
          { key: '/merchant/erp/warehouse/location', icon: MapPin, label: '库存定位' },
          { key: '/merchant/erp/warehouse/staff', icon: User, label: '仓储人员' },
          { key: '/merchant/erp/warehouse/cold-chain', icon: Snowflake, label: '冷链监控' }
        ]
      },
      {
        key: '/merchant/erp/finance',
        icon: Wallet,
        label: '财务管理',
        children: [
          { key: '/merchant/erp/finance', icon: LayoutDashboard, label: '财务概览' },
          { key: '/merchant/erp/finance/reconciliation', icon: Copy, label: '营收对账' },
          { key: '/merchant/erp/finance/cost', icon: Coins, label: '成本核算' },
          { key: '/merchant/erp/finance/profit', icon: TrendingUp, label: '利润分析' },
          { key: '/merchant/erp/finance/expense', icon: Wallet, label: '费用管理' },
          { key: '/merchant/erp/finance/reports', icon: doc, label: '财务报表' },
          { key: '/merchant/erp/finance/invoice', icon: Ticket, label: '发票管理' }
        ]
      }
    ]
  },
  {
    key: '/merchant/pms-main',
    icon: Menu,
    label: 'PMS 服务管理',
    children: [
      {
        key: '/merchant/pms/service-items-parent',
        icon: LayoutGrid,
        label: '服务项目管理',
        children: [
          { key: '/merchant/pms/service-items', icon: doc, label: '服务项目列表' },
          { key: '/merchant/pms/service-items/edit', icon: doc, label: '编辑服务项目' },
          { key: '/merchant/pms/service-process', icon: doc, label: '服务流程管理' },
          { key: '/merchant/pms/service-standard', icon: doc, label: '服务标准管理' },
          { key: '/merchant/pms/service-package', icon: doc, label: '服务套餐管理' }
        ]
      },
      {
        key: '/merchant/pms/appointments-parent',
        icon: Calendar,
        label: '预约管理',
        children: [
          { key: '/merchant/pms/appointments', icon: doc, label: '预约列表' },
          { key: '/merchant/pms/appointments/calendar', icon: doc, label: '预约日历' },
          { key: '/merchant/pms/appointments/edit', icon: doc, label: '预约编辑' },
          { key: '/merchant/pms/appointments/queue', icon: doc, label: '预约排队' },
          { key: '/merchant/pms/appointments/allocation', icon: doc, label: '预约分配' }
        ]
      },
      {
        key: '/merchant/pms/service-records-parent',
        icon: Timer,
        label: '服务过程管理',
        children: [
          { key: '/merchant/pms/service-records', icon: doc, label: '服务记录列表' },
          { key: '/merchant/pms/service-records/detail', icon: doc, label: '服务记录详情' },
          { key: '/merchant/pms/service-records/feedback', icon: doc, label: '服务反馈' },
          { key: '/merchant/pms/service-records/quality', icon: doc, label: '质量监控' },
          { key: '/merchant/pms/service-records/exceptions', icon: doc, label: '服务异常' }
        ]
      },
      {
        key: '/merchant/pms/technicians-parent',
        icon: User,
        label: '技师管理',
        children: [
          { key: '/merchant/pms/technicians', icon: doc, label: '技师列表' },
          { key: '/merchant/pms/technicians/edit', icon: doc, label: '技师编辑' },
          { key: '/merchant/pms/technicians/schedule', icon: doc, label: '排班管理' },
          { key: '/merchant/pms/technicians/leave', icon: doc, label: '请假管理' },
          { key: '/merchant/pms/technicians/assessment', icon: doc, label: '考核管理' },
          { key: '/merchant/pms/technicians/commission', icon: doc, label: '佣金管理' }
        ]
      },
      {
        key: '/merchant/pms/analysis-parent',
        icon: BarChart3,
        label: '数据分析',
        children: [
          { key: '/merchant/pms/analysis', icon: doc, label: '数据分析概览' },
          { key: '/merchant/pms/analysis/service-volume', icon: doc, label: '服务量分析' },
          { key: '/merchant/pms/analysis/revenue', icon: doc, label: '营收分析' },
          { key: '/merchant/pms/analysis/satisfaction', icon: doc, label: '满意度分析' },
          { key: '/merchant/pms/analysis/performance', icon: doc, label: '技师绩效' },
          { key: '/merchant/pms/analysis/popularity', icon: doc, label: '项目热度' }
        ]
      }
    ]
  }
]

export default merchantMenuConfig
