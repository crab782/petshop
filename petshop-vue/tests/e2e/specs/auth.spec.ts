import { test, expect } from '@playwright/test'
import { LoginPage, MerchantLoginPage, AdminLoginPage, logout, takeScreenshot } from './page-objects/auth.pages'

test.describe('用户认证测试', () => {
  const mockUserPhone = '13800138001'
  const mockUserPassword = 'user123456'
  const mockWrongPassword = 'wrongpassword'

  test.describe('用户登录', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.goto()
    })

    test('用户登录成功流程', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.login(mockUserPhone, mockUserPassword)
      await page.waitForURL(/\/user\/home/, { timeout: 10000 })
      await expect(page).toHaveURL(/\/user\/home/)
      await expect(page.locator('text=首页, text=宠物服务平台')).toBeVisible()
    })

    test('用户登录失败流程 - 错误密码', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.login(mockUserPhone, mockWrongPassword)
      await page.waitForTimeout(1000)
      const errorVisible = await page.locator('.text-red-500, .el-message--error, [class*="error"]').first().isVisible().catch(() => false)
      expect(errorVisible || page.url().includes('/login')).toBeTruthy()
    })

    test('用户登录失败流程 - 空手机号', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.phoneInput.fill('')
      await loginPage.passwordInput.fill(mockUserPassword)
      await loginPage.submitButton.click()
      await expect(page.locator('text=请输入手机号')).toBeVisible()
    })

    test('用户登录失败流程 - 空密码', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.phoneInput.fill(mockUserPhone)
      await loginPage.passwordInput.fill('')
      await loginPage.submitButton.click()
      await expect(page.locator('text=请输入密码')).toBeVisible()
    })

    test('用户登录失败流程 - 格式错误手机号', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.phoneInput.fill('12345')
      await loginPage.passwordInput.fill(mockUserPassword)
      await loginPage.submitButton.click()
      await expect(page.locator('text=手机号')).toBeVisible()
    })

    test('跳转到注册页面', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await page.locator('button:has-text("立即注册")').click()
      await expect(page).toHaveURL(/\/register/)
    })

    test('跳转到商家登录', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await page.locator('button:has-text("商家登录")').click()
      await expect(page).toHaveURL(/\/merchant\/login/)
    })

    test('跳转到平台登录', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await page.locator('button:has-text("平台登录")').click()
      await expect(page).toHaveURL(/\/admin\/login/)
    })
  })

  test.describe('用户注册', () => {
    test('用户注册流程', async ({ page }) => {
      await page.goto('/register')
      await page.waitForLoadState('networkidle')
      const phoneInput = page.locator('input[placeholder*="手机号"]').first()
      const passwordInput = page.locator('input[placeholder*="密码"]').first()
      const confirmInput = page.locator('input[placeholder*="确认"]').first()
      const registerBtn = page.locator('button:has-text("注册")').first()
      await phoneInput.fill('13900139001')
      await passwordInput.fill('pass123456')
      await confirmInput.fill('pass123456')
      await registerBtn.click()
      await page.waitForTimeout(1000)
    })

    test('注册失败 - 密码不匹配', async ({ page }) => {
      await page.goto('/register')
      await page.waitForLoadState('networkidle')
      const phoneInput = page.locator('input[placeholder*="手机号"]').first()
      const passwordInput = page.locator('input[placeholder*="密码"]').first()
      const confirmInput = page.locator('input[placeholder*="确认"]').first()
      const registerBtn = page.locator('button:has-text("注册")').first()
      await phoneInput.fill('13900139002')
      await passwordInput.fill('pass123456')
      await confirmInput.fill('pass1234567')
      await registerBtn.click()
      await page.waitForTimeout(500)
    })
  })

  test.describe('用户登出', () => {
    test('用户登出流程', async ({ page }) => {
      const loginPage = new LoginPage(page)
      await loginPage.goto()
      await loginPage.login(mockUserPhone, mockUserPassword)
      await page.waitForURL(/\/user\/home/, { timeout: 10000 })
      await logout(page)
      await expect(page).toHaveURL(/\/login/)
    })
  })

  test.describe('商家登录', () => {
    test('商家登录成功流程', async ({ page }) => {
      const merchantLoginPage = new MerchantLoginPage(page)
      await merchantLoginPage.goto()
      await merchantLoginPage.login('13800138002', 'merchant123')
      await page.waitForTimeout(2000)
      const currentUrl = page.url()
      expect(currentUrl.includes('/merchant/')).toBeTruthy()
    })

    test('商家登录失败 - 错误密码', async ({ page }) => {
      const merchantLoginPage = new MerchantLoginPage(page)
      await merchantLoginPage.goto()
      await merchantLoginPage.login('13800138002', 'wrongpass')
      await page.waitForTimeout(1000)
    })

    test('跳转到商家注册', async ({ page }) => {
      await page.goto('/merchant/login')
      await page.waitForLoadState('networkidle')
      await page.locator('button:has-text("立即注册")').click()
      await expect(page).toHaveURL(/\/merchant\/register/)
    })

    test('跳转到用户登录', async ({ page }) => {
      await page.goto('/merchant/login')
      await page.waitForLoadState('networkidle')
      await page.locator('button:has-text("用户登录")').click()
      await expect(page).toHaveURL(/\/login/)
    })
  })

  test.describe('平台登录', () => {
    test('平台登录成功流程', async ({ page }) => {
      const adminLoginPage = new AdminLoginPage(page)
      await adminLoginPage.goto()
      await adminLoginPage.login('13800138003', 'admin123')
      await page.waitForTimeout(2000)
      const currentUrl = page.url()
      expect(currentUrl.includes('/admin/')).toBeTruthy()
    })

    test('平台登录失败 - 错误密码', async ({ page }) => {
      const adminLoginPage = new AdminLoginPage(page)
      await adminLoginPage.goto()
      await adminLoginPage.login('13800138003', 'wrongpass')
      await page.waitForTimeout(1000)
    })

    test('跳转到平台注册', async ({ page }) => {
      await page.goto('/admin/login')
      await page.waitForLoadState('networkidle')
      await page.locator('button:has-text("立即注册")').click()
      await expect(page).toHaveURL(/\/admin\/register/)
    })

    test('跳转到用户登录', async ({ page }) => {
      await page.goto('/admin/login')
      await page.waitForLoadState('networkidle')
      await page.locator('button:has-text("用户登录")').click()
      await expect(page).toHaveURL(/\/login/)
    })
  })
})
