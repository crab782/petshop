import { test, expect } from '@playwright/test'

test.describe('预约服务流程', () => {
  test('应该能够访问预约页面', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    await expect(page.locator('.appointment-list')).toBeVisible()
  })

  test('应该能够选择预约服务类型', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const serviceTypeSelector = page.locator('.service-type-selector')
    if (await serviceTypeSelector.isVisible()) {
      const options = serviceTypeSelector.locator('.option')
      const count = await options.count()
      expect(count).toBeGreaterThan(0)
      
      await options.first().click()
      await expect(options.first()).toHaveClass(/selected/)
    }
  })

  test('应该能够选择预约时间', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const datePicker = page.locator('.date-picker')
    if (await datePicker.isVisible()) {
      const dateItem = datePicker.locator('.date-item').first()
      if (await dateItem.isVisible()) {
        await dateItem.click()
        await expect(dateItem).toHaveClass(/selected/)
      }
    }
  })

  test('应该能够选择预约门店', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const storeSelector = page.locator('.store-selector')
    if (await storeSelector.isVisible()) {
      await storeSelector.click()
      
      await expect(page.locator('.store-list')).toBeVisible()
    }
  })

  test('应该能够选择服务人员', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const staffSelector = page.locator('.staff-selector')
    if (await staffSelector.isVisible()) {
      const staffItem = page.locator('.staff-item').first()
      if (await staffItem.isVisible()) {
        await staffItem.click()
        await expect(staffItem).toHaveClass(/selected/)
      }
    }
  })

  test('应该能够选择宠物', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const petSelector = page.locator('.pet-selector')
    if (await petSelector.isVisible()) {
      await petSelector.click()
      
      await expect(page.locator('.pet-list')).toBeVisible()
    }
  })

  test('应该能够填写预约备注', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const remarkInput = page.locator('textarea[placeholder*="备注"]')
    if (await remarkInput.isVisible()) {
      await remarkInput.fill('请提前电话联系我')
      await expect(remarkInput).toHaveValue('请提前电话联系我')
    }
  })

  test('应该能够提交预约', async ({ page }) => {
    await page.goto('/pages/appointment/confirm')
    
    const submitButton = page.locator('.submit-appointment')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      await expect(page.locator('.van-toast')).toBeVisible()
    }
  })

  test('应该能够查看预约记录', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const appointmentItem = page.locator('.appointment-item')
    const count = await appointmentItem.count()
    
    if (count > 0) {
      await expect(appointmentItem.first()).toBeVisible()
    }
  })

  test('应该能够查看预约详情', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      await appointmentItem.click()
      
      await expect(page.locator('.appointment-detail')).toBeVisible()
      await expect(page.locator('.appointment-info')).toBeVisible()
    }
  })

  test('应该能够取消预约', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      const cancelButton = appointmentItem.locator('.cancel-button')
      if (await cancelButton.isVisible()) {
        await cancelButton.click()
        
        await expect(page.locator('.van-dialog')).toBeVisible()
      }
    }
  })

  test('应该能够修改预约', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      const modifyButton = appointmentItem.locator('.modify-button')
      if (await modifyButton.isVisible()) {
        await modifyButton.click()
        
        await expect(page).toHaveURL(/.*appointment\/confirm.*/)
      }
    }
  })
})

test.describe('商家接单流程', () => {
  test('应该能够访问商家端', async ({ page }) => {
    await page.goto('/pages/merchant/home/index')
    
    await expect(page).toHaveTitle(/商家端/)
  })

  test('商家应该能够登录', async ({ page }) => {
    await page.goto('/pages/merchant/auth/login')
    
    await expect(page.locator('input[type="tel"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  test('商家应该能够查看待处理订单', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const pendingTab = page.locator('.tab').getByText('待处理')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const pendingOrders = page.locator('.order-item')
      const count = await pendingOrders.count()
      
      if (count > 0) {
        await expect(pendingOrders.first()).toBeVisible()
      }
    }
  })

  test('商家应该能够接单', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const pendingTab = page.locator('.tab').getByText('待处理')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const acceptButton = page.locator('.accept-button').first()
      if (await acceptButton.isVisible()) {
        await acceptButton.click()
        
        await expect(page.locator('.van-toast')).toBeVisible()
      }
    }
  })

  test('商家应该能够拒单', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const pendingTab = page.locator('.tab').getByText('待处理')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const rejectButton = page.locator('.reject-button').first()
      if (await rejectButton.isVisible()) {
        await rejectButton.click()
        
        await expect(page.locator('.van-dialog')).toBeVisible()
      }
    }
  })

  test('商家应该能够查看订单详情', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      await orderItem.click()
      
      await expect(page.locator('.order-detail')).toBeVisible()
    }
  })

  test('商家应该能够更新订单状态', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const processingTab = page.locator('.tab').getByText('处理中')
    if (await processingTab.isVisible()) {
      await processingTab.click()
      
      const completeButton = page.locator('.complete-button').first()
      if (await completeButton.isVisible()) {
        await completeButton.click()
        
        await expect(page.locator('.van-dialog')).toBeVisible()
      }
    }
  })

  test('商家应该能够查看统计数据', async ({ page }) => {
    await page.goto('/pages/merchant/stats/revenue')
    
    await expect(page.locator('.stats-card')).toBeVisible()
  })

  test('商家应该能够管理商品', async ({ page }) => {
    await page.goto('/pages/merchant/product/index')
    
    await expect(page.locator('.product-list')).toBeVisible()
  })

  test('商家应该能够添加商品', async ({ page }) => {
    await page.goto('/pages/merchant/product/index')
    
    const addButton = page.locator('.add-button')
    if (await addButton.isVisible()) {
      await addButton.click()
      
      await expect(page).toHaveURL(/.*product\/edit.*/)
    }
  })
})
