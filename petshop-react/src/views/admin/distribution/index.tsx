import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Check,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Edit,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import {
  activateDistribution,
  approveWithdrawal,
  createDistribution,
  deactivateDistribution,
  deleteDistribution,
  getDistributionOrders,
  getDistributionTree,
  getDistributions,
  getWithdrawals,
  rejectWithdrawal,
  unwrapDistributionPayload,
  updateDistribution,
  type Distribution,
  type DistributionOrder,
  type DistributionTreeNode,
  type Withdrawal,
} from '@/api/platform-operations'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Modal } from '@/components/ui/Modal'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'

const ALL = '__all__'

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  active: { label: '激活', variant: 'default' },
  inactive: { label: '停用', variant: 'secondary' },
}

const levelMap: Record<number, string> = {
  1: '一级分销商',
  2: '二级分销商',
  3: '三级分销商',
}

const levelBadgeMap: Record<number, string> = {
  1: 'bg-green-100 text-green-800',
  2: 'bg-yellow-100 text-yellow-800',
  3: 'bg-red-100 text-red-800',
}

const orderStatusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  confirmed: { label: '已确认', variant: 'default' },
  paid: { label: '已支付', variant: 'secondary' },
  pending: { label: '待确认', variant: 'outline' },
}

const DEFAULT_FORM: Partial<Distribution> = {
  userId: undefined,
  level: 1,
  commissionRate: 0,
  status: 'active',
}

const SUCCESS_BTN = 'bg-green-600 hover:bg-green-700 text-white'
const WARNING_BTN = 'bg-yellow-500 hover:bg-yellow-600 text-white'

interface TreeNodeView {
  node: DistributionTreeNode
  label: string
  level: number
  hasChildren: boolean
  isExpanded: boolean
  children: TreeNodeView[]
}

const buildTreeNode = (
  node: DistributionTreeNode,
  level: number,
  expandedNodes: Set<string>
): TreeNodeView => {
  const label = `${node.username} (L${node.level}) - ¥${node.totalEarnings?.toFixed(2)} - ${node.directInvites}人`
  const children = node.children || []
  return {
    node,
    label,
    level,
    hasChildren: children.length > 0,
    isExpanded: expandedNodes.has(label),
    children: children.map((child) => buildTreeNode(child, level + 1, expandedNodes)),
  }
}

const DistributionTreeRow = ({
  item,
  expandedNodes,
  onToggle,
}: {
  item: TreeNodeView
  expandedNodes: Set<string>
  onToggle: (label: string) => void
}) => (
  <div>
    <div
      className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 cursor-pointer"
      style={{ paddingLeft: `${item.level * 20 + 8}px` }}
      onClick={() => onToggle(item.label)}
    >
      {item.hasChildren && item.isExpanded ? (
        <ChevronDown className="w-4 h-4 text-gray-500" />
      ) : item.hasChildren ? (
        <ChevronUp className="w-4 h-4 text-gray-500" />
      ) : (
        <span className="w-4" />
      )}
      <span>{item.label}</span>
    </div>
    {item.isExpanded &&
      item.children.map((child) => (
        <DistributionTreeRow
          key={child.label}
          item={child}
          expandedNodes={expandedNodes}
          onToggle={onToggle}
        />
      ))}
  </div>
)

const DistributionPage = () => {
  const [loading, setLoading] = useState(false)
  const [distributorList, setDistributorList] = useState<Distribution[]>([])

  const [searchForm, setSearchForm] = useState<{
    keyword: string
    status: string
    level: number | null
  }>({ keyword: '', status: '', level: null })
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })

  const [dialogVisible, setDialogVisible] = useState(false)
  const [orderDialogVisible, setOrderDialogVisible] = useState(false)
  const [withdrawalDialogVisible, setWithdrawalDialogVisible] = useState(false)
  const [treeDialogVisible, setTreeDialogVisible] = useState(false)
  const [rejectDialogVisible, setRejectDialogVisible] = useState(false)
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<(() => Promise<void>) | null>(null)

  const [isEdit, setIsEdit] = useState(false)
  const [distributorForm, setDistributorForm] = useState<Partial<Distribution>>(DEFAULT_FORM)
  const [distributionOrders, setDistributionOrders] = useState<DistributionOrder[]>([])
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
  const [withdrawalPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [distributionTree, setDistributionTree] = useState<DistributionTreeNode | null>(null)
  const [selectedDistributor, setSelectedDistributor] = useState<Distribution | null>(null)
  const [currentWithdrawal, setCurrentWithdrawal] = useState<Withdrawal | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const fetchDistributors = useCallback(
    async (page = currentPage, size = pageSize, form = searchForm) => {
      setLoading(true)
      try {
        const response = await getDistributions({
          page,
          size,
          status: form.status || undefined,
          level: form.level || undefined,
        })
        const list = unwrapDistributionPayload<Distribution[]>(response) || []
        setDistributorList(Array.isArray(list) ? list : [])
      } catch (error) {
        toast.error('获取分销商列表失败')
        console.error('Error fetching distributors:', error)
      } finally {
        setLoading(false)
      }
    },
    [currentPage, pageSize, searchForm]
  )

  useEffect(() => {
    fetchDistributors()
    // 仅首次挂载加载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchWithdrawals = async () => {
    try {
      const response = await getWithdrawals({
        page: withdrawalPagination.current,
        size: withdrawalPagination.pageSize,
        status: 'pending',
      })
      const list = unwrapDistributionPayload<Withdrawal[]>(response) || []
      setWithdrawals(Array.isArray(list) ? list : [])
    } catch (error) {
      console.error('Error fetching withdrawals:', error)
    }
  }

  const filteredDistributors = useMemo(() => {
    let result = [...distributorList]
    if (searchForm.keyword) {
      const query = searchForm.keyword.toLowerCase()
      result = result.filter((d) => d.username?.toLowerCase().includes(query))
    }
    if (searchForm.status) result = result.filter((d) => d.status === searchForm.status)
    if (searchForm.level !== null && searchForm.level !== undefined) {
      result = result.filter((d) => d.level === searchForm.level)
    }
    return result
  }, [distributorList, searchForm.keyword, searchForm.status, searchForm.level])

  const total = filteredDistributors.length
  const start = (pagination.current - 1) * pagination.pageSize
  const displayedDistributors = filteredDistributors.slice(start, start + pagination.pageSize)

  const askConfirm = (message: string, action: () => Promise<void>) => {
    setConfirmMessage(message)
    setPendingAction(() => action)
  }

  const handleConfirmAction = async () => {
    const action = pendingAction
    setConfirmMessage(null)
    setPendingAction(null)
    if (action) await action()
  }

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
    fetchDistributors(1, pagination.pageSize, searchForm)
  }

  const handleReset = () => {
    const form = { keyword: '', status: '', level: null }
    setSearchForm(form)
    setPagination((prev) => ({ ...prev, current: 1 }))
    fetchDistributors(1, pagination.pageSize, form)
  }

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, current: page }))
    fetchDistributors(page, pagination.pageSize)
  }

  const handleSizeChange = (size: number) => {
    setPagination({ current: 1, pageSize: size, total })
    fetchDistributors(1, size)
  }

  const handleAdd = () => {
    setIsEdit(false)
    setDistributorForm({ ...DEFAULT_FORM })
    setDialogVisible(true)
  }

  const handleEdit = (row: Distribution) => {
    setIsEdit(true)
    setDistributorForm({ ...row })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    try {
      if (isEdit && distributorForm.id) {
        await updateDistribution(distributorForm.id, distributorForm)
        toast.success('更新成功')
      } else {
        await createDistribution(distributorForm)
        toast.success('添加成功')
      }
      setDialogVisible(false)
      fetchDistributors()
    } catch (error: unknown) {
      toast.error((error as { message?: string })?.message || '操作失败')
      console.error('Error submitting distributor:', error)
    }
  }

  const handleDelete = (row: Distribution) =>
    askConfirm(`确定要删除分销商"${row.username}"吗？此操作不可恢复！`, async () => {
      try {
        if (row.id) {
          await deleteDistribution(row.id)
          toast.success('删除成功')
          fetchDistributors()
        }
      } catch (error) {
        toast.error('删除失败')
        console.error('Error deleting distributor:', error)
      }
    })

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
        const list = unwrapDistributionPayload<DistributionOrder[]>(response) || []
        setDistributionOrders(Array.isArray(list) ? list : [])
        setOrderDialogVisible(true)
      }
    } catch (error) {
      toast.error('获取订单列表失败')
      console.error('Error fetching orders:', error)
    }
  }

  const handleViewWithdrawals = async () => {
    await fetchWithdrawals()
    setWithdrawalDialogVisible(true)
  }

  const handleApproveWithdrawal = (row: Withdrawal) =>
    askConfirm('确定要批准提现申请吗？', async () => {
      try {
        if (row.id) {
          await approveWithdrawal(row.id)
          toast.success('批准成功')
          fetchWithdrawals()
        }
      } catch (error: unknown) {
        if (error !== 'cancel') {
          toast.error('操作失败')
          console.error('Error approving withdrawal:', error)
        }
      }
    })

  const handleRejectWithdrawal = (row: Withdrawal) => {
    setCurrentWithdrawal(row)
    setRejectReason('')
    setWithdrawalDialogVisible(false)
    setRejectDialogVisible(true)
  }

  const confirmRejectWithdrawal = async () => {
    if (!rejectReason.trim()) {
      toast.warning('请填写拒绝原因')
      return
    }
    try {
      if (currentWithdrawal?.id) {
        await rejectWithdrawal(currentWithdrawal.id, { reason: rejectReason })
        toast.success('已拒绝')
        setRejectDialogVisible(false)
        setWithdrawalDialogVisible(true)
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
        const tree = unwrapDistributionPayload<DistributionTreeNode>(response)
        if (tree) {
          setDistributionTree(tree)
          setSelectedDistributor(row)
          setTreeDialogVisible(true)
        }
      }
    } catch (error) {
      toast.error('获取分销树失败')
      console.error('Error fetching distribution tree:', error)
    }
  }

  const toggleNode = (label: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  const treeNodes = distributionTree
    ? [buildTreeNode(distributionTree, 0, expandedNodes)]
    : []

  return (
    <div className="p-6 space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-gray-600">
        <Link to="/admin/dashboard" className="hover:text-blue-600 transition-colors">
          首页
        </Link>
        <span>/</span>
        <span>营销运营</span>
        <span>/</span>
        <span className="text-gray-900 font-medium">分销管理</span>
      </nav>

      <Card>
        <CardHeader>
          <CardTitle>筛选条件</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>关键词搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={searchForm.keyword}
                  placeholder="请输入用户名"
                  className="pl-10 w-[200px]"
                  onChange={(e) =>
                    setSearchForm((prev) => ({ ...prev, keyword: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch()
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || ALL}
                onValueChange={(value) =>
                  setSearchForm((prev) => ({ ...prev, status: value === ALL ? '' : value }))
                }
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  <SelectItem value="active">激活</SelectItem>
                  <SelectItem value="inactive">停用</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>等级</Label>
              <Select
                value={searchForm.level === null ? ALL : String(searchForm.level)}
                onValueChange={(value) =>
                  setSearchForm((prev) => ({
                    ...prev,
                    level: value === ALL ? null : Number(value),
                  }))
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  <SelectItem value="1">一级分销商</SelectItem>
                  <SelectItem value="2">二级分销商</SelectItem>
                  <SelectItem value="3">三级分销商</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-2" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" /> 重置
              </Button>
              <Button className={WARNING_BTN} onClick={handleViewWithdrawals}>
                <DollarSign className="w-4 h-4 mr-2" /> 提现审核
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>分销商列表</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" /> 添加分销商
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead className="w-[100px]">用户 ID</TableHead>
                  <TableHead>用户名</TableHead>
                  <TableHead className="w-[120px]">等级</TableHead>
                  <TableHead className="w-[100px]">佣金比例</TableHead>
                  <TableHead className="w-[100px]">总收益</TableHead>
                  <TableHead className="w-[100px]">已提现</TableHead>
                  <TableHead className="w-[100px]">待提现</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[340px] text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedDistributors.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.userId}</TableCell>
                    <TableCell>{row.username}</TableCell>
                    <TableCell>
                      <Badge className={levelBadgeMap[row.level] || 'bg-gray-100 text-gray-800'}>
                        {levelMap[row.level] || `L${row.level}`}
                      </Badge>
                    </TableCell>
                    <TableCell>{(row.commissionRate * 100).toFixed(2)}%</TableCell>
                    <TableCell>¥{row.totalEarnings?.toFixed(2)}</TableCell>
                    <TableCell>¥{row.withdrawnAmount?.toFixed(2)}</TableCell>
                    <TableCell>¥{row.pendingAmount?.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={statusMap[row.status]?.variant || 'secondary'}>
                        {statusMap[row.status]?.label || row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {row.status === 'inactive' && (
                        <Button size="sm" className={SUCCESS_BTN} onClick={() => handleActivate(row)}>
                          <Check className="w-4 h-4" />
                          <span className="ml-1">激活</span>
                        </Button>
                      )}
                      {row.status === 'active' && (
                        <Button size="sm" className={WARNING_BTN} onClick={() => handleDeactivate(row)}>
                          <X className="w-4 h-4" />
                          <span className="ml-1">停用</span>
                        </Button>
                      )}
                      <Button size="sm" onClick={() => handleEdit(row)}>
                        <Edit className="w-4 h-4" />
                        <span className="ml-1">编辑</span>
                      </Button>
                      <Button size="sm" onClick={() => handleViewOrders(row)}>
                        <Eye className="w-4 h-4" />
                        <span className="ml-1">订单</span>
                      </Button>
                      <Button size="sm" onClick={() => handleViewTree(row)}>
                        <Users className="w-4 h-4" />
                        <span className="ml-1">分销树</span>
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                        <Trash2 className="w-4 h-4" />
                        <span className="ml-1">删除</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {total} 条记录</div>
            <div className="flex items-center gap-4">
              <Select
                value={String(pagination.pageSize)}
                onValueChange={(value) => handleSizeChange(Number(value))}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.current === 1}
                  onClick={() => handlePageChange(pagination.current - 1)}
                >
                  上一页
                </Button>
                <span className="text-sm">{pagination.current}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.current * pagination.pageSize >= total}
                  onClick={() => handlePageChange(pagination.current + 1)}
                >
                  下一页
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Modal
        open={dialogVisible}
        onCancel={() => setDialogVisible(false)}
        title={isEdit ? '编辑分销商' : '添加分销商'}
        width={600}
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>确定</Button>
          </>
        }
      >
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>用户 ID</Label>
            <Input
              type="number"
              min={0}
              placeholder="请输入用户 ID"
              value={distributorForm.userId ?? ''}
              onChange={(e) =>
                setDistributorForm((prev) => ({
                  ...prev,
                  userId: e.target.value ? Number(e.target.value) : undefined,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label>等级</Label>
            <Select
              value={String(distributorForm.level || 1)}
              onValueChange={(value) =>
                setDistributorForm((prev) => ({ ...prev, level: Number(value) }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="请选择等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">一级分销商</SelectItem>
                <SelectItem value="2">二级分销商</SelectItem>
                <SelectItem value="3">三级分销商</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>佣金比例</Label>
            <Input
              type="number"
              min={0}
              max={1}
              step={0.01}
              value={distributorForm.commissionRate ?? 0}
              onChange={(e) =>
                setDistributorForm((prev) => ({
                  ...prev,
                  commissionRate: Number(e.target.value),
                }))
              }
            />
            <p className="text-xs text-gray-500">范围：0-1，例如 0.1 表示 10%</p>
          </div>
          <div className="space-y-2">
            <Label>状态</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={distributorForm.status === 'active'}
                  onChange={() => setDistributorForm((prev) => ({ ...prev, status: 'active' }))}
                  className="w-4 h-4"
                />
                <span>激活</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={distributorForm.status === 'inactive'}
                  onChange={() =>
                    setDistributorForm((prev) => ({ ...prev, status: 'inactive' }))
                  }
                  className="w-4 h-4"
                />
                <span>停用</span>
              </label>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={orderDialogVisible}
        onCancel={() => setOrderDialogVisible(false)}
        title="分销订单"
        width={800}
        footer={<Button onClick={() => setOrderDialogVisible(false)}>关闭</Button>}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">订单 ID</TableHead>
              <TableHead className="w-[120px]">商品订单 ID</TableHead>
              <TableHead className="w-[100px]">分销商 ID</TableHead>
              <TableHead className="w-[100px]">订单金额</TableHead>
              <TableHead className="w-[100px]">佣金</TableHead>
              <TableHead className="w-[100px]">状态</TableHead>
              <TableHead className="w-[180px]">创建时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {distributionOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.orderId}</TableCell>
                <TableCell>{order.distributorId}</TableCell>
                <TableCell>¥{order.amount?.toFixed(2)}</TableCell>
                <TableCell>¥{order.commission?.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={orderStatusMap[order.status]?.variant || 'secondary'}>
                    {orderStatusMap[order.status]?.label || order.status}
                  </Badge>
                </TableCell>
                <TableCell>{order.createdAt}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Modal>

      <Modal
        open={withdrawalDialogVisible}
        onCancel={() => setWithdrawalDialogVisible(false)}
        title="提现审核"
        width={800}
        footer={<Button onClick={() => setWithdrawalDialogVisible(false)}>关闭</Button>}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">ID</TableHead>
              <TableHead className="w-[120px]">用户名</TableHead>
              <TableHead className="w-[100px]">提现金额</TableHead>
              <TableHead className="w-[150px]">银行账号</TableHead>
              <TableHead className="w-[100px]">状态</TableHead>
              <TableHead className="w-[180px]">申请时间</TableHead>
              <TableHead className="w-[180px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdrawals.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.id}</TableCell>
                <TableCell>{row.username}</TableCell>
                <TableCell className="text-red-600 font-medium">
                  ¥{row.amount?.toFixed(2)}
                </TableCell>
                <TableCell>
                  {row.bankAccount || row.alipayAccount || row.wechatAccount || '-'}
                </TableCell>
                <TableCell>
                  <Badge variant={row.status === 'pending' ? 'outline' : 'secondary'}>
                    {row.status === 'pending'
                      ? '待审核'
                      : row.status === 'approved'
                      ? '已批准'
                      : '已拒绝'}
                  </Badge>
                </TableCell>
                <TableCell>{row.createdAt}</TableCell>
                <TableCell className="text-right space-x-2">
                  {row.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        className={SUCCESS_BTN}
                        onClick={() => handleApproveWithdrawal(row)}
                      >
                        <Check className="w-4 h-4" />
                        <span className="ml-1">批准</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectWithdrawal(row)}
                      >
                        <X className="w-4 h-4" />
                        <span className="ml-1">拒绝</span>
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Modal>

      <Modal
        open={treeDialogVisible}
        onCancel={() => setTreeDialogVisible(false)}
        title="分销树"
        width={600}
        footer={<Button onClick={() => setTreeDialogVisible(false)}>关闭</Button>}
      >
        {selectedDistributor && (
          <div className="p-4 bg-gray-50 rounded-lg mb-4">
            <p className="mb-2">
              <strong>当前分销商：</strong>
              {selectedDistributor.username}
            </p>
            <p className="mb-2">
              <strong>等级：</strong>
              {levelMap[selectedDistributor.level]}
            </p>
            <p>
              <strong>总收益：</strong>¥{selectedDistributor.totalEarnings?.toFixed(2)}
            </p>
          </div>
        )}
        <hr className="my-4" />
        <div className="space-y-2">
          {treeNodes.map((treeNode) => (
            <DistributionTreeRow
              key={treeNode.label}
              item={treeNode}
              expandedNodes={expandedNodes}
              onToggle={toggleNode}
            />
          ))}
        </div>
      </Modal>

      <Modal
        open={rejectDialogVisible}
        onCancel={() => {
          setRejectDialogVisible(false)
          setWithdrawalDialogVisible(true)
        }}
        title="拒绝原因"
        width={400}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogVisible(false)
                setWithdrawalDialogVisible(true)
              }}
            >
              取消
            </Button>
            <Button variant="destructive" onClick={confirmRejectWithdrawal}>
              确认拒绝
            </Button>
          </>
        }
      >
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>请填写拒绝原因</Label>
            <textarea
              value={rejectReason}
              className="w-full min-h-[100px] p-2 border rounded-md resize-none"
              rows={4}
              placeholder="请输入拒绝原因"
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={confirmMessage !== null}
        onCancel={() => {
          setConfirmMessage(null)
          setPendingAction(null)
        }}
        title="操作确认"
        width={420}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmMessage(null)
                setPendingAction(null)
              }}
            >
              取消
            </Button>
            <Button onClick={handleConfirmAction}>确定</Button>
          </>
        }
      >
        <div className="py-4">{confirmMessage}</div>
      </Modal>
    </div>
  )
}

export default DistributionPage
