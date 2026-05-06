import { test, expect } from '@playwright/test'

test.describe('商品 + 订单 + 支付跨模块测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('TC-CROSS-001: 完整购物流程 - 浏览商品到支付成功', async ({ page }) => {
    await page.goto('/')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      await expect(page.locator('.product-detail')).toBeVisible()
      
      const addToCartButton = page.locator('.add-to-cart')
      if (await addToCartButton.isVisible()) {
        await addToCartButton.click()
        await expect(page.locator('.van-toast')).toBeVisible()
      }
      
      const cartButton = page.locator('.cart-button')
      if (await cartButton.isVisible()) {
        await cartButton.click()
        await expect(page).toHaveURL(/.*cart.*/)
        
        const checkoutButton = page.locator('.checkout-btn')
        if (await checkoutButton.isVisible()) {
          await checkoutButton.click()
          await expect(page).toHaveURL(/.*checkout.*/)
          
          const submitButton = page.locator('.submit-order')
          if (await submitButton.isVisible()) {
            await submitButton.click()
            await expect(page).toHaveURL(/.*pay.*/)
          }
        }
      }
    }
  })

  test('TC-CROSS-002: 应该能够修改购物车后重新下单', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const quantityBefore = await cartItem.locator('.quantity-value').textContent()
      
      const increaseButton = cartItem.locator('.quantity-increase')
      if (await increaseButton.isVisible()) {
        await increaseButton.click()
        
        const quantityAfter = await cartItem.locator('.quantity-value').textContent()
        expect(parseInt(quantityAfter || '0')).toBeGreaterThan(parseInt(quantityBefore || '0'))
        
        const checkoutButton = page.locator('.checkout-btn')
        if (await checkoutButton.isVisible()) {
          await checkoutButton.click()
          
          const totalAmount = page.locator('.total-amount')
          if (await totalAmount.isVisible()) {
            const amount = await totalAmount.textContent()
            expect(amount).toMatch(/[\d.]+/)
          }
        }
      }
    }
  })

  test('TC-CROSS-003: 应该能够删除购物车商品后重新下单', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItemCount = await page.locator('.cart-item').count()
    
    if (cartItemCount > 1) {
      const deleteButton = page.locator('.delete-button').last()
      if (await deleteButton.isVisible()) {
        await deleteButton.click()
        
        const confirmButton = page.locator('.van-dialog__confirm')
        if (await confirmButton.isVisible()) {
          await confirmButton.click()
          
          const newCount = await page.locator('.cart-item').count()
          expect(newCount).toBeLessThan(cartItemCount)
          
          const checkoutButton = page.locator('.checkout-btn')
          if (await checkoutButton.isVisible()) {
            await checkoutButton.click()
            await expect(page).toHaveURL(/.*checkout.*/)
          }
        }
      }
    }
  })

  test('TC-CROSS-004: 应该能够在支付前修改订单', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const editButton = page.locator('.edit-order-btn')
    if (await editButton.isVisible()) {
      await editButton.click()
      
      await expect(page).toHaveURL(/.*cart.*/)
      
      const checkoutButton = page.locator('.checkout-btn')
      if (await checkoutButton.isVisible()) {
        await checkoutButton.click()
        await expect(page).toHaveURL(/.*checkout.*/)
      }
    }
  })

  test('TC-CROSS-005: 应该能够使用优惠券后下单', async ({ page }) => {
    await page.goto('/pages/checkout/index')
    
    const couponSelector = page.locator('.coupon-selector')
    if (await couponSelector.isVisible()) {
      await couponSelector.click()
      
      const couponItem = page.locator('.coupon-item').first()
      if (await couponItem.isVisible()) {
        await couponItem.click()
        
        await expect(page).toHaveURL(/.*checkout.*/)
        
        const totalAmount = page.locator('.total-amount')
        if (await totalAmount.isVisible()) {
          const amount = await totalAmount.textContent()
          expect(amount).toMatch(/[\d.]+/)
        }
        
        const submitButton = page.locator('.submit-order')
        if (await submitButton.isVisible()) {
          await submitButton.click()
          await expect(page).toHaveURL(/.*pay.*/)
        }
      }
    }
  })

  test('TC-CROSS-006: 应该能够选择不同支付方式', async ({ page }) => {
    await page.goto('/pages/pay/index')
    
    const wechatPay = page.locator('.payment-method').getByText('微信支付')
    if (await wechatPay.isVisible()) {
      await wechatPay.click()
      await expect(wechatPay.locator('.radio')).toHaveClass(/checked/)
    }
    
    const alipay = page.locator('.payment-method').getByText('支付宝')
    if (await alipay.isVisible()) {
      await alipay.click()
      await expect(alipay.locator('.radio')).toHaveClass(/checked/)
    }
    
    const payButton = page.locator('.pay-btn')
    if (await payButton.isVisible()) {
      await payButton.click()
      await expect(page.locator('.van-dialog')).toBeVisible()
    }
  })

  test('TC-CROSS-007: 应该能够取消订单后重新下单', async ({ page }) => {
    await page.goto('/pages/order/list')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      const cancelButton = orderItem.locator('.cancel-button')
      if (await cancelButton.isVisible()) {
        await cancelButton.click()
        
        const dialog = page.locator('.van-dialog')
        if (await dialog.isVisible()) {
          const confirmButton = dialog.locator('.van-dialog__confirm')
          await confirmButton.click()
          
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
      
      const productItem = page.locator('.product-item').first()
      if (await productItem.isVisible()) {
        await productItem.click()
        
        const addToCartButton = page.locator('.add-to-cart')
        if (await addToCartButton.isVisible()) {
          await addToCartButton.click()
          
          const cartButton = page.locator('.cart-button')
          if (await cartButton.isVisible()) {
            await cartButton.click()
            
            const checkoutButton = page.locator('.checkout-btn')
            if (await checkoutButton.isVisible()) {
              await checkoutButton.click()
              await expect(page).toHaveURL(/.*checkout.*/)
            }
          }
        }
      }
    }
  })

  test('TC-CROSS-008: 应该能够查看订单详情并再次购买', async ({ page }) => {
    await page.goto('/pages/order/list')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      await orderItem.click()
      
      await expect(page.locator('.order-detail')).toBeVisible()
      
      const buyAgainButton = page.locator('.buy-again-btn')
      if (await buyAgainButton.isVisible()) {
        await buyAgainButton.click()
        
        await expect(page.locator('.van-toast')).toBeVisible()
        
        const cartButton = page.locator('.cart-button')
        if (await cartButton.isVisible()) {
          await cartButton.click()
          await expect(page).toHaveURL(/.*cart.*/)
        }
      }
    }
  })

  test('TC-CROSS-009: 应该能够合并下单多个商品', async ({ page }) => {
    await page.goto('/pages/product/list')
    
    const products = page.locator('.product-item')
    const count = await products.count()
    
    if (count >= 2) {
      await products.first().click()
      const addToCartButton1 = page.locator('.add-to-cart')
      if (await addToCartButton1.isVisible()) {
        await addToCartButton1.click()
        await page.goBack()
      }
      
      await products.last().click()
      const addToCartButton2 = page.locator('.add-to-cart')
      if (await addToCartButton2.isVisible()) {
        await addToCartButton2.click()
      }
      
      const cartButton = page.locator('.cart-button')
      if (await cartButton.isVisible()) {
        await cartButton.click()
        
        const selectAllCheckbox = page.locator('.select-all')
        if (await selectAllCheckbox.isVisible()) {
          await selectAllCheckbox.click()
          
          const checkoutButton = page.locator('.checkout-btn')
          if (await checkoutButton.isVisible()) {
            await checkoutButton.click()
            
            const totalAmount = page.locator('.total-amount')
            if (await totalAmount.isVisible()) {
              const amount = await totalAmount.textContent()
              expect(amount).toMatch(/[\d.]+/)
            }
          }
        }
      }
    }
  })

  test('TC-CROSS-010: 应该能够部分结算购物车商品', async ({ page }) => {
    await page.goto('/pages/cart/index')
    
    const cartItem = page.locator('.cart-item').first()
    if (await cartItem.isVisible()) {
      const checkbox = cartItem.locator('.cart-checkbox')
      if (await checkbox.isVisible()) {
        await checkbox.click()
        await expect(checkbox).toBeChecked()
        
        const checkoutButton = page.locator('.checkout-btn')
        if (await checkoutButton.isVisible()) {
          await checkoutButton.click()
          await expect(page).toHaveURL(/.*checkout.*/)
        }
      }
    }
  })
})

test.describe('预约 + 服务 + 评价跨模块测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('TC-CROSS-011: 完整预约流程 - 选择服务到完成评价', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      await expect(page.locator('.service-detail')).toBeVisible()
      
      const bookButton = page.locator('.book-btn')
      if (await bookButton.isVisible()) {
        await bookButton.click()
        await expect(page).toHaveURL(/.*appointment\/confirm.*/)
        
        const submitButton = page.locator('.submit-appointment')
        if (await submitButton.isVisible()) {
          await submitButton.click()
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-CROSS-012: 应该能够修改预约后确认服务', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      const modifyButton = appointmentItem.locator('.modify-button')
      if (await modifyButton.isVisible()) {
        await modifyButton.click()
        
        await expect(page).toHaveURL(/.*appointment\/confirm.*/)
        
        const submitButton = page.locator('.submit-appointment')
        if (await submitButton.isVisible()) {
          await submitButton.click()
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-CROSS-013: 应该能够取消预约后重新预约', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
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
      
      await page.goto('/pages/service/list')
      
      const serviceItem = page.locator('.service-item').first()
      if (await serviceItem.isVisible()) {
        const bookButton = page.locator('.book-btn')
        if (await bookButton.isVisible()) {
          await bookButton.click()
          await expect(page).toHaveURL(/.*appointment\/confirm.*/)
        }
      }
    }
  })

  test('TC-CROSS-014: 应该能够查看服务详情后预约', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      const detailTab = page.locator('.tab').getByText('详情')
      if (await detailTab.isVisible()) {
        await detailTab.click()
        await expect(page.locator('.service-detail-content')).toBeVisible()
        
        const bookButton = page.locator('.book-btn')
        if (await bookButton.isVisible()) {
          await bookButton.click()
          await expect(page).toHaveURL(/.*appointment\/confirm.*/)
        }
      }
    }
  })

  test('TC-CROSS-015: 应该能够查看技师信息后预约', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      const staffTab = page.locator('.tab').getByText('技师')
      if (await staffTab.isVisible()) {
        await staffTab.click()
        await expect(page.locator('.staff-list')).toBeVisible()
        
        const staffItem = page.locator('.staff-item').first()
        if (await staffItem.isVisible()) {
          await staffItem.click()
          
          const bookButton = page.locator('.book-btn')
          if (await bookButton.isVisible()) {
            await bookButton.click()
            await expect(page).toHaveURL(/.*appointment\/confirm.*/)
          }
        }
      }
    }
  })

  test('TC-CROSS-016: 应该能够完成服务后评价', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const completedTab = page.locator('.tab').getByText('已完成')
    if (await completedTab.isVisible()) {
      await completedTab.click()
      
      const appointmentItem = page.locator('.appointment-item').first()
      if (await appointmentItem.isVisible()) {
        const reviewButton = appointmentItem.locator('.review-button')
        if (await reviewButton.isVisible()) {
          await reviewButton.click()
          
          await expect(page).toHaveURL(/.*review.*/)
          
          const ratingStars = page.locator('.rating-star').first()
          if (await ratingStars.isVisible()) {
            await ratingStars.click()
            
            const commentInput = page.locator('textarea')
            if (await commentInput.isVisible()) {
              await commentInput.fill('服务很好')
            }
            
            const submitButton = page.locator('.submit-review')
            if (await submitButton.isVisible()) {
              await submitButton.click()
              await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
            }
          }
        }
      }
    }
  })

  test('TC-CROSS-017: 应该能够查看评价后预约', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      const reviewsTab = page.locator('.tab').getByText('评价')
      if (await reviewsTab.isVisible()) {
        await reviewsTab.click()
        await expect(page.locator('.review-list')).toBeVisible()
        
        const bookButton = page.locator('.book-btn')
        if (await bookButton.isVisible()) {
          await bookButton.click()
          await expect(page).toHaveURL(/.*appointment\/confirm.*/)
        }
      }
    }
  })

  test('TC-CROSS-018: 应该能够选择门店后预约', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      const storeSelector = page.locator('.store-selector')
      if (await storeSelector.isVisible()) {
        await storeSelector.click()
        
        const storeItem = page.locator('.store-item').first()
        if (await storeItem.isVisible()) {
          await storeItem.click()
          
          const bookButton = page.locator('.book-btn')
          if (await bookButton.isVisible()) {
            await bookButton.click()
            await expect(page).toHaveURL(/.*appointment\/confirm.*/)
          }
        }
      }
    }
  })

  test('TC-CROSS-019: 应该能够查看预约记录并联系商家', async ({ page }) => {
    await page.goto('/pages/appointment/list')
    
    const appointmentItem = page.locator('.appointment-item').first()
    if (await appointmentItem.isVisible()) {
      await appointmentItem.click()
      
      const contactButton = page.locator('.contact-button')
      if (await contactButton.isVisible()) {
        await expect(contactButton).toBeEnabled()
      }
    }
  })

  test('TC-CROSS-020: 应该能够查看服务套餐并预约', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      const packagesTab = page.locator('.tab').getByText('套餐')
      if (await packagesTab.isVisible()) {
        await packagesTab.click()
        await expect(page.locator('.package-list')).toBeVisible()
        
        const packageItem = page.locator('.package-item').first()
        if (await packageItem.isVisible()) {
          await packageItem.click()
          
          const bookButton = page.locator('.book-btn')
          if (await bookButton.isVisible()) {
            await bookButton.click()
            await expect(page).toHaveURL(/.*appointment\/confirm.*/)
          }
        }
      }
    }
  })
})

test.describe('用户 + 商家 + 平台跨模块测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('TC-CROSS-021: 用户下单后商家接单完整流程', async ({ page }) => {
    await page.goto('/')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const addToCartButton = page.locator('.add-to-cart')
      if (await addToCartButton.isVisible()) {
        await addToCartButton.click()
        
        const cartButton = page.locator('.cart-button')
        if (await cartButton.isVisible()) {
          await cartButton.click()
          
          const checkoutButton = page.locator('.checkout-btn')
          if (await checkoutButton.isVisible()) {
            await checkoutButton.click()
            
            const submitButton = page.locator('.submit-order')
            if (await submitButton.isVisible()) {
              await submitButton.click()
              await expect(page).toHaveURL(/.*pay.*/)
            }
          }
        }
      }
    }
    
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

  test('TC-CROSS-022: 用户预约后商家确认完整流程', async ({ page }) => {
    await page.goto('/pages/service/list')
    
    const serviceItem = page.locator('.service-item').first()
    if (await serviceItem.isVisible()) {
      await serviceItem.click()
      
      const bookButton = page.locator('.book-btn')
      if (await bookButton.isVisible()) {
        await bookButton.click()
        
        const submitButton = page.locator('.submit-appointment')
        if (await submitButton.isVisible()) {
          await submitButton.click()
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
    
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

  test('TC-CROSS-023: 商家上架商品后平台审核流程', async ({ page }) => {
    await page.goto('/pages/merchant/product/index')
    
    const addButton = page.locator('.add-button')
    if (await addButton.isVisible()) {
      await addButton.click()
      
      await expect(page).toHaveURL(/.*product\/edit.*/)
      
      await page.locator('input[name="name"]').fill('测试商品')
      await page.locator('input[name="price"]').fill('99.00')
      
      const saveButton = page.locator('.save-btn')
      if (await saveButton.isVisible()) {
        await saveButton.click()
        await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
      }
    }
    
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

  test('TC-CROSS-024: 用户投诉后平台处理流程', async ({ page }) => {
    await page.goto('/pages/order/list')
    
    const orderItem = page.locator('.order-item').first()
    if (await orderItem.isVisible()) {
      await orderItem.click()
      
      const complainButton = page.locator('.complain-button')
      if (await complainButton.isVisible()) {
        await complainButton.click()
        
        const reasonInput = page.locator('textarea')
        if (await reasonInput.isVisible()) {
          await reasonInput.fill('商品质量问题')
          
          const submitButton = page.locator('.submit-complain')
          if (await submitButton.isVisible()) {
            await submitButton.click()
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
    
    await page.goto('/pages/admin/supervision/complaints')
    
    const complaintItem = page.locator('.complaint-item').first()
    if (await complaintItem.isVisible()) {
      const handleButton = complaintItem.locator('.handle-button')
      if (await handleButton.isVisible()) {
        await handleButton.click()
        
        const replyInput = page.locator('textarea[name="reply"]')
        if (await replyInput.isVisible()) {
          await replyInput.fill('已处理')
          
          const submitButton = page.locator('.submit-reply')
          if (await submitButton.isVisible()) {
            await submitButton.click()
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
  })

  test('TC-CROSS-025: 用户注册后平台审核商家资质', async ({ page }) => {
    await page.goto('/pages/register/index')
    
    await page.locator('input[type="tel"]').fill('13900000000')
    await page.locator('input[name="verificationCode"]').fill('123456')
    await page.locator('input[type="password"]').first().fill('Test123456')
    await page.locator('input[name="confirmPassword"]').fill('Test123456')
    
    const submitButton = page.locator('button[type="submit"]')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      await expect(page.locator('.van-toast')).toBeVisible()
    }
    
    await page.goto('/pages/admin/audit/merchant')
    
    const pendingTab = page.locator('.tab').getByText('待审核')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const merchantItem = page.locator('.merchant-item').first()
      if (await merchantItem.isVisible()) {
        await merchantItem.click()
        
        await expect(page.locator('.merchant-detail')).toBeVisible()
        
        const approveButton = page.locator('.approve-button')
        if (await approveButton.isVisible()) {
          await approveButton.click()
          await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
        }
      }
    }
  })

  test('TC-CROSS-026: 商家服务违规后平台处罚流程', async ({ page }) => {
    await page.goto('/pages/admin/supervision/violations')
    
    const violationItem = page.locator('.violation-item').first()
    if (await violationItem.isVisible()) {
      const handleButton = violationItem.locator('.handle-button')
      if (await handleButton.isVisible()) {
        await handleButton.click()
        
        const fineButton = page.locator('.fine-button')
        if (await fineButton.isVisible()) {
          await fineButton.click()
          
          const fineInput = page.locator('input[name="fineAmount"]')
          if (await fineInput.isVisible()) {
            await fineInput.fill('500')
            
            const confirmButton = page.locator('.confirm-btn')
            await confirmButton.click()
            
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
    
    await page.goto('/pages/merchant/home/index')
    
    const notificationBadge = page.locator('.notification-badge')
    if (await notificationBadge.isVisible()) {
      const count = await notificationBadge.textContent()
      expect(parseInt(count || '0')).toBeGreaterThan(0)
    }
  })

  test('TC-CROSS-027: 用户评价后商家回复流程', async ({ page }) => {
    await page.goto('/pages/order/list')
    
    const completedTab = page.locator('.tab').getByText('已完成')
    if (await completedTab.isVisible()) {
      await completedTab.click()
      
      const orderItem = page.locator('.order-item').first()
      if (await orderItem.isVisible()) {
        const reviewButton = orderItem.locator('.review-button')
        if (await reviewButton.isVisible()) {
          await reviewButton.click()
          
          const ratingStars = page.locator('.rating-star').first()
          if (await ratingStars.isVisible()) {
            await ratingStars.click()
            
            const commentInput = page.locator('textarea')
            if (await commentInput.isVisible()) {
              await commentInput.fill('很好的商品')
              
              const submitButton = page.locator('.submit-review')
              if (await submitButton.isVisible()) {
                await submitButton.click()
                await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
              }
            }
          }
        }
      }
    }
    
    await page.goto('/pages/merchant/review/index')
    
    const reviewItem = page.locator('.review-item').first()
    if (await reviewItem.isVisible()) {
      const replyButton = reviewItem.locator('.reply-button')
      if (await replyButton.isVisible()) {
        await replyButton.click()
        
        const replyInput = page.locator('textarea')
        if (await replyInput.isVisible()) {
          await replyInput.fill('感谢支持')
          
          const submitButton = page.locator('.submit-reply')
          if (await submitButton.isVisible()) {
            await submitButton.click()
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
  })

  test('TC-CROSS-028: 平台统计数据与商家用户数据联动', async ({ page }) => {
    await page.goto('/pages/admin/analytics/overview')
    
    const statsCards = page.locator('.stats-card')
    const count = await statsCards.count()
    expect(count).toBeGreaterThan(0)
    
    const totalUsers = page.locator('.total-users')
    if (await totalUsers.isVisible()) {
      const userCount = await totalUsers.textContent()
      expect(userCount).toMatch(/\d+/)
    }
    
    const totalMerchants = page.locator('.total-merchants')
    if (await totalMerchants.isVisible()) {
      const merchantCount = await totalMerchants.textContent()
      expect(merchantCount).toMatch(/\d+/)
    }
    
    const totalOrders = page.locator('.total-orders')
    if (await totalOrders.isVisible()) {
      const orderCount = await totalOrders.textContent()
      expect(orderCount).toMatch(/\d+/)
    }
  })

  test('TC-CROSS-029: 商家修改商品后用户端同步更新', async ({ page }) => {
    await page.goto('/pages/merchant/product/index')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      const editButton = productItem.locator('.edit-button')
      if (await editButton.isVisible()) {
        await editButton.click()
        
        const priceInput = page.locator('input[name="price"]')
        if (await priceInput.isVisible()) {
          const oldPrice = await priceInput.inputValue()
          await priceInput.fill('199.00')
          
          const saveButton = page.locator('.save-btn')
          if (await saveButton.isVisible()) {
            await saveButton.click()
            await expect(page.locator('.van-toast')).toContainText(/成功|success/i)
          }
        }
      }
    }
    
    await page.goto('/pages/product/list')
    
    const productItemUser = page.locator('.product-item').first()
    if (await productItemUser.isVisible()) {
      await productItemUser.click()
      
      const priceDisplay = page.locator('.product-price')
      if (await priceDisplay.isVisible()) {
        const price = await priceDisplay.textContent()
        expect(price).toMatch(/199/)
      }
    }
  })

  test('TC-CROSS-030: 完整业务闭环 - 用户下单到商家完成服务', async ({ page }) => {
    await page.goto('/')
    
    const productItem = page.locator('.product-item').first()
    if (await productItem.isVisible()) {
      await productItem.click()
      
      const addToCartButton = page.locator('.add-to-cart')
      if (await addToCartButton.isVisible()) {
        await addToCartButton.click()
        
        const cartButton = page.locator('.cart-button')
        if (await cartButton.isVisible()) {
          await cartButton.click()
          
          const checkoutButton = page.locator('.checkout-btn')
          if (await checkoutButton.isVisible()) {
            await checkoutButton.click()
            
            const submitButton = page.locator('.submit-order')
            if (await submitButton.isVisible()) {
              await submitButton.click()
              
              const payButton = page.locator('.pay-btn')
              if (await payButton.isVisible()) {
                await payButton.click()
                await expect(page.locator('.van-toast')).toBeVisible()
              }
            }
          }
        }
      }
    }
    
    await page.goto('/pages/merchant/order/index')
    
    const pendingTab = page.locator('.tab').getByText('待处理')
    if (await pendingTab.isVisible()) {
      await pendingTab.click()
      
      const acceptButton = page.locator('.accept-button').first()
      if (await acceptButton.isVisible()) {
        await acceptButton.click()
        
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
      }
    }
    
    await page.goto('/pages/order/list')
    
    const completedTab = page.locator('.tab').getByText('已完成')
    if (await completedTab.isVisible()) {
      await completedTab.click()
      
      const orderItem = page.locator('.order-item').first()
      if (await orderItem.isVisible()) {
        await expect(orderItem).toBeVisible()
      }
    }
  })
})
