import request from '../request'

export async function getInventoryTransferList(params?: any) {
  try {
    const data: any = await request({
      url: '/api/admin/erp/inventory/transfer',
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

export function approveTransfer(data: { id: number }) {
  return request({
    url: `/api/admin/erp/inventory/transfer/${data.id}/approve`,
    method: 'post'
  }).then(() => ({ code: 0, data: null }))
}
