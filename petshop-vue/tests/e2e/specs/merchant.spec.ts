import { test, expect, loginWithStorage, gotoPage, expectProtectedPage } from './fixtures'

const MERCHANT_PAGES = [
  { name: '商家首页', path: '/merchant/home' },
  { name: '服务管理', path: '/merchant/services' },
  { name: '订单管理', path: '/merchant/orders' },
  { name: '商品管理', path: '/merchant/products' },
  { name: '预约管理', path: '/merchant/appointments' },
  { name: '商品订单', path: '/merchant/product-orders' },
  { name: '评价管理', path: '/merchant/reviews' },
  { name: '分类管理', path: '/merchant/categories' },
  { name: '店铺信息', path: '/merchant/shop/info' },
  { name: '员工管理', path: '/merchant/shop/staff' },
  { name: '店铺设置', path: '/merchant/shop/settings' },
  { name: '排班管理', path: '/merchant/schedule' },
  { name: '排队叫号', path: '/merchant/queue' },
  { name: '营收统计', path: '/merchant/stats/revenue' },
  { name: '预约统计', path: '/merchant/stats/appointments' },
  { name: '信用管理', path: '/merchant/credit' },
  { name: '商家分层', path: '/merchant/tier' },
  { name: '病历管理', path: '/merchant/medical-record' },
  // 业务模块
  { name: 'PMS 服务项目', path: '/merchant/pms/service-items' },
  { name: 'OA 审批', path: '/merchant/oa/approvals' },
  { name: 'OA 任务', path: '/merchant/oa/tasks' },
]

test.describe('商家端页面', () => {
  test.beforeEach(async ({ page }) => {
    await loginWithStorage(page, 'merchant')
  })

  for (const item of MERCHANT_PAGES) {
    test(`商家端 - ${item.name} 可以打开`, async ({ page }) => {
      await gotoPage(page, item.path)
      await expectProtectedPage(page, 'merchant', new RegExp(`${item.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
      await expect(page.locator('body')).toBeVisible()
    })
  }
})
