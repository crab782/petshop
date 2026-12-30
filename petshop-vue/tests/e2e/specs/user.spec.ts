import { test, expect, loginWithStorage, gotoPage, expectProtectedPage } from './fixtures'

const USER_PAGES = [
  { name: '首页', path: '/user/home' },
  { name: '服务列表', path: '/user/services/list' },
  { name: '我的服务', path: '/user/services' },
  { name: '我的宠物', path: '/user/pets' },
  { name: '我的预约', path: '/user/appointments' },
  { name: '预约下单', path: '/user/appointments/book' },
  { name: '个人中心', path: '/user/profile' },
  { name: '公告列表', path: '/user/announcements' },
  { name: '购物车', path: '/user/cart' },
  { name: '我的订单', path: '/user/orders' },
  { name: '我的收藏', path: '/user/favorites' },
  { name: '我的评价', path: '/user/reviews' },
  { name: '消息通知', path: '/user/notifications' },
  { name: '收货地址', path: '/user/addresses' },
  { name: '会员中心', path: '/user/membership' },
  { name: '健康档案', path: '/user/medical-record' },
  { name: '每日签到', path: '/user/check-in' },
  { name: '提醒设置', path: '/user/reminder' },
  { name: '分期方案', path: '/user/finance/installment/plans' },
  { name: '领养申请', path: '/user/adoption-apply' },
  { name: '领养列表', path: '/user/adoptions' },
  { name: '领养详情', path: '/user/adoption/1' },
  { name: '拍卖列表', path: '/user/auctions' },
  { name: '服务详情', path: '/user/services/detail/1' },
  { name: '宠物编辑', path: '/user/pets/add' },
  { name: '预约确认', path: '/user/appointments/confirm' },
  { name: '个人资料编辑', path: '/user/profile/edit' },
  { name: '公告详情', path: '/user/announcements/detail/1' },
  { name: '结算页', path: '/user/checkout' },
  { name: '支付页', path: '/user/pay' },
  { name: '支付成功', path: '/user/pay-success' },
  { name: '商家详情', path: '/user/merchant/1' },
  { name: '订单详情', path: '/user/orders/detail/1' },
  { name: '发表评价', path: '/user/reviews/my' },
  { name: '搜索页', path: '/user/search' },
  { name: '商品详情', path: '/user/product/detail/1' },
  { name: '病历详情', path: '/user/medical-record/detail/1' },
  { name: '健康套餐', path: '/user/health-package' },
  { name: '保险服务', path: '/user/insurance' },
  { name: '分期计算器', path: '/user/finance/installment/calculator' },
  { name: '我的分期', path: '/user/finance/installment/orders' },
  { name: '分期详情', path: '/user/finance/installment/order/1' },
  { name: '拍卖详情', path: '/user/auction/1' },
  { name: '配对列表', path: '/user/breeding' },
  { name: '配对详情', path: '/user/breeding/1' },
  { name: '紧急转让', path: '/user/urgent-transfers' },
  { name: '转让详情', path: '/user/urgent-transfer/1' },
  { name: '我的信用', path: '/user/finance/credit' },
  { name: '保险产品', path: '/user/finance/insurance/products' },
  { name: '我的保单', path: '/user/finance/insurance/my-policies' },
  { name: '我的理赔', path: '/user/finance/insurance/my-claims' },
  { name: '开发者应用', path: '/developer/applications' },
  { name: '创建应用', path: '/developer/applications/create' },
  { name: '应用详情', path: '/developer/applications/detail' },
  { name: 'API密钥', path: '/developer/api-keys' },
  { name: '创建API密钥', path: '/developer/api-keys/create' },
  { name: 'Webhook订阅', path: '/developer/webhook-subscriptions' },
  { name: '创建Webhook', path: '/developer/webhook-subscriptions/create' },
  { name: '调用统计', path: '/developer/api-stats' },
  { name: 'SDK列表', path: '/developer/sdks' },
]

test.describe('用户端页面', () => {
  test.beforeEach(async ({ page }) => {
    await loginWithStorage(page, 'user')
  })

  for (const item of USER_PAGES) {
    test(`用户端 - ${item.name} 可以打开`, async ({ page }) => {
      await gotoPage(page, item.path)
      await expectProtectedPage(page, 'user', new RegExp(`${item.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
      await expect(page.locator('body')).toBeVisible()
    })
  }
})
