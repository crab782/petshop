// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/transfer.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Eye, Check, X } from '@/migration/compat/icons'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export const Transfer = TransferPage
export default function TransferPage() {
  const __vm = useCompatSetup(() => {
interface TransferOrder {
  id: string
  fromWarehouse: string
  toWarehouse: string
  status: 'pending' | 'approved' | 'in_transfer' | 'completed' | 'rejected'
  createTime: string
  operator: string
  totalItems: number
}

const orders = ref<TransferOrder[]>([])
const createDialogVisible = ref(false)
const selectedOrder = ref<TransferOrder | null>(null)

const createForm = ref({
  fromWarehouse: '',
  toWarehouse: '',
  products: [] as Array<{ id: number; name: string; quantity: number }>
})

const loading = ref(false)

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  pending: { label: '待审批', variant: 'warning' },
  approved: { label: '已审批', variant: 'success' },
  in_transfer: { label: '调拨中', variant: 'default' },
  completed: { label: '已完成', variant: 'secondary' },
  rejected: { label: '已拒绝', variant: 'destructive' }
}

const fetchOrders = async () => {
  orders.value = Array.from({ length: 10 }, (_, i) => ({
    id: `DB${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
    fromWarehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    toWarehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    status: ['pending', 'approved', 'in_transfer', 'completed', 'rejected'][Math.floor(Math.random() * 5)] as any,
    createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    totalItems: Math.floor(Math.random() * 20) + 1
  }))
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleApprove = (row: TransferOrder, approve: boolean) => {
  toast.success(approve ? '审批通过' : '已拒绝')
  fetchOrders()
}

const handleSubmitCreate = () => {
  toast.success('调拨申请提交成功')
  createDialogVisible.value = false
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
})

    return { __jsx: () => (
<div className={"vs-52076p p-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >库存调拨</CardTitle>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 创建调拨申请 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[180px]"}>调拨单号</TableHead>
<TableHead className={"w-[120px]"}>调出仓库</TableHead>
<TableHead className={"w-[120px]"}>调入仓库</TableHead>
<TableHead className={"w-[120px]"}>创建时间</TableHead>
<TableHead className={"w-[100px]"}>操作人</TableHead>
<TableHead className={"w-[100px]"}>商品数量</TableHead>
<TableHead className={"w-[120px]"}>状态</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(orders.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"font-medium"}>{row.id}</TableCell>
<TableCell >{row.fromWarehouse}</TableCell>
<TableCell >{row.toWarehouse}</TableCell>
<TableCell >{row.createTime}</TableCell>
<TableCell >{row.operator}</TableCell>
<TableCell >{row.totalItems}
 项</TableCell>
<TableCell ><Badge variant={statusMap[row.status].variant}>{statusMap[row.status].label}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"success"} size={"sm"} onClick={(e) => { handleApprove(row, true) }}><Check className={"w-4 h-4 mr-1"} />
 通过 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleApprove(row, false) }}> 拒绝 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { selectedOrder.value = row }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button></div></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >创建调拨申请</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>调出仓库</label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择调出仓库"} /></SelectTrigger>
<SelectContent ><SelectItem value={"main"}>主仓库</SelectItem>
<SelectItem value={"sub_a"}>分仓库 A</SelectItem>
<SelectItem value={"sub_b"}>分仓库 B</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>调入仓库</label>
<Select ><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择调入仓库"} /></SelectTrigger>
<SelectContent ><SelectItem value={"main"}>主仓库</SelectItem>
<SelectItem value={"sub_a"}>分仓库 A</SelectItem>
<SelectItem value={"sub_b"}>分仓库 B</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-4 items-start gap-4"}><label className={"text-right text-sm font-medium pt-2"}>调拨商品</label>
<div className={"col-span-3"}><Table className={"mb-4"}><TableHeader ><TableRow ><TableHead >商品名称</TableHead>
<TableHead className={"w-[150px]"}>调拨数量</TableHead></TableRow></TableHeader>
<TableBody >{(createForm.value?.products)?.map((product, index) => (<TableRow key={index}><TableCell >{product.name}</TableCell>
<TableCell ><input className={"w-[120px] px-3 py-2 border rounded-md"} type={"number"} min={"1"} /></TableCell></TableRow>))}</TableBody></Table>
<Button size={"sm"} onClick={(e) => { createForm.value?.products.push({ id: Date.now(), name: '新商品', quantity: 1 }) }}><Plus className={"w-4 h-4 mr-1"} />
 添加商品 </Button></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { createDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmitCreate}>提交</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={!!selectedOrder.value} onOpenChange={(e) => { (open: boolean) => { if (!open) selectedOrder.value = null } }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >调拨单详情</DialogTitle></DialogHeader>
<div className={"grid gap-4"}><div className={"grid grid-cols-2 gap-4"}><div ><span className={"text-sm font-medium text-muted-foreground"}>调拨单号</span>
<p className={"mt-1"}>{selectedOrder.value?.id}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>调出仓库</span>
<p className={"mt-1"}>{selectedOrder.value?.fromWarehouse}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>调入仓库</span>
<p className={"mt-1"}>{selectedOrder.value?.toWarehouse}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>创建时间</span>
<p className={"mt-1"}>{selectedOrder.value?.createTime}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>操作人</span>
<p className={"mt-1"}>{selectedOrder.value?.operator}</p></div>
<div ><span className={"text-sm font-medium text-muted-foreground"}>状态</span>
<div className={"mt-1"}><Badge variant={statusMap[selectedOrder.value?.status].variant}>{statusMap[selectedOrder.value?.status].label}</Badge></div></div></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
