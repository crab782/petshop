// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-audit-login-log/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { Download } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { getLoginLogPage, exportLoginLog } from '@/api/audit'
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
  username: '',
  userType: '',
  loginResult: '',
  isAbnormal: null as string | null,
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      isAbnormal: queryParams.isAbnormal === 'true' ? true : queryParams.isAbnormal === 'false' ? false : null,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getLoginLogPage(params)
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
  queryParams.username = ''
  queryParams.userType = ''
  queryParams.loginResult = ''
  queryParams.isAbnormal = null
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const handleExport = async () => {
  try {
    const res = await exportLoginLog(queryParams)
    if (res.code === 200) {
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

onMounted(() => {
  handleQuery()
})

    return { __jsx: () => (
<div className={"vs-8rs16r p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"font-bold"}>登录行为审计</CardTitle>
<Button variant={"secondary"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>用户名</Label>
<Input className={"w-40"} placeholder={"请输入用户名"} /></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>用户类型</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"USER"}>用户</SelectItem>
<SelectItem value={"MERCHANT"}>商家</SelectItem>
<SelectItem value={"ADMIN"}>管理员</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>登录结果</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"success"}>成功</SelectItem>
<SelectItem value={"failure"}>失败</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>是否异常</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"true"}>是</SelectItem>
<SelectItem value={"false"}>否</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleQuery}>查询</Button>
<Button variant={"outline"} onClick={resetQuery}>重置</Button></div></div>
<div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-20"}>ID</TableHead>
<TableHead className={"w-28"}>用户名</TableHead>
<TableHead className={"w-24"}>用户类型</TableHead>
<TableHead className={"w-32"}>登录 IP</TableHead>
<TableHead className={"w-28"}>登录地点</TableHead>
<TableHead className={"w-20"}>设备类型</TableHead>
<TableHead className={"w-20"}>结果</TableHead>
<TableHead className={"w-20"}>异常</TableHead>
<TableHead className={"w-40"}>登录时间</TableHead></TableRow></TableHeader>
<<<<<<< HEAD
<TableBody >{loading.value ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 加载中... </TableCell></TableRow>) : ((tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}
{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
=======
<TableBody >{loading.value ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 加载中... </TableCell>
  </TableRow>
) : (tableData.value ?? []).length === 0 ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell>
  </TableRow>
) : (
  (tableData.value ?? []).map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
>>>>>>> c271976efdbb8bfc83f0dccf586b60607afae6a0
<TableCell >{row.username}</TableCell>
<TableCell >{row.userType}</TableCell>
<TableCell >{row.loginIp}</TableCell>
<TableCell >{row.loginLocation}</TableCell>
<TableCell >{row.deviceType}</TableCell>
<TableCell ><Badge variant={row.loginResult === 'success' ? 'success' : 'destructive'}>{row.loginResult === 'success' ? '成功' : '失败'}</Badge></TableCell>
<TableCell ><Badge variant={row.isAbnormal ? 'destructive' : 'secondary'}>{row.isAbnormal ? '是' : '否'}</Badge></TableCell>
<TableCell >{row.loginTime}</TableCell></TableRow>)))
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
<Button variant={"outline"} size={"sm"} disabled={queryParams.pageNum * parseInt(queryParams.pageSize) >= total.value} onClick={(e) => { handlePageChange(queryParams.pageNum + 1) }}> 下一页 </Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
