<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { HomeFilled, ShoppingBag, Calendar, Grid, Star, SwitchButton, Bell, ArrowDown, Setting, List, Goods, Document, DataLine, TrendCharts, FolderOpened, Fold, Expand, Notebook, OfficeBuilding, User, Wallet, VipCard, DataAnalysis, Ticket, Service, Connection, Menu, Timer, Postcard, Operation, Monitor, Odometer, DataBoard, DocumentChecked, Warning, Switch, Download, Upload, Rank, Money, CircleClose, Grid as GridIcon, Location, Temperature, DocumentCopy, Coin, Shop } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getMerchantInfo, type MerchantInfo } from '@/api/merchant'
import { useAsync } from '@/composables'
import { getUnreadCount } from '@/api/merchant/oa/reminder'
import OaMessageCenter from '@/components/OaMessageCenter.vue'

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
          { key: '/merchant/pms/service-feedback', label: '服务反馈' },
          { key: '/merchant/pms/service-quality', label: '质量监控' },
          { key: '/merchant/pms/service-exceptions', label: '服务异常' }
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
          { key: '/merchant/erp/inventory/overview', label: '库存概览', icon: DataBoard },
          { key: '/merchant/erp/inventory/products', label: '商品库存', icon: Goods },
          { key: '/merchant/erp/inventory/check', label: '库存盘点', icon: DocumentChecked },
          { key: '/merchant/erp/inventory/warning', label: '库存预警', icon: Warning },
          { key: '/merchant/erp/inventory/transfer', label: '库存调拨', icon: Switch },
          { key: '/merchant/erp/inventory/inbound', label: '入库记录', icon: Download },
          { key: '/merchant/erp/inventory/outbound', label: '出库记录', icon: Upload },
          { key: '/merchant/erp/inventory/ledger', label: '库存台账', icon: Notebook },
          { key: '/merchant/erp/inventory/reports', label: '库存报表', icon: TrendCharts }
        ]
      },
      { 
        key: '/merchant/erp/purchase', 
        label: '采购管理',
        icon: Document,
        children: [
          { key: '/merchant/erp/purchase/overview', label: '采购概览', icon: DataBoard },
          { key: '/merchant/erp/purchase/suppliers', label: '供应商管理', icon: User },
          { key: '/merchant/erp/purchase/orders', label: '采购订单', icon: Document },
          { key: '/merchant/erp/purchase/plan', label: '采购计划', icon: Calendar },
          { key: '/merchant/erp/purchase/check', label: '采购验收', icon: DocumentChecked },
          { key: '/merchant/erp/purchase/reports', label: '采购报表', icon: TrendCharts }
        ]
      },
      { 
        key: '/merchant/erp/sales', 
        label: '销售管理',
        icon: DataAnalysis,
        children: [
          { key: '/merchant/erp/sales/overview', label: '销售概览', icon: DataBoard },
          { key: '/merchant/erp/sales/statistics', label: '销售统计', icon: DataAnalysis },
          { key: '/merchant/erp/sales/analysis', label: '销售分析', icon: TrendCharts },
          { key: '/merchant/erp/sales/avg-price', label: '客单价分析', icon: Money },
          { key: '/merchant/erp/sales/ranking', label: '销量排行', icon: Rank },
          { key: '/merchant/erp/sales/promotion', label: '销售优惠', icon: Ticket },
          { key: '/merchant/erp/sales/exceptions', label: '销售异常', icon: CircleClose }
        ]
      },
      { 
        key: '/merchant/erp/warehouse', 
        label: '仓储管理',
        icon: OfficeBuilding,
        children: [
          { key: '/merchant/erp/warehouse/overview', label: '仓储概览', icon: DataBoard },
          { key: '/merchant/erp/warehouse/management', label: '仓库管理', icon: OfficeBuilding },
          { key: '/merchant/erp/warehouse/shelves', label: '货架管理', icon: GridIcon },
          { key: '/merchant/erp/warehouse/location', label: '库存定位', icon: Location },
          { key: '/merchant/erp/warehouse/staff', label: '仓储人员', icon: User },
          { key: '/merchant/erp/warehouse/monitor', label: '冷链监控', icon: Temperature }
        ]
      },
      { 
        key: '/merchant/erp/finance', 
        label: '财务管理',
        icon: Wallet,
        children: [
          { key: '/merchant/erp/finance/overview', label: '财务概览', icon: DataBoard },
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
</script>

<template>
  <el-container class="merchant-layout" v-loading="loading" element-loading-text="加载中...">
    <el-header class="header">
      <div class="header-left">
        <el-button text @click="isCollapse = !isCollapse" class="menu-toggle">
          <el-icon :size="20"><component :is="isCollapse ? Expand : Fold" /></el-icon>
        </el-button>
        <div class="logo-area">
          <i class="fa fa-paw text-white text-2xl mr-2"></i>
          <span class="merchant-name">{{ merchantInfo?.name || '商家后台' }}</span>
        </div>
      </div>
      <div class="header-right">
        <div class="relative mr-4">
          <el-badge :value="oaUnreadCount" :hidden="oaUnreadCount === 0" type="danger">
            <el-button text class="notification-btn" @click="messageCenterVisible = true">
              <el-icon><Bell /></el-icon>
            </el-button>
          </el-badge>
        </div>
        <el-dropdown trigger="click">
          <div class="user-info">
            <img
              :src="merchantInfo?.logo || 'https://via.placeholder.com/32'"
              alt="商家头像"
              class="user-avatar"
            >
            <span class="username">{{ merchantInfo?.name || '商家' }}</span>
            <i class="fa fa-caret-down text-white ml-1"></i>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="router.push('/merchant/shop/settings')">
                <el-icon><Setting /></el-icon>
                店铺设置
              </el-dropdown-item>
              <el-dropdown-item @click="handleLogout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container class="main-container">
      <el-aside :width="isCollapse ? '64px' : '200px'" class="aside">
        <el-menu
          :default-active="routePath"
          :collapse="isCollapse"
          :collapse-transition="false"
          class="menu"
          router
        >
          <!-- 普通菜单项 -->
          <el-menu-item
            v-for="item in menuItems.filter(m => !m.children)"
            :key="item.key"
            :index="item.key"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.label }}</template>
          </el-menu-item>
          
          <!-- 店铺管理主菜单 -->
          <el-sub-menu index="/merchant/shop">
            <template #title>
              <el-icon><Shop /></el-icon>
              <span>店铺管理</span>
            </template>
            <el-menu-item
              v-for="item in menuItems.find(m => m.key === '/merchant/shop')?.children"
              :key="item.key"
              :index="item.key"
            >
              <el-icon><Document /></el-icon>
              <template #title>{{ item.label }}</template>
            </el-menu-item>
          </el-sub-menu>
          
          <!-- HIS 系统主菜单 -->
          <el-sub-menu index="/merchant/his">
            <template #title>
              <el-icon><Odometer /></el-icon>
              <span>HIS 系统</span>
            </template>
            <el-menu-item
              v-for="item in menuItems.find(m => m.key === '/merchant/his')?.children"
              :key="item.key"
              :index="item.key"
            >
              <el-icon><Document /></el-icon>
              <template #title>{{ item.label }}</template>
            </el-menu-item>
          </el-sub-menu>
          
          <!-- CRM 管理主菜单 -->
          <el-sub-menu index="/merchant/crm-main">
            <template #title>
              <el-icon><User /></el-icon>
              <span>CRM 管理</span>
            </template>
            
            <!-- CRM 数据看板 -->
            <el-menu-item
              key="/merchant/crm/dashboard"
              :index="'/merchant/crm/dashboard'"
            >
              <el-icon><DataAnalysis /></el-icon>
              <template #title>CRM 数据看板</template>
            </el-menu-item>
            
            <!-- 客户管理 -->
            <el-sub-menu index="/merchant/crm/customers-parent">
              <template #title>
                <el-icon><User /></el-icon>
                <span>客户管理</span>
              </template>
              <el-menu-item
                key="/merchant/crm/customers"
                :index="'/merchant/crm/customers'"
              >
                <el-icon><Document /></el-icon>
                <template #title>客户列表</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/tags"
                :index="'/merchant/crm/tags'"
              >
                <el-icon><Document /></el-icon>
                <template #title>标签管理</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/followups"
                :index="'/merchant/crm/followups'"
              >
                <el-icon><Document /></el-icon>
                <template #title>跟进记录</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 会员管理 -->
            <el-sub-menu index="/merchant/crm/members-parent">
              <template #title>
                <el-icon><Wallet /></el-icon>
                <span>会员管理</span>
              </template>
              <el-menu-item
                key="/merchant/crm/members"
                :index="'/merchant/crm/members'"
              >
                <el-icon><Document /></el-icon>
                <template #title>会员列表</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/members/expiring"
                :index="'/merchant/crm/members/expiring'"
              >
                <el-icon><Document /></el-icon>
                <template #title>即将过期</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/levels"
                :index="'/merchant/crm/levels'"
              >
                <el-icon><Document /></el-icon>
                <template #title>会员等级</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/points"
                :index="'/merchant/crm/points'"
              >
                <el-icon><Document /></el-icon>
                <template #title>积分管理</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 营销管理 -->
            <el-sub-menu index="/merchant/crm/marketing-parent">
              <template #title>
                <el-icon><Ticket /></el-icon>
                <span>营销管理</span>
              </template>
              <el-menu-item
                key="/merchant/crm/marketing/campaigns"
                :index="'/merchant/crm/marketing/campaigns'"
              >
                <el-icon><Document /></el-icon>
                <template #title>营销活动</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/marketing/coupons"
                :index="'/merchant/crm/marketing/coupons'"
              >
                <el-icon><Document /></el-icon>
                <template #title>优惠券管理</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/marketing/stats"
                :index="'/merchant/crm/marketing/stats'"
              >
                <el-icon><Document /></el-icon>
                <template #title>营销统计</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 客户服务 -->
            <el-sub-menu index="/merchant/crm/service-parent">
              <template #title>
                <el-icon><Service /></el-icon>
                <span>客户服务</span>
              </template>
              <el-menu-item
                key="/merchant/crm/service/requests"
                :index="'/merchant/crm/service/requests'"
              >
                <el-icon><Document /></el-icon>
                <template #title>服务请求</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/service/satisfaction"
                :index="'/merchant/crm/service/satisfaction'"
              >
                <el-icon><Document /></el-icon>
                <template #title>满意度调查</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/service/complaints"
                :index="'/merchant/crm/service/complaints'"
              >
                <el-icon><Document /></el-icon>
                <template #title>投诉处理</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 复购管理 -->
            <el-sub-menu index="/merchant/crm/repurchase-parent">
              <template #title>
                <el-icon><Connection /></el-icon>
                <span>复购管理</span>
              </template>
              <el-menu-item
                key="/merchant/crm/repurchase/analysis"
                :index="'/merchant/crm/repurchase/analysis'"
              >
                <el-icon><Document /></el-icon>
                <template #title>复购分析</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/repurchase/reminder"
                :index="'/merchant/crm/repurchase/reminder'"
              >
                <el-icon><Document /></el-icon>
                <template #title>复购提醒</template>
              </el-menu-item>
              <el-menu-item
                key="/merchant/crm/repurchase/recommendation"
                :index="'/merchant/crm/repurchase/recommendation'"
              >
                <el-icon><Document /></el-icon>
                <template #title>推荐管理</template>
              </el-menu-item>
            </el-sub-menu>
          </el-sub-menu>
          
          <!-- OA 管理 -->
          <el-sub-menu index="/merchant/oa">
            <template #title>
              <el-icon><OfficeBuilding /></el-icon>
              <span>OA 管理</span>
            </template>
            <el-menu-item
              v-for="item in oaMenuItems.slice(1)"
              :key="item.key"
              :index="item.key"
            >
              <el-icon><component :is="item.icon || Document" /></el-icon>
              <template #title>{{ item.label }}</template>
            </el-menu-item>
          </el-sub-menu>
          
          <!-- ERP 系统 -->
          <el-sub-menu index="/merchant/erp">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>ERP 系统</span>
            </template>
            
            <!-- 库存管理 -->
            <el-sub-menu index="/merchant/erp/inventory">
              <template #title>
                <el-icon><Goods /></el-icon>
                <span>库存管理</span>
              </template>
              <el-menu-item
                v-for="item in menuItems.find(m => m.key === '/merchant/erp/inventory')?.children"
                :key="item.key"
                :index="item.key"
              >
                <el-icon><component :is="item.icon || Document" /></el-icon>
                <template #title>{{ item.label }}</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 采购管理 -->
            <el-sub-menu index="/merchant/erp/purchase">
              <template #title>
                <el-icon><Document /></el-icon>
                <span>采购管理</span>
              </template>
              <el-menu-item
                v-for="item in menuItems.find(m => m.key === '/merchant/erp/purchase')?.children"
                :key="item.key"
                :index="item.key"
              >
                <el-icon><component :is="item.icon || Document" /></el-icon>
                <template #title>{{ item.label }}</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 销售管理 -->
            <el-sub-menu index="/merchant/erp/sales">
              <template #title>
                <el-icon><DataAnalysis /></el-icon>
                <span>销售管理</span>
              </template>
              <el-menu-item
                v-for="item in menuItems.find(m => m.key === '/merchant/erp/sales')?.children"
                :key="item.key"
                :index="item.key"
              >
                <el-icon><component :is="item.icon || Document" /></el-icon>
                <template #title>{{ item.label }}</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 仓储管理 -->
            <el-sub-menu index="/merchant/erp/warehouse">
              <template #title>
                <el-icon><OfficeBuilding /></el-icon>
                <span>仓储管理</span>
              </template>
              <el-menu-item
                v-for="item in menuItems.find(m => m.key === '/merchant/erp/warehouse')?.children"
                :key="item.key"
                :index="item.key"
              >
                <el-icon><component :is="item.icon || Document" /></el-icon>
                <template #title>{{ item.label }}</template>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 财务管理 -->
            <el-sub-menu index="/merchant/erp/finance">
              <template #title>
                <el-icon><Wallet /></el-icon>
                <span>财务管理</span>
              </template>
              <el-menu-item
                v-for="item in menuItems.find(m => m.key === '/merchant/erp/finance')?.children"
                :key="item.key"
                :index="item.key"
              >
                <el-icon><component :is="item.icon || Document" /></el-icon>
                <template #title>{{ item.label }}</template>
              </el-menu-item>
            </el-sub-menu>
          </el-sub-menu>
          
          <!-- PMS 服务管理 -->
            <el-sub-menu index="/merchant/pms-main">
              <template #title>
                <el-icon><Menu /></el-icon>
                <span>PMS 服务管理</span>
              </template>
              
              <!-- 服务项目管理 -->
              <el-sub-menu index="/merchant/pms/service-items-parent">
                <template #title>
                  <el-icon><Grid /></el-icon>
                  <span>服务项目管理</span>
                </template>
                <el-menu-item
                  v-for="subItem in menuItems.find(m => m.key === '/merchant/pms/service-items')?.children"
                  :key="subItem.key"
                  :index="subItem.key"
                >
                  <el-icon><Document /></el-icon>
                  <template #title>{{ subItem.label }}</template>
                </el-menu-item>
              </el-sub-menu>
              
              <!-- 预约管理 -->
              <el-sub-menu index="/merchant/pms/appointments-parent">
                <template #title>
                  <el-icon><Calendar /></el-icon>
                  <span>预约管理</span>
                </template>
                <el-menu-item
                  v-for="subItem in menuItems.find(m => m.key === '/merchant/pms/appointments')?.children"
                  :key="subItem.key"
                  :index="subItem.key"
                >
                  <el-icon><Document /></el-icon>
                  <template #title>{{ subItem.label }}</template>
                </el-menu-item>
              </el-sub-menu>
              
              <!-- 服务过程管理 -->
              <el-sub-menu index="/merchant/pms/service-records-parent">
                <template #title>
                  <el-icon><Timer /></el-icon>
                  <span>服务过程管理</span>
                </template>
                <el-menu-item
                  v-for="subItem in menuItems.find(m => m.key === '/merchant/pms/service-records')?.children"
                  :key="subItem.key"
                  :index="subItem.key"
                >
                  <el-icon><Document /></el-icon>
                  <template #title>{{ subItem.label }}</template>
                </el-menu-item>
              </el-sub-menu>
              
              <!-- 技师管理 -->
              <el-sub-menu index="/merchant/pms/technicians-parent">
                <template #title>
                  <el-icon><User /></el-icon>
                  <span>技师管理</span>
                </template>
                <el-menu-item
                  v-for="subItem in menuItems.find(m => m.key === '/merchant/pms/technicians')?.children"
                  :key="subItem.key"
                  :index="subItem.key"
                >
                  <el-icon><Document /></el-icon>
                  <template #title>{{ subItem.label }}</template>
                </el-menu-item>
              </el-sub-menu>
              
              <!-- 数据分析 -->
              <el-sub-menu index="/merchant/pms/analysis-parent">
                <template #title>
                  <el-icon><DataAnalysis /></el-icon>
                  <span>数据分析</span>
                </template>
                <el-menu-item
                  v-for="subItem in menuItems.find(m => m.key === '/merchant/pms/analysis')?.children"
                  :key="subItem.key"
                  :index="subItem.key"
                >
                  <el-icon><Document /></el-icon>
                  <template #title>{{ subItem.label }}</template>
                </el-menu-item>
              </el-sub-menu>
            </el-sub-menu>
        </el-menu>
      </el-aside>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
    
    <!-- OA 消息中心 -->
    <OaMessageCenter v-model:visible="messageCenterVisible" />
  </el-container>
</template>

<style scoped>
.merchant-layout {
  height: 100vh;
  width: 100%;
  /* 使用全局字体变量 */
  font-family: var(--font-family-base);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #4CAF50;
  color: white;
  padding: 0 24px;
  height: 60px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-toggle {
  color: white;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 8px;
}

.merchant-name {
  font-size: 20px;
  font-weight: bold;
  color: white;
}

.header-right {
  display: flex;
  align-items: center;
}

.notification-btn {
  color: white;
  position: relative;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  transition: all 0.3s ease;
  object-fit: cover;
}

.user-info:hover .user-avatar {
  transform: scale(1.05);
}

.username {
  color: white;
  font-size: 14px;
  font-weight: medium;
}

.main-container {
  height: calc(100vh - 60px);
  display: flex;
}

.aside {
  background-color: white;
  border-right: 1px solid #e0e0e0;
  transition: width 0.3s;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.menu {
  border-right: none;
  background-color: white;
  height: 100%;
}

:deep(.el-menu) {
  background-color: white;
  border-right: none;
}

:deep(.el-menu-item) {
  color: #333333;
  margin: 8px 12px;
  border-radius: 8px;
  height: 48px;
  line-height: 48px;
  transition: all 0.3s ease;
}

:deep(.el-menu-item:hover),
:deep(.el-menu-item.is-active) {
  background-color: #4CAF50;
  color: white;
  transform: translateX(4px);
}

.main {
  flex: 1;
  background: #f5f5f5;
  padding: 24px;
  overflow-y: auto;
  min-height: calc(100vh - 60px);
}

:deep(.el-dropdown-menu) {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: none;
}

:deep(.el-dropdown-item) {
  padding: 8px 16px;
  transition: all 0.3s ease;
}

:deep(.el-dropdown-item:hover) {
  background-color: #f5f5f5;
  transform: translateX(4px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .aside {
    position: fixed;
    left: 0;
    top: 60px;
    z-index: 1000;
    height: calc(100vh - 60px);
  }

  .main {
    padding: 16px;
  }

  .header-right {
    gap: 12px;
  }

  .user-info span:not(.user-avatar) {
    display: none;
  }

  .merchant-name {
    font-size: 18px;
  }
}
</style>
