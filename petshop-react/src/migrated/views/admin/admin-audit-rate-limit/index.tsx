// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-audit-rate-limit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { Plus } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { getRateLimitConfigPage, toggleRateLimitConfig, deleteRateLimitConfig } from '@/api/audit'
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
import { Switch } from '@/components/ui/switch'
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
const deleteDialogOpen = ref(false)
const rowToDelete = ref<any>(null)

const queryParams = reactive({
  ruleName: '',
  ruleType: '',
  enabled: null as string | null,
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      enabled: queryParams.enabled === 'true' ? true : queryParams.enabled === 'false' ? false : null,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getRateLimitConfigPage(params)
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
  queryParams.ruleName = ''
  queryParams.ruleType = ''
  queryParams.enabled = null
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const toggleStatus = async (row: any, value: boolean) => {
  try {
    await toggleRateLimitConfig(row.id, value)
    row.enabled = value
    toast.success('操作成功')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleAdd = () => {
  toast.info('添加功能待实现')
}

const handleEdit = (row: any) => {
  toast.info('编辑功能待实现')
}

const handleDelete = (row: any) => {
  rowToDelete.value = row
  deleteDialogOpen.value = true
}

const confirmDelete = async () => {
  if (!rowToDelete.value) return
  try {
    await deleteRateLimitConfig(rowToDelete.value.id)
    toast.success('删除成功')
    deleteDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('删除失败')
  }
}

onMounted(() => {
  handleQuery()
})

    return { __jsx: () => (
<div className={"vs-hqolwf p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"font-bold"}>限流配置管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>规则名称</Label>
<Input className={"w-48"} placeholder={"请输入规则名称"} /></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>规则类型</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"API"}>API 限流</SelectItem>
<SelectItem value={"IP"}>IP 限流</SelectItem>
<SelectItem value={"USER"}>用户限流</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>状态</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"true"}>启用</SelectItem>
<SelectItem value={"false"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleQuery}>查询</Button>
<Button variant={"outline"} onClick={resetQuery}>重置</Button></div></div>
<div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-20"}>ID</TableHead>
<TableHead className={"w-36"}>规则名称</TableHead>
<TableHead className={"w-24"}>类型</TableHead>
<TableHead className={"min-w-36"}>API 路径</TableHead>
<TableHead className={"w-24"}>时间窗口 (秒)</TableHead>
<TableHead className={"w-20"}>限制次数</TableHead>
<TableHead className={"w-24"}>动作</TableHead>
<TableHead className={"w-20"}>状态</TableHead>
<TableHead className={"w-20"}>优先级</TableHead>
<TableHead className={"w-36"}>操作</TableHead></TableRow></TableHeader>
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
<TableCell >{row.ruleName}</TableCell>
<TableCell >{row.ruleType}</TableCell>
<TableCell className={"max-w-48 truncate"} title={row.apiPattern}>{row.apiPattern}</TableCell>
<TableCell >{row.limitWindow}</TableCell>
<TableCell >{row.limitCount}</TableCell>
<TableCell >{row.limitAction}</TableCell>
<TableCell ><Switch modelValue={row.enabled} onUpdate={(v) => { toggleStatus(row, v) }} /></TableCell>
<TableCell >{row.priority}</TableCell>
<TableCell ><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></TableCell></TableRow>))}
}</TableBody></Table></div>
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
<Button variant={"outline"} size={"sm"} disabled={queryParams.pageNum * queryParams.pageSize >= total.value} onClick={(e) => { handlePageChange(queryParams.pageNum + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={deleteDialogOpen.value} onOpenChange={(e) => { deleteDialogOpen.value = e }}><DialogContent ><DialogHeader ><DialogTitle >确认删除</DialogTitle>
<DialogDescription >确定要删除此限流配置吗？此操作不可撤销。</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { deleteDialogOpen.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmDelete}>确定删除</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
