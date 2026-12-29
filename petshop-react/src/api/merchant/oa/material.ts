import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 资料分类
 */
export type MaterialCategoryType = 'document' | 'image' | 'video' | 'audio' | 'archive' | 'other'

/**
 * 资料权限
 */
export type MaterialPermission = 'public' | 'internal' | 'private' | 'department'

/**
 * 资料分类
 */
export interface MaterialCategory {
  id: number
  name: string
  code: string
  parentId?: number
  parentName?: string
  children?: MaterialCategory[]
  level: number
  sort: number
  icon?: string
  description?: string
  materialCount: number
  createdAt: string
  updatedAt: string
}

/**
 * 资料信息
 */
export interface Material {
  id: number
  categoryId: number
  categoryName: string
  title: string
  description?: string
  type: MaterialCategoryType
  typeName: string
  fileName: string
  fileSize: number
  fileUrl: string
  fileType: string
  thumbnailUrl?: string
  permission: MaterialPermission
  permissionName: string
  visibleDepartments?: number[]
  visibleDepartmentNames?: string[]
  uploaderId: number
  uploaderName: string
  uploaderDepartment?: string
  downloadCount: number
  viewCount: number
  favoriteCount: number
  tags?: string[]
  version: string
  status: 'active' | 'archived' | 'disabled'
  createdAt: string
  updatedAt: string
  expiryDate?: string
}

/**
 * 资料下载记录
 */
export interface MaterialDownloadRecord {
  id: number
  materialId: number
  materialTitle: string
  downloaderId: number
  downloaderName: string
  downloaderDepartment?: string
  downloadAt: string
  downloadType: 'download' | 'preview' | 'print'
}

/**
 * 资料收藏记录
 */
export interface MaterialFavorite {
  id: number
  materialId: number
  materialTitle: string
  materialType: string
  materialThumbnail?: string
  favoritedAt: string
}

/**
 * 资料版本
 */
export interface MaterialVersion {
  id: number
  materialId: number
  version: string
  fileName: string
  fileSize: number
  fileUrl: string
  uploaderId: number
  uploaderName: string
  changeLog?: string
  uploadedAt: string
}

// ==================== 查询参数类型 ====================

export interface CategoryQuery {
  keyword?: string
  parentId?: number
}

export interface MaterialQuery {
  page?: number
  pageSize?: number
  categoryId?: number
  type?: string
  permission?: string
  uploaderId?: number
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface DownloadRecordQuery {
  page?: number
  pageSize?: number
  materialId?: number
  downloaderId?: number
  downloadType?: string
  startDate?: string
  endDate?: string
}

export interface FavoriteQuery {
  page?: number
  pageSize?: number
  type?: string
  keyword?: string
}

export interface MaterialListParams {
  page?: number
  pageSize?: number
  categoryId?: number
  type?: string
  permission?: string
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface MaterialCreateData {
  categoryId: number
  title: string
  description?: string
  type: string
  permission: string
  visibleDepartments?: number[]
  tags?: string[]
  file?: File
  fileUrl?: string
}

export interface MaterialUpdateData {
  categoryId?: number
  title?: string
  description?: string
  type?: string
  permission?: string
  visibleDepartments?: number[]
  tags?: string[]
  status?: 'active' | 'archived' | 'disabled'
}

export interface MaterialPermissionData {
  permission: string
  visibleDepartments?: number[]
}

// ==================== 响应类型 ====================

export interface CategoryTreeResponse {
  list: MaterialCategory[]
  total: number
}

export interface MaterialListResponse {
  total: number
  data: Material[]
  totalPages: number
  pageSize: number
  page: number
}

export interface DownloadRecordListResponse {
  total: number
  data: MaterialDownloadRecord[]
  totalPages: number
  pageSize: number
  page: number
}

export interface FavoriteListResponse {
  total: number
  data: MaterialFavorite[]
  totalPages: number
  pageSize: number
  page: number
}

export interface MaterialStats {
  totalMaterials: number
  totalSize: number
  totalDownloads: number
  totalViews: number
  totalFavorites: number
  typeDistribution: {
    type: string
    typeName: string
    count: number
    percentage: number
    totalSize: number
  }[]
  categoryStats: {
    categoryId: number
    categoryName: string
    materialCount: number
    downloadCount: number
    viewCount: number
  }[]
  uploaderStats: {
    uploaderId: number
    uploaderName: string
    materialCount: number
    totalDownloads: number
    totalViews: number
  }[]
}

// ==================== 资料分类 API ====================

/**
 * 获取资料分类树
 * @param params 查询参数
 * @returns 分类树
 */
export const getCategoryTree = (params?: CategoryQuery) => {
  return request.get<CategoryTreeResponse>('/api/merchant/oa/materials/categories', { params })
}

/**
 * 获取分类详情
 * @param id 分类 ID
 * @returns 分类详情
 */
export const getCategoryDetail = (id: number) => {
  return request.get<MaterialCategory>(`/api/merchant/oa/materials/categories/${id}`)
}

/**
 * 创建资料分类
 * @param data 分类信息
 * @returns 创建后的分类
 */
export const createCategory = (data: { name: string; code: string; parentId?: number; sort?: number; icon?: string; description?: string }) => {
  return request.post<MaterialCategory>('/api/merchant/oa/materials/categories', data)
}

/**
 * 更新资料分类
 * @param id 分类 ID
 * @param data 分类信息
 * @returns 更新后的分类
 */
export const updateCategory = (id: number, data: { name?: string; sort?: number; icon?: string; description?: string }) => {
  return request.put<MaterialCategory>(`/api/merchant/oa/materials/categories/${id}`, data)
}

/**
 * 删除资料分类
 * @param id 分类 ID
 * @returns 操作结果
 */
export const deleteCategory = (id: number) => {
  return request.delete(`/api/merchant/oa/materials/categories/${id}`)
}

// ==================== 资料管理 API ====================

/**
 * 上传资料
 * @param data 资料信息（包含文件）
 * @returns 创建后的资料
 */
export const uploadMaterial = (data: FormData) => {
  return request.post<Material>('/api/merchant/oa/materials/upload', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 获取资料列表
 * @param params 查询参数
 * @returns 资料列表和分页信息
 */
export const getMaterialList = (params?: MaterialListParams) => {
  return request.get<MaterialListResponse>('/api/merchant/oa/materials', { params })
}

/**
 * 获取资料详情
 * @param id 资料 ID
 * @returns 资料详情
 */
export const getMaterialDetail = (id: number) => {
  return request.get<Material>(`/api/merchant/oa/materials/${id}`)
}

/**
 * 更新资料
 * @param id 资料 ID
 * @param data 资料信息
 * @returns 更新后的资料
 */
export const updateMaterial = (id: number, data: MaterialUpdateData) => {
  return request.put<Material>(`/api/merchant/oa/materials/${id}`, data)
}

/**
 * 删除资料
 * @param id 资料 ID
 * @returns 操作结果
 */
export const deleteMaterial = (id: number) => {
  return request.delete(`/api/merchant/oa/materials/${id}`)
}

/**
 * 下载资料
 * @param id 资料 ID
 * @returns Blob 数据
 */
export const downloadMaterial = (id: number) => {
  return request.get(`/api/merchant/oa/materials/${id}/download`, {
    responseType: 'blob'
  })
}

/**
 * 预览资料
 * @param id 资料 ID
 * @returns Blob 数据或预览 URL
 */
export const previewMaterial = (id: number) => {
  return request.get(`/api/merchant/oa/materials/${id}/preview`, {
    responseType: 'blob'
  })
}

/**
 * 更新资料权限
 * @param id 资料 ID
 * @param data 权限信息
 * @returns 更新后的资料
 */
export const updateMaterialPermission = (id: number, data: MaterialPermissionData) => {
  return request.put<Material>(`/api/merchant/oa/materials/${id}/permission`, data)
}

/**
 * 获取我的资料列表
 * @param params 查询参数
 * @returns 资料列表
 */
export const getMyMaterials = (params?: MaterialListParams) => {
  return request.get<MaterialListResponse>('/api/merchant/oa/materials/my', { params })
}

/**
 * 获取我上传的资料列表
 * @param params 查询参数
 * @returns 资料列表
 */
export const getUploadedMaterials = (params?: MaterialListParams) => {
  return request.get<MaterialListResponse>('/api/merchant/oa/materials/uploaded', { params })
}

/**
 * 获取我的收藏列表
 * @param params 查询参数
 * @returns 收藏列表
 */
export const getMyFavorites = (params?: FavoriteQuery) => {
  return request.get<FavoriteListResponse>('/api/merchant/oa/materials/favorites', { params })
}

/**
 * 收藏资料
 * @param id 资料 ID
 * @returns 操作结果
 */
export const favoriteMaterial = (id: number) => {
  return request.post(`/api/merchant/oa/materials/${id}/favorite`)
}

/**
 * 取消收藏资料
 * @param id 资料 ID
 * @returns 操作结果
 */
export const unfavoriteMaterial = (id: number) => {
  return request.delete(`/api/merchant/oa/materials/${id}/favorite`)
}

/**
 * 增加资料浏览次数
 * @param id 资料 ID
 * @returns 操作结果
 */
export const viewMaterial = (id: number) => {
  return request.post(`/api/merchant/oa/materials/${id}/view`)
}

// ==================== 资料版本 API ====================

/**
 * 上传新版本
 * @param id 资料 ID
 * @param data 新版本文件
 * @returns 新版本信息
 */
export const uploadNewVersion = (id: number, data: FormData) => {
  return request.post<MaterialVersion>(`/api/merchant/oa/materials/${id}/versions`, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 获取版本历史
 * @param id 资料 ID
 * @returns 版本历史列表
 */
export const getMaterialVersions = (id: number) => {
  return request.get<MaterialVersion[]>(`/api/merchant/oa/materials/${id}/versions`)
}

/**
 * 切换版本
 * @param id 资料 ID
 * @param versionId 版本 ID
 * @returns 操作结果
 */
export const switchVersion = (id: number, versionId: number) => {
  return request.post(`/api/merchant/oa/materials/${id}/versions/${versionId}/switch`)
}

// ==================== 下载记录 API ====================

/**
 * 获取资料下载记录
 * @param id 资料 ID
 * @param params 查询参数
 * @returns 下载记录列表
 */
export const getDownloadRecords = (id: number, params?: DownloadRecordQuery) => {
  return request.get<DownloadRecordListResponse>(`/api/merchant/oa/materials/${id}/downloads`, { params })
}

/**
 * 获取我的下载记录
 * @param params 查询参数
 * @returns 下载记录列表
 */
export const getMyDownloadRecords = (params?: DownloadRecordQuery) => {
  return request.get<DownloadRecordListResponse>('/api/merchant/oa/materials/my-downloads', { params })
}

// ==================== 资料统计 API ====================

/**
 * 获取资料统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getMaterialStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<MaterialStats>('/api/merchant/oa/materials/stats', { params })
}

/**
 * 获取分类统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getCategoryStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<MaterialStats>('/api/merchant/oa/materials/stats/categories', { params })
}

/**
 * 获取上传者统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getUploaderStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<MaterialStats>('/api/merchant/oa/materials/stats/uploaders', { params })
}
