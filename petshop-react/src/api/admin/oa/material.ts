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
  }[]
  recentTrends: {
    date: string
    uploadCount: number
    downloadCount: number
    viewCount: number
  }[]
}

// ==================== 分类管理 API ====================

/**
 * 获取分类树
 * @returns 分类树结构
 */
export const getCategoryTree = () => {
  return request.get<CategoryTreeResponse>('/api/admin/oa/materials/categories/tree')
}

/**
 * 获取分类列表
 * @param params 查询参数
 * @returns 分类列表
 */
export const getCategoryList = (params?: CategoryQuery) => {
  return request.get<MaterialCategory[]>('/api/admin/oa/materials/categories', { params })
}

/**
 * 获取分类详情
 * @param id 分类 ID
 * @returns 分类详情
 */
export const getCategoryDetail = (id: number) => {
  return request.get<MaterialCategory>(`/api/admin/oa/materials/categories/${id}`)
}

/**
 * 创建分类
 * @param data 分类信息
 * @returns 创建后的分类
 */
export const createCategory = (data: {
  name: string
  code: string
  parentId?: number
  icon?: string
  description?: string
  sort?: number
}) => {
  return request.post<MaterialCategory>('/api/admin/oa/materials/categories', data)
}

/**
 * 更新分类
 * @param id 分类 ID
 * @param data 分类信息
 * @returns 更新后的分类
 */
export const updateCategory = (id: number, data: Partial<MaterialCategory>) => {
  return request.put<MaterialCategory>(`/api/admin/oa/materials/categories/${id}`, data)
}

/**
 * 删除分类
 * @param id 分类 ID
 */
export const deleteCategory = (id: number) => {
  return request.delete(`/api/admin/oa/materials/categories/${id}`)
}

/**
 * 更新分类排序
 * @param id 分类 ID
 * @param sort 排序值
 */
export const updateCategorySort = (id: number, sort: number) => {
  return request.put(`/api/admin/oa/materials/categories/${id}/sort`, { sort })
}

/**
 * 移动分类
 * @param id 分类 ID
 * @param parentId 父分类 ID
 */
export const moveCategory = (id: number, parentId?: number) => {
  return request.put(`/api/admin/oa/materials/categories/${id}/move`, { parentId })
}

// ==================== 资料管理 API ====================

/**
 * 获取资料列表
 * @param params 查询参数
 * @returns 资料列表和分页信息
 */
export const getMaterialList = (params?: MaterialQuery) => {
  return request.get<MaterialListResponse>('/api/admin/oa/materials', { params })
}

/**
 * 获取资料详情
 * @param id 资料 ID
 * @returns 资料详情
 */
export const getMaterialDetail = (id: number) => {
  return request.get<Material>(`/api/admin/oa/materials/${id}`)
}

/**
 * 上传资料
 * @param data 表单数据
 * @returns 上传后的资料
 */
export const uploadMaterial = (data: FormData) => {
  return request.post<Material>('/api/admin/oa/materials/upload', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 300000 // 5 分钟超时
  })
}

/**
 * 更新资料
 * @param id 资料 ID
 * @param data 资料信息
 * @returns 更新后的资料
 */
export const updateMaterial = (id: number, data: Partial<Material>) => {
  return request.put<Material>(`/api/admin/oa/materials/${id}`, data)
}

/**
 * 删除资料
 * @param id 资料 ID
 */
export const deleteMaterial = (id: number) => {
  return request.delete(`/api/admin/oa/materials/${id}`)
}

/**
 * 下载资料
 * @param id 资料 ID
 * @param preview 是否预览
 */
export const downloadMaterial = (id: number, preview?: boolean) => {
  return request.get(`/api/admin/oa/materials/${id}/download`, {
    params: { preview },
    responseType: 'blob'
  })
}

/**
 * 预览资料
 * @param id 资料 ID
 * @returns 预览 URL
 */
export const previewMaterial = (id: number) => {
  return request.get<{ url: string }>(`/api/admin/oa/materials/${id}/preview`)
}

/**
 * 更新资料权限
 * @param id 资料 ID
 * @param permission 权限
 * @param visibleDepartments 可见部门
 */
export const updateMaterialPermission = (id: number, permission: MaterialPermission, visibleDepartments?: number[]) => {
  return request.put<Material>(`/api/admin/oa/materials/${id}/permission`, { permission, visibleDepartments })
}

/**
 * 归档资料
 * @param id 资料 ID
 */
export const archiveMaterial = (id: number) => {
  return request.post(`/api/admin/oa/materials/${id}/archive`)
}

/**
 * 恢复资料
 * @param id 资料 ID
 */
export const restoreMaterial = (id: number) => {
  return request.post(`/api/admin/oa/materials/${id}/restore`)
}

/**
 * 禁用资料
 * @param id 资料 ID
 * @param reason 禁用原因
 */
export const disableMaterial = (id: number, reason: string) => {
  return request.post(`/api/admin/oa/materials/${id}/disable`, { reason })
}

// ==================== 资料版本管理 API ====================

/**
 * 获取资料版本历史
 * @param materialId 资料 ID
 * @returns 版本列表
 */
export const getMaterialVersions = (materialId: number) => {
  return request.get<MaterialVersion[]>(`/api/admin/oa/materials/${materialId}/versions`)
}

/**
 * 上传新版本
 * @param materialId 资料 ID
 * @param data 表单数据
 * @returns 新版本资料
 */
export const uploadNewVersion = (materialId: number, data: FormData) => {
  return request.post<Material>(`/api/admin/oa/materials/${materialId}/versions`, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 300000
  })
}

/**
 * 恢复历史版本
 * @param materialId 资料 ID
 * @param versionId 版本 ID
 */
export const restoreMaterialVersion = (materialId: number, versionId: number) => {
  return request.post(`/api/admin/oa/materials/${materialId}/versions/${versionId}/restore`)
}

// ==================== 资料收藏 API ====================

/**
 * 收藏资料
 * @param materialId 资料 ID
 */
export const favoriteMaterial = (materialId: number) => {
  return request.post(`/api/admin/oa/materials/${materialId}/favorite`)
}

/**
 * 取消收藏
 * @param materialId 资料 ID
 */
export const unfavoriteMaterial = (materialId: number) => {
  return request.delete(`/api/admin/oa/materials/${materialId}/favorite`)
}

/**
 * 获取我的收藏列表
 * @param params 查询参数
 * @returns 收藏列表
 */
export const getMyFavorites = (params?: FavoriteQuery) => {
  return request.get<FavoriteListResponse>('/api/admin/oa/materials/favorites', { params })
}

// ==================== 下载记录 API ====================

/**
 * 获取资料下载记录
 * @param materialId 资料 ID
 * @param params 查询参数
 * @returns 下载记录列表
 */
export const getDownloadRecords = (materialId: number, params?: DownloadRecordQuery) => {
  return request.get<DownloadRecordListResponse>(`/api/admin/oa/materials/${materialId}/downloads`, { params })
}

/**
 * 获取我的下载记录
 * @param params 查询参数
 * @returns 下载记录列表
 */
export const getMyDownloads = (params?: DownloadRecordQuery) => {
  return request.get<DownloadRecordListResponse>('/api/admin/oa/materials/my-downloads', { params })
}

// ==================== 资料统计 API ====================

/**
 * 获取资料统计
 * @returns 资料统计数据
 */
export const getMaterialStats = () => {
  return request.get<MaterialStats>('/api/admin/oa/materials/stats')
}

/**
 * 获取分类资料统计
 * @param categoryId 分类 ID
 * @returns 统计数据
 */
export const getCategoryStats = (categoryId: number) => {
  return request.get<MaterialStats>(`/api/admin/oa/materials/stats/category/${categoryId}`)
}

/**
 * 批量删除资料
 * @param ids 资料 ID 列表
 */
export const batchDeleteMaterials = (ids: number[]) => {
  return request.post('/api/admin/oa/materials/batch-delete', { ids })
}

/**
 * 批量归档资料
 * @param ids 资料 ID 列表
 */
export const batchArchiveMaterials = (ids: number[]) => {
  return request.post('/api/admin/oa/materials/batch-archive', { ids })
}

/**
 * 批量移动资料
 * @param materialIds 资料 ID 列表
 * @param categoryId 目标分类 ID
 */
export const batchMoveMaterials = (materialIds: number[], categoryId: number) => {
  return request.post('/api/admin/oa/materials/batch-move', { materialIds, categoryId })
}
