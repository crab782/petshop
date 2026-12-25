import request from '../request'

export interface ProductPrice {
  id: number
  productId: number
  productName: string
  merchantName: string
  priceType: string
  oldPrice: number
  newPrice: number
  priceChange: number
  effectiveDate: string
  status: string
  [key: string]: any
}

export interface ProductPriceListParams {
  page?: number
  pageSize?: number
  keyword?: string
  priceType?: string
  status?: string
}

/**
 * 商品价格监控列表，复用后端 product-price-monitor 接口。
 */
export async function getProductPriceList(params?: ProductPriceListParams) {
  try {
    const data: any = await request({
      url: '/api/admin/erp/product-price-monitor/list',
      method: 'get',
      params: {
        pageNum: params?.page,
        pageSize: params?.pageSize,
        keyword: params?.keyword,
        status: params?.status,
        monitorType: params?.priceType
      }
    })
    const list = (data?.records ?? data?.list ?? (Array.isArray(data) ? data : [])) as any[]
    return {
      data: list.map((item: any) => ({
        ...item,
        oldPrice: item.oldPrice ?? item.originalPrice ?? 0,
        newPrice: item.newPrice ?? item.currentPrice ?? 0,
        priceChange: item.priceChange ?? item.priceChangeRate ?? 0,
        priceType: item.priceType ?? item.monitorType ?? '',
        effectiveDate: item.effectiveDate ?? item.updateTime ?? item.createTime ?? '',
        status: item.status ?? 'pending'
      })) as ProductPrice[],
      total: data?.total ?? list.length
    }
  } catch {
    return { data: [] as ProductPrice[], total: 0 }
  }
}

export async function getPriceChangeHistory(productId: number) {
  try {
    const data: any = await request({
      url: `/api/admin/erp/product-price-monitor/product/${productId}/history`,
      method: 'get'
    })
    return { data: Array.isArray(data) ? data : data?.records ?? data?.list ?? [] }
  } catch {
    return { data: [] }
  }
}

export function approvePriceChange(id: number, data: any) {
  return request({
    url: `/api/admin/erp/product-price-monitor/${id}/approve`,
    method: 'post',
    data
  })
}

export function rejectPriceChange(id: number, data: any) {
  return request({
    url: `/api/admin/erp/product-price-monitor/${id}/reject`,
    method: 'post',
    data
  })
}

export function batchApprovePriceChanges(data: { ids: number[]; reviewComment?: string }) {
  return request({
    url: '/api/admin/erp/product-price-monitor/batch/approve',
    method: 'post',
    data
  })
}

export function batchRejectPriceChanges(data: { ids: number[]; reviewComment?: string }) {
  return request({
    url: '/api/admin/erp/product-price-monitor/batch/reject',
    method: 'post',
    data
  })
}
