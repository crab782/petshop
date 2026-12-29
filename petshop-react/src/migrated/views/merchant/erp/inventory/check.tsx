// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/check.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Eye } from '@/migration/compat/icons'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

export const Check = CheckPage
export default function CheckPage() {
  const __vm = useCompatSetup(() => {
interface CheckTask {
  id: string
  warehouse: string
  checkDate: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  operator: string
  totalItems: number
  completedItems: number
}

const tasks = ref<CheckTask[]>([])
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedTask = ref<CheckTask | null>(null)

const createForm = ref({
  warehouse: '',
  checkScope: 'all',
  operators: [] as string[],
  checkDate: ''
})

const loading = ref(false)

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  pending: { label: '待开始', variant: 'secondary' },
  in_progress: { label: '进行中', variant: 'warning' },
  completed: { label: '已完成', variant: 'success' },
  cancelled: { label: '已取消', variant: 'destructive' }
}

const fetchTasks = async () => {
  tasks.value = Array.from({ length: 10 }, (_, i) => ({
    id: `CP${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    checkDate: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
    status: ['pending', 'in_progress', 'completed', 'cancelled'][Math.floor(Math.random() * 4)] as any,
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    totalItems: Math.floor(Math.random() * 100) + 20,
    completedItems: Math.floor(Math.random() * 80) + 10
  }))
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleViewDetail = (row: CheckTask) => {
  selectedTask.value = row
  detailDialogVisible.value = true
}

const handleSubmitCreate = async () => {
  toast.success('盘点任务创建成功')
  createDialogVisible.value = false
  fetchTasks()
}

const handleExecute = (row: CheckTask) => {
  toast.info('进入盘点执行页面')
}

const handleExport = () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchTasks()
})

    return { __jsx: () => (
<div className={"vs-9wxz2 p-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >库存盘点</CardTitle>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 创建盘点任务 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[180px]"}>盘点单号</TableHead>
<TableHead className={"w-[120px]"}>仓库</TableHead>
<TableHead className={"w-[120px]"}>盘点日期</TableHead>
<TableHead className={"w-[120px]"}>操作人</TableHead>
<TableHead className={"w-[200px]"}>盘点进度</TableHead>
<TableHead className={"w-[120px]"}>状态</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tasks.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"font-medium"}>{row.id}</TableCell>
<TableCell >{row.warehouse}</TableCell>
<TableCell >{row.checkDate}</TableCell>
<TableCell >{row.operator}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full"} style={[{ width: `${row.totalItems > 0 ? (row.completedItems / row.totalItems) * 100 : 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm whitespace-nowrap"}>{row.completedItems}
 / 
{row.totalItems}</span></div></TableCell>
<TableCell ><Badge variant={statusMap[row.status].variant}>{statusMap[row.status].label}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"default"} size={"sm"} onClick={(e) => { handleExecute(row) }}> 执行盘点 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button></div></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >创建盘点任务</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>盘点仓库</Label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择仓库"} /></SelectTrigger>
<SelectContent ><SelectItem value={"main"}>主仓库</SelectItem>
<SelectItem value={"sub_a"}>分仓库 A</SelectItem>
<SelectItem value={"sub_b"}>分仓库 B</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>盘点范围</Label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择盘点范围"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部商品</SelectItem>
<SelectItem value={"category"}>指定分类</SelectItem>
<SelectItem value={"product"}>指定商品</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-4 items-start gap-4"}><Label className={"text-right pt-2"}>盘点人员</Label>
<div className={"col-span-3 space-y-2"}><div className={"flex items-center gap-2"}><Checkbox id={"zhangsan"} checked={createForm.value?.operators.includes('zhangsan')} onCheckedChange={(e) => { (checked: boolean) => {
                    if (checked) createForm.value?.operators.push('zhangsan')
                    else createForm.value.operators = createForm.value?.operators.filter(o => o !== 'zhangsan')
                  } }} />
<label className={"text-sm"} htmlFor={"zhangsan"}>张三</label></div>
<div className={"flex items-center gap-2"}><Checkbox id={"lisi"} checked={createForm.value?.operators.includes('lisi')} onCheckedChange={(e) => { (checked: boolean) => {
                    if (checked) createForm.value?.operators.push('lisi')
                    else createForm.value.operators = createForm.value?.operators.filter(o => o !== 'lisi')
                  } }} />
<label className={"text-sm"} htmlFor={"lisi"}>李四</label></div>
<div className={"flex items-center gap-2"}><Checkbox id={"wangwu"} checked={createForm.value?.operators.includes('wangwu')} onCheckedChange={(e) => { (checked: boolean) => {
                    if (checked) createForm.value?.operators.push('wangwu')
                    else createForm.value.operators = createForm.value?.operators.filter(o => o !== 'wangwu')
                  } }} />
<label className={"text-sm"} htmlFor={"wangwu"}>王五</label></div></div></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>盘点日期</Label>
<div className={"col-span-3"}><Input type={"date"} /></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { createDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmitCreate}>创建</Button></DialogFooter></DialogContent></Dialog>
<Dialog onOpenChange={(e) => { (open: boolean) => { if (!open) selectedTask.value = null } }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >盘点任务详情</DialogTitle></DialogHeader>
<div className={"grid gap-4"}><div className={"grid grid-cols-2 gap-4"}><div ><span className={"text-sm font-medium text-muted-foreground"}>盘点单号</span>
<p className={"mt-1"}>{selectedTask.value?.id}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>仓库</span>
<p className={"mt-1"}>{selectedTask.value?.warehouse}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>盘点日期</span>
<p className={"mt-1"}>{selectedTask.value?.checkDate}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>操作人</span>
<p className={"mt-1"}>{selectedTask.value?.operator}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>状态</span>
<div className={"mt-1"}><Badge variant={statusMap[selectedTask.value?.status].variant}>{statusMap[selectedTask.value?.status].label}</Badge></div></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>盘点进度</span>
<p className={"mt-1"}>{selectedTask.value?.completedItems}
 / 
{selectedTask.value?.totalItems}</p></div></div>
<div className={"border-t pt-4"}><h3 className={"text-sm font-medium mb-3"}>盘点明细</h3>
<Table ><TableHeader ><TableRow ><TableHead >商品名称</TableHead>
<TableHead >系统库存</TableHead>
<TableHead >实际库存</TableHead>
<TableHead >差异</TableHead></TableRow></TableHeader>
<TableBody ><TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={"4"}>暂无盘点明细</TableCell></TableRow></TableBody></Table></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
