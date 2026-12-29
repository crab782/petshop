// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-logs/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getCategoryLogDetail } from '@/api/categoryLog'
import { getRoute, getRouter } from '@/migration/compat/router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Loader2, AlertCircle, Database, Code, FileText } from '@/migration/compat/icons'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
interface CategoryLog {
  id: number
  operatorName: string
  operatorId: number
  operationType: string
  operationModule: string
  operationDescription: string
  operationDetail: string
  ipAddress: string
  requestUrl: string
  requestMethod: string
  requestParams: string
  responseStatus: number
  executionTime: number
  status: string
  errorMessage: string
  createdAt: string
  location?: string
}

const route = getRoute()
const router = getRouter()
const loading = ref(false)
const logDetail = ref<CategoryLog | null>(null)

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

const statusMap: Record<string, { label: string; variant: string }> = {
  success: { label: '成功', variant: 'success' },
  failure: { label: '失败', variant: 'destructive' }
}

const loadLogDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('日志 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getCategoryLogDetail(id)
    if (res.code === 200) {
      logDetail.value = res.data
    } else {
      toast.error(res.message || '加载日志详情失败')
    }
  } catch (error: any) {
    toast.error(error.message || '加载日志详情失败')
    console.error('Error loading log detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ path: '/admin/category-logs' })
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

const getOperationTypeVariant = (type: string) => {
  if (type === 'DELETE') return 'destructive'
  if (type === 'CREATE') return 'success'
  return 'warning'
}

onMounted(() => {
  loadLogDetail()
})

    return { __jsx: () => (
<div className={"vs-2bqewu category-log-detail-container space-y-6"}><div className={"flex justify-between items-center"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"icon"} onClick={handleBack}><ArrowLeft className={"h-5 w-5"} /></Button>
<h2 className={"text-xl font-bold"}>操作日志详情</h2></div></div>
<Card ><div className={"relative"}><div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>
<div className={"p-6 space-y-6"}><dl className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>日志 ID</dt>
<dd className={"font-medium"}>{logDetail.value?.id}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作人</dt>
<dd className={"font-medium"}>{logDetail.value?.operatorName}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作人 ID</dt>
<dd className={"font-medium"}>{logDetail.value?.operatorId}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作模块</dt>
<dd ><Badge variant={"outline"}>{operationModuleMap[logDetail.value?.operationModule] || logDetail.value?.operationModule}</Badge></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作类型</dt>
<dd ><Badge variant={getOperationTypeVariant(logDetail.value?.operationType)}>{operationTypeMap[logDetail.value?.operationType] || logDetail.value?.operationType}</Badge></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作状态</dt>
<dd ><Badge variant={statusMap[logDetail.value?.status]?.variant || 'secondary'}>{statusMap[logDetail.value?.status]?.label || logDetail.value?.status}</Badge></dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>请求 URL</dt>
<dd className={"flex items-center gap-2"}><Badge variant={"outline"} className={cn("", logDetail.value?.requestMethod === 'GET' ? 'bg-green-100 text-green-800' : logDetail.value?.requestMethod === 'POST' ? 'bg-blue-100 text-blue-800' : logDetail.value?.requestMethod === 'PUT' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800')}>{logDetail.value?.requestMethod}</Badge>
<span className={"font-mono text-sm"}>{logDetail.value?.requestUrl}</span></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>IP 地址</dt>
<dd className={"font-mono text-sm"}>{logDetail.value?.ipAddress}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>地理位置</dt>
<dd >{logDetail.value?.location || '未知'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>执行耗时</dt>
<dd >{logDetail.value?.executionTime}
 ms</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>响应状态</dt>
<dd ><Badge variant={logDetail.value?.responseStatus === 200 ? 'success' : 'destructive'}>{logDetail.value?.responseStatus}</Badge></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作时间</dt>
<dd >{logDetail.value?.createdAt}</dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>操作描述</dt>
<dd >{logDetail.value?.operationDescription || '无'}</dd></div></dl>
<div className={"border-t pt-6"}><div className={"flex items-center gap-2 mb-4"}><Code className={"h-5 w-5 text-primary"} />
<h3 className={"text-base font-semibold"}>请求参数</h3></div>
<pre className={"bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[300px] overflow-y-auto"}>{formatJSON(logDetail.value?.requestParams)}</pre></div>
<div className={"border-t pt-6"}><div className={"flex items-center gap-2 mb-4"}><AlertCircle className={"h-5 w-5 text-red-500"} />
<h3 className={"text-base font-semibold text-red-500"}>错误信息</h3></div>
<Alert variant={"destructive"}><AlertDescription >{logDetail.value?.errorMessage}</AlertDescription></Alert></div>
<div className={"border-t pt-6"}><div className={"flex items-center gap-2 mb-4"}><FileText className={"h-5 w-5 text-primary"} />
<h3 className={"text-base font-semibold"}>操作详情</h3></div>
<pre className={"bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap"}>{logDetail.value?.operationDetail}</pre></div></div></div></Card></div>
    ) }
  })
  return __vm.__jsx()
}
