import request from './request'

export interface UploadResult {
  url: string
  fileName: string
  originalName?: string
  size?: number
}

export const uploadFile = (file: File, path = 'images') => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<UploadResult>('/api/files/upload', formData, {
    params: { path },
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000
  })
}
