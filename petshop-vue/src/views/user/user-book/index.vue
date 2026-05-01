<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Calendar, Clock, Eye, X, Loader2 } from 'lucide-vue-next'
import { getUserAppointments, cancelAppointment, type Appointment } from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

const router = useRouter()
const loading = ref(false)
const appointments = ref<Appointment[]>([])
const statusFilter = ref<string>('全部')
const searchKeyword = ref('')
const dateRange = ref<{ start: string; end: string }>({ start: '', end: '' })
const cancelDialogVisible = ref(false)
const currentCancelId = ref<number | null>(null)
const detailDialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)

const statusOptions = [
  { label: '全部', value: '全部' },
  { label: '待处理', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const statusMap: Record<string, string> = {
  'pending': '待处理',
  'confirmed': '已确认',
  'completed': '已完成',
  'cancelled': '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'confirmed': 'bg-blue-100 text-blue-800',
    'completed': 'bg-green-100 text-green-800',
    'cancelled': 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const filteredAppointments = computed(() => {
  let filtered = [...appointments.value]

  if (statusFilter.value !== '全部') {
    filtered = filtered.filter(item => item.status === statusFilter.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.id.toString().includes(keyword) ||
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword)
    )
  }

  if (dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)
    filtered = filtered.filter(item => {
      const appointmentDate = new Date(item.appointmentTime)
      return appointmentDate >= startDate && appointmentDate <= endDate
    })
  }

  return filtered.sort((a, b) => {
    return new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()
  })
})

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getUserAppointments()
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
  } catch {
    ElMessage.error('获取预约列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
}

const handleDetail = (row: Appointment) => {
  currentAppointment.value = row
  detailDialogVisible.value = true
}

const handleCancel = (row: Appointment) => {
  currentCancelId.value = row.id
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentCancelId.value) return
  try {
    await cancelAppointment(currentCancelId.value)
    ElMessage.success('取消预约成功')
    cancelDialogVisible.value = false
    fetchAppointments()
  } catch {
    ElMessage.error('取消预约失败')
  }
}

const canCancel = (status: string) => {
  return status === 'pending' || status === 'confirmed'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchAppointments()
})
</script>

<template>
  <div class="user-book min-h-screen p-5 bg-gray-50">
    <div class="page-header mb-6 text-center">
      <h1 class="page-title text-3xl font-bold text-gray-800 m-0 mb-2">我的预约记录</h1>
      <p class="page-desc text-sm text-gray-500 m-0">查看和管理您的服务预约</p>
    </div>

    <div class="book-content max-w-[1200px] mx-auto">
      <Card class="filter-card mb-6 rounded-lg">
        <CardContent class="p-4">
          <div class="filter-section flex items-center flex-wrap gap-4 py-2">
            <div class="search-box flex-1 min-w-[200px]">
              <div class="relative">
                <Input
                  v-model="searchKeyword"
                  placeholder="搜索预约编号、服务名称或商家"
                  class="pl-9"
                  @keyup.enter="handleSearch"
                />
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div class="date-filter flex items-center gap-2">
              <Input
                v-model="dateRange.start"
                type="date"
                class="w-[150px]"
              />
              <span class="text-gray-500">至</span>
              <Input
                v-model="dateRange.end"
                type="date"
                class="w-[150px]"
              />
            </div>
            <div class="status-filter flex items-center gap-3">
              <span class="filter-label text-sm text-gray-600 font-medium">状态：</span>
              <div class="filter-buttons flex flex-wrap gap-2">
                <Button
                  v-for="option in statusOptions"
                  :key="option.value"
                  :variant="statusFilter === option.value ? 'default' : 'outline'"
                  size="sm"
                  @click="statusFilter = option.value"
                >
                  {{ option.label }}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="appointments-card rounded-lg mb-6">
        <CardContent class="p-0">
          <div v-if="loading" class="flex justify-center py-16">
            <Loader2 class="w-8 h-8 animate-spin text-green-500" />
          </div>
          
          <div v-else-if="filteredAppointments.length === 0" class="text-center py-16 text-gray-500">
            暂无预约记录
          </div>

          <div v-else class="overflow-x-auto">
            <table class="appointments-table w-full">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50">
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">预约编号</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">商家名称</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">预约时间</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">状态</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="row in filteredAppointments" 
                  :key="row.id"
                  class="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td class="px-4 py-3">
                    <span class="appointment-id font-medium text-blue-500">#{{ row.id }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <div class="service-name font-medium text-gray-800">{{ row.serviceName }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="merchant-name text-gray-600 text-sm">{{ row.merchantName }}</div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div class="appointment-time flex items-center justify-center gap-1 text-sm text-gray-600">
                      <Clock class="w-4 h-4" />
                      {{ formatDate(row.appointmentTime) }}
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <Badge :class="statusTagType(row.status)" class="text-xs rounded-full px-3 py-1">
                      {{ statusMap[row.status] || row.status }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <Button variant="ghost" size="sm" @click="handleDetail(row)" class="flex items-center gap-1">
                        <Eye class="w-4 h-4" />
                        详情
                      </Button>
                      <Button 
                        v-if="canCancel(row.status)" 
                        variant="ghost" 
                        size="sm" 
                        class="flex items-center gap-1 text-red-500 hover:text-red-600 hover:bg-red-50"
                        @click="handleCancel(row)"
                      >
                        <X class="w-4 h-4" />
                        取消
                      </Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div class="stats-section mt-6">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card class="stat-card text-center p-5 rounded-lg">
            <div class="stat-value text-3xl font-bold text-gray-800">{{ Array.isArray(appointments) ? appointments.length : 0 }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">总预约数</div>
          </Card>
          <Card class="stat-card text-center p-5 rounded-lg">
            <div class="stat-value text-3xl font-bold text-yellow-500">{{ Array.isArray(appointments) ? appointments.filter((a: any) => a.status === 'pending').length : 0 }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">待处理</div>
          </Card>
          <Card class="stat-card text-center p-5 rounded-lg">
            <div class="stat-value text-3xl font-bold text-blue-500">{{ Array.isArray(appointments) ? appointments.filter((a: any) => a.status === 'confirmed').length : 0 }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">已确认</div>
          </Card>
          <Card class="stat-card text-center p-5 rounded-lg">
            <div class="stat-value text-3xl font-bold text-green-500">{{ Array.isArray(appointments) ? appointments.filter((a: any) => a.status === 'completed').length : 0 }}</div>
            <div class="stat-label text-sm text-gray-500 mt-2">已完成</div>
          </Card>
        </div>
      </div>
    </div>

    <Dialog v-model:open="cancelDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>确认取消预约</DialogTitle>
        </DialogHeader>
        <div class="cancel-dialog-content text-center py-5">
          <X class="warning-icon w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <p class="text-base text-gray-800 my-2">确定要取消该预约吗？</p>
          <p class="warning-text text-sm text-gray-500">此操作不可恢复</p>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="cancelDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="confirmCancel">确认取消</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>预约详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentAppointment" class="detail-content py-2">
          <div class="space-y-3">
            <div class="flex border-b border-gray-100 py-2">
              <span class="w-24 text-sm text-gray-500">预约编号</span>
              <span class="flex-1 text-sm text-gray-800">#{{ currentAppointment.id }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-2">
              <span class="w-24 text-sm text-gray-500">服务名称</span>
              <span class="flex-1 text-sm text-gray-800">{{ currentAppointment.serviceName }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-2">
              <span class="w-24 text-sm text-gray-500">商家名称</span>
              <span class="flex-1 text-sm text-gray-800">{{ currentAppointment.merchantName }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-2">
              <span class="w-24 text-sm text-gray-500">预约时间</span>
              <span class="flex-1 text-sm text-gray-800">{{ formatDate(currentAppointment.appointmentTime) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-2">
              <span class="w-24 text-sm text-gray-500">预约状态</span>
              <span class="flex-1">
                <Badge :class="statusTagType(currentAppointment.status)" class="text-xs rounded-full px-3 py-1">
                  {{ statusMap[currentAppointment.status] || currentAppointment.status }}
                </Badge>
              </span>
            </div>
            <div v-if="currentAppointment.notes" class="flex py-2">
              <span class="w-24 text-sm text-gray-500">备注</span>
              <span class="flex-1 text-sm text-gray-800">{{ currentAppointment.notes }}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button 
            v-if="currentAppointment && canCancel(currentAppointment.status)"
            variant="destructive"
            @click="detailDialogVisible = false; handleCancel(currentAppointment)"
          >
            取消预约
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  .user-book {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .filter-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .search-box {
    width: 100%;
  }

  .date-filter {
    width: 100%;
    flex-wrap: wrap;
  }

  .status-filter {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-buttons {
    width: 100%;
  }

  .stat-card {
    margin-bottom: 16px;
  }
}
</style>
