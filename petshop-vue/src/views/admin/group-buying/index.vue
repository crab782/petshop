<script setup lang="ts">
defineOptions({
  name: 'GroupBuying'
})

import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Play, Square, Eye } from 'lucide-vue-next'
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
  getGroupBuyingActivities,
  createGroupBuyingActivity,
  updateGroupBuyingActivity,
  deleteGroupBuyingActivity,
  startGroupBuying,
  endGroupBuying,
  getGroupOrders,
  type GroupBuyingActivity,
  type GroupOrder
} from '@/api/platform-operations'

const loading = ref(false)
const activityList = ref<GroupBuyingActivity[]>([])
const selectedActivities = ref<GroupBuyingActivity[]>([])

const searchForm = ref({
  keyword: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const orderDialogVisible = ref(false)
const dialogTitle = computed(() => isEdit.value ? '编辑活动' : '创建活动')
const isEdit = ref(false)

const activityForm = ref<Partial<GroupBuyingActivity>>({
  title: '',
  description: '',
  productId: undefined,
  serviceName: '',
  groupSize: 3,
  groupPrice: 0,
  originalPrice: 0,
  startDate: '',
  endDate: '',
  status: 'pending'
})

const groupOrders = ref<GroupOrder[]>([])

const statusMap: Record<string, { label: string; variant: string }> = {
  pending: { label: '未开始', variant: 'secondary' },
  active: { label: '进行中', variant: 'success' },
  completed: { label: '已完成', variant: 'warning' },
  cancelled: { label: '已取消', variant: 'destructive' }
}

const filteredActivities = computed(() => {
  let result = [...activityList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(activity =>
      activity.title.toLowerCase().includes(query) ||
      (activity.description && activity.description.toLowerCase().includes(query))
    )
  }

  if (searchForm.value.status) {
    result = result.filter(activity => activity.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const fetchActivities = async () => {
  loading.value = true
  try {
    const response = await getGroupBuyingActivities({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status
    })
    if (response.code === 200 && response.data) {
      activityList.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    toast.error('获取活动列表失败')
    console.error('Error fetching activities:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchActivities()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: ''
  }
  pagination.value.current = 1
  fetchActivities()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  fetchActivities()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  fetchActivities()
}

const handleAdd = () => {
  isEdit.value = false
  activityForm.value = {
    title: '',
    description: '',
    groupSize: 3,
    groupPrice: 0,
    originalPrice: 0,
    startDate: '',
    endDate: '',
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: GroupBuyingActivity) => {
  isEdit.value = true
  activityForm.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value && activityForm.value.id) {
      await updateGroupBuyingActivity(activityForm.value.id, activityForm.value)
      toast.success('更新成功')
    } else {
      await createGroupBuyingActivity(activityForm.value)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchActivities()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
    console.error('Error submitting activity:', error)
  }
}

const handleDelete = async (row: GroupBuyingActivity) => {
  if (!confirm(`确定要删除活动"${row.title}"吗？此操作不可恢复！`)) return
  try {
    if (row.id) {
      await deleteGroupBuyingActivity(row.id)
      toast.success('删除成功')
      fetchActivities()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
      console.error('Error deleting activity:', error)
    }
  }
}

const handleStart = async (row: GroupBuyingActivity) => {
  if (!confirm(`确定要开始活动"${row.title}"吗？`)) return
  try {
    if (row.id) {
      await startGroupBuying(row.id)
      toast.success('活动已开始')
      fetchActivities()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('操作失败')
      console.error('Error starting activity:', error)
    }
  }
}

const handleEnd = async (row: GroupBuyingActivity) => {
  if (!confirm(`确定要结束活动"${row.title}"吗？`)) return
  try {
    if (row.id) {
      await endGroupBuying(row.id)
      toast.success('活动已结束')
      fetchActivities()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('操作失败')
      console.error('Error ending activity:', error)
    }
  }
}

const handleViewOrders = async (row: GroupBuyingActivity) => {
  try {
    if (row.id) {
      const response = await getGroupOrders(row.id)
      if (response.code === 200 && response.data) {
        groupOrders.value = Array.isArray(response.data) ? response.data : []
        orderDialogVisible.value = true
      }
    }
  } catch (error) {
    toast.error('获取订单列表失败')
    console.error('Error fetching orders:', error)
  }
}

onMounted(() => {
  fetchActivities()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-gray-600">
      <RouterLink to="/admin/dashboard" class="hover:text-blue-600 transition-colors">首页</RouterLink>
      <span>/</span>
      <span>营销运营</span>
      <span>/</span>
      <span class="text-gray-900 font-medium">拼团活动</span>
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
                placeholder="请输入活动名称"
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
                <SelectItem value="pending">未开始</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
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
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>活动列表</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" /> 创建活动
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
              <TableHead>活动名称</TableHead>
              <TableHead class="w-[100px]">拼团人数</TableHead>
              <TableHead class="w-[120px]">拼团价格</TableHead>
              <TableHead class="w-[120px]">原价</TableHead>
              <TableHead class="w-[160px]">开始时间</TableHead>
              <TableHead class="w-[160px]">结束时间</TableHead>
              <TableHead class="w-[100px]">参与人数</TableHead>
              <TableHead class="w-[80px]">成团数</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[320px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in filteredActivities" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.title }}</TableCell>
              <TableCell>{{ row.groupSize }}</TableCell>
              <TableCell class="text-red-600 font-medium">¥{{ row.groupPrice?.toFixed(2) }}</TableCell>
              <TableCell class="text-gray-400 line-through">¥{{ row.originalPrice?.toFixed(2) }}</TableCell>
              <TableCell>{{ row.startDate }}</TableCell>
              <TableCell>{{ row.endDate }}</TableCell>
              <TableCell>{{ row.participationCount }}</TableCell>
              <TableCell>{{ row.successfulGroups }}</TableCell>
              <TableCell>
                <Badge :variant="statusMap[row.status]?.variant as any || 'secondary'">
                  {{ statusMap[row.status]?.label || row.status }}
                </Badge>
              </TableCell>
              <TableCell class="text-right space-x-2">
                <Button
                  v-if="row.status === 'pending'"
                  size="sm"
                  variant="success"
                  @click="handleStart(row)"
                >
                  <Play class="w-4 h-4" />
                  <span class="ml-1">开始</span>
                </Button>
                <Button
                  v-if="row.status === 'active'"
                  size="sm"
                  variant="warning"
                  @click="handleEnd(row)"
                >
                  <Square class="w-4 h-4" />
                  <span class="ml-1">结束</span>
                </Button>
                <Button size="sm" @click="handleEdit(row)">
                  <Edit class="w-4 h-4" />
                  <span class="ml-1">编辑</span>
                </Button>
                <Button size="sm" @click="handleViewOrders(row)">
                  <Eye class="w-4 h-4" />
                  <span class="ml-1">订单</span>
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
      <DialogContent class="max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>活动名称 <span class="text-red-500">*</span></Label>
            <Input v-model="activityForm.title" placeholder="请输入活动名称" />
          </div>
          <div class="space-y-2">
            <Label>活动描述</Label>
            <textarea
              v-model="activityForm.description"
              class="w-full min-h-[80px] p-2 border rounded-md resize-none"
              rows="3"
              placeholder="请输入活动描述"
            ></textarea>
          </div>
          <div class="space-y-2">
            <Label>商品 ID</Label>
            <Input
              v-model="activityForm.productId"
              type="number"
              :min="0"
              placeholder="关联商品 ID"
            />
          </div>
          <div class="space-y-2">
            <Label>服务名称</Label>
            <Input v-model="activityForm.serviceName" placeholder="关联服务名称" />
          </div>
          <div class="space-y-2">
            <Label>拼团人数 <span class="text-red-500">*</span></Label>
            <Input
              v-model="activityForm.groupSize"
              type="number"
              :min="2"
              :max="10"
            />
          </div>
          <div class="space-y-2">
            <Label>拼团价格 <span class="text-red-500">*</span></Label>
            <Input
              v-model="activityForm.groupPrice"
              type="number"
              :min="0"
              :step="0.1"
            />
          </div>
          <div class="space-y-2">
            <Label>原价 <span class="text-red-500">*</span></Label>
            <Input
              v-model="activityForm.originalPrice"
              type="number"
              :min="0"
            />
          </div>
          <div class="space-y-2">
            <Label>开始时间 <span class="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              v-model="activityForm.startDate"
              class="w-full p-2 border rounded-md"
            />
          </div>
          <div class="space-y-2">
            <Label>结束时间 <span class="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              v-model="activityForm.endDate"
              class="w-full p-2 border rounded-md"
            />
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
          <DialogTitle>拼团订单</DialogTitle>
        </DialogHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[100px]">订单 ID</TableHead>
              <TableHead class="w-[100px]">活动 ID</TableHead>
              <TableHead class="w-[100px]">用户 ID</TableHead>
              <TableHead class="w-[100px]">团 ID</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">支付时间</TableHead>
              <TableHead class="w-[180px]">创建时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="order in groupOrders" :key="order.id">
              <TableCell>{{ order.id }}</TableCell>
              <TableCell>{{ order.activityId }}</TableCell>
              <TableCell>{{ order.userId }}</TableCell>
              <TableCell>{{ order.groupId }}</TableCell>
              <TableCell>
                <Badge :variant="order.status === 'success' ? 'success' : order.status === 'pending' ? 'warning' : 'destructive'">
                  {{ order.status === 'success' ? '成功' : order.status === 'pending' ? '待成团' : '失败' }}
                </Badge>
              </TableCell>
              <TableCell>{{ order.paidAt }}</TableCell>
              <TableCell>{{ order.createdAt }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DialogFooter>
          <Button @click="orderDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
