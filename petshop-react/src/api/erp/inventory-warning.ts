import request from '../request'

export async function getInventoryWarningList(params?: any) {
  try {
    const data: any = await request({
      url: '/api/admin/erp/inventory/warning',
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

export function processWarning(data: { id: number }) {
  return request({
    url: `/api/admin/erp/inventory/warning/${data.id}/process`,
    method: 'post'
  }).then(() => ({ code: 0, data: null }))
}
