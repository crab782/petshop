import { test, expect, loginWithStorage, gotoPage } from './fixtures'

test.describe('领养详情申请流程', () => {
  test('用户可在详情页提交申请并展示申请状态', async ({ page }) => {
    const adminLogin = await page.request.post('/api/auth/admin/login', {
      data: { loginIdentifier: 'admin', password: '123456' },
    })
    expect(adminLogin.ok()).toBeTruthy()
    const adminBody = await adminLogin.json()
    const adminToken = adminBody.data?.token ?? adminBody.token
    expect(adminToken).toBeTruthy()

    const stamp = Date.now()
    const petName = `E2E领养${stamp}`
    const createResp = await page.request.post('/api/admin/adoption-pets', {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        name: petName,
        type: 'cat',
        breed: '英短',
        age: 2,
        gender: 'female',
        image: '/uploads/adoption/e2e.png',
        images: ['/uploads/adoption/e2e-1.png', '/uploads/adoption/e2e-2.png'],
        description: 'E2E测试宠物',
        adoptionRequirements: 'E2E领养要求',
        healthStatus: '良好',
        vaccinationStatus: '已接种',
        sterilized: true,
        location: '上海',
        contactPhone: '13800000003',
        status: 'available',
      },
    })
    expect(createResp.status()).toBe(201)
    const created = (await createResp.json()).data
    expect(created.name).toBe(petName)
    expect(created.images).toHaveLength(2)

    let userToken = ''
    try {
      const login = await loginWithStorage(page, 'user')
      userToken = login.token
      await gotoPage(page, `/user/adoption/${created.id}`)
      await expect(page.locator('body')).toContainText(petName)

      await page.getByRole('button', { name: '申请领养' }).click()
      await page.getByPlaceholder(/请详细说明您为什么想领养这只宠物/).fill('E2E领养原因')
      await page.getByPlaceholder(/请描述您的养宠经验/).fill('E2E养宠经验')
      await page.getByPlaceholder('请输入您的联系电话').fill('13412340001')
      await page.getByPlaceholder('请输入您的详细居住地址').fill('上海市测试路1号')
      await page.getByRole('button', { name: '提交申请' }).click()

      await expect(page.locator('body')).toContainText('申请提交成功')
      await expect(page.getByRole('button', { name: /已申请/ })).toBeVisible()

      const appResp = await page.request.get(`/api/adoptions/applications/pet/${created.id}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      })
      expect(appResp.ok()).toBeTruthy()
      const app = (await appResp.json()).data
      expect(app).toBeTruthy()
      expect(app.petId).toBe(created.id)
      expect(app.adoptionReason).toBe('E2E领养原因')
    } finally {
      if (userToken) {
        const appResp = await page.request.get(`/api/adoptions/applications/pet/${created.id}`, {
          headers: { Authorization: `Bearer ${userToken}` },
        })
        if (appResp.ok()) {
          const app = (await appResp.json()).data
          if (app?.id) {
            await page.request.post(`/api/adoptions/${app.id}/cancel?userId=${app.userId}`, {
              headers: { Authorization: `Bearer ${userToken}` },
            })
          }
        }
      }
      await page.request.delete(`/api/admin/adoption-pets/${created.id}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
    }
  })
})
