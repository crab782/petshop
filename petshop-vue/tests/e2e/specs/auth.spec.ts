import { test, expect } from './fixtures'

test.describe('认证与登录', () => {
  test('未登录访问用户端受保护页面会跳转登录页', async ({ page }) => {
    await page.goto('/user/home')
    await expect(page).toHaveURL(/\/login/)
  })

  test('未登录访问商家端受保护页面会跳转商家登录页', async ({ page }) => {
    await page.goto('/merchant/home')
    await expect(page).toHaveURL(/\/merchant\/login/)
  })

  test('未登录访问平台端受保护页面会跳转平台登录页', async ({ page }) => {
    await page.goto('/admin/dashboard')
    await expect(page).toHaveURL(/\/admin\/login/)
  })

  test('用户端注册页可以打开', async ({ page }) => {
    await page.goto('/register')
    await expect(page).toHaveURL(/\/register/)
    await expect(page.locator('body')).toContainText('注册')
  })

  test('用户端登录页可以进入忘记密码页', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: '忘记密码？' }).click()
    await expect(page).toHaveURL(/\/forgot-password/)
    await expect(page.locator('body')).toContainText('通过邮箱验证码重置密码')
  })

  test('忘记密码页可以打开并展示邮箱表单', async ({ page }) => {
    await page.goto('/forgot-password')
    await expect(page).toHaveURL(/\/forgot-password/)
    await expect(page.getByPlaceholder('请输入注册邮箱')).toBeVisible()
    await expect(page.getByRole('button', { name: /重置密码/ })).toBeVisible()
  })

  test('用户端登录成功进入首页', async ({ page }) => {
    await page.goto('/login')
    await page.getByPlaceholder(/手机号/).first().fill('13412340001')
    await page.locator('input[type="password"]').first().fill('123456')
    await page.getByRole('button', { name: /^登录$/ }).first().click()
    await page.waitForURL(/\/user\/home/, { timeout: 15000 })
    await expect(page).toHaveURL(/\/user\/home/)
    expect(await page.evaluate(() => localStorage.getItem('user_token'))).toBeTruthy()
  })

  test('用户端错误密码无法登录', async ({ page }) => {
    await page.goto('/login')
    await page.getByPlaceholder(/手机号/).first().fill('13412340001')
    await page.locator('input[type="password"]').first().fill('wrong-password')
    await page.getByRole('button', { name: /^登录$/ }).first().click()
    await page.waitForTimeout(1500)
    await expect(page).toHaveURL(/\/login/)
    expect(await page.evaluate(() => localStorage.getItem('user_token'))).toBeFalsy()
  })

  test('商家端登录成功进入商家首页', async ({ page }) => {
    await page.goto('/merchant/login')
    await page.getByPlaceholder(/手机号/).first().fill('13912340001')
    await page.locator('input[type="password"]').first().fill('123456')
    await page.getByRole('button', { name: /^登录$/ }).first().click()
    await page.waitForURL(/\/merchant\/home/, { timeout: 15000 })
    await expect(page).toHaveURL(/\/merchant\/home/)
    expect(await page.evaluate(() => localStorage.getItem('merchant_token'))).toBeTruthy()
  })

  test('平台端登录成功进入管理后台', async ({ page }) => {
    await page.goto('/admin/login')
    await page.getByPlaceholder(/用户名|手机号/).first().fill('admin')
    await page.locator('input[type="password"]').first().fill('123456')
    await page.getByRole('button', { name: /^登录$/ }).first().click()
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 15000 })
    await expect(page).toHaveURL(/\/admin\/dashboard/)
    expect(await page.evaluate(() => localStorage.getItem('admin_token'))).toBeTruthy()
  })
})
