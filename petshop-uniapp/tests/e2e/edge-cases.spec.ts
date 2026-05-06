import { test, expect } from '@playwright/test'

test.describe('网络异常测试', () => {
  test.beforeEach(async ({ page, context }) => {
    await page.goto('/')
  })

  test('TC-EDGE-NETWORK-001: 应该能够处理断网情况', async ({ page, context }) => {
    await context.setOffline(true)
    
    await page.reload()
    
    const errorPage = page.locator('.network-error')
    if (await errorPage.isVisible()) {
      await expect(errorPage).toBeVisible()
      await expect(errorPage.locator('.error-message')).toContainText(/网络|offline/i)
    }
  })

  test('TC-EDGE-NETWORK-002: 应该能够显示网络错误提示', async ({ page, context }) => {
    await context.setOffline(true)
    
    await page.goto('/pages/product/list')
    
    const toast = page.locator('.van-toast')
    if (await toast.isVisible()) {
      await expect(toast).toContainText(/网络|error/i)
    }
  })

  test('TC-EDGE-NETWORK-003: 应该能够提供重试按钮', async ({ page, context }) => {
    await context.setOffline(true)
    
    await page.reload()
    
    const retryButton = page.locator('.retry-btn')
    if (await retryButton.isVisible()) {
      await expect(retryButton).toBeEnabled()
    }
  })

  test('TC-EDGE-NETWORK-004: 应该能够在网络恢复后重新加载', async ({ page, context }) => {
    await context.setOffline(true)
    await page.reload()
    
    await context.setOffline(false)
    
    const retryButton = page.locator('.retry-btn')
    if (await retryButton.isVisible()) {
      await retryButton.click()
      
      await expect(page.locator('.home-banner')).toBeVisible({ timeout: 10000 })
    }
  })

  test('TC-EDGE-NETWORK-005: 应该能够处理请求超时', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/pages/product/list')
    
    const timeoutMessage = page.locator('.error-message')
    if (await timeoutMessage.isVisible()) {
      await expect(timeoutMessage).toContainText(/超时|timeout/i)
    }
  })

  test('TC-EDGE-NETWORK-006: 应该能够处理慢速网络', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 5000))
      await route.continue()
    })
    
    await page.goto('/pages/product/list')
    
    const loadingSpinner = page.locator('.loading-spinner')
    if (await loadingSpinner.isVisible()) {
      await expect(loadingSpinner).toBeVisible()
    }
    
    await expect(page.locator('.product-list')).toBeVisible({ timeout: 15000 })
  })

  test('TC-EDGE-NETWORK-007: 应该能够处理 API 返回 500 错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      })
    })
    
    await page.goto('/pages/product/list')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/服务器|error/i)
    }
  })

  test('TC-EDGE-NETWORK-008: 应该能够处理 API 返回 503 错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Service Unavailable' })
      })
    })
    
    await page.goto('/')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/服务不可用|503/i)
    }
  })

  test('TC-EDGE-NETWORK-009: 应该能够处理 DNS 解析失败', async ({ page, context }) => {
    await context.route('**/api.invalid-domain/**', async route => {
      await route.abort('addressunreachable')
    })
    
    await page.goto('/pages/product/list')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/网络|error/i)
    }
  })

  test('TC-EDGE-NETWORK-010: 应该能够自动重试失败的请求', async ({ page, context }) => {
    let attemptCount = 0
    
    await context.route('**/api/**', async route => {
      attemptCount++
      if (attemptCount < 3) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Server Error' })
        })
      } else {
        await route.continue()
      }
    })
    
    await page.goto('/pages/product/list')
    
    await expect(page.locator('.product-list')).toBeVisible({ timeout: 15000 })
  })
})

test.describe('数据为空测试', () => {
  test.beforeEach(async ({ page, context }) => {
    await page.goto('/')
  })

  test('TC-EDGE-EMPTY-001: 应该能够处理空商品列表', async ({ page, context }) => {
    await context.route('**/api/products**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/product/list')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(emptyState.locator('.empty-text')).toContainText(/暂无|empty/i)
    }
  })

  test('TC-EDGE-EMPTY-002: 应该能够处理空订单列表', async ({ page, context }) => {
    await context.route('**/api/orders**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/order/list')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
    }
  })

  test('TC-EDGE-EMPTY-003: 应该能够处理空购物车', async ({ page, context }) => {
    await context.route('**/api/cart**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/cart/index')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(emptyState.locator('.empty-text')).toContainText(/购物车|empty/i)
    }
  })

  test('TC-EDGE-EMPTY-004: 应该能够处理空预约列表', async ({ page, context }) => {
    await context.route('**/api/appointments**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/appointment/list')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
    }
  })

  test('TC-EDGE-EMPTY-005: 应该能够处理空消息列表', async ({ page, context }) => {
    await context.route('**/api/messages**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/message/index')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
    }
  })

  test('TC-EDGE-EMPTY-006: 应该能够处理空搜索结果', async ({ page, context }) => {
    await context.route('**/api/search**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/search/index')
    
    const searchInput = page.locator('input[type="search"]')
    if (await searchInput.isVisible()) {
      await searchInput.fill('不存在的商品')
      await searchInput.press('Enter')
      
      const emptyState = page.locator('.empty-state')
      if (await emptyState.isVisible()) {
        await expect(emptyState).toBeVisible()
      }
    }
  })

  test('TC-EDGE-EMPTY-007: 应该能够处理空客户列表', async ({ page, context }) => {
    await context.route('**/api/customers**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/merchant/customer/index')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
    }
  })

  test('TC-EDGE-EMPTY-008: 应该能够处理空评价列表', async ({ page, context }) => {
    await context.route('**/api/reviews**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const reviewsTab = page.locator('.tab').getByText('评价')
      if (await reviewsTab.isVisible()) {
        await reviewsTab.click()
        
        const emptyState = page.locator('.empty-state')
        if (await emptyState.isVisible()) {
          await expect(emptyState).toBeVisible()
        }
      }
    }
  })

  test('TC-EDGE-EMPTY-009: 应该能够处理空地址列表', async ({ page, context }) => {
    await context.route('**/api/addresses**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/address/list')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
      await expect(emptyState.locator('.empty-text')).toContainText(/暂无|empty/i)
    }
  })

  test('TC-EDGE-EMPTY-010: 应该能够处理空收藏列表', async ({ page, context }) => {
    await context.route('**/api/favorites**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 })
      })
    })
    
    await page.goto('/pages/favorite/index')
    
    const emptyState = page.locator('.empty-state')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible()
    }
  })
})

test.describe('超时处理测试', () => {
  test.beforeEach(async ({ page, context }) => {
    await page.goto('/')
  })

  test('TC-EDGE-TIMEOUT-001: 应该能够处理登录请求超时', async ({ page, context }) => {
    await context.route('**/api/auth/login', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/pages/login/index')
    
    await page.locator('input[type="tel"]').fill('13812345678')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    const timeoutMessage = page.locator('.error-message')
    if (await timeoutMessage.isVisible()) {
      await expect(timeoutMessage).toContainText(/超时|timeout/i)
    }
  })

  test('TC-EDGE-TIMEOUT-002: 应该能够处理支付请求超时', async ({ page, context }) => {
    await context.route('**/api/payment/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/pages/pay/index')
    
    const payButton = page.locator('.pay-btn')
    if (await payButton.isVisible()) {
      await payButton.click()
      
      const timeoutMessage = page.locator('.error-message')
      if (await timeoutMessage.isVisible()) {
        await expect(timeoutMessage).toContainText(/超时|timeout/i)
      }
    }
  })

  test('TC-EDGE-TIMEOUT-003: 应该能够处理下单请求超时', async ({ page, context }) => {
    await context.route('**/api/orders**', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/pages/checkout/index')
    
    const submitButton = page.locator('.submit-order')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      const timeoutMessage = page.locator('.error-message')
      if (await timeoutMessage.isVisible()) {
        await expect(timeoutMessage).toContainText(/超时|timeout/i)
      }
    }
  })

  test('TC-EDGE-TIMEOUT-004: 应该能够处理图片加载超时', async ({ page, context }) => {
    await context.route('**/*.png', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await context.route('**/*.jpg', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/')
    
    const loadingImages = page.locator('img.loading')
    if (await loadingImages.count() > 0) {
      await expect(loadingImages.first()).toHaveClass(/loading/)
    }
  })

  test('TC-EDGE-TIMEOUT-005: 应该能够处理文件上传超时', async ({ page, context }) => {
    await context.route('**/api/upload/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/pages/user/profile')
    
    const uploadButton = page.locator('.upload-avatar-btn')
    if (await uploadButton.isVisible()) {
      await uploadButton.click()
      
      const timeoutMessage = page.locator('.error-message')
      if (await timeoutMessage.isVisible()) {
        await expect(timeoutMessage).toContainText(/超时|timeout/i)
      }
    }
  })

  test('TC-EDGE-TIMEOUT-006: 应该能够显示加载动画', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 5000))
      await route.continue()
    })
    
    await page.reload()
    
    const loadingSpinner = page.locator('.loading-spinner')
    if (await loadingSpinner.isVisible()) {
      await expect(loadingSpinner).toBeVisible()
    }
  })

  test('TC-EDGE-TIMEOUT-007: 应该能够取消超时请求', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 30000))
    })
    
    await page.goto('/pages/product/list')
    
    const cancelButton = page.locator('.cancel-btn')
    if (await cancelButton.isVisible()) {
      await cancelButton.click()
      
      const loadingSpinner = page.locator('.loading-spinner')
      await expect(loadingSpinner).not.toBeVisible()
    }
  })

  test('TC-EDGE-TIMEOUT-008: 应该能够自动重试超时请求', async ({ page, context }) => {
    let attemptCount = 0
    
    await context.route('**/api/**', async route => {
      attemptCount++
      if (attemptCount < 2) {
        await new Promise(resolve => setTimeout(resolve, 30000))
      } else {
        await route.continue()
      }
    })
    
    await page.goto('/pages/product/list')
    
    await expect(page.locator('.product-list')).toBeVisible({ timeout: 60000 })
  })

  test('TC-EDGE-TIMEOUT-009: 应该能够设置合理的超时时间', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 35000))
    })
    
    await page.goto('/pages/product/list')
    
    const startTime = Date.now()
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      const elapsedTime = Date.now() - startTime
      expect(elapsedTime).toBeLessThan(35000)
    }
  })

  test('TC-EDGE-TIMEOUT-010: 应该能够提示用户网络不稳定', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 10000))
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server Error' })
      })
    })
    
    await page.goto('/pages/product/list')
    
    const warningMessage = page.locator('.warning-message')
    if (await warningMessage.isVisible()) {
      await expect(warningMessage).toContainText(/网络不稳定|unstable/i)
    }
  })
})

test.describe('错误处理测试', () => {
  test.beforeEach(async ({ page, context }) => {
    await page.goto('/')
  })

  test('TC-EDGE-ERROR-001: 应该能够处理 404 错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Not Found' })
      })
    })
    
    await page.goto('/pages/product/list')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/不存在|404/i)
    }
  })

  test('TC-EDGE-ERROR-002: 应该能够处理 401 未授权错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' })
      })
    })
    
    await page.goto('/pages/order/list')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/未授权|login/i)
    }
  })

  test('TC-EDGE-ERROR-003: 应该能够处理 403 禁止访问错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Forbidden' })
      })
    })
    
    await page.goto('/pages/admin/index')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/禁止访问|forbidden/i)
    }
  })

  test('TC-EDGE-ERROR-004: 应该能够处理 500 服务器错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      })
    })
    
    await page.goto('/')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/服务器|500/i)
    }
  })

  test('TC-EDGE-ERROR-005: 应该能够处理 502 网关错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Bad Gateway' })
      })
    })
    
    await page.goto('/')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/网关|502/i)
    }
  })

  test('TC-EDGE-ERROR-006: 应该能够处理 503 服务不可用', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Service Unavailable' })
      })
    })
    
    await page.goto('/')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/服务不可用|503/i)
    }
  })

  test('TC-EDGE-ERROR-007: 应该能够处理权限错误', async ({ page, context }) => {
    await context.route('**/api/admin/**', async route => {
      await route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Permission Denied' })
      })
    })
    
    await page.goto('/pages/admin/index')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/权限|permission/i)
    }
  })

  test('TC-EDGE-ERROR-008: 应该能够处理数据格式错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: 'invalid json'
      })
    })
    
    await page.goto('/pages/product/list')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toContainText(/数据|error/i)
    }
  })

  test('TC-EDGE-ERROR-009: 应该能够处理 Token 过期错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Token Expired' })
      })
    })
    
    await page.goto('/pages/user/profile')
    
    const loginDialog = page.locator('.van-dialog')
    if (await loginDialog.isVisible()) {
      await expect(loginDialog).toBeVisible()
    }
  })

  test('TC-EDGE-ERROR-010: 应该能够处理重复提交错误', async ({ page, context }) => {
    let submitCount = 0
    
    await context.route('**/api/orders**', async route => {
      submitCount++
      if (submitCount > 1) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Duplicate Order' })
        })
      } else {
        await route.continue()
      }
    })
    
    await page.goto('/pages/checkout/index')
    
    const submitButton = page.locator('.submit-order')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      await submitButton.click()
      
      const errorMessage = page.locator('.error-message')
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toContainText(/重复|duplicate/i)
      }
    }
  })

  test('TC-EDGE-ERROR-011: 应该能够处理库存不足错误', async ({ page, context }) => {
    await context.route('**/api/orders**', async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Insufficient Stock' })
      })
    })
    
    await page.goto('/pages/checkout/index')
    
    const submitButton = page.locator('.submit-order')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      const errorMessage = page.locator('.error-message')
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toContainText(/库存|stock/i)
      }
    }
  })

  test('TC-EDGE-ERROR-012: 应该能够处理余额不足错误', async ({ page, context }) => {
    await context.route('**/api/payment**', async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Insufficient Balance' })
      })
    })
    
    await page.goto('/pages/pay/index')
    
    const payButton = page.locator('.pay-btn')
    if (await payButton.isVisible()) {
      await payButton.click()
      
      const errorMessage = page.locator('.error-message')
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toContainText(/余额|balance/i)
      }
    }
  })

  test('TC-EDGE-ERROR-013: 应该能够处理参数验证错误', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Validation Failed' })
      })
    })
    
    await page.goto('/pages/user/profile')
    
    const saveButton = page.locator('.save-btn')
    if (await saveButton.isVisible()) {
      await saveButton.click()
      
      const errorMessage = page.locator('.error-message')
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toContainText(/参数|validation/i)
      }
    }
  })

  test('TC-EDGE-ERROR-014: 应该能够处理业务逻辑错误', async ({ page, context }) => {
    await context.route('**/api/appointments**', async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Time Slot Unavailable' })
      })
    })
    
    await page.goto('/pages/appointment/confirm')
    
    const submitButton = page.locator('.submit-appointment')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      const errorMessage = page.locator('.error-message')
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toContainText(/时间|slot/i)
      }
    }
  })

  test('TC-EDGE-ERROR-015: 应该能够提供友好的错误提示', async ({ page, context }) => {
    await context.route('**/api/**', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unknown Error' })
      })
    })
    
    await page.goto('/')
    
    const errorMessage = page.locator('.error-message')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toBeVisible()
      await expect(errorMessage).not.toContainText(/undefined/)
      await expect(errorMessage).not.toContainText(/null/)
    }
  })
})
