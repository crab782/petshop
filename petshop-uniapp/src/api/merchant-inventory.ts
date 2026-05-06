import request from '@/utils/request'

/**
 * 库存商品接口
 */
export interface InventoryItem {
  id: number
  productId: number
  productName: string
  productImage?: string
  sku: string
  quantity: number
  warningThreshold: number
  unit: string
  warehouseId: number
  warehouseName: string
  location?: string
  price: number
  totalValue: number
  status: 'normal' | 'warning' | 'out_of_stock'
  updatedAt: string
}

/**
 * 入库单接口
 */
export interface InRecord {
  id: number
  recordNo: string
  warehouseId: number
  warehouseName: string
  inType: 'purchase' | 'return' | 'transfer_in' | 'other'
  inTypeName: string
  supplierId?: number
  supplierName?: string
  totalAmount: number
  totalCount: number
  operatorId: number
  operatorName: string
  status: 'pending' | 'completed' | 'cancelled'
  statusName: string
  remark?: string
  createTime: string
  items: InRecordItem[]
}

/**
 * 入库单商品明细
 */
export interface InRecordItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  price: number
  totalAmount: number
  unit: string
  location?: string
}

/**
 * 出库单接口
 */
export interface OutRecord {
  id: number
  recordNo: string
  warehouseId: number
  warehouseName: string
  outType: 'sales' | 'purchase_return' | 'transfer_out' | 'other'
  outTypeName: string
  customerId?: number
  customerName?: string
  totalAmount: number
  totalCount: number
  operatorId: number
  operatorName: string
  status: 'pending' | 'completed' | 'cancelled'
  statusName: string
  remark?: string
  createTime: string
  items: OutRecordItem[]
}

/**
 * 出库单商品明细
 */
export interface OutRecordItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  price: number
  totalAmount: number
  unit: string
}

/**
 * 盘点单接口
 */
export interface CheckRecord {
  id: number
  recordNo: string
  warehouseId: number
  warehouseName: string
  checkScope: 'all' | 'category' | 'product'
  checkDate: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  statusName: string
  operatorIds: number[]
  operatorNames: string[]
  totalItems: number
  completedItems: number
  progress: number
  createTime: string
  items?: CheckRecordItem[]
}

/**
 * 盘点单商品明细
 */
export interface CheckRecordItem {
  id: number
  productId: number
  productName: string
  sku: string
  systemQuantity: number
  actualQuantity: number
  difference: number
  differenceAmount: number
  unit: string
  price: number
  status: 'normal' | 'surplus' | 'loss'
}

/**
 * 库存统计接口
 */
export interface InventoryStats {
  totalSkuCount: number
  totalInventoryValue: number
  warningCount: number
  outOfStockCount: number
  todayInCount: number
  todayOutCount: number
}

/**
 * 入库记录列表请求参数
 */
export interface InRecordListParams {
  page?: number
  size?: number
  warehouseId?: number
  inType?: string
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 出库记录列表请求参数
 */
export interface OutRecordListParams {
  page?: number
  size?: number
  warehouseId?: number
  outType?: string
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 盘点记录列表请求参数
 */
export interface CheckRecordListParams {
  page?: number
  size?: number
  warehouseId?: number
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 创建入库单请求参数
 */
export interface CreateInRecordParams {
  warehouseId: number
  inType: 'purchase' | 'return' | 'transfer_in' | 'other'
  supplierId?: number
  remark?: string
  items: Array<{
    productId: number
    quantity: number
    price: number
    unit: string
    location?: string
  }>
}

/**
 * 创建出库单请求参数
 */
export interface CreateOutRecordParams {
  warehouseId: number
  outType: 'sales' | 'purchase_return' | 'transfer_out' | 'other'
  customerId?: number
  remark?: string
  items: Array<{
    productId: number
    quantity: number
    price: number
    unit: string
  }>
}

/**
 * 创建盘点单请求参数
 */
export interface CreateCheckRecordParams {
  warehouseId: number
  checkScope: 'all' | 'category' | 'product'
  checkDate: string
  operatorIds: number[]
  productIds?: number[]
  categoryId?: number
}

/**
 * 更新盘点单请求参数
 */
export interface UpdateCheckRecordParams {
  items: Array<{
    id: number
    actualQuantity: number
  }>
  remark?: string
}

/**
 * 仓库信息接口
 */
export interface Warehouse {
  id: number
  name: string
  code: string
  address?: string
  managerName?: string
  managerPhone?: string
  status: 'active' | 'inactive'
}

/**
 * 获取库存列表
 * @param params 查询参数
 * @returns 库存列表
 */
export const getInventoryList = (params?: { 
  warehouseId?: number
  status?: string
  keyword?: string
  page?: number
  size?: number
}) => {
  return request<InventoryItem[]>({
    url: '/api/merchant/inventory/list',
    method: 'GET',
    data: params
  })
}

/**
 * 获取库存详情
 * @param id 库存 ID
 * @returns 库存详情
 */
export const getInventoryDetail = (id: number) => {
  return request<InventoryItem>({
    url: `/api/merchant/inventory/${id}`,
    method: 'GET'
  })
}

/**
 * 获取库存统计
 * @returns 库存统计数据
 */
export const getInventoryStats = () => {
  return request<InventoryStats>({
    url: '/api/merchant/inventory/stats',
    method: 'GET'
  })
}

/**
 * 创建入库单
 * @param data 入库单数据
 * @returns 入库单 ID
 */
export const createInRecord = (data: CreateInRecordParams) => {
  return request<number>({
    url: '/api/merchant/inventory/in',
    method: 'POST',
    data
  })
}

/**
 * 创建出库单
 * @param data 出库单数据
 * @returns 出库单 ID
 */
export const createOutRecord = (data: CreateOutRecordParams) => {
  return request<number>({
    url: '/api/merchant/inventory/out',
    method: 'POST',
    data
  })
}

/**
 * 创建盘点单
 * @param data 盘点单数据
 * @returns 盘点单 ID
 */
export const createCheckRecord = (data: CreateCheckRecordParams) => {
  return request<number>({
    url: '/api/merchant/inventory/check',
    method: 'POST',
    data
  })
}

/**
 * 获取入库记录列表
 * @param params 查询参数
 * @returns 入库记录列表
 */
export const getInRecords = (params?: InRecordListParams) => {
  return request<InRecord[]>({
    url: '/api/merchant/inventory/in/records',
    method: 'GET',
    data: params
  })
}

/**
 * 获取入库记录详情
 * @param id 入库记录 ID
 * @returns 入库记录详情
 */
export const getInRecordDetail = (id: number) => {
  return request<InRecord>({
    url: `/api/merchant/inventory/in/${id}`,
    method: 'GET'
  })
}

/**
 * 获取出库记录列表
 * @param params 查询参数
 * @returns 出库记录列表
 */
export const getOutRecords = (params?: OutRecordListParams) => {
  return request<OutRecord[]>({
    url: '/api/merchant/inventory/out/records',
    method: 'GET',
    data: params
  })
}

/**
 * 获取出库记录详情
 * @param id 出库记录 ID
 * @returns 出库记录详情
 */
export const getOutRecordDetail = (id: number) => {
  return request<OutRecord>({
    url: `/api/merchant/inventory/out/${id}`,
    method: 'GET'
  })
}

/**
 * 获取盘点记录列表
 * @param params 查询参数
 * @returns 盘点记录列表
 */
export const getCheckRecords = (params?: CheckRecordListParams) => {
  return request<CheckRecord[]>({
    url: '/api/merchant/inventory/check/records',
    method: 'GET',
    data: params
  })
}

/**
 * 获取盘点记录详情
 * @param id 盘点记录 ID
 * @returns 盘点记录详情
 */
export const getCheckRecordDetail = (id: number) => {
  return request<CheckRecord>({
    url: `/api/merchant/inventory/check/${id}`,
    method: 'GET'
  })
}

/**
 * 更新盘点单
 * @param id 盘点记录 ID
 * @param data 更新数据
 * @returns 成功标识
 */
export const updateCheckRecord = (id: number, data: UpdateCheckRecordParams) => {
  return request<boolean>({
    url: `/api/merchant/inventory/check/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 完成盘点单
 * @param id 盘点记录 ID
 * @returns 成功标识
 */
export const completeCheckRecord = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/inventory/check/${id}/complete`,
    method: 'POST'
  })
}

/**
 * 获取仓库列表
 * @returns 仓库列表
 */
export const getWarehouseList = () => {
  return request<Warehouse[]>({
    url: '/api/merchant/inventory/warehouses',
    method: 'GET'
  })
}
