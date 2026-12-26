import { test, expect, loginWithStorage, gotoPage, expectProtectedPage } from './fixtures'

const ADMIN_PAGES = [
  { name: '管理后台首页', path: '/admin/dashboard' },
  { name: '用户管理', path: '/admin/users' },
  { name: '商家管理', path: '/admin/merchants' },
  { name: '商家审核', path: '/admin/merchants/audit' },
  { name: '服务管理', path: '/admin/services' },
  { name: '商品管理', path: '/admin/products' },
  { name: '领养宠物管理', path: '/admin/adoption-pets' },
  { name: '公告管理', path: '/admin/announcements' },
  { name: '评价审核', path: '/admin/reviews' },
  { name: 'KYC 审核', path: '/admin/kyc/review' },
  { name: '角色管理', path: '/admin/system/roles' },
  { name: '系统日志', path: '/admin/system/logs' },
  { name: '数据统计', path: '/admin/data-statistics' },
  // 业务模块
  { name: 'BI 仪表板', path: '/admin/bi/dashboard' },
  { name: 'BI 数据分析', path: '/admin/bi/analysis' },
  { name: 'BI 报表', path: '/admin/bi/reports' },
  { name: '风控首页', path: '/admin/risk/dashboard' },
  { name: '虚假交易检测', path: '/admin/risk/transaction/false-trade' },
  { name: '风控告警配置', path: '/admin/risk/warning/config' },
  { name: '安全审计概览', path: '/admin/audit/dashboard' },
  { name: '操作日志', path: '/admin/audit/operation-log' },
  { name: 'CRM 用户管理', path: '/admin/crm/users' },
  { name: 'CRM 会员管理', path: '/admin/crm/member-management' },
  { name: 'CRM 营销活动', path: '/admin/crm/marketing/campaigns' },
  { name: 'OA 审批流程', path: '/admin/oa/approval-process' },
  { name: '工作流定义', path: '/admin/workflow/definitions' },
  { name: '开放平台应用', path: '/admin/api-management/applications' },
  { name: '金融概览', path: '/admin/finance/overview' },
]

test.describe('平台端页面', () => {
  test.beforeEach(async ({ page }) => {
    await loginWithStorage(page, 'admin')
  })

  for (const item of ADMIN_PAGES) {
    test(`平台端 - ${item.name} 可以打开`, async ({ page }) => {
      await gotoPage(page, item.path)
      await expectProtectedPage(page, 'admin', new RegExp(`${item.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
      await expect(page.locator('body')).toBeVisible()
    })
  }

  test('平台端 - 领养宠物管理支持新增、编辑、上下架和删除', async ({ page }) => {
    const { token } = await loginWithStorage(page, 'admin')
    const headers = { Authorization: `Bearer ${token}` }
    const stamp = Date.now()
    const petName = `E2E管理宠物${stamp}`
    const updatedName = `${petName}-已编辑`
    let petId: number | null = null

    try {
      await gotoPage(page, '/admin/adoption-pets')

      await page.getByRole('button', { name: '新增领养宠物' }).click()
      const createDialog = page.locator('.el-dialog').filter({ hasText: '新增领养宠物' })
      await expect(createDialog).toBeVisible()
      await createDialog.getByPlaceholder('请输入宠物名称').fill(petName)
      await createDialog.getByPlaceholder('请输入品种').fill('英短')
      await createDialog.getByPlaceholder('所在城市或区域').fill('上海')
      await createDialog.getByPlaceholder('每行或逗号分隔一个图片 URL').fill(
        '/uploads/adoption/e2e-admin-1.png\n/uploads/adoption/e2e-admin-2.png'
      )
      await createDialog.getByRole('button', { name: '保存' }).click()
      await expect(page.locator('body')).toContainText('领养宠物创建成功')

      const createdList = await page.request.get(
        `/api/admin/adoption-pets?keyword=${encodeURIComponent(petName)}&pageSize=100`,
        { headers }
      )
      expect(createdList.ok()).toBeTruthy()
      const createdPet = (await createdList.json()).data?.data?.[0]
      expect(createdPet).toBeTruthy()
      petId = createdPet.id
      expect(createdPet.images).toHaveLength(2)

      const row = page.locator('.el-table__body tr', { hasText: petName }).first()
      await expect(row).toBeVisible()
      await row.getByRole('button', { name: '编辑' }).click()

      const editDialog = page.locator('.el-dialog').filter({ hasText: '编辑领养宠物' })
      await expect(editDialog).toBeVisible()
      await editDialog.getByPlaceholder('请输入宠物名称').fill(updatedName)
      await editDialog.getByPlaceholder('每行或逗号分隔一个图片 URL').fill(
        '/uploads/adoption/e2e-admin-1.png\n/uploads/adoption/e2e-admin-2.png\n/uploads/adoption/e2e-admin-3.png'
      )
      await editDialog.getByRole('button', { name: '保存' }).click()
      await expect(page.locator('body')).toContainText('领养宠物更新成功')

      const updatedRow = page.locator('.el-table__body tr', { hasText: updatedName }).first()
      await expect(updatedRow).toBeVisible()
      const updatedDetail = await page.request.get(`/api/admin/adoption-pets/${petId}`, { headers })
      expect(updatedDetail.ok()).toBeTruthy()
      const updatedPet = (await updatedDetail.json()).data
      expect(updatedPet.name).toBe(updatedName)
      expect(updatedPet.images).toHaveLength(3)

      await updatedRow.getByRole('button', { name: '下架' }).click()
      await page.getByRole('button', { name: '确认' }).click()
      await expect(page.locator('body')).toContainText('下架成功')
      await expect(updatedRow).toContainText('已下架')

      await updatedRow.getByRole('button', { name: '上架' }).click()
      await page.getByRole('button', { name: '确认' }).click()
      await expect(page.locator('body')).toContainText('上架成功')
      await expect(updatedRow).toContainText('可领养')

      await updatedRow.getByRole('button', { name: '删除' }).click()
      await page.getByRole('button', { name: '删除' }).last().click()
      await expect(page.locator('body')).toContainText('删除成功')
      await expect(page.locator('.el-table__body tr', { hasText: updatedName })).toHaveCount(0)
    } finally {
      if (petId) {
        await page.request.delete(`/api/admin/adoption-pets/${petId}`, { headers })
      }
    }
  })
})
