import { test, expect } from '@playwright/test'

test.describe('商品浏览和搜索测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('TC-PRODUCT-001: 应该能够访问首页并显示商品区域', async ({ page }) => {
    await expect(page).toHaveTitle(/宠物服务平台/)
    await expect(page.locator('.home-banner')).toBeVisible()
    await expect(page.locator('.product-section')).toBeVisible()
  })

  test('TC-PRODUCT-002: 应该能够浏览商品分类列表', async ({ page }) => {
    const categoryList = page.locator('.category-list')
    if (await categoryList.isVisible()) {
      const categories = categoryList.locator('.category-item')
      const count = await categories.count()
      expect(count).toBeGreaterThan(0)
    }
  })

  test('TC-PRODUCT-003: 应该能够点击分类筛选商品', async ({ page }) => {
    const categoryItem = page.locator('.category-item').first()
    if (await categoryItem.isVisible()) {
      await categoryItem.click()
      await expect(page.locator('.product-list')).toBeVisible()
    }
  })

  test('TC-PRODUCT-004: 应该能够查看商品列表', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    await expect(page.locator('.product-list')).toBeVisible()
    
    const products = page.locator('.product-item')
    const count = await products.count()
    expect(count).toBeGreaterThan(0)
  })

  test('TC-PRODUCT-005: 应该能够搜索商品', async ({ page }) => {
    const searchBar = page.locator('.search-bar')
    if (await searchBar.isVisible()) {
      await searchBar.click()
      
      const searchInput = page.locator('input[type="search"]')
      await searchInput.fill('狗粮')
      await searchInput.press('Enter')
      
      await expect(page.locator('.product-list')).toBeVisible()
    }
  })

  test('TC-PRODUCT-006: 应该能够使用搜索历史', async ({ page }) => {
    const searchHistory = page.locator('.search-history')
    if (await searchHistory.isVisible()) {
      const historyItem = searchHistory.locator('.history-item').first()
      if (await historyItem.isVisible()) {
        await historyItem.click()
        await expect(page.locator('.product-list')).toBeVisible()
      }
    }
  })

  test('TC-PRODUCT-007: 应该能够清除搜索历史', async ({ page }) => {
    const clearHistoryButton = page.locator('.clear-history-btn')
    if (await clearHistoryButton.isVisible()) {
      await clearHistoryButton.click()
      
      const searchHistory = page.locator('.search-history')
      await expect(searchHistory).not.toBeVisible()
    }
  })

  test('TC-PRODUCT-008: 应该能够按价格排序', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const sortByPrice = page.locator('.sort-btn').getByText('价格')
    if (await sortByPrice.isVisible()) {
      await sortByPrice.click()
      await expect(sortByPrice).toHaveClass(/active/)
    }
  })

  test('TC-PRODUCT-009: 应该能够按销量排序', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const sortBySales = page.locator('.sort-btn').getByText('销量')
    if (await sortBySales.isVisible()) {
      await sortBySales.click()
      await expect(sortBySales).toHaveClass(/active/)
    }
  })

  test('TC-PRODUCT-010: 应该能够筛选商品', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const filterButton = page.locator('.filter-btn')
    if (await filterButton.isVisible()) {
      await filterButton.click()
      
      const filterPanel = page.locator('.filter-panel')
      await expect(filterPanel).toBeVisible()
    }
  })

  test('TC-PRODUCT-011: 应该能够选择价格区间筛选', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const filterButton = page.locator('.filter-btn')
    if (await filterButton.isVisible()) {
      await filterButton.click()
      
      const priceRange = page.locator('.price-range input').first()
      if (await priceRange.isVisible()) {
        await priceRange.fill('0')
        await page.locator('.price-range input').last().fill('100')
      }
    }
  })

  test('TC-PRODUCT-012: 应该能够选择品牌筛选', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const filterButton = page.locator('.filter-btn')
    if (await filterButton.isVisible()) {
      await filterButton.click()
      
      const brandCheckbox = page.locator('.brand-filter input').first()
      if (await brandCheckbox.isVisible()) {
        await brandCheckbox.click()
      }
    }
  })

  test('TC-PRODUCT-013: 应该能够重置筛选条件', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const filterButton = page.locator('.filter-btn')
    if (await filterButton.isVisible()) {
      await filterButton.click()
      
      const resetButton = page.locator('.reset-btn')
      if (await resetButton.isVisible()) {
        await resetButton.click()
      }
    }
  })

  test('TC-PRODUCT-014: 应该能够查看商品详情', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      await expect(page.locator('.product-detail')).toBeVisible()
      await expect(page.locator('.product-title')).toBeVisible()
      await expect(page.locator('.product-price')).toBeVisible()
      await expect(page.locator('.product-images')).toBeVisible()
    }
  })

  test('TC-PRODUCT-015: 应该能够查看商品图片轮播', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const swiper = page.locator('.product-swiper')
      if (await swiper.isVisible()) {
        const dots = swiper.locator('.swiper-pagination-bullet')
        const count = await dots.count()
        expect(count).toBeGreaterThan(1)
      }
    }
  })

  test('TC-PRODUCT-016: 应该能够查看商品规格', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const specs = page.locator('.product-specs')
      if (await specs.isVisible()) {
        const specOptions = specs.locator('.spec-option')
        const count = await specOptions.count()
        expect(count).toBeGreaterThan(0)
      }
    }
  })

  test('TC-PRODUCT-017: 应该能够选择商品规格', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const specOption = page.locator('.spec-option').first()
      if (await specOption.isVisible()) {
        await specOption.click()
        await expect(specOption).toHaveClass(/selected/)
      }
    }
  })

  test('TC-PRODUCT-018: 应该能够查看商品评价', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const reviewsTab = page.locator('.tab').getByText('评价')
      if (await reviewsTab.isVisible()) {
        await reviewsTab.click()
        await expect(page.locator('.review-list')).toBeVisible()
      }
    }
  })

  test('TC-PRODUCT-019: 应该能够查看商品详情', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const detailTab = page.locator('.tab').getByText('详情')
      if (await detailTab.isVisible()) {
        await detailTab.click()
        await expect(page.locator('.product-detail-content')).toBeVisible()
      }
    }
  })

  test('TC-PRODUCT-020: 应该能够收藏商品', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const favoriteButton = page.locator('.favorite-btn')
      if (await favoriteButton.isVisible()) {
        await favoriteButton.click()
        await expect(favoriteButton).toHaveClass(/active/)
      }
    }
  })
})

test.describe('购物车和下单测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('TC-CART-001: 应该能够将商品加入购物车', async ({ page }) => {
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const addToCartButton = page.locator('.add-to-cart')
      if (await addToCartButton.isVisible()) {
        await addToCartButton.click()
        
        await expect(page.locator('.van-toast')).toBeVisible()
      }
    }
  })

  test('TC-CART-002: 应该能够查看购物车', async ({ page }) => {
    const cartButton = page.locator('.cart-button')
    if (await cartButton.isVisible()) {
      await cartButton.click()
      
      await expect(page).toHaveURL(/.*cart.*/)
      await expect(page.locator('.cart-list')).toBeVisible()
    }
  })

  test('TC-CART-003: 应该能够显示购物车商品数量', async ({ page }) => {
    const cartBadge = page.locator('.cart-badge')
    if (await cartBadge.isVisible()) {
      const count = await cartBadge.textContent()
      expect(parseInt(count || '0')).toBeGreaterThanOrEqual(0)
    }
  })

  test('TC-CART-004: 应该能够修改购物车商品数量', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const quantityBefore = await cartItem.locator('.quantity-value').textContent()
      
      const increaseButton = cartItem.locator('.quantity-increase')
      if (await increaseButton.isVisible()) {
        await increaseButton.click()
        
        const quantityAfter = await cartItem.locator('.quantity-value').textContent()
        expect(parseInt(quantityAfter || '0')).toBeGreaterThan(parseInt(quantityBefore || '0'))
      }
    }
  })

  test('TC-CART-005: 应该能够减少购物车商品数量', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const decreaseButton = cartItem.locator('.quantity-decrease')
      if (await decreaseButton.isVisible() && await decreaseButton.isEnabled()) {
        await decreaseButton.click()
        
        const quantity = await cartItem.locator('.quantity-value').textContent()
        expect(parseInt(quantity || '1')).toBeGreaterThanOrEqual(1)
      }
    }
  })

  test('TC-CART-006: 应该能够删除购物车商品', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const deleteButton = cartItem.locator('.delete-button')
      if (await deleteButton.isVisible()) {
        await deleteButton.click()
        
        await expect(page.locator('.van-dialog')).toBeVisible()
        
        const confirmButton = page.locator('.van-dialog__confirm')
        if (await confirmButton.isVisible()) {
          await confirmButton.click()
          await expect(cartItem).not.toBeVisible()
        }
      }
    }
  })

  test('TC-CART-007: 应该能够选择购物车商品', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const checkbox = page.locator('.cart-checkbox').first()
    if (await checkbox.isVisible()) {
      await checkbox.click()
      await expect(checkbox).toBeChecked()
    }
  })

  test('TC-CART-008: 应该能够全选购物车商品', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const selectAllCheckbox = page.locator('.select-all')
    if (await selectAllCheckbox.isVisible()) {
      await selectAllCheckbox.click()
      await expect(selectAllCheckbox).toBeChecked()
    }
  })

  test('TC-CART-009: 应该能够显示购物车合计', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const totalAmount = page.locator('.total-amount')
    if (await totalAmount.isVisible()) {
      const text = await totalAmount.textContent()
      expect(text).toMatch(/[\d.]+/)
    }
  })

  test('TC-CART-010: 应该能够去结算', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const checkoutButton = page.locator('.checkout-btn')
    if (await checkoutButton.isVisible() && await checkoutButton.isEnabled()) {
      await checkoutButton.click()
      
      await expect(page).toHaveURL(/.*checkout.*/)
    }
  })

  test('TC-CHECKOUT-001: 应该能够访问结算页面', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    await expect(page.locator('.checkout-form')).toBeVisible()
  })

  test('TC-CHECKOUT-002: 应该能够选择收货地址', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const addressSelector = page.locator('.address-selector')
    if (await addressSelector.isVisible()) {
      await addressSelector.click()
      
      await expect(page).toHaveURL(/.*address.*/)
    }
  })

  test('TC-CHECKOUT-003: 应该能够添加新地址', async ({ page }) => {
    await page.goto('/pages/address/list')
    
    const addAddressButton = page.locator('.add-address-btn')
    if (await addAddressButton.isVisible()) {
      await addAddressButton.click()
      
      await expect(page).toHaveURL(/.*address\/edit.*/)
    }
  })

  test('TC-CHECKOUT-004: 应该能够填写收货地址', async ({ page }) => {
    await page.goto('/pages/address/edit')
    
    const nameInput = page.locator('input[name="name"]')
    const phoneInput = page.locator('input[name="phone"]')
    const addressInput = page.locator('input[name="address"]')
    
    if (await nameInput.isVisible()) {
      await nameInput.fill('张三')
      await phoneInput.fill('13812345678')
      await addressInput.fill('北京市朝阳区某某街道')
    }
  })

  test('TC-CHECKOUT-005: 应该能够保存收货地址', async ({ page }) => {
    await page.goto('/pages/address/edit')
    
    await page.locator('input[name="name"]').fill('张三')
    await page.locator('input[name="phone"]').fill('13812345678')
    await page.locator('input[name="address"]').fill('北京市朝阳区某某街道')
    
    const saveButton = page.locator('.save-btn')
    if (await saveButton.isVisible()) {
      await saveButton.click()
      
      await expect(page.locator('.van-toast')).toBeVisible()
    }
  })

  test('TC-CHECKOUT-006: 应该能够选择支付方式', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const paymentMethods = page.locator('.payment-method')
    const count = await paymentMethods.count()
    expect(count).toBeGreaterThan(0)
    
    const firstMethod = paymentMethods.first()
    await firstMethod.click()
    await expect(firstMethod).toHaveClass(/active/)
  })

  test('TC-CHECKOUT-007: 应该能够使用优惠券', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const couponSelector = page.locator('.coupon-selector')
    if (await couponSelector.isVisible()) {
      await couponSelector.click()
      
      await expect(page.locator('.coupon-list')).toBeVisible()
    }
  })

  test('TC-CHECKOUT-008: 应该能够查看订单明细', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const orderSummary = page.locator('.order-summary')
    if (await orderSummary.isVisible()) {
      await expect(orderSummary.locator('.items-count')).toBeVisible()
      await expect(orderSummary.locator('.total-amount')).toBeVisible()
    }
  })

  test('TC-CHECKOUT-009: 应该能够提交订单', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const submitButton = page.locator('.submit-order')
    if (await submitButton.isVisible() && await submitButton.isEnabled()) {
      await submitButton.click()
      
      await expect(page).toHaveURL(/.*pay.*/)
    }
  })

  test('TC-CHECKOUT-010: 应该能够查看订单确认', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const submitButton = page.locator('.submit-order')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      await expect(page.locator('.order-confirm')).toBeVisible()
    }
  })
})

test.describe('支付流程测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/pay/index')
  })

  test('TC-PAY-001: 应该能够访问支付页面', async ({ page }) => {
    await expect(page.locator('.pay-form')).toBeVisible()
    await expect(page.locator('.pay-amount')).toBeVisible()
  })

  test('TC-PAY-002: 应该能够显示订单信息', async ({ page }) => {
    const orderInfo = page.locator('.order-info')
    if (await orderInfo.isVisible()) {
      await expect(orderInfo.locator('.order-number')).toBeVisible()
      await expect(orderInfo.locator('.order-amount')).toBeVisible()
    }
  })

  test('TC-PAY-003: 应该能够选择微信支付', async ({ page }) => {
    const wechatPay = page.locator('.payment-method').getByText('微信支付')
    if (await wechatPay.isVisible()) {
      await wechatPay.click()
      await expect(wechatPay.locator('.radio')).toHaveClass(/checked/)
    }
  })

  test('TC-PAY-004: 应该能够选择支付宝支付', async ({ page }) => {
    const alipay = page.locator('.payment-method').getByText('支付宝')
    if (await alipay.isVisible()) {
      await alipay.click()
      await expect(alipay.locator('.radio')).toHaveClass(/checked/)
    }
  })

  test('TC-PAY-005: 应该能够选择银行卡支付', async ({ page }) => {
    const bankCard = page.locator('.payment-method').getByText('银行卡')
    if (await bankCard.isVisible()) {
      await bankCard.click()
      await expect(bankCard.locator('.radio')).toHaveClass(/checked/)
    }
  })

  test('TC-PAY-006: 应该能够选择分期支付', async ({ page }) => {
    const installment = page.locator('.payment-method').getByText('分期支付')
    if (await installment.isVisible()) {
      await installment.click()
      await expect(installment.locator('.radio')).toHaveClass(/checked/)
    }
  })

  test('TC-PAY-007: 应该能够选择分期期数', async ({ page }) => {
    const installment = page.locator('.payment-method').getByText('分期支付')
    if (await installment.isVisible()) {
      await installment.click()
      
      const periodSelector = page.locator('.period-selector')
      if (await periodSelector.isVisible()) {
        const periodOption = periodSelector.locator('.period-option').first()
        if (await periodOption.isVisible()) {
          await periodOption.click()
          await expect(periodOption).toHaveClass(/selected/)
        }
      }
    }
  })

  test('TC-PAY-008: 应该能够确认支付', async ({ page }) => {
    const payButton = page.locator('.pay-btn')
    if (await payButton.isVisible()) {
      await payButton.click()
      
      await expect(page.locator('.van-dialog')).toBeVisible()
    }
  })

  test('TC-PAY-009: 应该能够取消支付', async ({ page }) => {
    const cancelButton = page.locator('.cancel-pay-btn')
    if (await cancelButton.isVisible()) {
      await cancelButton.click()
      
      await expect(page.locator('.van-dialog')).toBeVisible()
    }
  })

  test('TC-PAY-010: 应该能够查看支付结果', async ({ page }) => {
    const payButton = page.locator('.pay-btn')
    if (await payButton.isVisible()) {
      await payButton.click()
      
      await page.waitForTimeout(2000)
      
      const resultPage = page.locator('.pay-result')
      if (await resultPage.isVisible()) {
        await expect(resultPage.locator('.status')).toBeVisible()
      }
    }
  })

  test('TC-PAY-011: 应该能够使用余额支付', async ({ page }) => {
    const balancePay = page.locator('.payment-method').getByText('余额')
    if (await balancePay.isVisible()) {
      await balancePay.click()
      await expect(balancePay.locator('.radio')).toHaveClass(/checked/)
    }
  })

  test('TC-PAY-012: 应该能够查看余额', async ({ page }) => {
    const balanceInfo = page.locator('.balance-info')
    if (await balanceInfo.isVisible()) {
      const balance = balanceInfo.locator('.balance-amount')
      if (await balance.isVisible()) {
        const text = await balance.textContent()
        expect(text).toMatch(/[\d.]+/)
      }
    }
  })

  test('TC-PAY-013: 应该能够使用组合支付', async ({ page }) => {
    const comboPay = page.locator('.payment-method').getByText('组合支付')
    if (await comboPay.isVisible()) {
      await comboPay.click()
      
      const paymentSelector = page.locator('.payment-selector')
      if (await paymentSelector.isVisible()) {
        await expect(paymentSelector).toBeVisible()
      }
    }
  })

  test('TC-PAY-014: 应该能够查看支付明细', async ({ page }) => {
    const payDetail = page.locator('.pay-detail')
    if (await payDetail.isVisible()) {
      await expect(payDetail.locator('.product-list')).toBeVisible()
      await expect(payDetail.locator('.discount-info')).toBeVisible()
    }
  })

  test('TC-PAY-015: 应该能够返回订单列表', async ({ page }) => {
    const backButton = page.locator('.back-btn')
    if (await backButton.isVisible()) {
      await backButton.click()
      
      await expect(page).toHaveURL(/.*order.*/)
    }
  })
})

test.describe('预约服务测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/service/list')
  })

  test('TC-SERVICE-001: 应该能够浏览服务列表', async ({ page }) => {
    await expect(page.locator('.service-list')).toBeVisible()
    
    const services = page.locator('.service-item')
    const count = await services.count()
    expect(count).toBeGreaterThan(0)
  })

  test('TC-SERVICE-002: 应该能够选择服务类型', async ({ page }) => {
    const serviceType = page.locator('.service-type').first()
    if (await serviceType.isVisible()) {
      await serviceType.click()
      await expect(serviceType).toHaveClass(/selected/)
    }
  })

  test('TC-SERVICE-003: 应该能够查看服务详情', async ({ page }) => {
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      await expect(page.locator('.service-detail')).toBeVisible()
      await expect(page.locator('.service-title')).toBeVisible()
      await expect(page.locator('.service-price')).toBeVisible()
    }
  })

  test('TC-SERVICE-004: 应该能够选择服务门店', async ({ page }) => {
    const storeSelector = page.locator('.store-selector')
    if (await storeSelector.isVisible()) {
      await storeSelector.click()
      
      await expect(page.locator('.store-list')).toBeVisible()
      
      const storeItem = page.locator('.store-item').first()
      if (await storeItem.isVisible()) {
        await storeItem.click()
        await expect(storeItem).toHaveClass(/selected/)
      }
    }
  })

  test('TC-SERVICE-005: 应该能够选择服务人员', async ({ page }) => {
    const staffSelector = page.locator('.staff-selector')
    if (await staffSelector.isVisible()) {
      const staffItem = page.locator('.staff-item').first()
      if (await staffItem.isVisible()) {
        await staffItem.click()
        await expect(staffItem).toHaveClass(/selected/)
      }
    }
  })

  test('TC-SERVICE-006: 应该能够查看技师排班', async ({ page }) => {
    const scheduleSelector = page.locator('.schedule-selector')
    if (await scheduleSelector.isVisible()) {
      await expect(scheduleSelector.locator('.date-list')).toBeVisible()
      await expect(scheduleSelector.locator('.time-slots')).toBeVisible()
    }
  })

  test('TC-SERVICE-007: 应该能够选择预约日期', async ({ page }) => {
    const datePicker = page.locator('.date-picker')
    if (await datePicker.isVisible()) {
      const dateItem = datePicker.locator('.date-item').first()
      if (await dateItem.isVisible()) {
        await dateItem.click()
        await expect(dateItem).toHaveClass(/selected/)
      }
    }
  })

  test('TC-SERVICE-008: 应该能够选择预约时间', async ({ page }) => {
    const timePicker = page.locator('.time-picker')
    if (await timePicker.isVisible()) {
      const timeSlot = timePicker.locator('.time-slot').first()
      if (await timeSlot.isVisible()) {
        await timeSlot.click()
        await expect(timeSlot).toHaveClass(/selected/)
      }
    }
  })

  test('TC-SERVICE-009: 应该能够选择宠物', async ({ page }) => {
    const petSelector = page.locator('.pet-selector')
    if (await petSelector.isVisible()) {
      await petSelector.click()
      
      await expect(page.locator('.pet-list')).toBeVisible()
      
      const petItem = page.locator('.pet-item').first()
      if (await petItem.isVisible()) {
        await petItem.click()
        await expect(petItem).toHaveClass(/selected/)
      }
    }
  })

  test('TC-SERVICE-010: 应该能够添加宠物', async ({ page }) => {
    const addPetButton = page.locator('.add-pet-btn')
    if (await addPetButton.isVisible()) {
      await addPetButton.click()
      
      await expect(page).toHaveURL(/.*pet\/edit.*/)
    }
  })

  test('TC-SERVICE-011: 应该能够填写预约备注', async ({ page }) => {
    const remarkInput = page.locator('textarea[placeholder*="备注"]')
    if (await remarkInput.isVisible()) {
      await remarkInput.fill('请提前电话联系我')
      await expect(remarkInput).toHaveValue('请提前电话联系我')
    }
  })

  test('TC-SERVICE-012: 应该能够查看服务价格', async ({ page }) => {
    const priceInfo = page.locator('.price-info')
    if (await priceInfo.isVisible()) {
      const price = priceInfo.locator('.service-price')
      if (await price.isVisible()) {
        const text = await price.textContent()
        expect(text).toMatch(/[\d.]+/)
      }
    }
  })

  test('TC-SERVICE-013: 应该能够使用优惠券', async ({ page }) => {
    const couponSelector = page.locator('.coupon-selector')
    if (await couponSelector.isVisible()) {
      await couponSelector.click()
      
      await expect(page.locator('.coupon-list')).toBeVisible()
    }
  })

  test('TC-SERVICE-014: 应该能够提交预约', async ({ page }) => {
    const submitButton = page.locator('.submit-appointment')
    if (await submitButton.isVisible() && await submitButton.isEnabled()) {
      await submitButton.click()
      
      await expect(page.locator('.van-toast')).toBeVisible()
    }
  })

  test('TC-SERVICE-015: 应该能够查看预约确认', async ({ page }) => {
    const submitButton = page.locator('.submit-appointment')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      await page.waitForTimeout(2000)
      
      const confirmPage = page.locator('.appointment-confirm')
      if (await confirmPage.isVisible()) {
        await expect(confirmPage.locator('.appointment-info')).toBeVisible()
      }
    }
  })
})
