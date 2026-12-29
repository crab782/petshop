// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/distribution/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Search,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  Eye,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Users
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  getDistributions,
  createDistribution,
  updateDistribution,
  deleteDistribution,
  activateDistribution,
  deactivateDistribution,
  getDistributionOrders,
  getWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  getDistributionTree,
  type Distribution,
  type DistributionOrder,
  type Withdrawal,
  type DistributionTreeNode
} from '@/api/platform-operations'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'Distribution'
})













const loading = ref(false)
const distributorList = ref<Distribution[]>([])
const selectedDistributors = ref<Distribution[]>([])

const searchForm = ref({
  keyword: '',
  status: '',
  level: null as number | null
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const orderDialogVisible = ref(false)
const withdrawalDialogVisible = ref(false)
const treeDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const dialogTitle = computed(() => isEdit.value ? '编辑分销商' : '添加分销商')
const isEdit = ref(false)

const distributorForm = ref<Partial<Distribution>>({
  userId: undefined,
  level: 1,
  commissionRate: 0,
  status: 'active'
})

const distributionOrders = ref<DistributionOrder[]>([])
const withdrawals = ref<Withdrawal[]>([])
const withdrawalPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})
const distributionTree = ref<DistributionTreeNode | null>(null)
const selectedDistributor = ref<Distribution | null>(null)
const currentWithdrawal = ref<Withdrawal | null>(null)
const rejectReason = ref('')

const statusMap: Record<string, { label: string; variant: string }> = {
  active: { label: '激活', variant: 'success' },
  inactive: { label: '停用', variant: 'secondary' }
}

const levelMap: Record<number, string> = {
  1: '一级分销商',
  2: '二级分销商',
  3: '三级分销商'
}

const levelBadgeMap: Record<number, string> = {
  1: 'bg-green-100 text-green-800',
  2: 'bg-yellow-100 text-yellow-800',
  3: 'bg-red-100 text-red-800'
}

const orderStatusMap: Record<string, { label: string; variant: string }> = {
  confirmed: { label: '已确认', variant: 'success' },
  paid: { label: '已支付', variant: 'secondary' },
  pending: { label: '待确认', variant: 'secondary' }
}

const filteredDistributors = computed(() => {
  let result = [...distributorList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(d =>
      d.username.toLowerCase().includes(query)
    )
  }

  if (searchForm.value.status) {
    result = result.filter(d => d.status === searchForm.value.status)
  }

  if (searchForm.value.level !== null && searchForm.value.level !== undefined) {
    result = result.filter(d => d.level === searchForm.value.level)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const fetchDistributors = async () => {
  loading.value = true
  try {
    const response = await getDistributions({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status,
      level: searchForm.value.level || undefined
    })
    if (response.code === 200 && response.data) {
      distributorList.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    toast.error('获取分销商列表失败')
    console.error('Error fetching distributors:', error)
  } finally {
    loading.value = false
  }
}

const fetchWithdrawals = async () => {
  try {
    const response = await getWithdrawals({
      page: withdrawalPagination.value.current,
      size: withdrawalPagination.value.pageSize,
      status: 'pending'
    })
    if (response.code === 200 && response.data) {
      withdrawals.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    console.error('Error fetching withdrawals:', error)
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchDistributors()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: '',
    level: null
  }
  pagination.value.current = 1
  fetchDistributors()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  fetchDistributors()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  fetchDistributors()
}

const handleAdd = () => {
  isEdit.value = false
  distributorForm.value = {
    userId: undefined,
    level: 1,
    commissionRate: 0,
    status: 'active'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Distribution) => {
  isEdit.value = true
  distributorForm.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value && distributorForm.value.id) {
      await updateDistribution(distributorForm.value.id, distributorForm.value)
      toast.success('更新成功')
    } else {
      await createDistribution(distributorForm.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchDistributors()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
    console.error('Error submitting distributor:', error)
  }
}

const handleDelete = async (row: Distribution) => {
  if (!confirm(`确定要删除分销商"${row.username}"吗？此操作不可恢复！`)) return
  try {
    if (row.id) {
      await deleteDistribution(row.id)
      toast.success('删除成功')
      fetchDistributors()
    }
  } catch (error: any) {
    toast.error('删除失败')
    console.error('Error deleting distributor:', error)
  }
}

const handleActivate = async (row: Distribution) => {
  try {
    if (row.id) {
      await activateDistribution(row.id)
      toast.success('激活成功')
      fetchDistributors()
    }
  } catch (error) {
    toast.error('激活失败')
    console.error('Error activating distributor:', error)
  }
}

const handleDeactivate = async (row: Distribution) => {
  try {
    if (row.id) {
      await deactivateDistribution(row.id)
      toast.success('停用成功')
      fetchDistributors()
    }
  } catch (error) {
    toast.error('停用失败')
    console.error('Error deactivating distributor:', error)
  }
}

const handleViewOrders = async (row: Distribution) => {
  try {
    if (row.id) {
      const response = await getDistributionOrders(row.id)
      if (response.code === 200 && response.data) {
        distributionOrders.value = Array.isArray(response.data) ? response.data : []
        orderDialogVisible.value = true
      }
    }
  } catch (error) {
    toast.error('获取订单列表失败')
    console.error('Error fetching orders:', error)
  }
}

const handleViewWithdrawals = async () => {
  await fetchWithdrawals()
  withdrawalDialogVisible.value = true
}

const handleApproveWithdrawal = async (row: Withdrawal) => {
  if (!confirm('确定要批准提现申请吗？')) return
  try {
    if (row.id) {
      await approveWithdrawal(row.id)
      toast.success('批准成功')
      fetchWithdrawals()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('操作失败')
      console.error('Error approving withdrawal:', error)
    }
  }
}

const handleRejectWithdrawal = (row: Withdrawal) => {
  currentWithdrawal.value = row
  rejectReason.value = ''
  withdrawalDialogVisible.value = false
  rejectDialogVisible.value = true
}

const confirmRejectWithdrawal = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  try {
    if (currentWithdrawal.value?.id) {
      await rejectWithdrawal(currentWithdrawal.value.id, { reason: rejectReason.value })
      toast.success('已拒绝')
      rejectDialogVisible.value = false
      withdrawalDialogVisible.value = true
      fetchWithdrawals()
    }
  } catch (error) {
    toast.error('操作失败')
    console.error('Error rejecting withdrawal:', error)
  }
}

const handleViewTree = async (row: Distribution) => {
  try {
    if (row.userId) {
      const response = await getDistributionTree(row.userId)
      if (response.code === 200 && response.data) {
        distributionTree.value = response.data
        selectedDistributor.value = row
        treeDialogVisible.value = true
      }
    }
  } catch (error) {
    toast.error('获取分销树失败')
    console.error('Error fetching distribution tree:', error)
  }
}

const expandedNodes = ref<Set<string>>(new Set())

const toggleNode = (label: string) => {
  if (expandedNodes.value.has(label)) {
    expandedNodes.value.delete(label)
  } else {
    expandedNodes.value.add(label)
  }
}

const renderTreeNode = (node: DistributionTreeNode, level: number = 0) => {
  const label = `${node.username} (L${node.level}) - ¥${node.totalEarnings?.toFixed(2)} - ${node.directInvites}人`
  const hasChildren = node.children && node.children.length > 0
  const isExpanded = expandedNodes.value.has(label)
  
  return {
    node,
    label,
    level,
    hasChildren,
    isExpanded,
    children: node.children?.map(child => renderTreeNode(child, level + 1)) || []
  }
}

const treeNodes = computed(() => {
  if (!distributionTree.value) return []
  return [renderTreeNode(distributionTree.value)]
})

onMounted(() => {
  fetchDistributors()
})

    return { __jsx: () => (
<div className={"vs-q37xw9 p-6 space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-gray-600"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span >/</span>
<span >营销运营</span>
<span >/</span>
<span className={"text-gray-900 font-medium"}>分销管理</span></nav>
<Card ><CardHeader ><CardTitle >筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><Label >关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"pl-10 w-[200px]"} placeholder={"请输入用户名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"active"}>激活</SelectItem>
<SelectItem value={"inactive"}>停用</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >等级</Label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={null}>全部</SelectItem>
<SelectItem value={1}>一级分销商</SelectItem>
<SelectItem value={2}>二级分销商</SelectItem>
<SelectItem value={3}>三级分销商</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button>
<Button variant={"warning"} onClick={handleViewWithdrawals}><DollarSign className={"w-4 h-4 mr-2"} />
 提现审核 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >分销商列表</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加分销商 </Button></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>
null
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select modelValue={String(pagination.value?.pageSize)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.value?.current}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >用户 ID</Label>
<Input type={"number"} min={0} placeholder={"请输入用户 ID"} /></div>
<div className={"space-y-2"}><Label >等级</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择等级"} /></SelectTrigger>
<SelectContent ><SelectItem value={1}>一级分销商</SelectItem>
<SelectItem value={2}>二级分销商</SelectItem>
<SelectItem value={3}>三级分销商</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >佣金比例</Label>
<Input type={"number"} min={0} max={1} step={0.01} />
<p className={"text-xs text-gray-500"}>范围：0-1，例如 0.1 表示 10%</p></div>
<div className={"space-y-2"}><Label >状态</Label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={"active"} />
<span >激活</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={"inactive"} />
<span >停用</span></label></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >分销订单</DialogTitle></DialogHeader>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[100px]"}>订单 ID</TableHead>
<TableHead className={"w-[120px]"}>商品订单 ID</TableHead>
<TableHead className={"w-[100px]"}>分销商 ID</TableHead>
<TableHead className={"w-[100px]"}>订单金额</TableHead>
<TableHead className={"w-[100px]"}>佣金</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>创建时间</TableHead></TableRow></TableHeader>
<TableBody >{(distributionOrders.value)?.map((order) => (<TableRow key={order.id}><TableCell >{order.id}</TableCell>
<TableCell >{order.orderId}</TableCell>
<TableCell >{order.distributorId}</TableCell>
<TableCell >¥
{order.amount?.toFixed(2)}</TableCell>
<TableCell >¥
{order.commission?.toFixed(2)}</TableCell>
<TableCell ><Badge variant={orderStatusMap[order.status]?.variant as any || 'secondary'}>{orderStatusMap[order.status]?.label || order.status}</Badge></TableCell>
<TableCell >{order.createdAt}</TableCell></TableRow>))}</TableBody></Table>
<DialogFooter ><Button onClick={(e) => { orderDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >提现审核</DialogTitle></DialogHeader>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>ID</TableHead>
<TableHead className={"w-[120px]"}>用户名</TableHead>
<TableHead className={"w-[100px]"}>提现金额</TableHead>
<TableHead className={"w-[150px]"}>银行账号</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>申请时间</TableHead>
<TableHead className={"w-[180px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(withdrawals.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.username}</TableCell>
<TableCell className={"text-red-600 font-medium"}>¥
{row.amount?.toFixed(2)}</TableCell>
<TableCell >{row.bankAccount || row.alipayAccount || row.wechatAccount || '-'}</TableCell>
<TableCell ><Badge variant={row.status === 'pending' ? 'warning' : 'secondary'}>{row.status === 'pending' ? '待审核' : row.status === 'approved' ? '已批准' : '已拒绝'}</Badge></TableCell>
<TableCell >{row.createdAt}</TableCell>
<TableCell className={"text-right space-x-2"}><Button size={"sm"} variant={"success"} onClick={(e) => { handleApproveWithdrawal(row) }}><Check className={"w-4 h-4"} />
<span className={"ml-1"}>批准</span></Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleRejectWithdrawal(row) }}><X className={"w-4 h-4"} />
<span className={"ml-1"}>拒绝</span></Button></TableCell></TableRow>))}</TableBody></Table>
<DialogFooter ><Button onClick={(e) => { withdrawalDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >分销树</DialogTitle></DialogHeader>
<div className={"p-4 bg-gray-50 rounded-lg mb-4"}><p className={"mb-2"}><strong >当前分销商：</strong>
{selectedDistributor.value?.username}</p>
<p className={"mb-2"}><strong >等级：</strong>
{levelMap[selectedDistributor.value?.level]}</p>
<p ><strong >总收益：</strong>
¥
{selectedDistributor.value?.totalEarnings?.toFixed(2)}</p></div>
<hr className={"my-4"} />
<div className={"space-y-2"}>{(treeNodes.value)?.map((treeNode) => (<><div className={"space-y-2"}><div className={"flex items-center gap-2 p-2 rounded hover:bg-gray-100 cursor-pointer"} onClick={(e) => { toggleNode(treeNode.label) }} style={[{ paddingLeft: `${treeNode.level * 20 + 8}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ChevronDown className={"w-4 h-4 text-gray-500"} />
null
null
<span >{treeNode.label}</span></div>
<>{(treeNode.children)?.map((child) => (<div key={child.label}><div className={"flex items-center gap-2 p-2 rounded hover:bg-gray-100 cursor-pointer"} onClick={(e) => { toggleNode(child.label) }} style={[{ paddingLeft: `${child.level * 20 + 8}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ChevronDown className={"w-4 h-4 text-gray-500"} />
null
null
<span >{child.label}</span></div></div>))}</></div></>))}</div>
<DialogFooter ><Button onClick={(e) => { treeDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >拒绝原因</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >请填写拒绝原因</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md resize-none"} rows={"4"} placeholder={"请输入拒绝原因"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { rejectDialogVisible.value = false; withdrawalDialogVisible.value = true }}>取消</Button>
<Button variant={"destructive"} onClick={confirmRejectWithdrawal}>确认拒绝</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
