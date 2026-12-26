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
