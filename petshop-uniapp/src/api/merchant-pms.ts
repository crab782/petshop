import request from '@/utils/request'

/**
 * 服务记录接口
 */
export interface ServiceRecord {
  id: number
  recordNo: string
  merchantId: number
  userId: number
  userName: string
  userPhone?: string
  userAvatar?: string
  petId: number
  petName: string
  petSpecies?: string
  petBreed?: string
  serviceId: number
  serviceName: string
  servicePrice: number
  technicianId: number
  technicianName: string
  technicianAvatar?: string
  appointmentId?: number
  status: string
  statusName: string
  startTime: string
  endTime?: string
  duration?: number
  remark?: string
  serviceFeedback?: string
  rating?: number
  createdAt: string
}

/**
 * 服务记录列表参数接口
 */
export interface ServiceRecordListParams {
  page: number
  size: number
  keyword?: string
  status?: string
  technicianId?: number
  startDate?: string
  endDate?: string
}

/**
 * 服务记录列表响应接口
 */
export interface ServiceRecordListResponse {
  list: ServiceRecord[]
  total: number
}

/**
 * 创建服务记录参数接口
 */
export interface CreateServiceRecordParams {
  userId: number
  petId: number
  serviceId: number
  technicianId: number
  appointmentId?: number
  startTime: string
  remark?: string
}

/**
 * 更新服务记录参数接口
 */
export interface UpdateServiceRecordParams {
  status?: string
  endTime?: string
  remark?: string
  serviceFeedback?: string
  rating?: number
}

/**
 * 技师信息接口
 */
export interface Technician {
  id: number
  merchantId: number
  userId: number
  name: string
  avatar?: string
  phone?: string
  employeeNo: string
  technicianType: string
  typeName: string
  level: string
  levelName: string
  specialization: string[]
  workStatus: string
  statusName: string
  avgRating: number
  totalServices: number
  totalRevenue: number
  hireDate: string
}

/**
 * 技师列表参数接口
 */
export interface TechnicianListParams {
  page: number
  size: number
  keyword?: string
  technicianType?: string
  level?: string
  workStatus?: string
}

/**
 * 技师列表响应接口
 */
export interface TechnicianListResponse {
  list: Technician[]
  total: number
}

/**
 * 获取服务记录列表
 * @param params 查询参数
 * @returns 服务记录列表数据
 */
export const getServiceRecordList = (params: ServiceRecordListParams) => {
  return request<ServiceRecordListResponse>({
    url: '/api/merchant/pms/service-records',
    method: 'GET',
    data: params
  })
}

/**
 * 获取服务记录详情
 * @param id 服务记录 ID
 * @returns 服务记录详情数据
 */
export const getServiceRecordDetail = (id: number) => {
  return request<ServiceRecord>({
    url: `/api/merchant/pms/service-records/${id}`,
    method: 'GET'
  })
}

/**
 * 创建服务记录
 * @param data 创建参数
 * @returns 操作结果
 */
export const createServiceRecord = (data: CreateServiceRecordParams) => {
  return request({
    url: '/api/merchant/pms/service-records',
    method: 'POST',
    data
  })
}

/**
 * 更新服务记录
 * @param id 服务记录 ID
 * @param data 更新参数
 * @returns 操作结果
 */
export const updateServiceRecord = (id: number, data: UpdateServiceRecordParams) => {
  return request({
    url: `/api/merchant/pms/service-records/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 获取技师列表
 * @param params 查询参数
 * @returns 技师列表数据
 */
export const getTechnicianList = (params: TechnicianListParams) => {
  return request<TechnicianListResponse>({
    url: '/api/merchant/pms/technicians',
    method: 'GET',
    data: params
  })
}

/**
 * 获取技师详情
 * @param id 技师 ID
 * @returns 技师详情数据
 */
export const getTechnicianDetail = (id: number) => {
  return request<Technician>({
    url: `/api/merchant/pms/technicians/${id}`,
    method: 'GET'
  })
}
