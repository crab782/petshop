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

export interface InventoryLedger {
  id: number
  productName: string
  quantity: number
  unit: string
  location: string
  batchNo: string
  expiryDate: string
  status: string
  createTime: string
}

export function getInventoryLedgers(params?: any) {
  return request<{
    total: number
    data: InventoryLedger[]
    totalPages: number
    pageSize: number
    page: number
  }>({
    url: '/api/merchant/erp/inventory/ledgers',
    method: 'get',
    params
  })
}

export function addInventoryLedger(data: Partial<InventoryLedger>) {
  return request<InventoryLedger>({
    url: '/api/merchant/erp/inventory/ledgers',
    method: 'post',
    data
  })
}

export function updateInventoryLedger(id: number, data: Partial<InventoryLedger>) {
  return request<InventoryLedger>({
    url: `/api/merchant/erp/inventory/ledgers/${id}`,
    method: 'put',
    data
  })
}

export function deleteInventoryLedger(id: number) {
  return request({
    url: `/api/merchant/erp/inventory/ledgers/${id}`,
    method: 'delete'
  })
}
