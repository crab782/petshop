import { test, expect } from '@playwright/test'

const login = async (page: any) => {
  await page.goto('/user/login')
  const phone = page.getByPlaceholder(/手机号/)
  const password = page.getByPlaceholder(/密码/)
  if (await phone.isVisible().catch(() => false)) {
    await phone.fill('13800138001')
    await password.fill('123456')
    await page.getByRole('button', { name: /登录/ }).click()
    await page.waitForTimeout(1000)
  }
}

const USER_PAGES = [
  ['首页', '/user/home'], ['服务列表', '/user/services/list'], ['我的服务', '/user/services'],
  ['服务详情', '/user/services/detail/1'], ['我的宠物', '/user/pets'], ['新增宠物', '/user/pets/add'],
  ['我的预约', '/user/appointments'], ['预约下单', '/user/appointments/book'], ['预约确认', '/user/appointments/confirm'],
  ['个人中心', '/user/profile'], ['编辑资料', '/user/profile/edit'], ['公告列表', '/user/announcements'],
  ['公告详情', '/user/announcements/detail/1'], ['购物车', '/user/cart'], ['结算', '/user/checkout'],
  ['支付', '/user/pay'], ['支付成功', '/user/pay-success'], ['我的订单', '/user/orders'],
  ['订单详情', '/user/orders/detail/1'], ['我的收藏', '/user/favorites'], ['我的评价', '/user/reviews'],
  ['发表评价', '/user/reviews/my'], ['消息通知', '/user/notifications'], ['收货地址', '/user/addresses'],
  ['搜索', '/user/search'], ['商品详情', '/user/product/detail/1'], ['商家详情', '/user/merchant/1'],
  ['签到', '/user/check-in'], ['病历列表', '/user/medical-record'], ['病历详情', '/user/medical-record/detail/1'],
  ['会员中心', '/user/membership'], ['健康套餐', '/user/health-package'], ['提醒管理', '/user/reminder'],
  ['保险服务', '/user/insurance'], ['分期方案', '/user/finance/installment/plans'], ['分期计算器', '/user/finance/installment/calculator'],
  ['我的分期', '/user/finance/installment/orders'], ['分期详情', '/user/finance/installment/order/1'],
  ['我的信用', '/user/finance/credit'], ['保险产品', '/user/finance/insurance/products'],
  ['我的保单', '/user/finance/insurance/my-policies'], ['我的理赔', '/user/finance/insurance/my-claims'],
  ['领养申请', '/user/adoption-apply'], ['领养列表', '/user/adoptions'], ['领养详情', '/user/adoption/1'],
  ['拍卖列表', '/user/auctions'], ['拍卖详情', '/user/auction/1'], ['配对列表', '/user/breeding'],
  ['配对详情', '/user/breeding/1'], ['紧急转让', '/user/urgent-transfers'], ['转让详情', '/user/urgent-transfer/1'],
  ['开发者应用', '/developer/applications'], ['创建应用', '/developer/applications/create'], ['API密钥', '/developer/api-keys'],
  ['Webhook订阅', '/developer/webhook-subscriptions'], ['调用统计', '/developer/api-stats'], ['SDK列表', '/developer/sdks'],
]

test.describe('用户端 15 模块页面可打开', () => {
  test.beforeEach(async ({ page }) => { await login(page) })
  for (const [name, path] of USER_PAGES) {
    test(`用户端 - ${name} 可以打开`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('body')).toBeVisible()
      await expect(page).not.toHaveURL(/\/user\/login/)
    })
  }
})
