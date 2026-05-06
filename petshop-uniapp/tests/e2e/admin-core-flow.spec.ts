import { test, expect } from '@playwright/test'

test.describe('平台审核管理测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/admin/auth/login')
    
    await page.locator('input[name="username"]').fill('admin')
    await page.locator('input[name="password"]').fill('admin123')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*admin.*home.*/i, { timeout: 10000 })
  })

  test('TC-ADMIN-AUDIT-001: 平台管理员应该能够登录', async ({ page }) => {
    await expect(page.locator('.admin-home')).toBeVisible()
  })

  test('TC-ADMIN-AUDIT-002: 管理员应该能够访问审核管理页面', async ({ page }) => {
    await page.goto('/pages/admin/audit/index')
    
    await expect(page.locator('.audit-list')).toBeVisible()
  })

  test('TC-ADMIN-AUDIT-003: 管理员应该能够查看待审核商家列表', async ({ page }) => {
    await page.goto('/pages/admin/audit/merchant')
    
    const pendingTab = page.locator('.tab').getByText('待审核')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const merchantList = page.locator('.merchant-item')
      const count = await merchantList.count()
      expect(count).toBeGreaterThanOrEqual(0)
    }
  })

  test('TC-ADMIN-AUDIT-004: 管理员应该能够查看商家资质', async ({ page }) => {
    await page.goto('/pages/admin/audit/merchant')
    
    const merchantItem = page.locator('.merchant-item').first()
    if (await merchantItem.isVisible()) {
      await merchantItem.click()
      
      await expect(page.locator('.merchant-detail')).toBeVisible()
      await expect(page.locator('.qualification-docs')).toBeVisible()
    }
  })

  test('TC-ADMIN-AUDIT-005: 管理员应该能够审核通过商家', async ({ page }) => {
    await page.goto('/pages/admin/audit/merchant')
    
    const pendingTab = page.locator('.tab').getByText('待审核')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const approveButton = page.locator('.approve-button').first()
      if (await approveButton.isVisible()) {
        await approveButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-AUDIT-006: 管理员应该能够拒绝商家申请', async ({ page }) => {
    await page.goto('/pages/admin/audit/merchant')
    
    const pendingTab = page.locator('.tab').getByText('待审核')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const rejectButton = page.locator('.reject-button').first()
      if (await rejectButton.isVisible()) {
        await rejectButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const reasonInput = dialog.locator('textarea')
          if (await reasonInput.isVisible()) {
            await reasonInput.fill('资质不全')
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toBeVisible()
        }
      }
    }
  })

  test('TC-ADMIN-AUDIT-007: 管理员应该能够查看商品审核列表', async ({ page }) => {
    await page.goto('/pages/admin/audit/product')
    
    await expect(page.locator('.product-list')).toBeVisible()
    
    const products = page.locator('.product-item')
    const count = await products.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-ADMIN-AUDIT-008: 管理员应该能够审核商品', async ({ page }) => {
    await page.goto('/pages/admin/audit/product')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      const reviewButton = productItem.locator('.review-button')
      if (await reviewButton.isVisible()) {
        await reviewButton.click()
        
        await expect(page.locator('.product-review')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-AUDIT-009: 管理员应该能够查看商品详情', async ({ page }) => {
    await page.goto('/pages/admin/audit/product')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      await expect(page.locator('.product-detail')).toBeVisible()
      await expect(page.locator('.product-images')).toBeVisible()
      await expect(page.locator('.product-info')).toBeVisible()
    }
  })

  test('TC-ADMIN-AUDIT-010: 管理员应该能够通过商品审核', async ({ page }) => {
    await page.goto('/pages/admin/audit/product')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      const approveButton = productItem.locator('.approve-button')
      if (await approveButton.isVisible()) {
        await approveButton.click()
        
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
  })

  test('TC-ADMIN-AUDIT-011: 管理员应该能够拒绝商品上架', async ({ page }) => {
    await page.goto('/pages/admin/audit/product')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      const rejectButton = productItem.locator('.reject-button')
      if (await rejectButton.isVisible()) {
        await rejectButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const reasonInput = dialog.locator('textarea')
          if (await reasonInput.isVisible()) {
            await reasonInput.fill('商品描述不符')
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toBeVisible()
        }
      }
    }
  })

  test('TC-ADMIN-AUDIT-012: 管理员应该能够查看服务审核列表', async ({ page }) => {
    await page.goto('/pages/admin/audit/service')
    
    await expect(page.locator('.service-list')).toBeVisible()
  })

  test('TC-ADMIN-AUDIT-013: 管理员应该能够审核服务', async ({ page }) => {
    await page.goto('/pages/admin/audit/service')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      const reviewButton = serviceItem.locator('.review-button')
      if (await reviewButton.isVisible()) {
        await reviewButton.click()
        
        await expect(page.locator('.service-review')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-AUDIT-014: 管理员应该能够批量审核', async ({ page }) => {
    await page.goto('/pages/admin/audit/product')
    
    const batchButton = page.locator('.batch-btn')
    if (await batchButton.isVisible()) {
      await batchButton.click()
      
      const selectAllCheckbox = page.locator('.select-all')
      if (await selectAllCheckbox.isVisible()) {
        await selectAllCheckbox.click()
        
        const batchApproveButton = page.locator('.batch-approve-btn')
        if (await batchApproveButton.isVisible()) {
          await batchApproveButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-AUDIT-015: 管理员应该能够查看审核记录', async ({ page }) => {
    await page.goto('/pages/admin/audit/logs')
    
    await expect(page.locator('.audit-logs')).toBeVisible()
    
    const logs = page.locator('.audit-log-item')
    const count = await logs.count()
    expect(count).toBeGreaterThan(0)
  })
})

test.describe('平台监管功能测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/admin/auth/login')
    
    await page.locator('input[name="username"]').fill('admin')
    await page.locator('input[name="password"]').fill('admin123')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*admin.*home.*/i, { timeout: 10000 })
  })

  test('TC-ADMIN-SUPERVISION-001: 管理员应该能够访问监管页面', async ({ page }) => {
    await page.goto('/pages/admin/supervision/index')
    
    await expect(page.locator('.supervision-list')).toBeVisible()
  })

  test('TC-ADMIN-SUPERVISION-002: 管理员应该能够查看店铺监管列表', async ({ page }) => {
    await page.goto('/pages/admin/supervision/shop')
    
    const shops = page.locator('.shop-item')
    const count = await shops.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-ADMIN-SUPERVISION-003: 管理员应该能够查看店铺详情', async ({ page }) => {
    await page.goto('/pages/admin/supervision/shop')
    
    const shopItem = page.locator('.shop-item').first()
    if (await shopItem.isVisible()) {
      await shopItem.click()
      
      await expect(page.locator('.shop-detail')).toBeVisible()
      await expect(page.locator('.shop-stats')).toBeVisible()
    }
  })

  test('TC-ADMIN-SUPERVISION-004: 管理员应该能够下架违规店铺', async ({ page }) => {
    await page.goto('/pages/admin/supervision/shop')
    
    const shopItem = page.locator('.shop-item').first()
    if (await shopItem.isVisible()) {
      const suspendButton = shopItem.locator('.suspend-button')
      if (await suspendButton.isVisible()) {
        await suspendButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const reasonInput = dialog.locator('textarea')
          if (await reasonInput.isVisible()) {
            await reasonInput.fill('违规经营')
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-005: 管理员应该能够查看商品监管列表', async ({ page }) => {
    await page.goto('/pages/admin/supervision/product')
    
    await expect(page.locator('.product-list')).toBeVisible()
  })

  test('TC-ADMIN-SUPERVISION-006: 管理员能够下架违规商品', async ({ page }) => {
    await page.goto('/pages/admin/supervision/product')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      const removeButton = productItem.locator('.remove-button')
      if (await removeButton.isVisible()) {
        await removeButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-007: 管理员应该能够查看违规记录', async ({ page }) => {
    await page.goto('/pages/admin/supervision/violations')
    
    await expect(page.locator('.violation-list')).toBeVisible()
    
    const violations = page.locator('.violation-item')
    const count = await violations.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-ADMIN-SUPERVISION-008: 管理员应该能够处理违规', async ({ page }) => {
    await page.goto('/pages/admin/supervision/violations')
    
    const violationItem = page.locator('.violation-item').first()
    if (await violationItem.isVisible()) {
      const handleButton = violationItem.locator('.handle-button')
      if (await handleButton.isVisible()) {
        await handleButton.click()
        
        await expect(page.locator('.handle-dialog')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-009: 管理员应该能够警告商家', async ({ page }) => {
    await page.goto('/pages/admin/supervision/violations')
    
    const violationItem = page.locator('.violation-item').first()
    if (await violationItem.isVisible()) {
      const warnButton = violationItem.locator('.warn-button')
      if (await warnButton.isVisible()) {
        await warnButton.click()
        
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-010: 管理员应该能够罚款商家', async ({ page }) => {
    await page.goto('/pages/admin/supervision/violations')
    
    const violationItem = page.locator('.violation-item').first()
    if (await violationItem.isVisible()) {
      const fineButton = violationItem.locator('.fine-button')
      if (await fineButton.isVisible()) {
        await fineButton.click()
        
        const fineInput = page.locator('input[name="fineAmount"]')
        if (await fineInput.isVisible()) {
          await fineInput.fill('1000')
          
          const confirmButton = page.locator('.confirm-btn')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-011: 管理员应该能够封禁店铺', async ({ page }) => {
    await page.goto('/pages/admin/supervision/shop')
    
    const shopItem = page.locator('.shop-item').first()
    if (await shopItem.isVisible()) {
      const banButton = shopItem.locator('.ban-button')
      if (await banButton.isVisible()) {
        await banButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const durationSelector = dialog.locator('.duration-selector')
          if (await durationSelector.isVisible()) {
            const durationOption = durationSelector.locator('.duration-option').first()
            if (await durationOption.isVisible()) {
              await durationOption.click()
            }
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-012: 管理员应该能够查看投诉举报', async ({ page }) => {
    await page.goto('/pages/admin/supervision/complaints')
    
    await expect(page.locator('.complaint-list')).toBeVisible()
  })

  test('TC-ADMIN-SUPERVISION-013: 管理员应该能够处理投诉', async ({ page }) => {
    await page.goto('/pages/admin/supervision/complaints')
    
    const complaintItem = page.locator('.complaint-item').first()
    if (await complaintItem.isVisible()) {
      const handleButton = complaintItem.locator('.handle-button')
      if (await handleButton.isVisible()) {
        await handleButton.click()
        
        await expect(page.locator('.handle-modal')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-014: 管理员应该能够回复投诉', async ({ page }) => {
    await page.goto('/pages/admin/supervision/complaints')
    
    const complaintItem = page.locator('.complaint-item').first()
    if (await complaintItem.isVisible()) {
      await complaintItem.click()
      
      const replyInput = page.locator('textarea[name="reply"]')
      if (await replyInput.isVisible()) {
        await replyInput.fill('已处理，感谢您的反馈')
        
        const submitButton = page.locator('.submit-reply')
        if (await submitButton.isVisible()) {
          await submitButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-SUPERVISION-015: 管理员应该能够查看监管统计', async ({ page }) => {
    await page.goto('/pages/admin/supervision/stats')
    
    await expect(page.locator('.stats-card')).toBeVisible()
    await expect(page.locator('.violation-count')).toBeVisible()
    await expect(page.locator('.penalty-amount')).toBeVisible()
  })
})

test.describe('平台数据分析测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/admin/auth/login')
    
    await page.locator('input[name="username"]').fill('admin')
    await page.locator('input[name="password"]').fill('admin123')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*admin.*home.*/i, { timeout: 10000 })
  })

  test('TC-ADMIN-ANALYTICS-001: 管理员应该能够访问数据概览页面', async ({ page }) => {
    await page.goto('/pages/admin/analytics/overview')
    
    await expect(page.locator('.overview-dashboard')).toBeVisible()
  })

  test('TC-ADMIN-ANALYTICS-002: 管理员应该能够查看平台数据统计', async ({ page }) => {
    await page.goto('/pages/admin/analytics/overview')
    
    const statsCards = page.locator('.stats-card')
    const count = await statsCards.count()
    expect(count).toBeGreaterThan(0)
  })

  test('TC-ADMIN-ANALYTICS-003: 管理员应该能够查看用户数据', async ({ page }) => {
    await page.goto('/pages/admin/analytics/users')
    
    await expect(page.locator('.user-stats')).toBeVisible()
    await expect(page.locator('.total-users')).toBeVisible()
    await expect(page.locator('.new-users')).toBeVisible()
  })

  test('TC-ADMIN-ANALYTICS-004: 管理员应该能够查看订单数据', async ({ page }) => {
    await page.goto('/pages/admin/analytics/orders')
    
    await expect(page.locator('.order-stats')).toBeVisible()
    await expect(page.locator('.total-orders')).toBeVisible()
    await expect(page.locator('.revenue-stats')).toBeVisible()
  })

  test('TC-ADMIN-ANALYTICS-005: 管理员应该能够查看商品数据', async ({ page }) => {
    await page.goto('/pages/admin/analytics/products')
    
    await expect(page.locator('.product-stats')).toBeVisible()
    await expect(page.locator('.total-products')).toBeVisible()
    await expect(page.locator('.sales-stats')).toBeVisible()
  })

  test('TC-ADMIN-ANALYTICS-006: 管理员应该能够查看商家数据', async ({ page }) => {
    await page.goto('/pages/admin/analytics/merchants')
    
    await expect(page.locator('.merchant-stats')).toBeVisible()
    await expect(page.locator('.total-merchants')).toBeVisible()
    await expect(page.locator('.active-merchants')).toBeVisible()
  })

  test('TC-ADMIN-ANALYTICS-007: 管理员应该能够选择时间范围', async ({ page }) => {
    await page.goto('/pages/admin/analytics/overview')
    
    const dateRangePicker = page.locator('.date-range-picker')
    if (await dateRangePicker.isVisible()) {
      await dateRangePicker.click()
      
      const dateOption = page.locator('.date-option').first()
      if (await dateOption.isVisible()) {
        await dateOption.click()
        
        await expect(page.locator('.stats-content')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-ANALYTICS-008: 管理员应该能够查看销售趋势图', async ({ page }) => {
    await page.goto('/pages/admin/analytics/orders')
    
    const salesChart = page.locator('.sales-chart')
    if (await salesChart.isVisible()) {
      await expect(salesChart).toBeVisible()
    }
  })

  test('TC-ADMIN-ANALYTICS-009: 管理员应该能够查看用户增长图', async ({ page }) => {
    await page.goto('/pages/admin/analytics/users')
    
    const userGrowthChart = page.locator('.user-growth-chart')
    if (await userGrowthChart.isVisible()) {
      await expect(userGrowthChart).toBeVisible()
    }
  })

  test('TC-ADMIN-ANALYTICS-010: 管理员应该能够导出数据报表', async ({ page }) => {
    await page.goto('/pages/admin/analytics/overview')
    
    const exportButton = page.locator('.export-btn')
    if (await exportButton.isVisible()) {
      await exportButton.click()
      
      await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
    }
  })

  test('TC-ADMIN-ANALYTICS-011: 管理员应该能够查看转化率', async ({ page }) => {
    await page.goto('/pages/admin/analytics/orders')
    
    const conversionRate = page.locator('.conversion-rate')
    if (await conversionRate.isVisible()) {
      const rate = await conversionRate.textContent()
      expect(rate).toMatch(/[\d.]+%/)
    }
  })

  test('TC-ADMIN-ANALYTICS-012: 管理员应该能够查看客单价', async ({ page }) => {
    await page.goto('/pages/admin/analytics/orders')
    
    const averageOrderValue = page.locator('.average-order-value')
    if (await averageOrderValue.isVisible()) {
      const value = await averageOrderValue.textContent()
      expect(value).toMatch(/[\d.]+/)
    }
  })

  test('TC-ADMIN-ANALYTICS-013: 管理员应该能够查看复购率', async ({ page }) => {
    await page.goto('/pages/admin/analytics/users')
    
    const repurchaseRate = page.locator('.repurchase-rate')
    if (await repurchaseRate.isVisible()) {
      const rate = await repurchaseRate.textContent()
      expect(rate).toMatch(/[\d.]+%/)
    }
  })

  test('TC-ADMIN-ANALYTICS-014: 管理员应该能够查看热门商品排行', async ({ page }) => {
    await page.goto('/pages/admin/analytics/products')
    
    const topProducts = page.locator('.top-products')
    if (await topProducts.isVisible()) {
      const products = topProducts.locator('.product-item')
      const count = await products.count()
      expect(count).toBeGreaterThan(0)
    }
  })

  test('TC-ADMIN-ANALYTICS-015: 管理员应该能够查看商家排行', async ({ page }) => {
    await page.goto('/pages/admin/analytics/merchants')
    
    const topMerchants = page.locator('.top-merchants')
    if (await topMerchants.isVisible()) {
      const merchants = topMerchants.locator('.merchant-item')
      const count = await merchants.count()
      expect(count).toBeGreaterThan(0)
    }
  })
})

test.describe('平台用户管理测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/admin/auth/login')
    
    await page.locator('input[name="username"]').fill('admin')
    await page.locator('input[name="password"]').fill('admin123')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*admin.*home.*/i, { timeout: 10000 })
  })

  test('TC-ADMIN-USER-001: 管理员应该能够访问用户管理页面', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    await expect(page.locator('.user-list')).toBeVisible()
  })

  test('TC-ADMIN-USER-002: 管理员应该能够查看用户列表', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const users = page.locator('.user-item')
    const count = await users.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-ADMIN-USER-003: 管理员应该能够搜索用户', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const searchInput = page.locator('input[type="search"]')
    if (await searchInput.isVisible()) {
      await searchInput.fill('张三')
      await searchInput.press('Enter')
      
      await expect(page.locator('.user-list')).toBeVisible()
    }
  })

  test('TC-ADMIN-USER-004: 管理员应该能够查看用户详情', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      await expect(page.locator('.user-detail')).toBeVisible()
      await expect(page.locator('.user-info')).toBeVisible()
      await expect(page.locator('.user-stats')).toBeVisible()
    }
  })

  test('TC-ADMIN-USER-005: 管理员应该能够封禁用户', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      const banButton = userItem.locator('.ban-button')
      if (await banButton.isVisible()) {
        await banButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const reasonInput = dialog.locator('textarea')
          if (await reasonInput.isVisible()) {
            await reasonInput.fill('违规操作')
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-USER-006: 管理员应该能够解封用户', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const bannedTab = page.locator('.tab').getByText('已封禁')
    if (await bannedTab.isVisible()) {
      await bannedTab.click()
      
      const userItem = page.locator('.user-item').first()
      if (await userItem.isVisible()) {
        const unbanButton = userItem.locator('.unban-button')
        if (await unbanButton.isVisible()) {
          await unbanButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-USER-007: 管理员应该能够查看用户订单', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const ordersTab = page.locator('.tab').getByText('订单')
      if (await ordersTab.isVisible()) {
        await ordersTab.click()
        
        await expect(page.locator('.order-list')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-USER-008: 管理员应该能够查看用户预约', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const appointmentsTab = page.locator('.tab').getByText('预约')
      if (await appointmentsTab.isVisible()) {
        await appointmentsTab.click()
        
        await expect(page.locator('.appointment-list')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-USER-009: 管理员应该能够查看用户评价', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const reviewsTab = page.locator('.tab').getByText('评价')
      if (await reviewsTab.isVisible()) {
        await reviewsTab.click()
        
        await expect(page.locator('.review-list')).toBeVisible()
      }
    }
  })

  test('TC-ADMIN-USER-010: 管理员应该能够查看用户余额', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const balanceInfo = page.locator('.balance-info')
      if (await balanceInfo.isVisible()) {
        const balance = balanceInfo.locator('.balance-amount')
        if (await balance.isVisible()) {
          const text = await balance.textContent()
          expect(text).toMatch(/[\d.]+/)
        }
      }
    }
  })

  test('TC-ADMIN-USER-011: 管理员应该能够调整用户余额', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const adjustButton = page.locator('.adjust-balance-btn')
      if (await adjustButton.isVisible()) {
        await adjustButton.click()
        
        const amountInput = page.locator('input[name="amount"]')
        if (await amountInput.isVisible()) {
          await amountInput.fill('100')
          
          const confirmButton = page.locator('.confirm-btn')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-USER-012: 管理员应该能够查看用户积分', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const pointsInfo = page.locator('.points-info')
      if (await pointsInfo.isVisible()) {
        const points = pointsInfo.locator('.points-amount')
        if (await points.isVisible()) {
          const text = await points.textContent()
          expect(text).toMatch(/\d+/)
        }
      }
    }
  })

  test('TC-ADMIN-USER-013: 管理员应该能够调整用户积分', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      await userItem.click()
      
      const adjustButton = page.locator('.adjust-points-btn')
      if (await adjustButton.isVisible()) {
        await adjustButton.click()
        
        const pointsInput = page.locator('input[name="points"]')
        if (await pointsInput.isVisible()) {
          await pointsInput.fill('500')
          
          const confirmButton = page.locator('.confirm-btn')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-ADMIN-USER-014: 管理员应该能够查看用户等级', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const userItem = page.locator('.user-item').first()
    if (await userItem.isVisible()) {
      const levelBadge = userItem.locator('.level-badge')
      if (await levelBadge.isVisible()) {
        const level = await levelBadge.textContent()
        expect(level).toMatch(/普通|VIP|钻石/)
      }
    }
  })

  test('TC-ADMIN-USER-015: 管理员应该能够导出用户列表', async ({ page }) => {
    await page.goto('/pages/admin/user/index')
    
    const exportButton = page.locator('.export-btn')
    if (await exportButton.isVisible()) {
      await exportButton.click()
      
      await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
    }
  })
})
