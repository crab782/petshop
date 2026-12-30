// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/MerchantLayout.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAside, ElBadge, ElButton, ElContainer, ElDropdown, ElDropdownItem, ElDropdownMenu, ElHeader, ElIcon, ElMain, ElMenu, ElMenuItem, ElSubMenu } from '@/migration/compat/element'
import { ref, computed, onMounted, onUnmounted, watch } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { ElMessage } from '@/migration/compat/element'
import { getMerchantInfo, type MerchantInfo } from '@/api/merchant'
import { useAsync } from '@/migration/compat/composables'
import { getUnreadCount } from '@/api/merchant/oa/reminder'
import { OaMessageCenter } from '@/components/OaMessageCenter'
import './MerchantLayout.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'


export const MerchantLayout = MerchantLayoutPage
export default function MerchantLayoutPage() {
  const __vm = useCompatSetup(() => {
const { HomeFilled, ShoppingBag, Calendar, Grid, Star, SwitchButton, Bell, ArrowDown, Setting, List, Goods, Document, DataLine, TrendCharts, FolderOpened, Fold, Expand, Notebook, OfficeBuilding, User, Wallet, DataAnalysis, Ticket, Service, Connection, Menu, Timer, Postcard, Operation, Monitor, Odometer, DataBoard, DocumentChecked, Warning, Switch, Download, Upload, Rank, Money, CircleClose, Grid: GridIcon, Location, ColdDrink, DocumentCopy, Coin, Shop } = ElementPlusIcons





const router = useRouter()
const route = useRoute()
const isCollapse = ref(false)
const messageCenterVisible = ref(false)
const oaUnreadCount = ref(0)

// 商家信息
const merchantInfo = ref<MerchantInfo | null>(null)

// 使用 useAsync 处理 API 调用
const { loading, error, execute: fetchMerchantInfo } = useAsync(getMerchantInfo)

// 静态菜单数据，避免每次渲染重新创建
const menuItems = [
  { key: '/merchant/home', icon: HomeFilled, label: '后台首页' },
  { 
    key: '/merchant/shop', 
    icon: Shop, 
    label: '店铺管理',
    children: [
      { key: '/merchant/shop/info', label: '店铺信息' },
      { key: '/merchant/shop/staff', label: '人员管理' },
      { key: '/merchant/shop/settings', label: '店铺设置' },
      { key: '/merchant/shop/statistics', label: '数据统计' }
    ]
  },
  { key: '/merchant/appointments', icon: Calendar, label: '预约订单列表' },
  { key: '/merchant/services', icon: Grid, label: '服务管理' },
  { key: '/merchant/medical-record', icon: Notebook, label: '病历管理' },
  { key: '/merchant/reviews', icon: Star, label: '服务评价列表' },
  { key: '/merchant/orders', icon: List, label: '服务订单' },
  { key: '/merchant/products', icon: Goods, label: '商品管理' },
  { key: '/merchant/product-orders', icon: Document, label: '商品订单' },
  { key: '/merchant/categories', icon: FolderOpened, label: '分类管理' },
  { key: '/merchant/stats/appointments', icon: DataLine, label: '预约统计' },
  { key: '/merchant/stats/revenue', icon: TrendCharts, label: '营收统计' },
  {
    key: '/merchant/his',
    icon: Odometer,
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
    icon: DataAnalysis, 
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
        icon: Grid,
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
        icon: Calendar,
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
        icon: Timer,
        children: [
          { key: '/merchant/pms/service-records', label: '服务记录列表' },
          { key: '/merchant/pms/service-records/detail', label: '服务记录详情' },
          { key: '/merchant/pms/service-records/feedback', label: '服务反馈' },
          { key: '/merchant/pms/service-records/quality', label: '质量监控' },
          { key: '/merchant/pms/service-records/exceptions', label: '服务异常' }
        ]
      },
      { 
        key: '/merchant/pms/technicians', 
        label: '技师管理',
        icon: User,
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
    icon: Setting, 
    label: 'ERP 系统',
    children: [
      { 
        key: '/merchant/erp/inventory', 
        label: '库存管理',
        icon: Goods,
        children: [
          { key: '/merchant/erp/inventory', label: '库存概览', icon: DataBoard },
          { key: '/merchant/erp/inventory/product-list', label: '商品库存', icon: Goods },
          { key: '/merchant/erp/inventory/check', label: '库存盘点', icon: DocumentChecked },
          { key: '/merchant/erp/inventory/warning', label: '库存预警', icon: Warning },
          { key: '/merchant/erp/inventory/transfer', label: '库存调拨', icon: Switch },
          { key: '/merchant/erp/inventory/in-record', label: '入库记录', icon: Download },
          { key: '/merchant/erp/inventory/out-record', label: '出库记录', icon: Upload },
          { key: '/merchant/erp/inventory/ledger', label: '库存台账', icon: Notebook },
          { key: '/merchant/erp/inventory/report', label: '库存报表', icon: TrendCharts }
        ]
      },
      { 
        key: '/merchant/erp/purchase', 
        label: '采购管理',
        icon: Document,
        children: [
          { key: '/merchant/erp/purchase', label: '采购概览', icon: DataBoard },
          { key: '/merchant/erp/purchase/supplier-list', label: '供应商管理', icon: User },
          { key: '/merchant/erp/purchase/order-list', label: '采购订单', icon: Document },
          { key: '/merchant/erp/purchase/plan', label: '采购计划', icon: Calendar },
          { key: '/merchant/erp/purchase/check', label: '采购验收', icon: DocumentChecked },
          { key: '/merchant/erp/purchase/report', label: '采购报表', icon: TrendCharts }
        ]
      },
      { 
        key: '/merchant/erp/sales', 
        label: '销售管理',
        icon: DataAnalysis,
        children: [
          { key: '/merchant/erp/sales', label: '销售概览', icon: DataBoard },
          { key: '/merchant/erp/sales/statistics', label: '销售统计', icon: DataAnalysis },
          { key: '/merchant/erp/sales/analysis', label: '销售分析', icon: TrendCharts },
          { key: '/merchant/erp/sales/average-order', label: '客单价分析', icon: Money },
          { key: '/merchant/erp/sales/ranking', label: '销量排行', icon: Rank },
          { key: '/merchant/erp/sales/discount', label: '销售优惠', icon: Ticket },
          { key: '/merchant/erp/sales/exception', label: '销售异常', icon: CircleClose }
        ]
      },
      { 
        key: '/merchant/erp/warehouse', 
        label: '仓储管理',
        icon: OfficeBuilding,
        children: [
          { key: '/merchant/erp/warehouse', label: '仓储概览', icon: DataBoard },
          { key: '/merchant/erp/warehouse/warehouse-list', label: '仓库管理', icon: OfficeBuilding },
          { key: '/merchant/erp/warehouse/shelf-list', label: '货架管理', icon: GridIcon },
          { key: '/merchant/erp/warehouse/location', label: '库存定位', icon: Location },
          { key: '/merchant/erp/warehouse/staff', label: '仓储人员', icon: User },
          { key: '/merchant/erp/warehouse/cold-chain', label: '冷链监控', icon: ColdDrink }
        ]
      },
      { 
        key: '/merchant/erp/finance', 
        label: '财务管理',
        icon: Wallet,
        children: [
          { key: '/merchant/erp/finance', label: '财务概览', icon: DataBoard },
          { key: '/merchant/erp/finance/reconciliation', label: '营收对账', icon: DocumentCopy },
          { key: '/merchant/erp/finance/cost', label: '成本核算', icon: Coin },
          { key: '/merchant/erp/finance/profit', label: '利润分析', icon: TrendCharts },
          { key: '/merchant/erp/finance/expense', label: '费用管理', icon: Wallet },
          { key: '/merchant/erp/finance/reports', label: '财务报表', icon: Document },
          { key: '/merchant/erp/finance/invoice', label: '发票管理', icon: Ticket }
        ]
      }
    ]
  }
]

// CRM 管理子菜单
const crmMenuItems = [
  { 
    key: '/merchant/crm/dashboard', 
    label: 'CRM 数据看板', 
    icon: DataAnalysis 
  },
  { 
    key: '/merchant/crm/customers', 
    label: '客户管理', 
    icon: User,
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
    icon: Wallet,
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
    icon: Ticket,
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
    icon: Service,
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
    icon: Connection,
    children: [
      { key: '/merchant/crm/repurchase/analysis', label: '复购分析' },
      { key: '/merchant/crm/repurchase/reminder', label: '复购提醒' },
      { key: '/merchant/crm/repurchase/recommendation', label: '推荐管理' }
    ]
  }
]

// OA 管理子菜单
const oaMenuItems = [
  { key: '/merchant/oa', icon: OfficeBuilding, label: 'OA 管理' },
  { key: '/merchant/oa/approvals', label: '流程审批' },
  { key: '/merchant/oa/documents', label: '公文管理' },
  { key: '/merchant/oa/meetings', label: '会议管理' },
  { key: '/merchant/oa/tasks', label: '任务管理' },
  { key: '/merchant/oa/materials', label: '资料管理' }
]

// 检查会话状态
const checkSession = () => {
  // 临时禁用登录验证，方便直接访问页面进行测试
  return true
}

// 获取商家信息
const loadMerchantInfo = async () => {
  const result = await fetchMerchantInfo()
  if (result) {
    merchantInfo.value = result
  } else if (error.value) {
    ElMessage.error(error.value.message || '获取商家信息失败')
  }
}

// 登出功能
const handleLogout = () => {
  // 清除登录状态
  localStorage.removeItem('merchant_token')
  sessionStorage.removeItem('merchant_token')
  localStorage.removeItem('merchant_info')
  sessionStorage.removeItem('merchant_info')

  ElMessage.success('已退出登录')
  router.push('/merchant/login')
}

// 菜单选择处理
const handleMenuSelect = (path: string) => {
  if (path === '/logout') {
    handleLogout()
  } else {
    router.push(path)
  }
}

// 优化：监听路由变化，避免不必要的重渲染
const routePath = ref(route.path)
watch(() => route.path, (newPath) => {
  routePath.value = newPath
}, { deep: false })

// 加载 OA 未读消息数量
const loadOaUnreadCount = async () => {
  try {
    const result = await getUnreadCount()
    oaUnreadCount.value = result.data?.count || 0
  } catch (error) {
    console.error('获取 OA 未读消息失败:', error)
  }
}

// 组件挂载时获取商家信息
onMounted(() => {
  loadMerchantInfo()
  loadOaUnreadCount()
  // 定时刷新未读消息数量
  const timer = setInterval(() => {
    loadOaUnreadCount()
  }, 30000)
  
  onUnmounted(() => {
    clearInterval(timer)
  })
})

// 优化：确保组件销毁时清理资源
onUnmounted(() => {
  // 清理逻辑
})

    return { __jsx: () => (
<ElContainer className={"vs-bisqw9 merchant-layout"} loading={loading.value} element-loading-text={"加载中..."}><ElHeader className={"header"}><div className={"header-left"}><ElButton className={"menu-toggle"} text={true} onClick={(e) => { isCollapse.value = !isCollapse.value }}><ElIcon size={20}><DynamicComponent is={isCollapse.value ? Expand : Fold} /></ElIcon></ElButton>
<div className={"logo-area"}><i className={"fa fa-paw text-white text-2xl mr-2"} />
<span className={"merchant-name"}>{merchantInfo.value?.name || '商家后台'}</span></div></div>
<div className={"header-right"}><div className={"relative mr-4"}><ElBadge value={oaUnreadCount.value} hidden={oaUnreadCount.value === 0} type={"danger"}><ElButton className={"notification-btn"} text={true} onClick={(e) => { messageCenterVisible.value = true }}><ElIcon ><Bell  /></ElIcon></ElButton></ElBadge></div>
<ElDropdown trigger={"click"} vSlotDropdown={() => (<><ElDropdownMenu ><ElDropdownItem onClick={(e) => { router.push('/merchant/shop/settings') }}><ElIcon ><Setting  /></ElIcon>
 店铺设置 </ElDropdownItem>
<ElDropdownItem onClick={handleLogout}><ElIcon ><SwitchButton  /></ElIcon>
 退出登录 </ElDropdownItem></ElDropdownMenu></>)}><div className={"user-info"}><img className={"user-avatar"} src={merchantInfo.value?.logo || 'https://via.placeholder.com/32'} alt={"商家头像"} />
<span className={"username"}>{merchantInfo.value?.name || '商家'}</span>
<i className={"fa fa-caret-down text-white ml-1"} /></div></ElDropdown></div></ElHeader>
<ElContainer className={"main-container"}><ElAside className={"aside"} width={isCollapse.value ? '64px' : '200px'}><ElMenu className={"menu"} defaultActive={routePath.value} collapse={isCollapse.value} collapseTransition={false} router={true}>{(menuItems.filter(m => !m.children))?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon} /></ElIcon></ElMenuItem>))}
<ElSubMenu index={"/merchant/shop"} vSlotTitle={() => (<><ElIcon ><Shop  /></ElIcon>
<span >店铺管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/shop')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/his"} vSlotTitle={() => (<><ElIcon ><Odometer  /></ElIcon>
<span >HIS 系统</span></>)}>{(menuItems.find(m => m.key === '/merchant/his')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/crm-main"} vSlotTitle={() => (<><ElIcon ><User  /></ElIcon>
<span >CRM 管理</span></>)}><ElMenuItem key={"/merchant/crm/dashboard"} index={'/merchant/crm/dashboard'} vSlotTitle={() => (<>CRM 数据看板</>)}><ElIcon ><DataAnalysis  /></ElIcon></ElMenuItem>
<ElSubMenu index={"/merchant/crm/customers-parent"} vSlotTitle={() => (<><ElIcon ><User  /></ElIcon>
<span >客户管理</span></>)}><ElMenuItem key={"/merchant/crm/customers"} index={'/merchant/crm/customers'} vSlotTitle={() => (<>客户列表</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/tags"} index={'/merchant/crm/tags'} vSlotTitle={() => (<>标签管理</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/followups"} index={'/merchant/crm/followups'} vSlotTitle={() => (<>跟进记录</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem></ElSubMenu>
<ElSubMenu index={"/merchant/crm/members-parent"} vSlotTitle={() => (<><ElIcon ><Wallet  /></ElIcon>
<span >会员管理</span></>)}><ElMenuItem key={"/merchant/crm/members"} index={'/merchant/crm/members'} vSlotTitle={() => (<>会员列表</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/members/expiring"} index={'/merchant/crm/members/expiring'} vSlotTitle={() => (<>即将过期</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/levels"} index={'/merchant/crm/levels'} vSlotTitle={() => (<>会员等级</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/points"} index={'/merchant/crm/points'} vSlotTitle={() => (<>积分管理</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem></ElSubMenu>
<ElSubMenu index={"/merchant/crm/marketing-parent"} vSlotTitle={() => (<><ElIcon ><Ticket  /></ElIcon>
<span >营销管理</span></>)}><ElMenuItem key={"/merchant/crm/marketing/campaigns"} index={'/merchant/crm/marketing/campaigns'} vSlotTitle={() => (<>营销活动</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/marketing/coupons"} index={'/merchant/crm/marketing/coupons'} vSlotTitle={() => (<>优惠券管理</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/marketing/stats"} index={'/merchant/crm/marketing/stats'} vSlotTitle={() => (<>营销统计</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem></ElSubMenu>
<ElSubMenu index={"/merchant/crm/service-parent"} vSlotTitle={() => (<><ElIcon ><Service  /></ElIcon>
<span >客户服务</span></>)}><ElMenuItem key={"/merchant/crm/service/requests"} index={'/merchant/crm/service/requests'} vSlotTitle={() => (<>服务请求</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/service/satisfaction"} index={'/merchant/crm/service/satisfaction'} vSlotTitle={() => (<>满意度调查</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/service/complaints"} index={'/merchant/crm/service/complaints'} vSlotTitle={() => (<>投诉处理</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem></ElSubMenu>
<ElSubMenu index={"/merchant/crm/repurchase-parent"} vSlotTitle={() => (<><ElIcon ><Connection  /></ElIcon>
<span >复购管理</span></>)}><ElMenuItem key={"/merchant/crm/repurchase/analysis"} index={'/merchant/crm/repurchase/analysis'} vSlotTitle={() => (<>复购分析</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/repurchase/reminder"} index={'/merchant/crm/repurchase/reminder'} vSlotTitle={() => (<>复购提醒</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>
<ElMenuItem key={"/merchant/crm/repurchase/recommendation"} index={'/merchant/crm/repurchase/recommendation'} vSlotTitle={() => (<>推荐管理</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem></ElSubMenu></ElSubMenu>
<ElSubMenu index={"/merchant/oa"} vSlotTitle={() => (<><ElIcon ><OfficeBuilding  /></ElIcon>
<span >OA 管理</span></>)}>{(oaMenuItems.slice(1))?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon || Document} /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/erp"} vSlotTitle={() => (<><ElIcon ><Setting  /></ElIcon>
<span >ERP 系统</span></>)}><ElSubMenu index={"/merchant/erp/inventory"} vSlotTitle={() => (<><ElIcon ><Goods  /></ElIcon>
<span >库存管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/erp/inventory')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon || Document} /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/erp/purchase"} vSlotTitle={() => (<><ElIcon ><Document  /></ElIcon>
<span >采购管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/erp/purchase')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon || Document} /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/erp/sales"} vSlotTitle={() => (<><ElIcon ><DataAnalysis  /></ElIcon>
<span >销售管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/erp/sales')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon || Document} /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/erp/warehouse"} vSlotTitle={() => (<><ElIcon ><OfficeBuilding  /></ElIcon>
<span >仓储管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/erp/warehouse')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon || Document} /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/erp/finance"} vSlotTitle={() => (<><ElIcon ><Wallet  /></ElIcon>
<span >财务管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/erp/finance')?.children)?.map((item) => (<ElMenuItem key={item.key} index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon || Document} /></ElIcon></ElMenuItem>))}</ElSubMenu></ElSubMenu>
<ElSubMenu index={"/merchant/pms-main"} vSlotTitle={() => (<><ElIcon ><Menu  /></ElIcon>
<span >PMS 服务管理</span></>)}><ElSubMenu index={"/merchant/pms/service-items-parent"} vSlotTitle={() => (<><ElIcon ><Grid  /></ElIcon>
<span >服务项目管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/pms/service-items')?.children)?.map((subItem) => (<ElMenuItem key={subItem.key} index={subItem.key} vSlotTitle={() => (<>{subItem.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/pms/appointments-parent"} vSlotTitle={() => (<><ElIcon ><Calendar  /></ElIcon>
<span >预约管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/pms/appointments')?.children)?.map((subItem) => (<ElMenuItem key={subItem.key} index={subItem.key} vSlotTitle={() => (<>{subItem.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/pms/service-records-parent"} vSlotTitle={() => (<><ElIcon ><Timer  /></ElIcon>
<span >服务过程管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/pms/service-records')?.children)?.map((subItem) => (<ElMenuItem key={subItem.key} index={subItem.key} vSlotTitle={() => (<>{subItem.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/pms/technicians-parent"} vSlotTitle={() => (<><ElIcon ><User  /></ElIcon>
<span >技师管理</span></>)}>{(menuItems.find(m => m.key === '/merchant/pms/technicians')?.children)?.map((subItem) => (<ElMenuItem key={subItem.key} index={subItem.key} vSlotTitle={() => (<>{subItem.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu>
<ElSubMenu index={"/merchant/pms/analysis-parent"} vSlotTitle={() => (<><ElIcon ><DataAnalysis  /></ElIcon>
<span >数据分析</span></>)}>{(menuItems.find(m => m.key === '/merchant/pms/analysis')?.children)?.map((subItem) => (<ElMenuItem key={subItem.key} index={subItem.key} vSlotTitle={() => (<>{subItem.label}</>)}><ElIcon ><Document  /></ElIcon></ElMenuItem>))}</ElSubMenu></ElSubMenu></ElMenu></ElAside>
<ElMain className={"main"}><router-view  /></ElMain></ElContainer>
<OaMessageCenter modelValue={messageCenterVisible.value} onUpdate={(v) => { messageCenterVisible.value = v }} /></ElContainer>
    ) }
  })
  return __vm.__jsx()
}
