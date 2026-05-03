<script setup lang="ts">
defineOptions({
  name: 'Distribution'
})

import { ref, computed, onMounted } from 'vue'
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
} from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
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
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-gray-600">
      <RouterLink to="/admin/dashboard" class="hover:text-blue-600 transition-colors">首页</RouterLink>
      <span>/</span>
      <span>营销运营</span>
      <span>/</span>
      <span class="text-gray-900 font-medium">分销管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>筛选条件</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <Label>关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入用户名"
                class="pl-10 w-[200px]"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="active">激活</SelectItem>
                <SelectItem value="inactive">停用</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>等级</Label>
            <Select v-model="searchForm.level">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="null">全部</SelectItem>
                <SelectItem :value="1">一级分销商</SelectItem>
                <SelectItem :value="2">二级分销商</SelectItem>
                <SelectItem :value="3">三级分销商</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" /> 重置
            </Button>
            <Button variant="warning" @click="handleViewWithdrawals">
              <DollarSign class="w-4 h-4 mr-2" /> 提现审核
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>分销商列表</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" /> 添加分销商
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead class="w-[100px]">用户 ID</TableHead>
              <TableHead>用户名</TableHead>
              <TableHead class="w-[120px]">等级</TableHead>
              <TableHead class="w-[100px]">佣金比例</TableHead>
              <TableHead class="w-[100px]">总收益</TableHead>
              <TableHead class="w-[100px]">已提现</TableHead>
              <TableHead class="w-[100px]">待提现</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[340px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in filteredDistributors" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.userId }}</TableCell>
              <TableCell>{{ row.username }}</TableCell>
              <TableCell>
                <Badge :class="levelBadgeMap[row.level] || 'bg-gray-100 text-gray-800'">
                  {{ levelMap[row.level] || `L${row.level}` }}
                </Badge>
              </TableCell>
              <TableCell>{{ (row.commissionRate * 100).toFixed(2) }}%</TableCell>
              <TableCell>¥{{ row.totalEarnings?.toFixed(2) }}</TableCell>
              <TableCell>¥{{ row.withdrawnAmount?.toFixed(2) }}</TableCell>
              <TableCell>¥{{ row.pendingAmount?.toFixed(2) }}</TableCell>
              <TableCell>
                <Badge :variant="statusMap[row.status]?.variant as any || 'secondary'">
                  {{ statusMap[row.status]?.label || row.status }}
                </Badge>
              </TableCell>
              <TableCell class="text-right space-x-2">
                <Button
                  v-if="row.status === 'inactive'"
                  size="sm"
                  variant="success"
                  @click="handleActivate(row)"
                >
                  <Check class="w-4 h-4" />
                  <span class="ml-1">激活</span>
                </Button>
                <Button
                  v-if="row.status === 'active'"
                  size="sm"
                  variant="warning"
                  @click="handleDeactivate(row)"
                >
                  <X class="w-4 h-4" />
                  <span class="ml-1">停用</span>
                </Button>
                <Button size="sm" @click="handleEdit(row)">
                  <Edit class="w-4 h-4" />
                  <span class="ml-1">编辑</span>
                </Button>
                <Button size="sm" @click="handleViewOrders(row)">
                  <Eye class="w-4 h-4" />
                  <span class="ml-1">订单</span>
                </Button>
                <Button size="sm" @click="handleViewTree(row)">
                  <Users class="w-4 h-4" />
                  <span class="ml-1">分销树</span>
                </Button>
                <Button size="sm" variant="destructive" @click="handleDelete(row)">
                  <Trash2 class="w-4 h-4" />
                  <span class="ml-1">删除</span>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select :model-value="String(pagination.pageSize)" @update:model-value="handleSizeChange(Number($event))">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
              <span class="text-sm">{{ pagination.current }}</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.current * pagination.pageSize >= pagination.total"
                @click="handlePageChange(pagination.current + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>用户 ID</Label>
            <Input
              v-model="distributorForm.userId"
              type="number"
              :min="0"
              placeholder="请输入用户 ID"
            />
          </div>
          <div class="space-y-2">
            <Label>等级</Label>
            <Select v-model="distributorForm.level">
              <SelectTrigger>
                <SelectValue placeholder="请选择等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="1">一级分销商</SelectItem>
                <SelectItem :value="2">二级分销商</SelectItem>
                <SelectItem :value="3">三级分销商</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>佣金比例</Label>
            <Input
              v-model="distributorForm.commissionRate"
              type="number"
              :min="0"
              :max="1"
              :step="0.01"
            />
            <p class="text-xs text-gray-500">范围：0-1，例如 0.1 表示 10%</p>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="distributorForm.status" value="active" class="w-4 h-4" />
                <span>激活</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="distributorForm.status" value="inactive" class="w-4 h-4" />
                <span>停用</span>
              </label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="orderDialogVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>分销订单</DialogTitle>
        </DialogHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[100px]">订单 ID</TableHead>
              <TableHead class="w-[120px]">商品订单 ID</TableHead>
              <TableHead class="w-[100px]">分销商 ID</TableHead>
              <TableHead class="w-[100px]">订单金额</TableHead>
              <TableHead class="w-[100px]">佣金</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">创建时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="order in distributionOrders" :key="order.id">
              <TableCell>{{ order.id }}</TableCell>
              <TableCell>{{ order.orderId }}</TableCell>
              <TableCell>{{ order.distributorId }}</TableCell>
              <TableCell>¥{{ order.amount?.toFixed(2) }}</TableCell>
              <TableCell>¥{{ order.commission?.toFixed(2) }}</TableCell>
              <TableCell>
                <Badge :variant="orderStatusMap[order.status]?.variant as any || 'secondary'">
                  {{ orderStatusMap[order.status]?.label || order.status }}
                </Badge>
              </TableCell>
              <TableCell>{{ order.createdAt }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DialogFooter>
          <Button @click="orderDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="withdrawalDialogVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>提现审核</DialogTitle>
        </DialogHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead class="w-[120px]">用户名</TableHead>
              <TableHead class="w-[100px]">提现金额</TableHead>
              <TableHead class="w-[150px]">银行账号</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">申请时间</TableHead>
              <TableHead class="w-[180px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in withdrawals" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.username }}</TableCell>
              <TableCell class="text-red-600 font-medium">¥{{ row.amount?.toFixed(2) }}</TableCell>
              <TableCell>{{ row.bankAccount || row.alipayAccount || row.wechatAccount || '-' }}</TableCell>
              <TableCell>
                <Badge :variant="row.status === 'pending' ? 'warning' : 'secondary'">
                  {{ row.status === 'pending' ? '待审核' : row.status === 'approved' ? '已批准' : '已拒绝' }}
                </Badge>
              </TableCell>
              <TableCell>{{ row.createdAt }}</TableCell>
              <TableCell class="text-right space-x-2">
                <Button
                  v-if="row.status === 'pending'"
                  size="sm"
                  variant="success"
                  @click="handleApproveWithdrawal(row)"
                >
                  <Check class="w-4 h-4" />
                  <span class="ml-1">批准</span>
                </Button>
                <Button
                  v-if="row.status === 'pending'"
                  size="sm"
                  variant="destructive"
                  @click="handleRejectWithdrawal(row)"
                >
                  <X class="w-4 h-4" />
                  <span class="ml-1">拒绝</span>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DialogFooter>
          <Button @click="withdrawalDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="treeDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>分销树</DialogTitle>
        </DialogHeader>
        <div v-if="selectedDistributor" class="p-4 bg-gray-50 rounded-lg mb-4">
          <p class="mb-2"><strong>当前分销商：</strong>{{ selectedDistributor.username }}</p>
          <p class="mb-2"><strong>等级：</strong>{{ levelMap[selectedDistributor.level] }}</p>
          <p><strong>总收益：</strong>¥{{ selectedDistributor.totalEarnings?.toFixed(2) }}</p>
        </div>
        <hr class="my-4" />
        <div class="space-y-2">
          <template v-for="treeNode in treeNodes" :key="treeNode.label">
            <div class="space-y-2">
              <div
                class="flex items-center gap-2 p-2 rounded hover:bg-gray-100 cursor-pointer"
                :style="{ paddingLeft: `${treeNode.level * 20 + 8}px` }"
                @click="toggleNode(treeNode.label)"
              >
                <ChevronDown v-if="treeNode.hasChildren && treeNode.isExpanded" class="w-4 h-4 text-gray-500" />
                <ChevronUp v-else-if="treeNode.hasChildren" class="w-4 h-4 text-gray-500" />
                <span v-else class="w-4"></span>
                <span>{{ treeNode.label }}</span>
              </div>
              <template v-if="treeNode.isExpanded">
                <div v-for="child in treeNode.children" :key="child.label">
                  <div
                    class="flex items-center gap-2 p-2 rounded hover:bg-gray-100 cursor-pointer"
                    :style="{ paddingLeft: `${child.level * 20 + 8}px` }"
                    @click="toggleNode(child.label)"
                  >
                    <ChevronDown v-if="child.hasChildren && child.isExpanded" class="w-4 h-4 text-gray-500" />
                    <ChevronUp v-else-if="child.hasChildren" class="w-4 h-4 text-gray-500" />
                    <span v-else class="w-4"></span>
                    <span>{{ child.label }}</span>
                  </div>
                </div>
              </template>
            </div>
          </template>
        </div>
        <DialogFooter>
          <Button @click="treeDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="rejectDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>拒绝原因</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>请填写拒绝原因</Label>
            <textarea
              v-model="rejectReason"
              class="w-full min-h-[100px] p-2 border rounded-md resize-none"
              rows="4"
              placeholder="请输入拒绝原因"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="rejectDialogVisible = false; withdrawalDialogVisible = true">取消</Button>
          <Button variant="destructive" @click="confirmRejectWithdrawal">确认拒绝</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
