<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, type Component } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  Home,
  ShoppingBag,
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
  ChevronsLeft,
  ChevronsRight,
  Notebook,
  Building2,
  User,
  Wallet,
  CreditCard,
  LineChart,
  Ticket,
  Wrench,
  Link,
  Menu,
  Clock,
  Mail,
  Settings2,
  Monitor,
  Gauge,
  LayoutDashboard,
  FileCheck,
  AlertTriangle,
  SwitchCamera,
  Download,
  Upload,
  Banknote,
  XCircle,
  MapPin,
  Thermometer,
  Copy,
  Coins,
  Store,
  LogOut,
  ChevronDown
} from 'lucide-vue-next'
import { toast } from 'sonner'
import Button from '@/components/ui/button/Button.vue'
import DropdownMenu from '@/components/ui/dropdown-menu/DropdownMenu.vue'
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/DropdownMenuTrigger.vue'
import DropdownMenuContent from '@/components/ui/dropdown-menu/DropdownMenuContent.vue'
import DropdownMenuItem from '@/components/ui/dropdown-menu/DropdownMenuItem.vue'
import DropdownMenuLabel from '@/components/ui/dropdown-menu/DropdownMenuLabel.vue'
import DropdownMenuSeparator from '@/components/ui/dropdown-menu/DropdownMenuSeparator.vue'
import { getMerchantInfo, type MerchantInfo } from '@/api/merchant'
import { useAsync } from '@/composables'
import { getUnreadCount } from '@/api/merchant/oa/reminder'
import OaMessageCenter from '@/components/OaMessageCenter.vue'

interface MenuItem {
  key: string
  icon?: Component
  label: string
  children?: MenuItem[]
}

const router = useRouter()
const route = useRoute()
const isCollapse = ref(false)
const expandedMenus = ref<Set<string>>(new Set())
const messageCenterVisible = ref(false)
const oaUnreadCount = ref(0)

const merchantInfo = ref<MerchantInfo | null>(null)

const { loading, error, execute: fetchMerchantInfo } = useAsync(getMerchantInfo)

const menuItems: MenuItem[] = [
  { key: '/merchant/home', icon: Home, label: '后台首页' },
  { 
    key: '/merchant/shop', 
    icon: Store, 
    label: '店铺管理',
    children: [
      { key: '/merchant/shop/info', label: '店铺信息' },
      { key: '/merchant/shop/staff', label: '人员管理' },
      { key: '/merchant/shop/settings', label: '店铺设置' },
      { key: '/merchant/shop/statistics', label: '数据统计' }
    ]
  },
  { key: '/merchant/appointments', icon: Calendar, label: '预约订单列表' },
  { key: '/merchant/services', icon: Grid3x3, label: '服务管理' },
  { key: '/merchant/medical-record', icon: Notebook, label: '病历管理' },
  { key: '/merchant/reviews', icon: Star, label: '服务评价列表' },
  { key: '/merchant/orders', icon: List, label: '服务订单' },
  { key: '/merchant/products', icon: Package, label: '商品管理' },
  { key: '/merchant/product-orders', icon: FileText, label: '商品订单' },
  { key: '/merchant/categories', icon: FolderOpen, label: '分类管理' },
  { key: '/merchant/stats/appointments', icon: TrendingUp, label: '预约统计' },
  { key: '/merchant/stats/revenue', icon: BarChart3, label: '营收统计' },
  {
    key: '/merchant/his',
    icon: Gauge,
    label: 'HIS 系统',
    children: [
      { key: '/merchant/his', label: 'HIS 系统首页' },
      { key: '/merchant/his/medical-record', label: '病历管理' },
      { key: '/merchant/his/treatment', label: '诊疗管理' },
      { key: '/merchant/his/examination', label: '检查检验' },
      { key: '/merchant/his/operating-room', label: '手术室管理' },
      { key: '/merchant/his/medicine', label: '药品管理' },
      { key: '/merchant/his/hospitalization', label: '住院管理' }
    ]
  },
  { 
    key: '/merchant/pms/analysis', 
    icon: LineChart, 
    label: 'PMS 数据分析',
    children: [
      { key: '/merchant/pms/analysis', label: '数据分析概览' },
      { key: '/merchant/pms/analysis/service-volume', label: '服务量分析' },
      { key: '/merchant/pms/analysis/revenue', label: '营收分析' },
      { key: '/merchant/pms/analysis/satisfaction', label: '满意度分析' },
      { key: '/merchant/pms/analysis/performance', label: '技师绩效' },
      { key: '/merchant/pms/analysis/popularity', label: '项目热度' }
    ]
  },
  { 
    key: '/merchant/pms', 
    icon: Menu, 
    label: 'PMS 服务管理',
    children: [
      { 
        key: '/merchant/pms/service-items', 
        label: '服务项目管理',
        children: [
          { key: '/merchant/pms/service-items', label: '服务项目列表' },
          { key: '/merchant/pms/service-items/edit', label: '编辑服务项目' },
          { key: '/merchant/pms/service-process', label: '服务流程管理' },
          { key: '/merchant/pms/service-standard', label: '服务标准管理' },
          { key: '/merchant/pms/service-package', label: '服务套餐管理' }
        ]
      },
      { 
        key: '/merchant/pms/appointments', 
        label: '预约管理',
        children: [
          { key: '/merchant/pms/appointments', label: '预约列表' },
          { key: '/merchant/pms/appointments/calendar', label: '预约日历' },
          { key: '/merchant/pms/appointments/edit', label: '预约编辑' },
          { key: '/merchant/pms/appointments/queue', label: '预约排队' },
          { key: '/merchant/pms/appointments/allocation', label: '预约分配' }
        ]
      },
      { 
        key: '/merchant/pms/service-records', 
        label: '服务过程管理',
        children: [
          { key: '/merchant/pms/service-records', label: '服务记录列表' },
          { key: '/merchant/pms/service-records/detail', label: '服务记录详情' },
          { key: '/merchant/pms/service-feedback', label: '服务反馈' },
          { key: '/merchant/pms/service-quality', label: '质量监控' },
          { key: '/merchant/pms/service-exceptions', label: '服务异常' }
        ]
      },
      { 
        key: '/merchant/pms/technicians', 
        label: '技师管理',
        children: [
          { key: '/merchant/pms/technicians', label: '技师列表' },
          { key: '/merchant/pms/technicians/edit', label: '技师编辑' },
          { key: '/merchant/pms/technicians/schedule', label: '排班管理' },
          { key: '/merchant/pms/technicians/leave', label: '请假管理' },
          { key: '/merchant/pms/technicians/assessment', label: '考核管理' },
          { key: '/merchant/pms/technicians/commission', label: '佣金管理' }
        ]
      }
    ]
  },
  { 
    key: '/merchant/erp', 
    icon: Settings, 
    label: 'ERP 系统',
    children: [
      { 
        key: '/merchant/erp/inventory', 
        label: '库存管理',
        children: [
          { key: '/merchant/erp/inventory/overview', label: '库存概览' },
          { key: '/merchant/erp/inventory/products', label: '商品库存' },
          { key: '/merchant/erp/inventory/check', label: '库存盘点' },
          { key: '/merchant/erp/inventory/warning', label: '库存预警' },
          { key: '/merchant/erp/inventory/transfer', label: '库存调拨' },
          { key: '/merchant/erp/inventory/inbound', label: '入库记录' },
          { key: '/merchant/erp/inventory/outbound', label: '出库记录' },
          { key: '/merchant/erp/inventory/ledger', label: '库存台账' },
          { key: '/merchant/erp/inventory/reports', label: '库存报表' }
        ]
      },
      { 
        key: '/merchant/erp/purchase', 
        label: '采购管理',
        children: [
          { key: '/merchant/erp/purchase/overview', label: '采购概览' },
          { key: '/merchant/erp/purchase/suppliers', label: '供应商管理' },
          { key: '/merchant/erp/purchase/orders', label: '采购订单' },
          { key: '/merchant/erp/purchase/plan', label: '采购计划' },
          { key: '/merchant/erp/purchase/check', label: '采购验收' },
          { key: '/merchant/erp/purchase/reports', label: '采购报表' }
        ]
      },
      { 
        key: '/merchant/erp/sales', 
        label: '销售管理',
        children: [
          { key: '/merchant/erp/sales/overview', label: '销售概览' },
          { key: '/merchant/erp/sales/statistics', label: '销售统计' },
          { key: '/merchant/erp/sales/analysis', label: '销售分析' },
          { key: '/merchant/erp/sales/avg-price', label: '客单价分析' },
          { key: '/merchant/erp/sales/ranking', label: '销量排行' },
          { key: '/merchant/erp/sales/promotion', label: '销售优惠' },
          { key: '/merchant/erp/sales/exceptions', label: '销售异常' }
        ]
      },
      { 
        key: '/merchant/erp/warehouse', 
        label: '仓储管理',
        children: [
          { key: '/merchant/erp/warehouse/overview', label: '仓储概览' },
          { key: '/merchant/erp/warehouse/management', label: '仓库管理' },
          { key: '/merchant/erp/warehouse/shelves', label: '货架管理' },
          { key: '/merchant/erp/warehouse/location', label: '库存定位' },
          { key: '/merchant/erp/warehouse/staff', label: '仓储人员' },
          { key: '/merchant/erp/warehouse/monitor', label: '冷链监控' }
        ]
      },
      { 
        key: '/merchant/erp/finance', 
        label: '财务管理',
        children: [
          { key: '/merchant/erp/finance/overview', label: '财务概览' },
          { key: '/merchant/erp/finance/reconciliation', label: '营收对账' },
          { key: '/merchant/erp/finance/cost', label: '成本核算' },
          { key: '/merchant/erp/finance/profit', label: '利润分析' },
          { key: '/merchant/erp/finance/expense', label: '费用管理' },
          { key: '/merchant/erp/finance/reports', label: '财务报表' },
          { key: '/merchant/erp/finance/invoice', label: '发票管理' }
        ]
      }
    ]
  }
]

const crmMenuItems: MenuItem[] = [
  { 
    key: '/merchant/crm/dashboard', 
    label: 'CRM 数据看板', 
    icon: LineChart 
  },
  { 
    key: '/merchant/crm/customers', 
    label: '客户管理', 
    children: [
      { key: '/merchant/crm/customers', label: '客户列表' },
      { key: '/merchant/crm/customers/detail', label: '客户详情' },
      { key: '/merchant/crm/customers/edit', label: '客户编辑' },
      { key: '/merchant/crm/tags', label: '标签管理' },
      { key: '/merchant/crm/followups', label: '跟进记录' }
    ]
  },
  { 
    key: '/merchant/crm/members', 
    label: '会员管理', 
    children: [
      { key: '/merchant/crm/members', label: '会员列表' },
      { key: '/merchant/crm/members/detail', label: '会员详情' },
      { key: '/merchant/crm/members/expiring', label: '即将过期' },
      { key: '/merchant/crm/levels', label: '会员等级' },
      { key: '/merchant/crm/points', label: '积分管理' }
    ]
  },
  { 
    key: '/merchant/crm/marketing', 
    label: '营销管理', 
    children: [
      { key: '/merchant/crm/marketing/campaigns', label: '营销活动' },
      { key: '/merchant/crm/marketing/campaigns/edit', label: '编辑活动' },
      { key: '/merchant/crm/marketing/coupons', label: '优惠券管理' },
      { key: '/merchant/crm/marketing/coupons/edit', label: '编辑优惠券' },
      { key: '/merchant/crm/marketing/stats', label: '营销统计' }
    ]
  },
  { 
    key: '/merchant/crm/service', 
    label: '客户服务', 
    children: [
      { key: '/merchant/crm/service/requests', label: '服务请求' },
      { key: '/merchant/crm/service/requests/:id', label: '服务请求详情' },
      { key: '/merchant/crm/service/satisfaction', label: '满意度调查' },
      { key: '/merchant/crm/service/complaints', label: '投诉处理' }
    ]
  },
  { 
    key: '/merchant/crm/repurchase', 
    label: '复购管理', 
    children: [
      { key: '/merchant/crm/repurchase/analysis', label: '复购分析' },
      { key: '/merchant/crm/repurchase/reminder', label: '复购提醒' },
      { key: '/merchant/crm/repurchase/recommendation', label: '推荐管理' }
    ]
  }
]

const oaMenuItems: MenuItem[] = [
  { key: '/merchant/oa', icon: Building2, label: 'OA 管理' },
  { key: '/merchant/oa/approvals', label: '流程审批' },
  { key: '/merchant/oa/documents', label: '公文管理' },
  { key: '/merchant/oa/meetings', label: '会议管理' },
  { key: '/merchant/oa/tasks', label: '任务管理' },
  { key: '/merchant/oa/materials', label: '资料管理' }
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

const loadMerchantInfo = async () => {
  const result = await fetchMerchantInfo()
  if (result) {
    merchantInfo.value = result
  } else if (error.value) {
    toast.error(error.value.message || '获取商家信息失败')
  }
}

const handleLogout = () => {
  localStorage.removeItem('merchant_token')
  sessionStorage.removeItem('merchant_token')
  localStorage.removeItem('merchant_info')
  sessionStorage.removeItem('merchant_info')

  toast.success('已退出登录')
  router.push('/merchant/login')
}

const handleMenuSelect = (path: string) => {
  router.push(path)
}

const loadOaUnreadCount = async () => {
  try {
    const result = await getUnreadCount()
    oaUnreadCount.value = result.data?.count || 0
  } catch (err) {
    console.error('获取 OA 未读消息失败:', err)
  }
}

onMounted(() => {
  loadMerchantInfo()
  loadOaUnreadCount()
  const timer = setInterval(() => {
    loadOaUnreadCount()
  }, 30000)
  
  onUnmounted(() => {
    clearInterval(timer)
  })
})
</script>

<template>
  <div class="flex h-screen bg-gray-100">
    <aside
      :class="[
        'bg-white border-r border-gray-200 shadow-md transition-all duration-300 overflow-hidden flex flex-col',
        isCollapse ? 'w-16' : 'w-52'
      ]"
    >
      <div class="h-[60px] flex items-center justify-center gap-2 text-green-500 text-lg font-bold border-b border-gray-200 bg-white shadow-sm shrink-0">
        <i class="fa fa-paw text-2xl"></i>
        <span v-if="!isCollapse" class="whitespace-nowrap">{{ merchantInfo?.name || '商家后台' }}</span>
      </div>
      
      <nav class="flex-1 overflow-y-auto py-2">
        <ul class="space-y-1 px-2">
          <template v-for="item in menuItems" :key="item.key">
            <li v-if="item.children && item.children.length > 0">
              <button
                @click="toggleMenu(item.key)"
                :class="[
                  'w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-left',
                  hasActiveChild(item) ? 'bg-green-500 text-white' : 'text-gray-700 hover:bg-gray-100'
                ]"
              >
                <component 
                  v-if="item.icon" 
                  :is="item.icon" 
                  :size="20" 
                  :class="['shrink-0', isCollapse && 'mx-auto']" 
                />
                <span v-if="!isCollapse" class="flex-1 whitespace-nowrap">{{ item.label }}</span>
                <svg
                  v-if="!isCollapse"
                  :class="[
                    'w-4 h-4 transition-transform duration-200',
                    isMenuExpanded(item.key) ? 'rotate-180' : ''
                  ]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <ul
                v-show="isMenuExpanded(item.key) && !isCollapse"
                class="mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"
              >
                <template v-for="child in item.children" :key="child.key">
                  <li v-if="child.children && child.children.length > 0">
                    <button
                      @click="toggleMenu(child.key)"
                      :class="[
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-left text-sm',
                        hasActiveChild(child) ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                      ]"
                    >
                      <FileText :size="16" class="shrink-0" />
                      <span class="flex-1 whitespace-nowrap">{{ child.label }}</span>
                      <svg
                        :class="[
                          'w-3 h-3 transition-transform duration-200',
                          isMenuExpanded(child.key) ? 'rotate-180' : ''
                        ]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    <ul
                      v-show="isMenuExpanded(child.key)"
                      class="mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"
                    >
                      <li v-for="grandchild in child.children" :key="grandchild.key">
                        <RouterLink
                          :to="grandchild.key"
                          :class="[
                            'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm',
                            isActive(grandchild.key)
                              ? 'bg-green-500 text-white'
                              : 'text-gray-600 hover:bg-gray-100'
                          ]"
                        >
                          <FileText :size="14" class="shrink-0" />
                          <span class="whitespace-nowrap">{{ grandchild.label }}</span>
                        </RouterLink>
                      </li>
                    </ul>
                  </li>
                  <li v-else>
                    <RouterLink
                      :to="child.key"
                      :class="[
                        'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm',
                        isActive(child.key)
                          ? 'bg-green-500 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      ]"
                    >
                      <FileText :size="16" class="shrink-0" />
                      <span class="whitespace-nowrap">{{ child.label }}</span>
                    </RouterLink>
                  </li>
                </template>
              </ul>
            </li>
            <li v-else>
              <RouterLink
                :to="item.key"
                :class="[
                  'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200',
                  isActive(item.key)
                    ? 'bg-green-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                ]"
              >
                <component 
                  v-if="item.icon" 
                  :is="item.icon" 
                  :size="20" 
                  :class="['shrink-0', isCollapse && 'mx-auto']" 
                />
                <span v-if="!isCollapse" class="whitespace-nowrap">{{ item.label }}</span>
              </RouterLink>
            </li>
          </template>
          
          <li>
            <button
              @click="toggleMenu('crm-main')"
              :class="[
                'w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-left',
                hasActiveChild({ key: 'crm-main', label: '', children: crmMenuItems }) ? 'bg-green-500 text-white' : 'text-gray-700 hover:bg-gray-100'
              ]"
            >
              <User :size="20" :class="['shrink-0', isCollapse && 'mx-auto']" />
              <span v-if="!isCollapse" class="flex-1 whitespace-nowrap">CRM 管理</span>
              <svg
                v-if="!isCollapse"
                :class="[
                  'w-4 h-4 transition-transform duration-200',
                  isMenuExpanded('crm-main') ? 'rotate-180' : ''
                ]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            <ul
              v-show="isMenuExpanded('crm-main') && !isCollapse"
              class="mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"
            >
              <li v-for="crmItem in crmMenuItems" :key="crmItem.key">
                <template v-if="crmItem.children && crmItem.children.length > 0">
                  <button
                    @click="toggleMenu(crmItem.key)"
                    :class="[
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-left text-sm',
                      hasActiveChild(crmItem) ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                    ]"
                  >
                    <component v-if="crmItem.icon" :is="crmItem.icon" :size="16" class="shrink-0" />
                    <FileText v-else :size="16" class="shrink-0" />
                    <span class="flex-1 whitespace-nowrap">{{ crmItem.label }}</span>
                    <svg
                      :class="[
                        'w-3 h-3 transition-transform duration-200',
                        isMenuExpanded(crmItem.key) ? 'rotate-180' : ''
                      ]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  <ul
                    v-show="isMenuExpanded(crmItem.key)"
                    class="mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"
                  >
                    <li v-for="subItem in crmItem.children" :key="subItem.key">
                      <RouterLink
                        :to="subItem.key"
                        :class="[
                          'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm',
                          isActive(subItem.key)
                            ? 'bg-green-500 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                        ]"
                      >
                        <FileText :size="14" class="shrink-0" />
                        <span class="whitespace-nowrap">{{ subItem.label }}</span>
                      </RouterLink>
                    </li>
                  </ul>
                </template>
                <template v-else>
                  <RouterLink
                    :to="crmItem.key"
                    :class="[
                      'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm',
                      isActive(crmItem.key)
                        ? 'bg-green-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    ]"
                  >
                    <component v-if="crmItem.icon" :is="crmItem.icon" :size="16" class="shrink-0" />
                    <FileText v-else :size="16" class="shrink-0" />
                    <span class="whitespace-nowrap">{{ crmItem.label }}</span>
                  </RouterLink>
                </template>
              </li>
            </ul>
          </li>
          
          <li>
            <button
              @click="toggleMenu('oa-main')"
              :class="[
                'w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-left',
                hasActiveChild({ key: 'oa-main', label: '', children: oaMenuItems }) ? 'bg-green-500 text-white' : 'text-gray-700 hover:bg-gray-100'
              ]"
            >
              <Building2 :size="20" :class="['shrink-0', isCollapse && 'mx-auto']" />
              <span v-if="!isCollapse" class="flex-1 whitespace-nowrap">OA 管理</span>
              <svg
                v-if="!isCollapse"
                :class="[
                  'w-4 h-4 transition-transform duration-200',
                  isMenuExpanded('oa-main') ? 'rotate-180' : ''
                ]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            <ul
              v-show="isMenuExpanded('oa-main') && !isCollapse"
              class="mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1"
            >
              <li v-for="oaItem in oaMenuItems.slice(1)" :key="oaItem.key">
                <RouterLink
                  :to="oaItem.key"
                  :class="[
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm',
                    isActive(oaItem.key)
                      ? 'bg-green-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  ]"
                >
                  <FileText :size="16" class="shrink-0" />
                  <span class="whitespace-nowrap">{{ oaItem.label }}</span>
                </RouterLink>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header class="h-[60px] bg-green-500 text-white flex items-center justify-between px-6 shadow-lg shrink-0">
        <div class="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            class="text-white hover:bg-white/20"
            @click="isCollapse = !isCollapse"
          >
            <component :is="isCollapse ? ChevronsRight : ChevronsLeft" :size="20" />
          </Button>
        </div>
        
        <div class="flex items-center gap-4">
          <div class="relative">
            <Button 
              variant="ghost" 
              size="icon" 
              class="text-white hover:bg-white/20 relative"
              @click="messageCenterVisible = true"
            >
              <Bell :size="20" />
              <span 
                v-if="oaUnreadCount > 0"
                class="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-xs flex items-center justify-center px-1"
              >
                {{ oaUnreadCount > 99 ? '99+' : oaUnreadCount }}
              </span>
            </Button>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <button class="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/20">
                <img
                  :src="merchantInfo?.logo || 'https://via.placeholder.com/32'"
                  alt="商家头像"
                  class="w-8 h-8 rounded-full object-cover"
                >
                <span class="hidden sm:inline">{{ merchantInfo?.name || '商家' }}</span>
                <i class="fa fa-caret-down text-white ml-1"></i>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-48">
              <DropdownMenuLabel>我的账户</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem class="cursor-pointer" @select="router.push('/merchant/shop/settings')">
                <Settings :size="16" class="mr-2" />
                店铺设置
              </DropdownMenuItem>
              <DropdownMenuItem class="cursor-pointer" @select="handleLogout">
                <LogOut :size="16" class="mr-2" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main class="flex-1 overflow-y-auto p-6 bg-gray-100 relative">
        <div 
          v-if="loading"
          class="absolute inset-0 bg-white/80 flex items-center justify-center z-50"
        >
          <div class="flex flex-col items-center gap-3">
            <div class="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            <span class="text-gray-600">加载中...</span>
          </div>
        </div>
        <router-view />
      </main>
    </div>
    
    <OaMessageCenter v-model:visible="messageCenterVisible" />
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  aside {
    position: fixed;
    left: 0;
    top: 60px;
    z-index: 1000;
    height: calc(100vh - 60px);
  }
}
</style>
