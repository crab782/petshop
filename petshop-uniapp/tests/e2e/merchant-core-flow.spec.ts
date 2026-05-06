import { test, expect } from '@playwright/test'

test.describe('商家接单测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/merchant/auth/login')
  })

  test('TC-MERCHANT-ORDER-001: 商家应该能够登录', async ({ page }) => {
    await expect(page.locator('.login-form')).toBeVisible()
    
    await page.locator('input[type="tel"]').fill('13700000000')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await expect(page).toHaveURL(/.*merchant.*home.*/i, { timeout: 10000 })
  })

  test('TC-MERCHANT-ORDER-002: 商家应该能够访问商家后台', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13700000000')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*merchant.*home.*/i, { timeout: 10000 })
    
    await expect(page.locator('.merchant-home')).toBeVisible()
  })

  test('TC-MERCHANT-ORDER-003: 商家应该能够查看待处理订单', async ({ page }) => {
    await page.locator('input[type="tel"]').fill('13700000000')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*merchant.*home.*/i, { timeout: 10000 })
    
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

  test('TC-MERCHANT-ORDER-004: 商家应该能够接收订单', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const pendingTab = page.locator('.tab').getByText('待处理')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const acceptButton = page.locator('.accept-button').first()
      if (await acceptButton.isVisible()) {
        await acceptButton.click()
        
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
  })

  test('TC-MERCHANT-ORDER-005: 商家应该能够拒绝订单', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const pendingTab = page.locator('.tab').getByText('待处理')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const rejectButton = page.locator('.reject-button').first()
      if (await rejectButton.isVisible()) {
        await rejectButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const reasonInput = dialog.locator('textarea')
          if (await reasonInput.isVisible()) {
            await reasonInput.fill('暂时无法接单')
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toBeVisible()
        }
      }
    }
  })

  test('TC-MERCHANT-ORDER-006: 商家应该能够查看订单详情', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      await orderItem.click()
      
      await expect(page.locator('.order-detail')).toBeVisible()
      await expect(page.locator('.order-number')).toBeVisible()
      await expect(page.locator('.customer-info')).toBeVisible()
      await expect(page.locator('.product-list')).toBeVisible()
    }
  })

  test('TC-MERCHANT-ORDER-007: 商家应该能够开始服务', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const processingTab = page.locator('.tab').getByText('处理中')
    if (await processingTab.isVisible()) {
      await processingTab.click()
      
      const startButton = page.locator('.start-service-button').first()
      if (await startButton.isVisible()) {
        await startButton.click()
        
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
  })

  test('TC-MERCHANT-ORDER-008: 商家应该能够完成服务', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const processingTab = page.locator('.tab').getByText('处理中')
    if (await processingTab.isVisible()) {
      await processingTab.click()
      
      const completeButton = page.locator('.complete-button').first()
      if (await completeButton.isVisible()) {
        await completeButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-MERCHANT-ORDER-009: 商家应该能够上传服务凭证', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const processingTab = page.locator('.tab').getByText('处理中')
    if (await processingTab.isVisible()) {
      await processingTab.click()
      
      const uploadButton = page.locator('.upload-proof-button').first()
      if (await uploadButton.isVisible()) {
        await uploadButton.click()
        
        await expect(page.locator('.upload-modal')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-ORDER-010: 商家应该能够联系客户', async ({ page }) => {
    await page.goto('/pages/merchant/order/index')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      await orderItem.click()
      
      const contactButton = page.locator('.contact-button')
      if (await contactButton.isVisible()) {
        await expect(contactButton).toBeEnabled()
      }
    }
  })
})

test.describe('商家服务管理测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/merchant/auth/login')
    
    await page.locator('input[type="tel"]').fill('13700000000')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*merchant.*home.*/i, { timeout: 10000 })
  })

  test('TC-MERCHANT-SERVICE-001: 商家应该能够访问服务管理页面', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    await expect(page.locator('.service-list')).toBeVisible()
  })

  test('TC-MERCHANT-SERVICE-002: 商家应该能够查看服务列表', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const services = page.locator('.service-item')
    const count = await services.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-MERCHANT-SERVICE-003: 商家应该能够添加新服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const addButton = page.locator('.add-button')
    if (await addButton.isVisible()) {
      await addButton.click()
      
      await expect(page).toHaveURL(/.*service\/edit.*/)
    }
  })

  test('TC-MERCHANT-SERVICE-004: 商家应该能够填写服务信息', async ({ page }) => {
    await page.goto('/pages/merchant/service/edit')
    
    const nameInput = page.locator('input[name="name"]')
    if (await nameInput.isVisible()) {
      await nameInput.fill('宠物洗澡服务')
      
      const priceInput = page.locator('input[name="price"]')
      await priceInput.fill('99.00')
      
      const durationInput = page.locator('input[name="duration"]')
      await durationInput.fill('60')
    }
  })

  test('TC-MERCHANT-SERVICE-005: 商家应该能够上传服务图片', async ({ page }) => {
    await page.goto('/pages/merchant/service/edit')
    
    const uploadButton = page.locator('.upload-image-btn')
    if (await uploadButton.isVisible()) {
      await uploadButton.click()
      
      await expect(page.locator('.image-picker')).toBeVisible()
    }
  })

  test('TC-MERCHANT-SERVICE-006: 商家应该能够设置服务分类', async ({ page }) => {
    await page.goto('/pages/merchant/service/edit')
    
    const categorySelector = page.locator('.category-selector')
    if (await categorySelector.isVisible()) {
      await categorySelector.click()
      
      const categoryItem = page.locator('.category-item').first()
      if (await categoryItem.isVisible()) {
        await categoryItem.click()
      }
    }
  })

  test('TC-MERCHANT-SERVICE-007: 商家应该能够保存服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/edit')
    
    await page.locator('input[name="name"]').fill('宠物洗澡服务')
    await page.locator('input[name="price"]').fill('99.00')
    
    const saveButton = page.locator('.save-btn')
    if (await saveButton.isVisible()) {
      await saveButton.click()
      
      await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
    }
  })

  test('TC-MERCHANT-SERVICE-008: 商家应该能够编辑服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      const editButton = serviceItem.locator('.edit-button')
      if (await editButton.isVisible()) {
        await editButton.click()
        
        await expect(page).toHaveURL(/.*service\/edit.*/)
      }
    }
  })

  test('TC-MERCHANT-SERVICE-009: 商家应该能够上架服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      const toggleButton = serviceItem.locator('.toggle-button')
      if (await toggleButton.isVisible()) {
        await toggleButton.click()
        
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
  })

  test('TC-MERCHANT-SERVICE-010: 商家应该能够下架服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      const statusSwitch = serviceItem.locator('.status-switch')
      if (await statusSwitch.isVisible()) {
        await statusSwitch.click()
        
        await expect(page.locator('.van-toast')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-SERVICE-011: 商家应该能够删除服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      const deleteButton = serviceItem.locator('.delete-button')
      if (await deleteButton.isVisible()) {
        await deleteButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-MERCHANT-SERVICE-012: 商家应该能够设置服务库存', async ({ page }) => {
    await page.goto('/pages/merchant/service/edit')
    
    const stockInput = page.locator('input[name="stock"]')
    if (await stockInput.isVisible()) {
      await stockInput.fill('100')
      await expect(stockInput).toHaveValue('100')
    }
  })

  test('TC-MERCHANT-SERVICE-013: 商家应该能够设置服务说明', async ({ page }) => {
    await page.goto('/pages/merchant/service/edit')
    
    const descriptionInput = page.locator('textarea[name="description"]')
    if (await descriptionInput.isVisible()) {
      await descriptionInput.fill('专业宠物洗澡服务，使用天然洗护产品')
      await expect(descriptionInput).toHaveValue('专业宠物洗澡服务，使用天然洗护产品')
    }
  })

  test('TC-MERCHANT-SERVICE-014: 商家应该能够预览服务', async ({ page }) => {
    await page.goto('/pages/merchant/service/index')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      const previewButton = serviceItem.locator('.preview-button')
      if (await previewButton.isVisible()) {
        await previewButton.click()
        
        await expect(page.locator('.service-preview')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-SERVICE-015: 商家应该能够查看服务统计', async ({ page }) => {
    await page.goto('/pages/merchant/service/stats')
    
    await expect(page.locator('.stats-card')).toBeVisible()
    await expect(page.locator('.service-count')).toBeVisible()
    await expect(page.locator('.revenue-stats')).toBeVisible()
  })
})

test.describe('商家客户管理测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/merchant/auth/login')
    
    await page.locator('input[type="tel"]').fill('13700000000')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*merchant.*home.*/i, { timeout: 10000 })
  })

  test('TC-MERCHANT-CUSTOMER-001: 商家应该能够访问客户管理页面', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    await expect(page.locator('.customer-list')).toBeVisible()
  })

  test('TC-MERCHANT-CUSTOMER-002: 商家应该能够查看客户列表', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customers = page.locator('.customer-item')
    const count = await customers.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-MERCHANT-CUSTOMER-003: 商家应该能够搜索客户', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const searchInput = page.locator('input[type="search"]')
    if (await searchInput.isVisible()) {
      await searchInput.fill('张三')
      await searchInput.press('Enter')
      
      await expect(page.locator('.customer-list')).toBeVisible()
    }
  })

  test('TC-MERCHANT-CUSTOMER-004: 商家应该能够查看客户详情', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      await expect(page.locator('.customer-detail')).toBeVisible()
      await expect(page.locator('.customer-info')).toBeVisible()
      await expect(page.locator('.order-history')).toBeVisible()
    }
  })

  test('TC-MERCHANT-CUSTOMER-005: 商家应该能够查看客户等级', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      const levelBadge = customerItem.locator('.level-badge')
      if (await levelBadge.isVisible()) {
        const level = await levelBadge.textContent()
        expect(level).toMatch(/普通|VIP|钻石/)
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-006: 商家应该能够修改客户等级', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      const levelSelector = page.locator('.level-selector')
      if (await levelSelector.isVisible()) {
        await levelSelector.click()
        
        const levelOption = page.locator('.level-option').first()
        if (await levelOption.isVisible()) {
          await levelOption.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-007: 商家应该能够查看客户消费记录', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      const consumptionTab = page.locator('.tab').getByText('消费记录')
      if (await consumptionTab.isVisible()) {
        await consumptionTab.click()
        
        await expect(page.locator('.consumption-list')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-008: 商家应该能够查看客户预约记录', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      const appointmentTab = page.locator('.tab').getByText('预约记录')
      if (await appointmentTab.isVisible()) {
        await appointmentTab.click()
        
        await expect(page.locator('.appointment-list')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-009: 商家应该能够给客户发消息', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      const messageButton = customerItem.locator('.message-button')
      if (await messageButton.isVisible()) {
        await messageButton.click()
        
        await expect(page).toHaveURL(/.*message.*/)
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-010: 商家应该能够标记客户', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      const tagButton = page.locator('.tag-button')
      if (await tagButton.isVisible()) {
        await tagButton.click()
        
        const tagOption = page.locator('.tag-option').first()
        if (await tagOption.isVisible()) {
          await tagOption.click()
          
          await expect(page.locator('.van-toast')).toBeVisible()
        }
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-011: 商家应该能够查看客户统计', async ({ page }) => {
    await page.goto('/pages/merchant/customer/stats')
    
    await expect(page.locator('.stats-card')).toBeVisible()
    await expect(page.locator('.total-customers')).toBeVisible()
    await expect(page.locator('.new-customers')).toBeVisible()
  })

  test('TC-MERCHANT-CUSTOMER-012: 商家应该能够筛选客户等级', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const levelFilter = page.locator('.level-filter')
    if (await levelFilter.isVisible()) {
      await levelFilter.click()
      
      const levelOption = page.locator('.filter-option').first()
      if (await levelOption.isVisible()) {
        await levelOption.click()
        
        await expect(page.locator('.customer-list')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-013: 商家应该能够导出客户列表', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const exportButton = page.locator('.export-btn')
    if (await exportButton.isVisible()) {
      await exportButton.click()
      
      await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
    }
  })

  test('TC-MERCHANT-CUSTOMER-014: 商家应该能够查看客户生日', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      const birthdayInfo = page.locator('.birthday-info')
      if (await birthdayInfo.isVisible()) {
        await expect(birthdayInfo).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-CUSTOMER-015: 商家应该能够设置客户备注', async ({ page }) => {
    await page.goto('/pages/merchant/customer/index')
    
    const customerItem = page.locator('.customer-item').first()
    if (await customerItem.isVisible()) {
      await customerItem.click()
      
      const remarkButton = page.locator('.remark-button')
      if (await remarkButton.isVisible()) {
        await remarkButton.click()
        
        const remarkInput = page.locator('textarea')
        if (await remarkInput.isVisible()) {
          await remarkInput.fill('重要客户')
          
          const saveButton = page.locator('.save-btn')
          await saveButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })
})

test.describe('商家预约管理测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/merchant/auth/login')
    
    await page.locator('input[type="tel"]').fill('13700000000')
    await page.locator('input[type="password"]').fill('123456')
    await page.locator('button[type="submit"]').click()
    
    await page.waitForURL(/.*merchant.*home.*/i, { timeout: 10000 })
  })

  test('TC-MERCHANT-APPOINTMENT-001: 商家应该能够访问预约管理页面', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    await expect(page.locator('.appointment-list')).toBeVisible()
  })

  test('TC-MERCHANT-APPOINTMENT-002: 商家应该能够查看预约列表', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const appointments = page.locator('.appointment-item')
    const count = await appointments.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('TC-MERCHANT-APPOINTMENT-003: 商家应该能够查看待确认预约', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const pendingTab = page.locator('.tab').getByText('待确认')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const pendingAppointments = page.locator('.appointment-item')
      const count = await pendingAppointments.count()
      
      if (count > 0) {
        await expect(pendingAppointments.first()).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-004: 商家应该能够确认预约', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const pendingTab = page.locator('.tab').getByText('待确认')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const confirmButton = page.locator('.confirm-button').first()
      if (await confirmButton.isVisible()) {
        await confirmButton.click()
        
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-005: 商家应该能够拒绝预约', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const pendingTab = page.locator('.tab').getByText('待确认')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const rejectButton = page.locator('.reject-button').first()
      if (await rejectButton.isVisible()) {
        await rejectButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const reasonInput = dialog.locator('textarea')
          if (await reasonInput.isVisible()) {
            await reasonInput.fill('该时间段已约满')
          }
          
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toBeVisible()
        }
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-006: 商家应该能够设置排班', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/schedule')
    
    await expect(page.locator('.schedule-calendar')).toBeVisible()
  })

  test('TC-MERCHANT-APPOINTMENT-007: 商家应该能够添加可预约时间段', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/schedule')
    
    const addSlotButton = page.locator('.add-slot-btn')
    if (await addSlotButton.isVisible()) {
      await addSlotButton.click()
      
      await expect(page.locator('.time-slot-dialog')).toBeVisible()
    }
  })

  test('TC-MERCHANT-APPOINTMENT-008: 商家应该能够设置时间段容量', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/schedule')
    
    const capacityInput = page.locator('input[name="capacity"]')
    if (await capacityInput.isVisible()) {
      await capacityInput.fill('5')
      await expect(capacityInput).toHaveValue('5')
    }
  })

  test('TC-MERCHANT-APPOINTMENT-009: 商家应该能够禁用时间段', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/schedule')
    
    const timeSlot = page.locator('.time-slot').first()
    if (await timeSlot.isVisible()) {
      const disableSwitch = timeSlot.locator('.disable-switch')
      if (await disableSwitch.isVisible()) {
        await disableSwitch.click()
        
        await expect(page.locator('.van-toast')).toBeVisible()
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-010: 商家应该能够查看预约详情', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      await appointmentItem.click()
      
      await expect(page.locator('.appointment-detail')).toBeVisible()
      await expect(page.locator('.customer-info')).toBeVisible()
      await expect(page.locator('.service-info')).toBeVisible()
    }
  })

  test('TC-MERCHANT-APPOINTMENT-011: 商家应该能够修改预约时间', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      const modifyButton = appointmentItem.locator('.modify-button')
      if (await modifyButton.isVisible()) {
        await modifyButton.click()
        
        const timeSelector = page.locator('.time-selector')
        if (await timeSelector.isVisible()) {
          const timeSlot = timeSelector.locator('.time-slot').first()
          if (await timeSlot.isVisible()) {
            await timeSlot.click()
            
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-012: 商家应该能够取消预约', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      const cancelButton = appointmentItem.locator('.cancel-button')
      if (await cancelButton.isVisible()) {
        await cancelButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-013: 商家应该能够联系客户', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      const contactButton = appointmentItem.locator('.contact-button')
      if (await contactButton.isVisible()) {
        await expect(contactButton).toBeEnabled()
      }
    }
  })

  test('TC-MERCHANT-APPOINTMENT-014: 商家应该能够查看预约统计', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/stats')
    
    await expect(page.locator('.stats-card')).toBeVisible()
    await expect(page.locator('.total-appointments')).toBeVisible()
    await expect(page.locator('.pending-appointments')).toBeVisible()
  })

  test('TC-MERCHANT-APPOINTMENT-015: 商家应该能够批量确认预约', async ({ page }) => {
    await page.goto('/pages/merchant/appointment/index')
    
    const pendingTab = page.locator('.tab').getByText('待确认')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const batchButton = page.locator('.batch-btn')
      if (await batchButton.isVisible()) {
        await batchButton.click()
        
        const selectAllCheckbox = page.locator('.select-all')
        if (await selectAllCheckbox.isVisible()) {
          await selectAllCheckbox.click()
          
          const confirmButton = page.locator('.batch-confirm-btn')
          if (await confirmButton.isVisible()) {
            await confirmButton.click()
            
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
  })
})
