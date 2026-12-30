// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-audit-api-log/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { Download } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { getApiLogPage, exportApiLog } from '@/api/audit'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const total = ref(0)

const queryParams = reactive({
  requestUrl: '',
  requestMethod: '',
  isBlocked: null as string | null,
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      isBlocked: queryParams.isBlocked === 'true' ? true : queryParams.isBlocked === 'false' ? false : null,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getApiLogPage(params)
    if (res.code === 200) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (error) {
    toast.error('查询失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.requestUrl = ''
  queryParams.requestMethod = ''
  queryParams.isBlocked = null
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const handleExport = async () => {
  try {
    const res = await exportApiLog(queryParams)
    if (res.code === 200) {
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const getMethodVariant = (method: string) => {
  const map: Record<string, any> = {
    GET: 'default',
    POST: 'success',
    PUT: 'warning',
    DELETE: 'destructive',
  }
  return map[method] || 'secondary'
}

onMounted(() => {
  handleQuery()
})

    return { __jsx: () => (
<div className={"vs-vkwbn8 p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"font-bold"}>API 审计日志</CardTitle>
<Button variant={"secondary"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>请求 URL</Label>
<Input className={"w-48"} value={queryParams.requestUrl ?? ''} onChange={(e) => { queryParams.requestUrl = e.target?.value ?? e }} placeholder={"请输入 URL"} /></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>请求方法</Label>
<Select value={queryParams.requestMethod} onValueChange={(v) => { queryParams.requestMethod = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"GET"}>GET</SelectItem>
<SelectItem value={"POST"}>POST</SelectItem>
<SelectItem value={"PUT"}>PUT</SelectItem>
<SelectItem value={"DELETE"}>DELETE</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>是否拦截</Label>
<Select value={queryParams.isBlocked} onValueChange={(v) => { queryParams.isBlocked = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"true"}>是</SelectItem>
<SelectItem value={"false"}>否</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleQuery}>查询</Button>
<Button variant={"outline"} onClick={resetQuery}>重置</Button></div></div>
<div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-20"}>ID</TableHead>
<TableHead className={"w-48"}>请求 ID</TableHead>
<TableHead className={"min-w-48"}>请求 URL</TableHead>
<TableHead className={"w-20"}>方法</TableHead>
<TableHead className={"w-20"}>状态码</TableHead>
<TableHead className={"w-20"}>耗时 (ms)</TableHead>
<TableHead className={"w-32"}>IP 地址</TableHead>
<TableHead className={"w-20"}>拦截</TableHead>
<TableHead className={"w-40"}>请求时间</TableHead></TableRow></TableHeader>
<<<<<<< HEAD
<TableBody >{loading.value ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 加载中... </TableCell>
  </TableRow>
) : (tableData.value ?? []).length === 0 ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell>
  </TableRow>
) : (
  (tableData.value ?? []).map((row) => (
    <TableRow key={row.id}>
      <TableCell >{row.id}</TableCell>
      <TableCell className={"font-mono text-xs"}>{row.requestId}</TableCell>
      <TableCell className={"max-w-48 truncate"} title={row.requestUrl}>{row.requestUrl}</TableCell>
      <TableCell ><Badge variant={getMethodVariant(row.requestMethod)}>{row.requestMethod}</Badge></TableCell>
      <TableCell >{row.responseCode}</TableCell>
      <TableCell >{row.executionTime}</TableCell>
      <TableCell >{row.ipAddress}</TableCell>
      <TableCell ><Badge variant={row.isBlocked ? 'destructive' : 'success'}>{row.isBlocked ? '是' : '否'}</Badge></TableCell>
      <TableCell >{row.requestTime}</TableCell>
    </TableRow>
  ))
)}</TableBody></Table></div>
=======
<TableBody >{loading.value ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 加载中... </TableCell></TableRow>) : ((tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}
{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell className={"font-mono text-xs"}>{row.requestId}</TableCell>
<TableCell className={"max-w-48 truncate"} title={row.requestUrl}>{row.requestUrl}</TableCell>
<TableCell ><Badge variant={getMethodVariant(row.requestMethod)}>{row.requestMethod}</Badge></TableCell>
<TableCell >{row.responseCode}</TableCell>
<TableCell >{row.executionTime}</TableCell>
<TableCell >{row.ipAddress}</TableCell>
<TableCell ><Badge variant={row.isBlocked ? 'destructive' : 'success'}>{row.isBlocked ? '是' : '否'}</Badge></TableCell>
<TableCell >{row.requestTime}</TableCell></TableRow>))}</TableBody></Table></div>
>>>>>>> 4a06154d0bf7a0ff067065b92a21d15075c74f74
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm"}>每页</span>
<Select value={queryParams.pageSize} onValueChange={(v) => { queryParams.pageSize = v }} onValueChange={(v) => { handleQuery }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span className={"text-sm"}>条</span></div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={queryParams.pageNum === 1} onClick={(e) => { handlePageChange(1) }}> 首页 </Button>
<Button variant={"outline"} size={"sm"} disabled={queryParams.pageNum === 1} onClick={(e) => { handlePageChange(queryParams.pageNum - 1) }}> 上一页 </Button>
<span className={"text-sm"}>第 
{queryParams.pageNum}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={queryParams.pageNum * parseInt(queryParams.pageSize) >= total.value} onClick={(e) => { handlePageChange(queryParams.pageNum + 1) }}> 下一页 </Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
