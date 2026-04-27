<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  HomeFilled,
  User,
  Shop,
  Service,
  Calendar,
  Grid,
  Star,
  Notification,
  Setting,
  List,
  Bell,
  Goods,
  Document,
  DataLine,
  TrendCharts,
  FolderOpened,
  Checked,
  Timer,
  Fold,
  Expand,
  SwitchButton,
  Headset,
  DataBoard,
  Teamwork,
  Money,
  UserFilled,
  ChatDotRound,
  Medal,
  Menu,
  Operation,
  QualityControl,
  OfficeBuilding,
  Warehouse,
  Box,
  Van,
  IceTea,
  Files,
  Coin,
  Wallet,
  RefreshLeft,
  Warning,
  Shield,
  Key,
  Lock,
  Picture,
  Notebook,
  Collection,
  Analysis,
  LightRain,
  ShoppingCart,
  Share,
  Download,
  Connection
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)

// 静态菜单数据，避免每次渲染重新创建
const menuItems = [
  { key: '/admin/dashboard', icon: HomeFilled, label: '后台首页' },
  { key: '/admin/users', icon: User, label: '用户管理' },
  { key: '/admin/merchants', icon: Shop, label: '商家管理' },
  { key: '/admin/merchants/audit', icon: Checked, label: '商家审核' },
  { key: '/admin/services', icon: Service, label: '服务管理' },
  {
    key: 'category',
    icon: List,
    label: '类目管理',
    children: [
      { key: '/admin/service-categories', icon: List, label: '服务类目管理' },
      { key: '/admin/product-categories', icon: Goods, label: '商品类目管理' },
      { key: '/admin/category-access-rules', icon: Checked, label: '准入规则管理' },
      { key: '/admin/service-templates', icon: Document, label: '服务模板库' },
      { key: '/admin/category-logs', icon: FolderOpened, label: '操作日志' }
    ]
  },
  { key: '/admin/products', icon: Goods, label: '商品管理' },
  { key: '/admin/crm/users', icon: UserFilled, label: '用户管理' },
  { key: '/admin/crm/member-management', icon: Medal, label: '会员管理' },
  { key: '/admin/crm/marketing/campaigns', icon: TrendCharts, label: '营销管理' },
  { key: '/admin/crm/service/tickets', icon: Headset, label: '客服工单' },
  { key: '/admin/crm/service/agents', icon: Teamwork, label: '客服团队' },
  { key: '/admin/crm/service/performance', icon: DataBoard, label: '客服绩效' },
  { key: '/admin/crm/reputation/reviews', icon: ChatDotRound, label: '口碑管理' },
  { key: '/admin/reviews', icon: Star, label: '评价管理' },
  { key: '/admin/reviews/audit', icon: Checked, label: '评价审核' },
  { key: '/admin/announcements', icon: Notification, label: '公告管理' },
  { key: '/admin/shop/audit', icon: Checked, label: '店铺审核' },
  { key: '/admin/activities', icon: TrendCharts, label: '活动管理' },
  { key: '/admin/tasks', icon: Timer, label: '任务管理' },
  // OA 管理菜单
  {
    key: 'oa',
    icon: OfficeBuilding,
    label: 'OA 管理',
    children: [
      { key: '/admin/oa/approval-process', icon: Document, label: '审批流程' },
      { key: '/admin/oa/approval-todo', icon: Checked, label: '我的待办' },
      { key: '/admin/oa/approval-done', icon: Checked, label: '已办审批' },
      { key: '/admin/oa/document', icon: Document, label: '公文管理' },
      { key: '/admin/oa/meeting-room', icon: OfficeBuilding, label: '会议室管理' },
      { key: '/admin/oa/meeting', icon: Calendar, label: '会议管理' },
      { key: '/admin/oa/task', icon: Timer, label: '任务管理' },
      { key: '/admin/oa/my-tasks', icon: User, label: '我的任务' },
      {
        key: '/admin/oa/material',
        icon: FolderOpened,
        label: '资料管理',
        children: [
          { key: '/admin/oa/material', icon: FolderOpened, label: '资料列表' },
          { key: '/admin/oa/material-category', icon: List, label: '分类管理' }
        ]
      }
    ]
  },
  // PMS 管理菜单
  {
    key: 'pms',
    icon: Menu,
    label: 'PMS 管理',
    children: [
      { key: '/pms/dashboard', icon: DataBoard, label: 'PMS 首页' },
      // 服务项目管控
      {
        key: 'pms-service',
        icon: Service,
        label: '服务项目管控',
        children: [
          { key: '/pms/service/audit', icon: Checked, label: '服务审核' },
          { key: '/pms/service/category', icon: List, label: '分类管理' },
          { key: '/pms/service/standard', icon: Document, label: '服务标准' },
          { key: '/pms/service/price-guide', icon: Money, label: '定价指导' },
          { key: '/pms/service/quality-monitor', icon: Monitor, label: '质量监控' },
          { key: '/pms/service/violation', icon: Warning, label: '违规处理' },
          { key: '/pms/service/suggestion', icon: ChatDotRound, label: '优化建议' }
        ]
      },
      // 预约全局管理
      {
        key: 'pms-appointment',
        icon: Calendar,
        label: '预约全局管理',
        children: [
          { key: '/pms/appointment/overview', icon: DataLine, label: '预约数据汇总' },
          { key: '/pms/appointment/monitor', icon: Monitor, label: '预约监控' },
          { key: '/pms/appointment/exception', icon: Warning, label: '异常处理' },
          { key: '/pms/appointment/resource', icon: Grid, label: '资源统筹' }
        ]
      },
      // 运营项目管理
      {
        key: 'pms-project',
        icon: Operation,
        label: '运营项目管理',
        children: [
          { key: '/pms/project/list', icon: List, label: '项目列表' },
          { key: '/pms/project/edit', icon: FolderOpened, label: '项目创建/编辑' },
          { key: '/pms/project/monitor', icon: Monitor, label: '项目监控' },
          { key: '/pms/project/statistics', icon: TrendCharts, label: '效果统计' }
        ]
      },
      // 服务质量管控
      {
        key: 'pms-quality',
        icon: QualityControl,
        label: '服务质量管控',
        children: [
          { key: '/pms/quality/review-summary', icon: Star, label: '评价汇总' },
          { key: '/pms/quality/score', icon: Medal, label: '质量评分' },
          { key: '/pms/quality/exception', icon: Warning, label: '质量异常' },
          { key: '/pms/quality/standard-optimize', icon: TrendCharts, label: '标准优化' },
          { key: '/pms/quality/training', icon: User, label: '培训管理' }
        ]
      }
    ]
  },
  // ERP 管理菜单
  {
    key: 'erp',
    icon: Warehouse,
    label: 'ERP 管理',
    children: [
      // 店铺管理
      {
        key: 'erp-shop',
        icon: Shop,
        label: '店铺管理',
        children: [
          { key: '/admin/erp/shop/audit', icon: Checked, label: '店铺审核' },
          { key: '/admin/erp/shop/qualification', icon: Document, label: '店铺资质' },
          { key: '/admin/erp/shop/level', icon: Medal, label: '店铺等级' },
          { key: '/admin/erp/shop/violation', icon: Warning, label: '店铺违规' },
          { key: '/admin/erp/shop/closure', icon: SwitchButton, label: '店铺关闭' }
        ]
      },
      // 商品管控
      {
        key: 'erp-product',
        icon: Goods,
        label: '商品管控',
        children: [
          { key: '/admin/erp/product/audit', icon: Checked, label: '商品审核' },
          { key: '/admin/erp/product/category', icon: List, label: '商品分类' },
          { key: '/admin/erp/product/quality', icon: QualityControl, label: '商品质量' },
          { key: '/admin/erp/product/price', icon: Money, label: '商品价格' }
        ]
      },
      // 供应链管理
      {
        key: 'erp-supply',
        icon: Van,
        label: '供应链管理',
        children: [
          { key: '/admin/erp/supplier', icon: Teamwork, label: '供应商管理' },
          { key: '/admin/erp/purchase', icon: Box, label: '采购管理' },
          { key: '/admin/erp/logistics', icon: Van, label: '物流管理' },
          { key: '/admin/erp/cold-chain', icon: IceTea, label: '冷链监控' }
        ]
      },
      // 财务管理
      {
        key: 'erp-finance',
        icon: Money,
        label: '财务管理',
        children: [
          { key: '/admin/erp/finance/revenue', icon: TrendCharts, label: '平台营收' },
          { key: '/admin/erp/finance/commission', icon: Coin, label: '佣金结算' },
          { key: '/admin/erp/finance/deposit', icon: Wallet, label: '保证金' },
          { key: '/admin/erp/finance/refund', icon: RefreshLeft, label: '退款管理' },
          { key: '/admin/erp/finance/statement', icon: Files, label: '财务报表' }
        ]
      },
      // 库存管理
      {
        key: 'erp-inventory',
        icon: Warehouse,
        label: '库存管理',
        children: [
          { key: '/admin/erp/inventory/summary', icon: DataBoard, label: '库存汇总' },
          { key: '/admin/erp/inventory/warning', icon: Warning, label: '库存预警' },
          { key: '/admin/erp/inventory/transfer', icon: RefreshLeft, label: '库存调拨' },
          { key: '/admin/erp/inventory/slow-moving', icon: Box, label: '滞销品' },
          { key: '/admin/erp/inventory/expiring', icon: Timer, label: '临期商品' }
        ]
      }
    ]
  },
  // 风控管理菜单
  {
    key: 'risk',
    icon: Shield,
    label: '风控管理',
    children: [
      { key: '/risk/dashboard', icon: DataBoard, label: '风控首页' },
      // 交易风控
      {
        key: 'risk-transaction',
        icon: Wallet,
        label: '交易风控',
        children: [
          { key: '/risk/transaction/false-trade', icon: Warning, label: '虚假交易检测' },
          { key: '/risk/transaction/malicious-order', icon: Warning, label: '恶意下单识别' },
          { key: '/risk/transaction/brush-order', icon: Warning, label: '刷单检测' },
          { key: '/risk/transaction/abnormal-warning', icon: Bell, label: '交易异常预警' }
        ]
      },
      // 内容风控
      {
        key: 'risk-content',
        icon: Document,
        label: '内容风控',
        children: [
          { key: '/risk/content/user-content', icon: Notebook, label: '用户内容审核' },
          { key: '/risk/content/shop-content', icon: Shop, label: '店铺宣传审核' },
          { key: '/risk/content/product-content', icon: Goods, label: '商品描述审核' }
        ]
      },
      // 资质风控
      {
        key: 'risk-qualification',
        icon: Files,
        label: '资质风控',
        children: [
          { key: '/risk/qualification/shop', icon: Shop, label: '店铺资质审核' },
          { key: '/risk/qualification/expiry-reminder', icon: Timer, label: '资质到期提醒' },
          { key: '/risk/qualification/fake-detection', icon: Warning, label: '虚假资质检测' }
        ]
      },
      // 数据风控
      {
        key: 'risk-data',
        icon: DataLine,
        label: '数据风控',
        children: [
          { key: '/risk/data/access-monitor', icon: Monitor, label: '数据访问监控' },
          { key: '/risk/data/anomaly-detection', icon: Warning, label: '数据异常检测' },
          { key: '/risk/data/compliance', icon: Checked, label: '数据合规管控' }
        ]
      },
      // 安全风控
      {
        key: 'risk-security',
        icon: Lock,
        label: '安全风控',
        children: [
          { key: '/risk/security/account-security', icon: User, label: '账号安全监控' },
          { key: '/risk/security/payment-security', icon: Key, label: '支付安全监控' },
          { key: '/risk/security/system-security', icon: Setting, label: '系统安全监控' },
          { key: '/risk/security/attack-detection', icon: Warning, label: '攻击检测拦截' }
        ]
      },
      // 规则管理
      {
        key: 'risk-rule',
        icon: Setting,
        label: '规则管理',
        children: [
          { key: '/risk/rule/rule-config', icon: Document, label: '风控规则管理' },
          { key: '/risk/rule/risk-model', icon: DataBoard, label: '风控模型管理' }
        ]
      },
      // 预警管理
      {
        key: 'risk-warning',
        icon: Bell,
        label: '预警管理',
        children: [
          { key: '/risk/warning/config', icon: Setting, label: '预警配置管理' },
          { key: '/risk/warning/record', icon: Document, label: '预警记录管理' }
        ]
      }
    ]
  },
  // 安全审计菜单
  {
    key: 'audit',
    icon: Shield,
    label: '安全审计',
    children: [
      { key: '/admin/audit/dashboard', icon: DataBoard, label: '审计概览' },
      { key: '/admin/audit/operation-log', icon: Document, label: '操作日志' },
      { key: '/admin/audit/login-log', icon: User, label: '登录行为' },
      { key: '/admin/audit/api-log', icon: Connection, label: 'API 审计' },
      { key: '/admin/audit/security-alert', icon: Warning, label: '安全告警' },
      { key: '/admin/audit/ip-blacklist', icon: Lock, label: 'IP 黑名单' },
      { key: '/admin/audit/rate-limit', icon: Timer, label: '限流配置' }
    ]
  },
  // BI 商业智能菜单
  {
    key: 'bi',
    icon: DataBoard,
    label: '商业智能',
    children: [
      { key: '/admin/bi/dashboard', icon: DataBoard, label: 'BI 首页' },
      { key: '/admin/bi/collection', icon: Collection, label: '数据采集' },
      { key: '/admin/bi/analysis', icon: Analysis, label: '数据分析' },
      { key: '/admin/bi/reports', icon: Files, label: '报表中心' },
      { key: '/admin/bi/recommendations', icon: LightRain, label: '决策支持' },
      { key: '/admin/bi/alerts', icon: Bell, label: '预警中心' }
    ]
  },
  // 平台信息管理
  {
    key: 'platform-info',
    icon: OfficeBuilding,
    label: '平台信息管理',
    children: [
      { key: '/admin/platform/info', icon: OfficeBuilding, label: '平台信息' },
      { key: '/admin/platform/announcement', icon: Notification, label: '公告管理' },
      { key: '/admin/platform/rule', icon: Document, label: '规则政策' }
    ]
  },
  // 运营人员管理
  {
    key: 'operation',
    icon: Teamwork,
    label: '运营人员管理',
    children: [
      { key: '/admin/operation/users', icon: UserFilled, label: '运营人员' },
      { key: '/admin/operation/roles', icon: User, label: '角色管理' },
      { key: '/admin/operation/attendance', icon: Calendar, label: '考勤管理' },
      { key: '/admin/operation/salary', icon: Money, label: '薪资管理' },
      { key: '/admin/operation/performance', icon: TrendCharts, label: '绩效考核' }
    ]
  },
  // 平台设置
  {
    key: 'platform-settings',
    icon: Setting,
    label: '平台设置',
    children: [
      { key: '/admin/platform/settings', icon: Setting, label: '平台设置' },
      { key: '/admin/platform/pricing-rules', icon: Money, label: '定价规则' },
      { key: '/admin/platform/promotion-rules', icon: Coin, label: '优惠规则' },
      { key: '/admin/platform/appointment-rules', icon: Calendar, label: '预约规则' },
      { key: '/admin/platform/transaction-rules', icon: Wallet, label: '交易规则' }
    ]
  },
  // 数据统计
  {
    key: 'data-statistics',
    icon: DataBoard,
    label: '数据统计',
    children: [
      { key: '/admin/data-statistics', icon: DataBoard, label: '数据统计' },
      { key: '/admin/data-statistics/revenue', icon: Money, label: '营收统计' },
      { key: '/admin/data-statistics/orders', icon: List, label: '订单统计' },
      { key: '/admin/data-statistics/users', icon: User, label: '用户统计' },
      { key: '/admin/data-statistics/shops', icon: Shop, label: '店铺统计' },
      { key: '/admin/data-statistics/products', icon: Goods, label: '商品统计' },
      { key: '/admin/data-statistics/warning', icon: Warning, label: '数据预警' }
    ]
  },
  // 运营管理
  {
    key: 'operations',
    icon: Operation,
    label: '运营管理',
    children: [
      // 营销运营
      {
        key: 'operations-marketing',
        icon: TrendCharts,
        label: '营销运营',
        children: [
          { key: '/admin/operations/marketing-channel', icon: TrendCharts, label: '推广渠道管理' },
          { key: '/admin/operations/group-buying', icon: ShoppingCart, label: '拼团活动管理' },
          { key: '/admin/operations/flash-sale', icon: Timer, label: '秒杀活动管理' },
          { key: '/admin/operations/distribution', icon: Share, label: '分销管理' }
        ]
      },
      // 合规运营
      {
        key: 'operations-compliance',
        icon: Shield,
        label: '合规运营',
        children: [
          { key: '/admin/operations/privacy-config', icon: Lock, label: '隐私保护配置' },
          { key: '/admin/operations/compliance-policy', icon: Document, label: '合规政策管理' },
          { key: '/admin/operations/compliance-audit', icon: Checked, label: '合规审核' }
        ]
      },
      // 服务运营
      {
        key: 'operations-service',
        icon: Service,
        label: '服务运营',
        children: [
          { key: '/admin/operations/technician-qualification', icon: Medal, label: '技师/兽医资质审核' },
          { key: '/admin/operations/service-dispute', icon: ChatDotRound, label: '服务纠纷处理' }
        ]
      },
      // 店铺运营
      {
        key: 'operations-shop',
        icon: Shop,
        label: '店铺运营',
        children: [
          { key: '/admin/operations/shop-qualification', icon: Files, label: '店铺资质管理' },
          { key: '/admin/operations/shop-closure', icon: SwitchButton, label: '店铺关闭管理' }
        ]
      },
      // 用户运营
      {
        key: 'operations-user',
        icon: User,
        label: '用户运营',
        children: [
          { key: '/admin/operations/marketing-activity', icon: TrendCharts, label: '营销活动管理' },
          { key: '/admin/operations/satisfaction-survey', icon: ChatDotRound, label: '满意度调查管理' },
          { key: '/admin/operations/data-export', icon: Download, label: '数据导出' }
        ]
      }
    ]
  },
  { key: '/admin/system', icon: Setting, label: '系统设置' },
  { key: '/admin/system/roles', icon: User, label: '角色管理' },
  { key: '/admin/system/logs', icon: Document, label: '操作日志' }
]

// 优化：监听路由变化，避免不必要的重渲染
const routePath = ref(route.path)
watch(() => route.path, (newPath) => {
  routePath.value = newPath
}, { deep: false })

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

// 优化：确保组件销毁时清理资源
onUnmounted(() => {
  // 清理逻辑
})
</script>

<template>
  <el-container class="admin-layout">
    <el-aside :width="isCollapse ? '64px' : '200px'" class="aside">
      <div class="logo-area">
        <i class="fa fa-paw text-primary text-2xl mr-2"></i>
        <span v-if="!isCollapse" class="logo-text">宠物家园</span>
      </div>
      <el-menu
        :default-active="routePath"
        :collapse="isCollapse"
        :collapse-transition="false"
        class="menu"
        router
      >
        <template v-for="item in menuItems" :key="item.key">
          <el-sub-menu v-if="item.children && item.children.length > 0" :index="item.key">
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.label }}</span>
            </template>
            <template v-for="child in item.children" :key="child.key">
              <el-sub-menu v-if="child.children && child.children.length > 0" :index="child.key">
                <template #title>
                  <el-icon><component :is="child.icon" /></el-icon>
                  <span>{{ child.label }}</span>
                </template>
                <el-menu-item
                  v-for="grandchild in child.children"
                  :key="grandchild.key"
                  :index="grandchild.key"
                >
                  <el-icon><component :is="grandchild.icon" /></el-icon>
                  <template #title>{{ grandchild.label }}</template>
                </el-menu-item>
              </el-sub-menu>
              <el-menu-item v-else :index="child.key">
                <el-icon><component :is="child.icon" /></el-icon>
                <template #title>{{ child.label }}</template>
              </el-menu-item>
            </template>
          </el-sub-menu>
          <el-menu-item v-else :index="item.key">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.label }}</template>
          </el-menu-item>
        </template>
        <el-menu-item index="/logout" @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          <template #title>退出登录</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-button text @click="isCollapse = !isCollapse" class="menu-toggle">
            <el-icon :size="20"><component :is="isCollapse ? Expand : Fold" /></el-icon>
          </el-button>
        </div>
        <div class="header-right">
          <div class="relative mr-4">
            <el-button text class="notification-btn">
              <el-icon><Bell /></el-icon>
              <span class="notification-badge">8</span>
            </el-button>
          </div>
          <el-dropdown trigger="click">
            <span class="user-info">
              <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20admin%20avatar%2C%20business%20professional&image_size=square" alt="管理员头像" class="user-avatar">
              <span>管理员</span>
              <i class="fa fa-caret-down text-white ml-1"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>
                  <el-icon><Setting /></el-icon>
                  个人设置
                </el-dropdown-item>
                <el-dropdown-item @click="handleLogout">
                  <el-icon><List /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-layout {
  height: 100vh;
  /* 使用全局字体变量 */
  font-family: var(--font-family-base);
}

.aside {
  background-color: white;
  border-right: 1px solid #e0e0e0;
  transition: width 0.3s;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-area {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #4CAF50;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #e0e0e0;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-text {
  white-space: nowrap;
}

.menu {
  border-right: none;
  background-color: white;
  height: calc(100vh - 60px);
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

.header {
  background-color: #4CAF50;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header-left {
  display: flex;
  align-items: center;
}

.menu-toggle {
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

.notification-badge {
  position: absolute;
  top: -1px;
  right: -1px;
  width: 16px;
  height: 16px;
  background-color: #f56c6c;
  border-radius: 50%;
  color: white;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: white;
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
}

.user-info:hover .user-avatar {
  transform: scale(1.05);
}

.main {
  background-color: #f5f5f5;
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
    top: 0;
    z-index: 1000;
    height: 100vh;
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
}
</style>
