<template>
  <view class="manage-page">
    <van-grid :column-num="3" :gutter="10" class="menu-grid">
      <van-grid-item
        v-for="(menu, index) in menus"
        :key="index"
        @click="handleMenuClick(menu)"
      >
        <template #icon>
          <view :class="['menu-icon', menu.bg]">
            <text class="icon-text">{{ menu.iconText }}</text>
          </view>
        </template>
        <template #text>
          <text class="menu-text">{{ menu.title }}</text>
        </template>
      </van-grid-item>
    </van-grid>
  </view>
</template>

<script setup lang="ts">
const menus = [
  { title: '用户管理', iconText: '👥', bg: 'bg-blue', path: '/pages/admin/users/index' },
  { title: '商家管理', iconText: '🏪', bg: 'bg-purple', path: '/pages/admin/merchants/index' },
  { title: '服务管理', iconText: '🔧', bg: 'bg-green', path: '/pages/admin/services/index' },
  { title: '商品管理', iconText: '📦', bg: 'bg-orange', path: '/pages/admin/products/index' },
  { title: '评价管理', iconText: '⭐', bg: 'bg-yellow', path: '/pages/admin/reviews/index' },
  { title: '评价审核', iconText: '✅', bg: 'bg-cyan', path: '/pages/admin/reviews-audit/index' },
  { title: '公告管理', iconText: '📢', bg: 'bg-pink', path: '/pages/admin/announcements/index' },
  { title: '金融管理', iconText: '💰', bg: 'bg-red', path: '/pages/admin/finance/index' },
  { title: '保险产品', iconText: '🛡️', bg: 'bg-indigo', path: '/pages/admin/finance/insurance-products' },
  { title: '分期方案', iconText: '💳', bg: 'bg-teal', path: '/pages/admin/finance/installment-plans' },
  { title: '贷款产品', iconText: '🏦', bg: 'bg-amber', path: '/pages/admin/finance/loan-products' },
  { title: '贷款审核', iconText: '📋', bg: 'bg-lime', path: '/pages/admin/finance/loan-audit' },
  { title: '理赔审核', iconText: '📝', bg: 'bg-emerald', path: '/pages/admin/finance/claim-audit' },
  { title: '风控看板', iconText: '📊', bg: 'bg-rose', path: '/pages/admin/finance/risk-dashboard' },
  { title: '系统设置', iconText: '⚙️', bg: 'bg-gray', path: '/pages/admin/settings/index' }
]

const handleMenuClick = (menu: any) => {
  uni.navigateTo({ url: menu.path })
}
</script>

<style lang="scss" scoped>
.manage-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
  padding-bottom: 120rpx;
}

.menu-grid {
  .menu-icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12rpx;

    .icon-text {
      font-size: 36rpx;
    }
  }

  .menu-text {
    font-size: 24rpx;
    color: #666;
  }
}

.bg-blue { background: rgba(24, 144, 255, 0.1); }
.bg-purple { background: rgba(114, 46, 209, 0.1); }
.bg-green { background: rgba(82, 196, 26, 0.1); }
.bg-orange { background: rgba(250, 173, 20, 0.1); }
.bg-yellow { background: rgba(250, 200, 20, 0.1); }
.bg-cyan { background: rgba(19, 194, 194, 0.1); }
.bg-pink { background: rgba(235, 47, 150, 0.1); }
.bg-red { background: rgba(255, 77, 79, 0.1); }
.bg-indigo { background: rgba(102, 16, 242, 0.1); }
.bg-teal { background: rgba(0, 150, 136, 0.1); }
.bg-amber { background: rgba(255, 160, 0, 0.1); }
.bg-lime { background: rgba(163, 230, 53, 0.1); }
.bg-emerald { background: rgba(16, 185, 129, 0.1); }
.bg-rose { background: rgba(244, 63, 94, 0.1); }
.bg-gray { background: rgba(140, 140, 140, 0.1); }
</style>
