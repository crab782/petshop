import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Loader2, AlertCircle, Code, FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Alert, AlertDescription } from '@/components/ui/Alert'
import { getCategoryLogDetail, type CategoryLog } from '@/api/categoryLog'

const operationTypeMap: Record<string, string> = {
  CREATE: '创建',
  UPDATE: '修改',
  DELETE: '删除',
  QUERY: '查询',
  EXPORT: '导出',
  IMPORT: '导入',
  AUDIT: '审核',
  APPROVE: '通过',
  REJECT: '拒绝'
}

const operationModuleMap: Record<string, string> = {
  CATEGORY: '分类管理',
  SERVICE: '服务管理',
  PRODUCT: '商品管理',
  USER: '用户管理',
  MERCHANT: '商家管理',
  ORDER: '订单管理',
  APPOINTMENT: '预约管理',
  REVIEW: '评价管理',
  SYSTEM: '系统管理'
}

const statusMap: Record<string, { label: string; variant: 'success' | 'destructive' }> = {
  success: { label: '成功', variant: 'success' },
  failure: { label: '失败', variant: 'destructive' }
}

const formatJSON = (jsonString: string) => {
  try {
    if (!jsonString) return '无'
    const obj = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString
    return JSON.stringify(obj, null, 2)
  } catch {
    return jsonString || '无'
  }
}

const getOperationTypeVariant = (type: string): 'success' | 'destructive' | 'warning' => {
  if (type === 'DELETE') return 'destructive'
  if (type === 'CREATE') return 'success'
  return 'warning'
}

const getMethodClass = (method: string) => {
  if (method === 'GET') return 'bg-green-100 text-green-800'
  if (method === 'POST') return 'bg-blue-100 text-blue-800'
  if (method === 'PUT') return 'bg-yellow-100 text-yellow-800'
  return 'bg-red-100 text-red-800'
}

const CategoryLogDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const hasValidId = !!idParam
  const [loading, setLoading] = useState(false)
  const [logDetail, setLogDetail] = useState<CategoryLog | null>(null)

  useEffect(() => {
    if (!hasValidId) {
      toast.error('日志 ID 不能为空')
      setLogDetail(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    getCategoryLogDetail(idParam)
      .then((res: any) => {
        if (!active) return
        if (res?.code !== undefined && res.code !== 200) {
          toast.error(res.message || '加载日志详情失败')
          return
        }
        setLogDetail(res?.code === 200 ? res.data : res)
      })
      .catch((error: any) => {
        if (!active) return
        toast.error(error?.message || '加载日志详情失败')
        console.error('Error loading log detail:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [idParam, hasValidId])

  const handleBack = () => navigate({ pathname: '/admin/category-logs' })

  return (
    <div className="category-log-detail-container space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-xl font-bold">操作日志详情</h2>
        </div>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
          )}

          {logDetail && (
            <div className="p-6 space-y-6">
              <dl className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">日志 ID</dt>
                  <dd className="font-medium">{logDetail.id}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作人</dt>
                  <dd className="font-medium">{logDetail.operatorName}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作人 ID</dt>
                  <dd className="font-medium">{logDetail.operatorId}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作模块</dt>
                  <dd>
                    <Badge variant="outline">
                      {operationModuleMap[logDetail.operationModule] || logDetail.operationModule}
                    </Badge>
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作类型</dt>
                  <dd>
                    <Badge variant={getOperationTypeVariant(logDetail.operationType)}>
                      {operationTypeMap[logDetail.operationType] || logDetail.operationType}
                    </Badge>
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作状态</dt>
                  <dd>
                    <Badge variant={statusMap[logDetail.status]?.variant || 'secondary'}>
                      {statusMap[logDetail.status]?.label || logDetail.status}
                    </Badge>
                  </dd>
                </div>
                <div className="col-span-2 space-y-1">
                  <dt className="text-sm text-muted-foreground">请求 URL</dt>
                  <dd className="flex items-center gap-2">
                    <Badge variant="outline" className={getMethodClass(logDetail.requestMethod)}>
                      {logDetail.requestMethod}
                    </Badge>
                    <span className="font-mono text-sm">{logDetail.requestUrl}</span>
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">IP 地址</dt>
                  <dd className="font-mono text-sm">{logDetail.ipAddress}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">地理位置</dt>
                  <dd>{logDetail.location || '未知'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">执行耗时</dt>
                  <dd>{logDetail.executionTime} ms</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">响应状态</dt>
                  <dd>
                    <Badge variant={logDetail.responseStatus === 200 ? 'success' : 'destructive'}>
                      {logDetail.responseStatus}
                    </Badge>
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">操作时间</dt>
                  <dd>{logDetail.createdAt}</dd>
                </div>
                <div className="col-span-2 space-y-1">
                  <dt className="text-sm text-muted-foreground">操作描述</dt>
                  <dd>{logDetail.operationDescription || '无'}</dd>
                </div>
              </dl>

              <div className="border-t pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <Code className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-semibold">请求参数</h3>
                </div>
                <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[300px] overflow-y-auto">
                  {formatJSON(logDetail.requestParams)}
                </pre>
              </div>

              {logDetail.errorMessage && (
                <div className="border-t pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <h3 className="text-base font-semibold text-red-500">错误信息</h3>
                  </div>
                  <Alert variant="destructive">
                    <AlertDescription>{logDetail.errorMessage}</AlertDescription>
                  </Alert>
                </div>
              )}

              {logDetail.operationDetail && (
                <div className="border-t pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="text-base font-semibold">操作详情</h3>
                  </div>
                  <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
                    {logDetail.operationDetail}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CategoryLogDetail
