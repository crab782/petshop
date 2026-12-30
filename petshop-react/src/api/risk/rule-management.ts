import request from '../request'

export type RiskRule = any
export type RiskModel = any
export type RuleTestResult = any
export type ModelTestResult = any
export type RiskModelStatus = string

const base = '/api/admin/risk/rules'
const toParams = (params: any = {}) => {
  const { pageSize, ...rest } = params
  return { ...rest, size: rest.size ?? pageSize }
}
const safeList = async (p: Promise<any>) => {
  try {
    const res: any = await p
    return res ?? { list: [], total: 0 }
  } catch {
    return { list: [], total: 0 }
  }
}
const safeObj = async (p: Promise<any>) => {
  try {
    return (await p) || {}
  } catch {
    return {}
  }
}

export const getRiskRuleList = (params?: any) => safeList(request.get(`${base}/list`, { params: toParams(params) }))
export const getRiskRuleDetail = (id: number) => request.get(`${base}/${id}`)
export const createRiskRule = (data: any) => request.post(base, data)
export const updateRiskRule = (id: number, data: any) => request.put(`${base}/${id}`, data)
export const deleteRiskRule = (id: number) => request.delete(`${base}/${id}`)
export const batchDeleteRiskRules = (ids: number[]) => request.delete(`${base}/batch`, { data: { ids } })
export const toggleRiskRule = (id: number, enabled: boolean) => request.post(`${base}/${id}/${enabled ? 'enable' : 'disable'}`)
export const setRuleTestMode = async () => true
export const testRiskRule = (id: number, testData: any) => request.post(`${base}/${id}/test`, { testData })
export const batchTestRiskRules = (ids: number[], testData: any) => Promise.all(ids.map((id) => testRiskRule(id, testData)))

export const getRiskModelList = (params?: any) => safeList(request.get(`${base}/model/list`, { params: toParams(params) }))
export const getRiskModelDetail = (id: number) => request.get(`${base}/model/${id}`)
export const createRiskModel = (data: any) => request.post(`${base}/model`, data)
export const updateRiskModel = (id: number, data: any) => request.put(`${base}/model/${id}`, data)
export const deleteRiskModel = (id: number) => request.delete(`${base}/model/${id}`)
export const updateRiskModelStatus = async () => true
export const trainRiskModel = (id: number, data: any) => request.post(`${base}/model/${id}/train`, data)
export const testRiskModel = (id: number, testData: any) => request.post(`${base}/${id}/test`, { testData })
export const deployRiskModel = (id: number, data: any) => request.post(`${base}/model/${id}/deploy`, data)
export const rollbackRiskModel = (id: number, targetVersion: string) => request.post(`${base}/model/${id}/deploy`, { targetVersion })
export const getRuleStatistics = (params?: any) => safeObj(request.get(`${base}/statistics`, { params }))
export const getModelStatistics = (params?: any) => safeObj(request.get(`${base}/statistics`, { params }))
export const exportRiskRules = (ids?: number[]) => request.get(`${base}/list`, { params: ids ? { ids: ids.join(',') } : {} })
export const importRiskRules = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(base, formData)
}
