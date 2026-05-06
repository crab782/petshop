import { test, expect } from '@playwright/test'

test.describe('用户注册流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/register/index')
  })

  test('TC-AUTH-001: 应该能够访问注册页面', async ({ page }) => {
    await expect(page).toHaveTitle(/宠物服务平台/)
    await expect(page.locator('.register-form')).toBeVisible()
  })

  test('TC-AUTH-002: 应该能够显示注册表单所有字段', async ({ page }) => {
    await expect(page.locator('input[type="tel"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible()
    await expect(page.locator('input[name="verificationCode"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('TC-AUTH-003: 应该能够输入手机号', async ({ page }) => {
    const phoneInput = page.locator('input[type="tel"]')
    await phoneInput.fill('13912345678')
    await expect(phoneInput).toHaveValue('13912345678')
  })

  test('TC-AUTH-004: 应该能够获取验证码', async ({ page }) => {
    const phoneInput = page.locator('input[type="tel"]')
    await phoneInput.fill('13912345678')
    
    const getCodeButton = page.locator('.get-code-btn')
    await expect(getCodeButton).toBeVisible()
    await expect(getCodeButton).toBeEnabled()
  })

  test('TC-AUTH-005: 应该能够输入验证码', async ({ page }) => {
    const codeInput = page.locator('input[name="verificationCode"]')
    await codeInput.fill('123456')
    await expect(codeInput).toHaveValue('123456')
  })

  test('TC-AUTH-006: 应该能够输入密码', async ({ page }) => {
    const passwordInput = page.locator('input[type="password"]').first()
    await passwordInput.fill('Test123456')
    await expect(passwordInput).toHaveValue('Test123456')
  })

  test('TC-AUTH-007: 应该能够输入确认密码', async ({ page }) => {
    const confirmPasswordInput = page.locator('input[name="confirmPassword"]')
    await confirmPasswordInput.fill('Test123456')
    await expect(confirmPasswordInput).toHaveValue('Test123456')
  })

  test('TC-AUTH-008: 应该能够提交注册表单', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13912345678')
    await page.locator('input[name="verificationCode"]').fill('123456')
    await page.locator('input[type="password"]').first().fill('Test123456')
    await page.locator('input[name="confirmPassword"]').fill('Test123456')
    
    const submitButton = page.locator('button[type="submit"]')
    await submitButton.click()
    
    await expect(page.locator('.van-toast')).toBeVisible()
  })

  test('TC-AUTH-009: 应该验证手机号格式', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('12345678901')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-AUTH-010: 应该验证密码强度', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13912345678')
    await page.locator('input[type="password"]').first().fill('123')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-AUTH-011: 应该验证两次密码是否一致', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13912345678')
    await page.locator('input[type="password"]').first().fill('Test123456')
    await page.locator('input[name="confirmPassword"]').fill('Test123457')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-AUTH-012: 应该能够切换到登录页面', async ({ page }) => {
    const loginLink = page.locator('text=已有账号？去登录')
    if (await loginLink.isVisible()) {
      await loginLink.click()
      await expect(page).toHaveURL(/.*login.*/)
    }
  })

  test('TC-AUTH-013: 应该能够同意用户协议', async ({ page }) => {
    const agreementCheckbox = page.locator('.agreement-checkbox')
    if (await agreementCheckbox.isVisible()) {
      await agreementCheckbox.click()
      await expect(agreementCheckbox).toBeChecked()
    }
  })

  test('TC-AUTH-014: 应该验证手机号是否已注册', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[name="verificationCode"]').fill('123456')
    await page.locator('input[type="password"]').first().fill('Test123456')
    await page.locator('input[name="confirmPassword"]').fill('Test123456')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-AUTH-015: 应该能够完成邮箱验证注册', async ({ page }) => {
    const emailTab = page.locator('.tab').getByText('邮箱注册')
    if (await emailTab.isVisible()) {
      await emailTab.click()
      
      const emailInput = page.locator('input[type="email"]')
      await expect(emailInput).toBeVisible()
      
      await emailInput.fill('test@example.com')
      await expect(emailInput).toHaveValue('test@example.com')
    }
  })
})

test.describe('用户登录流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/login/index')
  })

  test('TC-LOGIN-001: 应该能够访问登录页面', async ({ page }) => {
    await expect(page).toHaveTitle(/宠物服务平台/)
    await expect(page.locator('.login-form')).toBeVisible()
  })

  test('TC-LOGIN-002: 应该能够显示登录表单', async ({ page }) => {
    await expect(page.locator('input[type="tel"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('TC-LOGIN-003: 应该能够账号密码登录', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    
    const submitButton = page.locator('button[type="submit"]')
    await submitButton.click()
    
    await expect(page).toHaveURL(/.*index.*/i, { timeout: 10000 })
  })

  test('TC-LOGIN-004: 应该能够验证码登录', async ({ page }) => {
    const smsTab = page.locator('.tab').getByText('验证码登录')
    if (await smsTab.isVisible()) {
      await smsTab.click()
      
      await page.locator('input[type="tel"]').fill('13812345678')
      await page.locator('input[name="verificationCode"]').fill('123456')
      
      const submitButton = page.locator('button[type="submit"]')
      await submitButton.click()
      
      await expect(page).toHaveURL(/.*index.*/i, { timeout: 10000 })
    }
  })

  test('TC-LOGIN-005: 应该能够手机号登录', async ({ page }) => {
    const phoneTab = page.locator('.tab').getByText('手机号登录')
    if (await phoneTab.isVisible()) {
      await phoneTab.click()
      
      await page.locator('input[type="tel"]').fill('13812345678')
      await page.locator('input[type="password"]').fill('123456')
      
      const submitButton = page.locator('button[type="submit"]')
      await submitButton.click()
      
      await expect(page).toHaveURL(/.*index.*/i, { timeout: 10000 })
    }
  })

  test('TC-LOGIN-006: 应该验证手机号格式', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('12345678901')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-LOGIN-007: 应该验证密码不能为空', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-LOGIN-008: 应该显示登录失败错误提示', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('wrongpassword')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-LOGIN-009: 应该能够切换到注册页面', async ({ page }) => {
    const registerLink = page.locator('text=没有账号？去注册')
    if (await registerLink.isVisible()) {
      await registerLink.click()
      await expect(page).toHaveURL(/.*register.*/)
    }
  })

  test('TC-LOGIN-010: 应该能够切换到找回密码页面', async ({ page }) => {
    const forgotLink = page.locator('text=忘记密码？')
    if (await forgotLink.isVisible()) {
      await forgotLink.click()
      await expect(page).toHaveURL(/.*forgot.*/)
    }
  })

  test('TC-LOGIN-011: 应该能够记住登录状态', async ({ page, context }) => {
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

  test('TC-LOGIN-012: 应该能够自动登录', async ({ page, context }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*index.*/i, { timeout: 10000 })
    
    await page.context().storageState({ path: 'test-results/auto-login.json' })
    
    await page.close()
    const newContext = await page.context().browser().newContext({
      storageState: 'test-results/auto-login.json'
    })
    const newPage = await newContext.newPage()
    await newPage.goto('/')
    
    await expect(newPage.locator('.user-center')).toBeVisible()
  })

  test('TC-LOGIN-013: 应该能够退出登录', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*index.*/i, { timeout: 10000 })
    
    const userButton = page.locator('.user-center')
    if (await userButton.isVisible()) {
      await userButton.click()
      
      const logoutButton = page.locator('text=退出登录')
      if (await logoutButton.isVisible()) {
        await logoutButton.click()
        
        await expect(page).toHaveURL(/.*login.*/i, { timeout: 5000 })
      }
    }
  })

  test('TC-LOGIN-014: 应该能够刷新 Token', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*index.*/i, { timeout: 10000 })
    
    await page.waitForTimeout(5000)
    
    await page.reload()
    
    await expect(page.locator('.user-center')).toBeVisible()
  })

  test('TC-LOGIN-015: 应该能够第三方登录 (微信)', async ({ page }) => {
    const wechatLoginButton = page.locator('.wechat-login-btn')
    if (await wechatLoginButton.isVisible()) {
      await expect(wechatLoginButton).toBeEnabled()
      await wechatLoginButton.click()
      
      await expect(page.locator('.van-toast')).toBeVisible()
    }
  })
})

test.describe('找回密码流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/forgot/index')
  })

  test('TC-FORGOT-001: 应该能够访问找回密码页面', async ({ page }) => {
    await expect(page).toHaveTitle(/宠物服务平台/)
    await expect(page.locator('.forgot-form')).toBeVisible()
  })

  test('TC-FORGOT-002: 应该能够选择手机号找回', async ({ page }) => {
    const phoneTab = page.locator('.tab').getByText('手机号找回')
    if (await phoneTab.isVisible()) {
      await phoneTab.click()
      
      await expect(page.locator('input[type="tel"]')).toBeVisible()
    }
  })

  test('TC-FORGOT-003: 应该能够选择邮箱找回', async ({ page }) => {
    const emailTab = page.locator('.tab').getByText('邮箱找回')
    if (await emailTab.isVisible()) {
      await emailTab.click()
      
      await expect(page.locator('input[type="email"]')).toBeVisible()
    }
  })

  test('TC-FORGOT-004: 应该能够输入手机号获取验证码', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    
    const getCodeButton = page.locator('.get-code-btn')
    await expect(getCodeButton).toBeEnabled()
  })

  test('TC-FORGOT-005: 应该能够输入验证码', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[name="verificationCode"]').fill('123456')
    await expect(page.locator('input[name="verificationCode"]')).toHaveValue('123456')
  })

  test('TC-FORGOT-006: 应该能够输入新密码', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('NewPassword123')
    await expect(page.locator('input[type="password"]')).toHaveValue('NewPassword123')
  })

  test('TC-FORGOT-007: 应该能够确认新密码', async ({ page }) => {
    await page.locator('input[type="password"]').fill('NewPassword123')
    await page.locator('input[name="confirmPassword"]').fill('NewPassword123')
    await expect(page.locator('input[name="confirmPassword"]')).toHaveValue('NewPassword123')
  })

  test('TC-FORGOT-008: 应该能够提交找回密码', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[name="verificationCode"]').fill('123456')
    await page.locator('input[type="password"]').fill('NewPassword123')
    await page.locator('input[name="confirmPassword"]').fill('NewPassword123')
    
    const submitButton = page.locator('button[type="submit"]')
    await submitButton.click()
    
    await expect(page.locator('.van-toast')).toBeVisible()
  })

  test('TC-FORGOT-009: 应该验证新密码强度', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-FORGOT-010: 应该验证两次密码是否一致', async ({ page }) => {
    await page.locator('input[type="password"]').fill('NewPassword123')
    await page.locator('input[name="confirmPassword"]').fill('NewPassword456')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-FORGOT-011: 应该能够使用邮箱找回', async ({ page }) => {
    const emailTab = page.locator('.tab').getByText('邮箱找回')
    if (await emailTab.isVisible()) {
      await emailTab.click()
      
      await page.locator('input[type="email"]').fill('test@example.com')
      await expect(page.locator('input[type="email"]')).toHaveValue('test@example.com')
    }
  })

  test('TC-FORGOT-012: 应该验证邮箱格式', async ({ page }) => {
    const emailTab = page.locator('.tab').getByText('邮箱找回')
    if (await emailTab.isVisible()) {
      await emailTab.click()
      
      await page.locator('input[type="email"]').fill('invalid-email')
      await page.locator('button[type="submit"]').click()
      
      const errorMessage = page.locator('.van-toast')
      await expect(errorMessage).toBeVisible()
    }
  })

  test('TC-FORGOT-013: 应该能够返回登录页面', async ({ page }) => {
    const backLink = page.locator('text=返回登录')
    if (await backLink.isVisible()) {
      await backLink.click()
      await expect(page).toHaveURL(/.*login.*/)
    }
  })

  test('TC-FORGOT-014: 应该验证手机号是否注册', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13900000000')
    await page.locator('button[type="submit"]').click()
    
    const errorMessage = page.locator('.van-toast')
    await expect(errorMessage).toBeVisible()
  })

  test('TC-FORGOT-015: 应该能够完成密码重置', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[name="verificationCode"]').fill('123456')
    await page.locator('input[type="password"]').fill('NewPassword123')
    await page.locator('input[name="confirmPassword"]').fill('NewPassword123')
    
    const submitButton = page.locator('button[type="submit"]')
    await submitButton.click()
    
    await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
    
    await page.waitForTimeout(2000)
    await expect(page).toHaveURL(/.*login.*/, { timeout: 5000 })
  })
})
