export const parseOperationPage = <T = any>(res: any): { list: T[]; total: number } => {
  if (Array.isArray(res)) return { list: res as T[], total: res.length }
  const list = res?.content ?? res?.records ?? res?.list ?? res?.data ?? []
  const safeList = Array.isArray(list) ? (list as T[]) : []
  const total = Number(res?.totalElements ?? res?.total ?? safeList.length ?? 0)
  return { list: safeList, total }
}

export const toBackendPage = (currentPage: number) => Math.max(0, currentPage - 1)

export const statusLabelMap: Record<string, string> = {
  active: '正常',
  inactive: '停用',
  resigned: '离职',
  normal: '正常',
  late: '迟到',
  early_leave: '早退',
  absent: '缺勤',
  pending: '待发放',
  paid: '已发放',
  draft: '草稿',
  submitted: '已提交',
  approved: '已审批',
}

export const getStatusLabel = (value?: string) => (value ? statusLabelMap[value] || value : '-')

export const getStatusVariant = (value?: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (!value) return 'secondary'
  if (['active', 'normal', 'paid', 'approved'].includes(value)) return 'default'
  if (['resigned', 'absent', 'early_leave'].includes(value)) return 'destructive'
  if (['late', 'inactive', 'pending'].includes(value)) return 'secondary'
  return 'outline'
}

export const departmentOptions = ['运营部', '客服部', '市场部', '技术部', '人力资源部', '财务部']
