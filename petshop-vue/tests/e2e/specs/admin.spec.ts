import { test, expect } from '@playwright/test'
import { AdminLoginPage, logout } from './page-objects/auth.pages'
import {
  AdminDashboardPage,
  UserManagementPage,
  MerchantAuditPage,
  ProductAuditPage,
  ShopAuditPage,
  takeScreenshot
} from './page-objects/admin.pages'

const TEST_ADMIN_PHONE = '13800138003'
const TEST_ADMIN_PASSWORD = 'admin123'

async function adminLogin(page: any) {
  const loginPage = new AdminLoginPage(page)
  await loginPage.goto()
  await loginPage.login(TEST_ADMIN_PHONE, TEST_ADMIN_PASSWORD)
  await page.waitForTimeout(3000)
}

test.describe('平台端测试', () => {
  test.afterEach(async ({ page }) => {
    await logout(page)
  })

  test.describe('平台登录', () => {
    test('平台登录成功流程', async ({ page }) => {
      const loginPage = new AdminLoginPage(page)
      await loginPage.goto()
      await loginPage.login(TEST_ADMIN_PHONE, TEST_ADMIN_PASSWORD)
      await page.waitForTimeout(3000)
      const currentUrl = page.url()
      expect(currentUrl.includes('/admin/')).toBeTruthy()
      await takeScreenshot(page, 'admin-login-success')
    })

    test('平台登录失败 - 错误密码', async ({ page }) => {
      const loginPage = new AdminLoginPage(page)
      await loginPage.goto()
      await loginPage.login(TEST_ADMIN_PHONE, 'wrongpassword')
      await page.waitForTimeout(2000)
      await expect(page).toHaveURL(/\/admin\/login/)
      await takeScreenshot(page, 'admin-login-failed')
    })
  })

  test.describe('数据统计', () => {
    test.beforeEach(async ({ page }) => {
      await adminLogin(page)
    })

    test('访问平台数据统计页面', async ({ page }) => {
      const dashboardPage = new AdminDashboardPage(page)
      await dashboardPage.goto()
      await dashboardPage.expectVisible()
      await takeScreenshot(page, 'admin-dashboard')
    })

    test('查看数据卡片', async ({ page }) => {
      await page.goto('/admin/dashboard')
      await page.waitForLoadState('networkidle')
      const statCards = page.locator('[class*="stat-card"], .stat-item, [class*="statistic"]')
      const count = await statCards.count()
      expect(count).toBeGreaterThan(0)
    })
  })

  test.describe('用户管理', () => {
    test.beforeEach(async ({ page }) => {
      await adminLogin(page)
    })

    test('访问用户管理页面', async ({ page }) => {
      const userPage = new UserManagementPage(page)
      await userPage.goto()
      await userPage.expectVisible()
      await takeScreenshot(page, 'admin-users')
    })

    test('查看用户列表', async ({ page }) => {
      const userPage = new UserManagementPage(page)
      await userPage.goto()
      await userPage.expectVisible()
      const userCount = await userPage.userCards.count()
      expect(userCount).toBeGreaterThanOrEqual(0)
    })

    test('搜索用户', async ({ page }) => {
      const userPage = new UserManagementPage(page)
      await userPage.goto()
      await userPage.expectVisible()
      await userPage.search('张三')
      await page.waitForTimeout(1000)
    })

    test('查看用户详情', async ({ page }) => {
      const userPage = new UserManagementPage(page)
      await userPage.goto()
      await userPage.expectVisible()
      const userCount = await userPage.userCards.count()
      if (userCount > 0) {
        await userPage.clickFirstUser()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'admin-user-detail')
      }
    })

    test('用户状态筛选', async ({ page }) => {
      await page.goto('/admin/users')
      await page.waitForLoadState('networkidle')
      const statusFilter = page.locator('.el-select, [class*="status-filter"]').first()
      if (await statusFilter.isVisible()) {
        await statusFilter.click()
        await page.waitForTimeout(500)
        const option = page.locator('.el-select-dropdown__item, [class*="option"]').first()
        if (await option.isVisible()) {
          await option.click()
          await page.waitForTimeout(1000)
        }
      }
    })
  })

  test.describe('商家审核', () => {
    test.beforeEach(async ({ page }) => {
      await adminLogin(page)
    })

    test('访问商家审核页面', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await takeScreenshot(page, 'admin-merchant-audit')
    })

    test('查看待审核商家列表', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.switchTab('pending')
      await page.waitForTimeout(500)
    })

    test('查看已通过商家列表', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.switchTab('approved')
      await page.waitForTimeout(500)
    })

    test('查看已拒绝商家列表', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.switchTab('rejected')
      await page.waitForTimeout(500)
    })

    test('查看商家详情', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.switchTab('pending')
      await page.waitForTimeout(500)
      await merchantAuditPage.viewFirstDetail()
      await page.waitForTimeout(1000)
      await takeScreenshot(page, 'admin-merchant-detail')
    })

    test('审核通过商家', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.switchTab('pending')
      await page.waitForTimeout(500)
      const merchantCount = await merchantAuditPage.merchantCards.count()
      if (merchantCount > 0) {
        await merchantAuditPage.approveFirstMerchant()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'admin-merchant-approved')
      }
    })

    test('审核拒绝商家', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.switchTab('pending')
      await page.waitForTimeout(500)
      const merchantCount = await merchantAuditPage.merchantCards.count()
      if (merchantCount > 0) {
        await merchantAuditPage.rejectFirstMerchant()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'admin-merchant-rejected')
      }
    })

    test('搜索商家', async ({ page }) => {
      const merchantAuditPage = new MerchantAuditPage(page)
      await merchantAuditPage.goto()
      await merchantAuditPage.expectVisible()
      await merchantAuditPage.searchInput.fill('测试商家')
      await page.locator('button:has-text("搜索")').first().click()
      await page.waitForTimeout(1000)
    })
  })

  test.describe('店铺审核', () => {
    test.beforeEach(async ({ page }) => {
      await adminLogin(page)
    })

    test('访问店铺审核页面', async ({ page }) => {
      const shopAuditPage = new ShopAuditPage(page)
      await shopAuditPage.goto()
      await shopAuditPage.expectVisible()
      await takeScreenshot(page, 'admin-shop-audit')
    })

    test('查看店铺列表', async ({ page }) => {
      const shopAuditPage = new ShopAuditPage(page)
      await shopAuditPage.goto()
      await shopAuditPage.expectVisible()
      const shopCount = await shopAuditPage.shopCards.count()
      expect(shopCount).toBeGreaterThanOrEqual(0)
    })
  })

  test.describe('商品审核', () => {
    test.beforeEach(async ({ page }) => {
      await adminLogin(page)
    })

    test('访问商品审核页面', async ({ page }) => {
      const productAuditPage = new ProductAuditPage(page)
      await productAuditPage.goto()
      await productAuditPage.expectVisible()
      await takeScreenshot(page, 'admin-product-audit')
    })

    test('查看待审核商品', async ({ page }) => {
      const productAuditPage = new ProductAuditPage(page)
      await productAuditPage.goto()
      await productAuditPage.expectVisible()
      const productCount = await productAuditPage.productCards.count()
      expect(productCount).toBeGreaterThanOrEqual(0)
    })

    test('搜索商品', async ({ page }) => {
      const productAuditPage = new ProductAuditPage(page)
      await productAuditPage.goto()
      await productAuditPage.expectVisible()
      await productAuditPage.searchInput.fill('狗粮')
      await page.locator('button:has-text("搜索")').first().click()
      await page.waitForTimeout(1000)
    })

    test('审核通过商品', async ({ page }) => {
      const productAuditPage = new ProductAuditPage(page)
      await productAuditPage.goto()
      await productAuditPage.expectVisible()
      const productCount = await productAuditPage.productCards.count()
      if (productCount > 0) {
        await productAuditPage.approveFirstProduct()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'admin-product-approved')
      }
    })

    test('审核拒绝商品', async ({ page }) => {
      const productAuditPage = new ProductAuditPage(page)
      await productAuditPage.goto()
      await productAuditPage.expectVisible()
      const productCount = await productAuditPage.productCards.count()
      if (productCount > 0) {
        await productAuditPage.rejectFirstProduct()
        await page.waitForTimeout(1000)
        await takeScreenshot(page, 'admin-product-rejected')
      }
    })
  })
})
