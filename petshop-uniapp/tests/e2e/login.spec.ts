import { test, expect } from '@playwright/test'

test.describe('用户登录流程', () => {
  test('应该能够访问登录页面', async ({ page }) => {
    await page.goto('/')
    
    await expect(page).toHaveTitle(/宠物服务平台/)
  })

  test('应该能够从首页导航到登录页', async ({ page }) => {
    await page.goto('/')
    
    const userButton = page.locator('.user-center')
    if (await userButton.isVisible()) {
      await userButton.click()
    }
    
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('应该能够显示登录表单', async ({ page }) => {
    await page.goto('/pages/login/index')
    
    await expect(page.locator('input[type="tel"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('应该能够输入手机号和密码', async ({ page }) => {
    await page.goto('/pages/login/index')
    
    const phoneInput = page.locator('input[type="tel"]')
    const passwordInput = page.locator('input[type="password"]')
    
    await phoneInput.fill('13812345678')
    await passwordInput.fill('123456')
    
    await expect(phoneInput).toHaveValue('13812345678')
    await expect(passwordInput).toHaveValue('123456')
  })

  test('应该能够提交登录表单', async ({ page }) => {
    await page.goto('/pages/login/index')
    
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    
    const submitButton = page.locator('button[type="submit"]')
    await submitButton.click()
    
    await expect(page).toHaveURL(/.*index.*/i, { timeout: 10000 })
  })

  test('应该能够显示错误提示当手机号格式不正确', async ({ page }) => {
    await page.goto('/pages/login/index')
    
    await page.locator('input[type="tel"]').fill('12345678901')
    await page.locator('input[type="password"]').fill('123456')
    
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('应该能够切换到注册页面', async ({ page }) => {
    await page.goto('/pages/login/index')
    
    const registerLink = page.locator('text=注册账号')
    if (await registerLink.isVisible()) {
      await registerLink.click()
      await expect(page).toHaveURL(/.*register.*/)
    }
  })

  test('应该能够记住登录状态', async ({ page, context }) => {
    await page.goto('/pages/login/index')
    
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*index.*/i, { timeout: 10000 })
    
    await context.storageState({ path: 'test-results/auth.json' })
    
    const newPage = await context.newPage()
    await newPage.goto('/')
    
    const userSection = newPage.locator('.user-center')
    await expect(userSection).toBeVisible()
  })
})
