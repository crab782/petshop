// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-audit-operation-log/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { Download } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { getOperationLogPage, exportOperationLog } from '@/api/audit'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const detailVisible = ref(false)
const total = ref(0)
const currentRow = ref<any>(null)

const queryParams = reactive({
  operatorName: '',
  operationModule: '',
  operationType: '',
  status: '',
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getOperationLogPage(params)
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
  queryParams.operatorName = ''
  queryParams.operationModule = ''
  queryParams.operationType = ''
  queryParams.status = ''
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const handleExport = async () => {
  try {
    const res = await exportOperationLog(queryParams)
    if (res.code === 200) {
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const handleDetail = (row: any) => {
  currentRow.value = row
  detailVisible.value = true
}

onMounted(() => {
  handleQuery()
})

    return { __jsx: () => (
<div className={"vs-mtbnun p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"font-bold"}>操作日志</CardTitle>
<Button variant={"secondary"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>操作人员</Label>
<Input className={"w-40"} placeholder={"请输入操作人员"} /></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>操作模块</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"USER"}>用户管理</SelectItem>
<SelectItem value={"MERCHANT"}>商家管理</SelectItem>
<SelectItem value={"PRODUCT"}>商品管理</SelectItem>
<SelectItem value={"SERVICE"}>服务管理</SelectItem>
<SelectItem value={"ORDER"}>订单管理</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>操作类型</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"CREATE"}>创建</SelectItem>
<SelectItem value={"UPDATE"}>修改</SelectItem>
<SelectItem value={"DELETE"}>删除</SelectItem>
<SelectItem value={"QUERY"}>查询</SelectItem>
<SelectItem value={"EXPORT"}>导出</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>状态</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"success"}>成功</SelectItem>
<SelectItem value={"failure"}>失败</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleQuery}>查询</Button>
<Button variant={"outline"} onClick={resetQuery}>重置</Button></div></div>
<div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-20"}>ID</TableHead>
<TableHead className={"w-28"}>操作人员</TableHead>
<TableHead className={"w-28"}>模块</TableHead>
<TableHead className={"w-24"}>类型</TableHead>
<TableHead className={"min-w-48"}>描述</TableHead>
<TableHead className={"w-32"}>IP 地址</TableHead>
<TableHead className={"w-20"}>状态</TableHead>
<TableHead className={"w-20"}>耗时 (ms)</TableHead>
<TableHead className={"w-40"}>操作时间</TableHead>
<TableHead className={"w-24"}>操作</TableHead></TableRow></TableHeader>
<<<<<<< HEAD
<TableBody >{loading.value ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 加载中... </TableCell></TableRow>) : ((tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow>) : null))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow>) : null}
{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
=======
<TableBody >{loading.value ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 加载中... </TableCell>
  </TableRow>
) : (tableData.value ?? []).length === 0 ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell>
  </TableRow>
) : (
  (tableData.value ?? []).map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
>>>>>>> c271976efdbb8bfc83f0dccf586b60607afae6a0
<TableCell >{row.operatorName}</TableCell>
<TableCell >{row.operationModule}</TableCell>
<TableCell >{row.operationType}</TableCell>
<TableCell className={"max-w-48 truncate"} title={row.operationDescription}>{row.operationDescription}</TableCell>
<TableCell >{row.ipAddress}</TableCell>
<TableCell ><Badge variant={row.status === 'success' ? 'success' : 'destructive'}>{row.status === 'success' ? '成功' : '失败'}</Badge></TableCell>
<TableCell >{row.executionTime}</TableCell>
<TableCell >{row.createdAt}</TableCell>
<TableCell ><Button size={"sm"} variant={"outline"} onClick={(e) => { handleDetail(row) }}>详情</Button></TableCell></TableRow>)))
)}</TableBody></Table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm"}>每页</span>
<Select onValueChange={(v) => { handleQuery }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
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
<Button variant={"outline"} size={"sm"} disabled={queryParams.pageNum * parseInt(queryParams.pageSize) >= total.value} onClick={(e) => { handlePageChange(queryParams.pageNum + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(e) => { detailVisible.value = e }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >操作日志详情</DialogTitle></DialogHeader>
{currentRow.value ? (<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>操作人员</Label>
<div className={"text-sm"}>{currentRow.value?.operatorName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>操作模块</Label>
<div className={"text-sm"}>{currentRow.value?.operationModule}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>操作类型</Label>
<div className={"text-sm"}>{currentRow.value?.operationType}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>请求 URL</Label>
<div className={"text-sm break-all"}>{currentRow.value?.requestUrl}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>请求方法</Label>
<div className={"text-sm"}>{currentRow.value?.requestMethod}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>IP 地址</Label>
<div className={"text-sm"}>{currentRow.value?.ipAddress}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<div className={"text-sm"}>{currentRow.value?.status}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>耗时</Label>
<div className={"text-sm"}>{currentRow.value?.executionTime}
ms</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>操作描述</Label>
<div className={"text-sm"}>{currentRow.value?.operationDescription}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>请求参数</Label>
<textarea className={"w-full h-32 p-2 text-sm border rounded-md bg-muted resize-none"} value={currentRow.value?.requestParams} readOnly={true} /></div></div>) : null}
<DialogFooter ><Button onClick={(e) => { detailVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
