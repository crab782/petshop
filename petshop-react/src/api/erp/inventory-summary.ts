import request from '../request'

export interface InventorySummaryQuery {
  page?: number
  size?: number
  [key: string]: any
}

/**
 * 平台端库存汇总列表。
 * 后端暂无独立汇总接口，使用商家库存分页接口的返回结构兜底为空列表，
 * 避免页面因接口不存在而无法加载。
 */
export async function getInventorySummaryList(params?: InventorySummaryQuery) {
  try {
    const data: any = await request({
      url: '/api/admin/erp/inventory/summary',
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
