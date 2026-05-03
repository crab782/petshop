import request from '@/api/request'

export interface OutboundRecord {
  id: number
  productName: string
  quantity: number
  unit: string
  operatorName: string
  purpose: string
  outboundTime: string
  remark: string
}

export function getOutboundRecords(params?: any) {
  return request({
    url: '/api/merchant/erp/inventory/outbound',
    method: 'get',
    params
  })
}

export function addOutboundRecord(data: any) {
  return request({
    url: '/api/merchant/erp/inventory/outbound',
    method: 'post',
    data
  })
}

export function updateOutboundRecord(id: number, data: any) {
  return request({
    url: `/api/merchant/erp/inventory/outbound/${id}`,
    method: 'put',
    data
  })
}

export function deleteOutboundRecord(id: number) {
  return request({
    url: `/api/merchant/erp/inventory/outbound/${id}`,
    method: 'delete'
  })
}
