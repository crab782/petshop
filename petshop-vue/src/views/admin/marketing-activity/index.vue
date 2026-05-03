<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Play, Square, BarChart3 } from 'lucide-vue-next'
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
  getFlashSales,
  createGroupBuyingActivity,
  updateGroupBuyingActivity,
  deleteGroupBuyingActivity,
  startGroupBuying,
  endGroupBuying,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  startFlashSale,
  endFlashSale,
  type GroupBuyingActivity,
  type FlashSale
} from '@/api/platform-operations'

interface Activity {
  id: number
  type: 'group' | 'flash'
  title: string
  description?: string
  productId?: number
  serviceName?: string
  groupSize?: number
  groupPrice?: number
  flashPrice?: number
  originalPrice: number
  stock?: number
  soldCount?: number
  participationCount?: number
  successfulGroups?: number
  startDate: string
  endDate: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentActivity = ref<Partial<Activity>>({})
const currentStats = ref<any>(null)

const searchForm = ref({
  keyword: '',
  status: ''
})

const pagination = ref({
  page: 1,
  size: 10,
  total: 0
})

const activityList = ref<Activity[]>([])
const activityType = ref<'group' | 'flash'>('group')

const fetchActivities = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      size: pagination.value.size,
      status: searchForm.value.status || undefined
    }
    
    let response
    if (activityType.value === 'group') {
      response = await getGroupBuyingActivities(params)
      if (response.data && response.data.data) {
        const data = response.data.data as any
        activityList.value = (data.data || []).map((item: GroupBuyingActivity) => ({
          id: item.id,
          type: 'group',
          title: item.title,
          description: item.description,
          productId: item.productId,
          serviceName: item.serviceName,
          groupSize: item.groupSize,
          groupPrice: item.groupPrice,
          originalPrice: item.originalPrice,
          participationCount: item.participationCount,
          successfulGroups: item.successfulGroups,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }))
        pagination.value.total = data.total || 0
      }
    } else {
      response = await getFlashSales(params)
      if (response.data && response.data.data) {
        const data = response.data.data as any
        activityList.value = (data.data || []).map((item: FlashSale) => ({
          id: item.id,
          type: 'flash',
          title: item.title,
          description: item.description,
          productId: item.productId,
          serviceName: item.serviceName,
          flashPrice: item.flashPrice,
          originalPrice: item.originalPrice,
          stock: item.stock,
          soldCount: item.soldCount,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }))
        pagination.value.total = data.total || 0
      }
    }
  } catch (error) {
    toast.error('获取活动列表失败')
    console.error('Error fetching activities:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchActivities()
}

const handleReset = () => {
  searchForm.value.keyword = ''
  searchForm.value.status = ''
  pagination.value.page = 1
  fetchActivities()
}

const handleAdd = () => {
  currentActivity.value = {
    type: activityType.value,
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Activity) => {
  currentActivity.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = async (row: Activity) => {
  if (!confirm('确定要删除该活动吗？')) return
  try {
    if (row.type === 'group') {
      await deleteGroupBuyingActivity(row.id)
    } else {
      await deleteFlashSale(row.id)
    }
    toast.success('删除成功')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
    }
  }
}

const handleSubmit = async () => {
  try {
    const data: any = {
      title: currentActivity.value.title,
      description: currentActivity.value.description,
      originalPrice: Number(currentActivity.value.originalPrice),
      startDate: currentActivity.value.startDate,
      endDate: currentActivity.value.endDate,
      status: currentActivity.value.status
    }
    
    if (activityType.value === 'group') {
      data.groupSize = Number(currentActivity.value.groupSize)
      data.groupPrice = Number(currentActivity.value.groupPrice)
      if (currentActivity.value.id) {
        await updateGroupBuyingActivity(currentActivity.value.id, data)
      } else {
        await createGroupBuyingActivity(data)
      }
    } else {
      data.flashPrice = Number(currentActivity.value.flashPrice)
      data.stock = Number(currentActivity.value.stock || 0)
      if (currentActivity.value.id) {
        await updateFlashSale(currentActivity.value.id, data)
      } else {
        await createFlashSale(data)
      }
    }
    
    toast.success('保存成功')
    dialogVisible.value = false
    fetchActivities()
  } catch (error) {
    toast.error('保存失败')
    console.error('Error saving activity:', error)
  }
}

const handleStart = async (row: Activity) => {
  if (!confirm('确定要启动该活动吗？')) return
  try {
    if (row.type === 'group') {
      await startGroupBuying(row.id)
    } else {
      await startFlashSale(row.id)
    }
    toast.success('活动已启动')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('启动失败')
    }
  }
}

const handleEnd = async (row: Activity) => {
  if (!confirm('确定要结束该活动吗？')) return
  try {
    if (row.type === 'group') {
      await endGroupBuying(row.id)
    } else {
      await endFlashSale(row.id)
    }
    toast.success('活动已结束')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('结束失败')
    }
  }
}

const handleViewStats = async (row: Activity) => {
  currentStats.value = row
  statsDialogVisible.value = true
}

const handlePageChange = (page: number) => {
  pagination.value.page = page
  fetchActivities()
}

const handleSizeChange = (size: number) => {
  pagination.value.size = size
  pagination.value.page = 1
  fetchActivities()
}

const getStatusBadgeClass = (status: string) => {
  const classMap: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '未开始',
    active: '进行中',
    completed: '已结束',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const switchActivityType = () => {
  activityType.value = activityType.value === 'group' ? 'flash' : 'group'
  pagination.value.page = 1
  fetchActivities()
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
      <span class="text-gray-900 font-medium">营销活动管理</span>
    </nav>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <CardTitle>营销活动管理</CardTitle>
            <div class="flex rounded-md overflow-hidden border">
              <button
                :class="[
                  'px-3 py-1.5 text-sm transition-colors',
                  activityType === 'group'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                ]"
                @click="switchActivityType"
              >
                拼团活动
              </button>
              <button
                :class="[
                  'px-3 py-1.5 text-sm transition-colors',
                  activityType === 'flash'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                ]"
                @click="switchActivityType"
              >
                秒杀活动
              </button>
            </div>
          </div>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" /> 创建活动
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="space-y-2">
            <Label>活动名称</Label>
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
            <Label>活动状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">未开始</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="completed">已结束</SelectItem>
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

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">活动 ID</TableHead>
              <TableHead>活动名称</TableHead>
              <TableHead v-if="activityType === 'group'" class="w-[200px]">价格信息</TableHead>
              <TableHead v-if="activityType === 'group'" class="w-[150px]">成团信息</TableHead>
              <TableHead v-if="activityType === 'flash'" class="w-[200px]">价格信息</TableHead>
              <TableHead v-if="activityType === 'flash'" class="w-[150px]">库存销量</TableHead>
              <TableHead class="w-[160px]">开始时间</TableHead>
              <TableHead class="w-[160px]">结束时间</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[280px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in activityList" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.title }}</TableCell>
              
              <template v-if="activityType === 'group'">
                <TableCell>
                  <div>原价：¥{{ row.originalPrice }}</div>
                  <div class="text-red-600">拼团价：¥{{ row.groupPrice }}</div>
                </TableCell>
                <TableCell>
                  <div>{{ row.groupSize }}人团</div>
                  <div>参与：{{ row.participationCount }}</div>
                </TableCell>
              </template>
              
              <template v-else>
                <TableCell>
                  <div>原价：¥{{ row.originalPrice }}</div>
                  <div class="text-red-600">秒杀价：¥{{ row.flashPrice }}</div>
                </TableCell>
                <TableCell>
                  <div>库存：{{ row.stock }}</div>
                  <div>已售：{{ row.soldCount }}</div>
                </TableCell>
              </template>
              
              <TableCell>{{ new Date(row.startDate).toLocaleString('zh-CN') }}</TableCell>
              <TableCell>{{ new Date(row.endDate).toLocaleString('zh-CN') }}</TableCell>
              <TableCell>
                <Badge :class="getStatusBadgeClass(row.status)">
                  {{ getStatusLabel(row.status) }}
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
                  <span class="ml-1">启动</span>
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
                <Button size="sm" @click="handleViewStats(row)">
                  <BarChart3 class="w-4 h-4" />
                  <span class="ml-1">统计</span>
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
            <Select :model-value="String(pagination.size)" @update:model-value="handleSizeChange(Number($event))">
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
                :disabled="pagination.page === 1"
                @click="handlePageChange(pagination.page - 1)"
              >
                上一页
              </Button>
              <span class="text-sm">{{ pagination.page }}</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page * pagination.size >= pagination.total"
                @click="handlePageChange(pagination.page + 1)"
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
          <DialogTitle>{{ currentActivity.id ? '编辑活动' : '创建活动' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>活动标题 <span class="text-red-500">*</span></Label>
            <Input v-model="currentActivity.title" placeholder="请输入活动标题" />
          </div>
          <div class="space-y-2">
            <Label>活动描述</Label>
            <textarea
              v-model="currentActivity.description"
              class="w-full min-h-[80px] p-2 border rounded-md resize-none"
              rows="3"
              placeholder="请输入活动描述"
            ></textarea>
          </div>
          <div class="space-y-2">
            <Label>原价 <span class="text-red-500">*</span></Label>
            <Input
              v-model="currentActivity.originalPrice"
              type="number"
              :min="0"
              :step="0.01"
            />
          </div>
          
          <template v-if="activityType === 'group'">
            <div class="space-y-2">
              <Label>拼团价格 <span class="text-red-500">*</span></Label>
              <Input
                v-model="currentActivity.groupPrice"
                type="number"
                :min="0"
                :step="0.01"
              />
            </div>
            <div class="space-y-2">
              <Label>成团人数 <span class="text-red-500">*</span></Label>
              <Input
                v-model="currentActivity.groupSize"
                type="number"
                :min="2"
              />
            </div>
          </template>
          
          <template v-else>
            <div class="space-y-2">
              <Label>秒杀价格 <span class="text-red-500">*</span></Label>
              <Input
                v-model="currentActivity.flashPrice"
                type="number"
                :min="0"
                :step="0.01"
              />
            </div>
            <div class="space-y-2">
              <Label>库存数量 <span class="text-red-500">*</span></Label>
              <Input
                v-model="currentActivity.stock"
                type="number"
                :min="0"
              />
            </div>
          </template>
          
          <div class="space-y-2">
            <Label>开始时间 <span class="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              v-model="currentActivity.startDate"
              class="w-full p-2 border rounded-md"
            />
          </div>
          <div class="space-y-2">
            <Label>结束时间 <span class="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              v-model="currentActivity.endDate"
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

    <Dialog v-model:open="statsDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>活动效果统计</DialogTitle>
        </DialogHeader>
        <div v-if="currentStats" class="py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">活动名称</span>
              <p class="font-medium">{{ currentStats.title }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">活动状态</span>
              <p><Badge :class="getStatusBadgeClass(currentStats.status)">{{ getStatusLabel(currentStats.status) }}</Badge></p>
            </div>
            
            <template v-if="activityType === 'group'">
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">参与人数</span>
                <p class="font-medium">{{ currentStats.participationCount || 0 }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">成团数量</span>
                <p class="font-medium">{{ currentStats.successfulGroups || 0 }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">拼团价格</span>
                <p class="font-medium">¥{{ currentStats.groupPrice }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">成团人数</span>
                <p class="font-medium">{{ currentStats.groupSize }}人</p>
              </div>
            </template>
            
            <template v-else>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">库存数量</span>
                <p class="font-medium">{{ currentStats.stock || 0 }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">已售数量</span>
                <p class="font-medium">{{ currentStats.soldCount || 0 }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">秒杀价格</span>
                <p class="font-medium">¥{{ currentStats.flashPrice }}</p>
              </div>
              <div class="p-3 bg-gray-50 rounded">
                <span class="text-sm text-gray-500">原价</span>
                <p class="font-medium">¥{{ currentStats.originalPrice }}</p>
              </div>
            </template>
            
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">开始时间</span>
              <p class="font-medium">{{ new Date(currentStats.startDate).toLocaleString('zh-CN') }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">结束时间</span>
              <p class="font-medium">{{ new Date(currentStats.endDate).toLocaleString('zh-CN') }}</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button @click="statsDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
