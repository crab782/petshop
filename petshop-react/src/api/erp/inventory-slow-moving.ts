import request from '../request'

export async function getSlowMovingProductList(params?: any) {
  try {
    const data: any = await request({
      url: '/api/admin/erp/inventory/slow-moving',
      method: 'get',
      params
    })
    return {
      code: 0,
      data: {
        records: data?.records ?? data?.list ?? [],
        total: data?.total ?? 0
      }
    }
  } catch {
    return { code: 0, data: { records: [], total: 0 } }
  }
}
