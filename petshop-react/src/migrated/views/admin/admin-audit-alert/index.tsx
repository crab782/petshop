// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-audit-alert/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getSecurityAlertPage, handleSecurityAlert, ignoreSecurityAlert } from '@/api/audit'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
const total = ref(0)
const detailDialogOpen = ref(false)
const processDialogOpen = ref(false)
const ignoreDialogOpen = ref(false)
const currentAlert = ref<any>(null)
const processResult = ref('')

const queryParams = reactive({
  alertType: '',
  alertLevel: '',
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
    const res = await getSecurityAlertPage(params)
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
  queryParams.alertType = ''
  queryParams.alertLevel = ''
  queryParams.status = ''
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const getLevelVariant = (level: string) => {
  const map: Record<string, any> = { LOW: 'secondary', MEDIUM: 'warning', HIGH: 'destructive', CRITICAL: 'destructive' }
  return map[level] || 'secondary'
}

const getStatusVariant = (status: string) => {
  const map: Record<string, any> = { PENDING: 'warning', PROCESSING: 'default', RESOLVED: 'success', IGNORED: 'secondary' }
  return map[status] || 'secondary'
}

const handleDetail = (row: any) => {
  currentAlert.value = row
  detailDialogOpen.value = true
}

const handleProcess = (row: any) => {
  currentAlert.value = row
  processResult.value = ''
  processDialogOpen.value = true
}

const confirmProcess = async () => {
  if (!currentAlert.value) return
  try {
    await handleSecurityAlert(currentAlert.value.id, processResult.value)
    toast.success('处理成功')
    processDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('处理失败')
  }
}

const handleIgnore = (row: any) => {
  currentAlert.value = row
  ignoreDialogOpen.value = true
}

const confirmIgnore = async () => {
  if (!currentAlert.value) return
  try {
    await ignoreSecurityAlert(currentAlert.value.id)
    toast.success('忽略成功')
    ignoreDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('忽略失败')
  }
}

onMounted(() => {
  handleQuery()
})

    return { __jsx: () => (
<div className={"vs-t39hmp p-5"}><Card ><CardHeader ><CardTitle className={"font-bold"}>安全告警管理</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>告警类型</Label>
<Select ><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"ABNORMAL_LOCATION"}>异地登录</SelectItem>
<SelectItem value={"FREQUENT_REQUEST"}>频繁请求</SelectItem>
<SelectItem value={"ABNORMAL_OPERATION"}>异常操作</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>告警级别</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"LOW"}>低</SelectItem>
<SelectItem value={"MEDIUM"}>中</SelectItem>
<SelectItem value={"HIGH"}>高</SelectItem>
<SelectItem value={"CRITICAL"}>严重</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>状态</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"PENDING"}>待处理</SelectItem>
<SelectItem value={"PROCESSING"}>处理中</SelectItem>
<SelectItem value={"RESOLVED"}>已解决</SelectItem>
<SelectItem value={"IGNORED"}>已忽略</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleQuery}>查询</Button>
<Button variant={"outline"} onClick={resetQuery}>重置</Button></div></div>
<div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-20"}>ID</TableHead>
<TableHead className={"w-32"}>类型</TableHead>
<TableHead className={"w-20"}>级别</TableHead>
<TableHead className={"min-w-48"}>标题</TableHead>
<TableHead className={"w-24"}>状态</TableHead>
<TableHead className={"w-40"}>时间</TableHead>
<TableHead className={"w-48"}>操作</TableHead></TableRow></TableHeader>
<<<<<<< HEAD
<TableBody >{loading.value ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"7"}> 加载中... </TableCell></TableRow>) : ((tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"7"}> 暂无数据 </TableCell></TableRow>) : null))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"7"}> 暂无数据 </TableCell></TableRow>) : null}
{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
=======
<TableBody >{loading.value ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"7"}> 加载中... </TableCell>
  </TableRow>
) : (tableData.value ?? []).length === 0 ? (
  <TableRow >
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"7"}> 暂无数据 </TableCell>
  </TableRow>
) : (
  (tableData.value ?? []).map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
>>>>>>> c271976efdbb8bfc83f0dccf586b60607afae6a0
<TableCell >{row.alertType}</TableCell>
<TableCell ><Badge variant={getLevelVariant(row.alertLevel)}>{row.alertLevel}</Badge></TableCell>
<TableCell >{row.alertTitle}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{row.status}</Badge></TableCell>
<TableCell >{row.createdAt}</TableCell>
<TableCell ><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleDetail(row) }}>详情</Button>
<<<<<<< HEAD
{row.status === 'PENDING' ? (<Button size={"sm"} variant={"default"} onClick={(e) => { handleProcess(row) }}> 处理 </Button>) : null}
{row.status === 'PENDING' ? (<Button size={"sm"} variant={"secondary"} onClick={(e) => { handleIgnore(row) }}> 忽略 </Button>) : null}</div></TableCell></TableRow>))}</TableBody></Table></div>
=======
<Button size={"sm"} variant={"default"} onClick={(e) => { handleProcess(row) }}> 处理 </Button>
<Button size={"sm"} variant={"secondary"} onClick={(e) => { handleIgnore(row) }}> 忽略 </Button></div></TableCell></TableRow>))}
}</TableBody></Table></div>
>>>>>>> c271976efdbb8bfc83f0dccf586b60607afae6a0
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
<Dialog open={detailDialogOpen.value} onOpenChange={(e) => { detailDialogOpen.value = e }}><DialogContent ><DialogHeader ><DialogTitle >告警详情</DialogTitle></DialogHeader>
<div className={"p-4 bg-muted rounded-md text-sm"}>{currentAlert.value?.alertContent || '暂无详情'}</div>
<DialogFooter ><Button onClick={(e) => { detailDialogOpen.value = false }}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={processDialogOpen.value} onOpenChange={(e) => { processDialogOpen.value = e }}><DialogContent ><DialogHeader ><DialogTitle >处理告警</DialogTitle>
<DialogDescription >请输入处理结果</DialogDescription></DialogHeader>
<textarea className={"w-full h-24 p-2 border rounded-md resize-none"} placeholder={"请输入处理结果..."} />
<DialogFooter ><Button variant={"outline"} onClick={(e) => { processDialogOpen.value = false }}>取消</Button>
<Button onClick={confirmProcess}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={ignoreDialogOpen.value} onOpenChange={(e) => { ignoreDialogOpen.value = e }}><DialogContent ><DialogHeader ><DialogTitle >确认忽略</DialogTitle>
<DialogDescription >确定要忽略此告警吗？</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { ignoreDialogOpen.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmIgnore}>确定忽略</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
