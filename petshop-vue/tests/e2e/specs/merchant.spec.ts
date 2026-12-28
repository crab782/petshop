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

/**
 * merchant 生命周期模块页面：入驻申请、KYC 实名认证、商户信用。
 * 说明：这些页面以占位/展示为主，部分页面调用的前端路径与后端单数/相对路径不一致（已知缺陷，未修复）。
 * E2E 只验证页面可访问与静态结构，不把接口失败当作前端崩溃。
 */
test.describe('商家生命周期页面', () => {
  test.beforeEach(async ({ page }) => {
    await loginWithStorage(page, 'merchant')
  })

  test('商家入驻申请页显示三种商户类型与入驻流程', async ({ page }) => {
    await gotoPage(page, '/merchant/application')
    await expectProtectedPage(page, 'merchant', /\/merchant\/application$/)
    await expect(page.locator('h1')).toHaveText('商家入驻申请')
    await expect(page.locator('.card-title')).toHaveText(['个体工商户', '企业商户', '连锁品牌'])
    await expect(page.getByRole('heading', { name: '入驻流程' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '常见问题' })).toBeVisible()
    await expect(page.getByRole('button', { name: '立即申请' })).toHaveCount(3)
  })

  test('KYC 实名认证首页显示三类认证入口与认证记录', async ({ page }) => {
    await gotoPage(page, '/merchant/kyc/index')
    await expectProtectedPage(page, 'merchant', /\/merchant\/kyc\/index$/)
    await expect(page.getByText('KYC 实名认证').first()).toBeVisible()
    await expect(page.getByRole('heading', { name: '法人认证' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '运营管理员认证' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '兽医认证' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '认证记录' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: '认证类型' })).toBeVisible()
  })

  test('法人认证页显示 OCR 与人脸比对控件', async ({ page }) => {
    await gotoPage(page, '/merchant/kyc/legal')
    await expectProtectedPage(page, 'merchant', /\/merchant\/kyc\/legal$/)
    await expect(page.getByText('法人认证').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'OCR 识别' })).toBeVisible()
    await expect(page.getByRole('button', { name: '人脸比对' })).toBeVisible()
    await expect(page.getByPlaceholder('请输入法人姓名')).toBeVisible()
    await expect(page.getByPlaceholder('请输入身份证号码')).toBeVisible()
    await expect(page.getByRole('button', { name: '提交认证' })).toBeVisible()
  })

  test('商户信用页显示标题且未被重定向', async ({ page }) => {
    await gotoPage(page, '/merchant/credit')
    await expectProtectedPage(page, 'merchant', /\/merchant\/credit$/)
    await expect(page.getByRole('heading', { name: '商户信用查看' })).toBeVisible()
  })
})
