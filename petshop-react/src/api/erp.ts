import { api } from './axios'

export interface FinanceOverview {
  monthlyRevenue: number
  monthlyCost: number
  netProfit: number
  profitMargin: number
  accountsReceivable: number
  accountsPayable: number
  revenueGrowth: number
  costGrowth: number
}

export interface PendingMatter {
  id: number
  type: 'reconciliation' | 'expense' | 'invoice' | 'audit'
  title: string
  amount?: number
  deadline: string
  status: 'pending' | 'processing' | 'overdue'
  priority: 'high' | 'medium' | 'low'
}

export interface RevenueTrend {
  month: string
  revenue: number
  cost: number
  profit: number
}

export interface CostStructure {
  name: string
  value: number
  percentage: number
  color: string
}

export interface Invoice {
  id: number
  invoiceNo: string
  type: 'sales' | 'purchase'
  customerId?: number
  customerName?: string
  supplierId?: number
  supplierName?: string
  amount: number
  taxAmount: number
  totalAmount: number
  status: 'draft' | 'issued' | 'received' | 'paid' | 'cancelled'
  issueDate: string
  dueDate?: string
  paidDate?: string
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Expense {
  id: number
  expenseNo: string
  category: string
  amount: number
  description?: string
  applicantId: number
  applicantName: string
  department?: string
  status: 'pending' | 'approved' | 'rejected' | 'paid'
  approveBy?: number
  approveByName?: string
  approveTime?: string
  paidTime?: string
  attachments?: string[]
  createTime: string
  updateTime?: string
}

export interface CostRecord {
  id: number
  category: string
  subCategory?: string
  amount: number
  description?: string
  occurredDate: string
  relatedType?: 'order' | 'purchase' | 'service' | 'other'
  relatedId?: number
  createTime: string
}

export interface InventoryStats {
  totalSkuCount: number
  totalInventoryValue: number
  warningCount: number
  todayInCount: number
  todayOutCount: number
  trendData: {
    date: string
    inCount: number
    outCount: number
  }[]
  warningProducts: WarningProduct[]
}

export interface WarningProduct {
  id: number
  name: string
  currentStock: number
  warningThreshold: number
  warehouse: string
  warningType: 'low_stock' | 'near_expiry'
}

export interface InventoryProduct {
  id: number
  sku: string
  name: string
  category: string
  unit: string
  currentStock: number
  availableStock: number
  lockedStock: number
  warningThreshold: number
  costPrice: number
  salePrice: number
  warehouseId?: number
  warehouseName?: string
  location?: string
  status: 'normal' | 'warning' | 'out_of_stock'
  lastInTime?: string
  lastOutTime?: string
  createTime: string
  updateTime: string
}

export interface InRecord {
  id: number
  inNo: string
  type: 'purchase' | 'return' | 'transfer' | 'other'
  warehouseId?: number
  warehouseName: string
  supplierId?: number
  supplierName?: string
  customerName?: string
  totalQuantity: number
  totalAmount: number
  operatorId?: number
  operatorName: string
  status: 'pending' | 'completed' | 'cancelled'
  remark?: string
  items: InRecordItem[]
  createTime: string
  updateTime?: string
}

export interface InRecordItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  unitPrice: number
  amount: number
  batchNo?: string
  productionDate?: string
  expiryDate?: string
}

export interface OutRecord {
  id: number
  outNo: string
  type: 'sales' | 'transfer' | 'damage' | 'other'
  warehouseId?: number
  warehouseName: string
  customerId?: number
  customerName?: string
  totalQuantity: number
  totalAmount: number
  operatorId?: number
  operatorName: string
  status: 'pending' | 'completed' | 'cancelled'
  remark?: string
  items: OutRecordItem[]
  createTime: string
  updateTime?: string
}

export interface OutRecordItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  unitPrice: number
  amount: number
  batchNo?: string
}

export interface InventoryCheck {
  id: number
  checkNo: string
  warehouseId?: number
  warehouseName: string
  checkDate: string
  status: 'pending' | 'checking' | 'completed' | 'cancelled'
  totalItems: number
  diffItems: number
  operatorId?: number
  operatorName: string
  remark?: string
  createTime: string
  updateTime?: string
}

export interface TransferRecord {
  id: number
  transferNo: string
  fromWarehouseId?: number
  fromWarehouseName: string
  toWarehouseId?: number
  toWarehouseName: string
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled'
  totalQuantity: number
  operatorId?: number
  operatorName: string
  remark?: string
  items: TransferItem[]
  createTime: string
  updateTime?: string
}

export interface TransferItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
}

export interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId?: number
  supplierName: string
  warehouseId?: number
  warehouseName: string
  totalQuantity: number
  totalAmount: number
  status: 'draft' | 'pending' | 'approved' | 'received' | 'cancelled'
  orderDate: string
  expectedDate?: string
  receivedDate?: string
  remark?: string
  items: PurchaseOrderItem[]
  createTime: string
  updateTime?: string
}

export interface PurchaseOrderItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  unitPrice: number
  amount: number
  receivedQuantity: number
}

export interface Supplier {
  id: number
  name: string
  contact?: string
  phone?: string
  email?: string
  address?: string
  bankName?: string
  bankAccount?: string
  status: 'active' | 'inactive'
  remark?: string
  createTime: string
  updateTime?: string
}

export interface PurchasePlan {
  id: number
  planNo: string
  name: string
  startDate: string
  endDate: string
  status: 'draft' | 'active' | 'completed' | 'cancelled'
  totalBudget: number
  usedBudget: number
  remark?: string
  items: PurchasePlanItem[]
  createTime: string
  updateTime?: string
}

export interface PurchasePlanItem {
  id: number
  productId: number
  productName: string
  sku: string
  plannedQuantity: number
  purchasedQuantity: number
  estimatedPrice: number
}

export interface SalesStats {
  todaySales: number
  todayOrders: number
  monthSales: number
  monthOrders: number
  yearSales: number
  yearOrders: number
  avgOrderValue: number
  salesGrowth: number
}

export interface SalesAnalysis {
  date: string
  sales: number
  orders: number
  customers: number
  avgOrderValue: number
}

export interface SalesRanking {
  rank: number
  productId: number
  productName: string
  category: string
  salesQuantity: number
  salesAmount: number
  orderCount: number
}

export interface Warehouse {
  id: number
  name: string
  code: string
  type: 'main' | 'branch' | 'temp'
  address?: string
  managerId?: number
  managerName?: string
  phone?: string
  area?: number
  status: 'active' | 'inactive'
  remark?: string
  createTime: string
  updateTime: string
}

export interface WarehouseLocation {
  id: number
  warehouseId: number
  warehouseName: string
  zone: string
  shelf: string
  layer: string
  position: string
  code: string
  status: 'empty' | 'partial' | 'full'
  productId?: number
  productName?: string
  quantity?: number
  createTime: string
}

export interface Shelf {
  id: number
  warehouseId: number
  warehouseName: string
  code: string
  name: string
  zone: string
  layers: number
  positionsPerLayer: number
  status: 'active' | 'inactive'
  remark?: string
  createTime: string
}

export interface ColdChainRecord {
  id: number
  warehouseId?: number
  warehouseName: string
  locationId?: number
  locationCode?: string
  temperature: number
  humidity?: number
  recordTime: string
  operatorId?: number
  operatorName: string
  status: 'normal' | 'warning' | 'abnormal'
  remark?: string
  createTime?: string
}

export interface WarehouseStaff {
  id: number
  userId: number
  userName: string
  warehouseId: number
  warehouseName: string
  role: 'manager' | 'operator' | 'checker'
  status: 'active' | 'inactive'
  createTime: string
}

export interface FinanceListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface InventoryListParams {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  warehouseId?: number
  status?: string
}

export interface PurchaseListParams {
  page?: number
  pageSize?: number
  keyword?: string
  supplierId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface SalesListParams {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  startDate?: string
  endDate?: string
}

export const getFinanceOverview = () => {
  return api.get<FinanceOverview>('/api/erp/finance/overview')
}

export const getPendingMatters = () => {
  return api.get<PendingMatter[]>('/api/erp/finance/pending')
}

export const getRevenueTrends = (params?: { startDate?: string; endDate?: string }) => {
  return api.get<RevenueTrend[]>('/api/erp/finance/revenue-trends', { params })
}

export const getCostStructure = () => {
  return api.get<CostStructure[]>('/api/erp/finance/cost-structure')
}

export const getInvoices = (params?: FinanceListParams) => {
  return api.get<{
    total: number
    data: Invoice[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/finance/invoices', { params })
}

export const getInvoiceDetail = (id: number) => {
  return api.get<Invoice>(`/api/erp/finance/invoices/${id}`)
}

export const createInvoice = (data: Partial<Invoice>) => {
  return api.post<Invoice>('/api/erp/finance/invoices', data)
}

export const updateInvoice = (id: number, data: Partial<Invoice>) => {
  return api.put<Invoice>(`/api/erp/finance/invoices/${id}`, data)
}

export const getExpenses = (params?: FinanceListParams) => {
  return api.get<{
    total: number
    data: Expense[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/finance/expenses', { params })
}

export const getExpenseDetail = (id: number) => {
  return api.get<Expense>(`/api/erp/finance/expenses/${id}`)
}

export const createExpense = (data: Partial<Expense>) => {
  return api.post<Expense>('/api/erp/finance/expenses', data)
}

export const approveExpense = (id: number, approved: boolean, remark?: string) => {
  return api.post(`/api/erp/finance/expenses/${id}/approve`, { approved, remark })
}

export const getCostRecords = (params?: FinanceListParams) => {
  return api.get<{
    total: number
    data: CostRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/finance/costs', { params })
}

export const createCostRecord = (data: Partial<CostRecord>) => {
  return api.post<CostRecord>('/api/erp/finance/costs', data)
}

export const getInventoryStats = () => {
  return api.get<InventoryStats>('/api/erp/inventory/stats')
}

export const getInventoryProducts = (params?: InventoryListParams) => {
  return api.get<{
    total: number
    data: InventoryProduct[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/inventory/products', { params })
}

export const getInventoryProductDetail = (id: number) => {
  return api.get<InventoryProduct>(`/api/erp/inventory/products/${id}`)
}

export const getInRecords = (params?: InventoryListParams) => {
  return api.get<{
    total: number
    data: InRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/inventory/in-records', { params })
}

export const getInRecordDetail = (id: number) => {
  return api.get<InRecord>(`/api/erp/inventory/in-records/${id}`)
}

export const createInRecord = (data: Partial<InRecord>) => {
  return api.post<InRecord>('/api/erp/inventory/in-records', data)
}

export const getOutRecords = (params?: InventoryListParams) => {
  return api.get<{
    total: number
    data: OutRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/inventory/out-records', { params })
}

export const getOutRecordDetail = (id: number) => {
  return api.get<OutRecord>(`/api/erp/inventory/out-records/${id}`)
}

export const createOutRecord = (data: Partial<OutRecord>) => {
  return api.post<OutRecord>('/api/erp/inventory/out-records', data)
}

export const getInventoryChecks = (params?: InventoryListParams) => {
  return api.get<{
    total: number
    data: InventoryCheck[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/inventory/checks', { params })
}

export const getInventoryCheckDetail = (id: number) => {
  return api.get<InventoryCheck>(`/api/erp/inventory/checks/${id}`)
}

export const createInventoryCheck = (data: Partial<InventoryCheck>) => {
  return api.post<InventoryCheck>('/api/erp/inventory/checks', data)
}

export const completeInventoryCheck = (id: number, items: { productId: number; actualQuantity: number }[]) => {
  return api.post(`/api/erp/inventory/checks/${id}/complete`, { items })
}

export const getTransferRecords = (params?: InventoryListParams) => {
  return api.get<{
    total: number
    data: TransferRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/inventory/transfers', { params })
}

export const getTransferRecordDetail = (id: number) => {
  return api.get<TransferRecord>(`/api/erp/inventory/transfers/${id}`)
}

export const createTransferRecord = (data: Partial<TransferRecord>) => {
  return api.post<TransferRecord>('/api/erp/inventory/transfers', data)
}

export const getWarningProducts = (params?: InventoryListParams) => {
  return api.get<{
    total: number
    data: WarningProduct[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/inventory/warnings', { params })
}

export const getPurchaseOrders = (params?: PurchaseListParams) => {
  return api.get<{
    total: number
    data: PurchaseOrder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/purchase/orders', { params })
}

export const getPurchaseOrderDetail = (id: number) => {
  return api.get<PurchaseOrder>(`/api/erp/purchase/orders/${id}`)
}

export const createPurchaseOrder = (data: Partial<PurchaseOrder>) => {
  return api.post<PurchaseOrder>('/api/erp/purchase/orders', data)
}

export const updatePurchaseOrder = (id: number, data: Partial<PurchaseOrder>) => {
  return api.put<PurchaseOrder>(`/api/erp/purchase/orders/${id}`, data)
}

export const approvePurchaseOrder = (id: number) => {
  return api.post(`/api/erp/purchase/orders/${id}/approve`)
}

export const receivePurchaseOrder = (id: number, items: { itemId: number; receivedQuantity: number }[]) => {
  return api.post(`/api/erp/purchase/orders/${id}/receive`, { items })
}

export const getSuppliers = (params?: { keyword?: string; status?: string }) => {
  return api.get<{
    total: number
    data: Supplier[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/purchase/suppliers', { params })
}

export const getSupplierDetail = (id: number) => {
  return api.get<Supplier>(`/api/erp/purchase/suppliers/${id}`)
}

export const createSupplier = (data: Partial<Supplier>) => {
  return api.post<Supplier>('/api/erp/purchase/suppliers', data)
}

export const updateSupplier = (id: number, data: Partial<Supplier>) => {
  return api.put<Supplier>(`/api/erp/purchase/suppliers/${id}`, data)
}

export const getPurchasePlans = (params?: PurchaseListParams) => {
  return api.get<{
    total: number
    data: PurchasePlan[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/purchase/plans', { params })
}

export const getPurchasePlanDetail = (id: number) => {
  return api.get<PurchasePlan>(`/api/erp/purchase/plans/${id}`)
}

export const createPurchasePlan = (data: Partial<PurchasePlan>) => {
  return api.post<PurchasePlan>('/api/erp/purchase/plans', data)
}

export const updatePurchasePlan = (id: number, data: Partial<PurchasePlan>) => {
  return api.put<PurchasePlan>(`/api/erp/purchase/plans/${id}`, data)
}

export const getSalesStats = () => {
  return api.get<SalesStats>('/api/erp/sales/stats')
}

export const getSalesAnalysis = (params?: { startDate?: string; endDate?: string; type?: 'day' | 'week' | 'month' }) => {
  return api.get<SalesAnalysis[]>('/api/erp/sales/analysis', { params })
}

export const getSalesRanking = (params?: { type?: 'quantity' | 'amount'; limit?: number; startDate?: string; endDate?: string }) => {
  return api.get<SalesRanking[]>('/api/erp/sales/ranking', { params })
}

export const getWarehouses = (params?: { keyword?: string; status?: string }) => {
  return api.get<{
    total: number
    data: Warehouse[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/warehouse/list', { params })
}

export const getWarehouseDetail = (id: number) => {
  return api.get<Warehouse>(`/api/erp/warehouse/${id}`)
}

export const createWarehouse = (data: Partial<Warehouse>) => {
  return api.post<Warehouse>('/api/erp/warehouse', data)
}

export const updateWarehouse = (id: number, data: Partial<Warehouse>) => {
  return api.put<Warehouse>(`/api/erp/warehouse/${id}`, data)
}

export const getWarehouseLocations = (params?: { warehouseId?: number; status?: string }) => {
  return api.get<{
    total: number
    data: WarehouseLocation[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/warehouse/locations', { params })
}

export const getShelves = (params?: { warehouseId?: number }) => {
  return api.get<{
    total: number
    data: Shelf[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/warehouse/shelves', { params })
}

export const createShelf = (data: Partial<Shelf>) => {
  return api.post<Shelf>('/api/erp/warehouse/shelves', data)
}

export const getColdChainRecords = (params?: { warehouseId?: number; startDate?: string; endDate?: string }) => {
  return api.get<{
    total: number
    data: ColdChainRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/warehouse/cold-chain', { params })
}

export const createColdChainRecord = (data: Partial<ColdChainRecord>) => {
  return api.post<ColdChainRecord>('/api/erp/warehouse/cold-chain', data)
}

export const getWarehouseStaff = (params?: { warehouseId?: number }) => {
  return api.get<{
    total: number
    data: WarehouseStaff[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/erp/warehouse/staff', { params })
}

export const assignWarehouseStaff = (data: Partial<WarehouseStaff>) => {
  return api.post<WarehouseStaff>('/api/erp/warehouse/staff', data)
}

export const removeWarehouseStaff = (id: number) => {
  return api.delete(`/api/erp/warehouse/staff/${id}`)
}
