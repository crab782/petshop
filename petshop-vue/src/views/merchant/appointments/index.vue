<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  RefreshCw,
  Download,
  User,
  Timer,
  Check,
  X,
  Bell,
  Edit,
  Trash2,
  Calendar,
  List,
  Play
} from 'lucide-vue-next'
import {
  getAppointmentList,
  updateAppointment,
  cancelAppointment,
  confirmAppointment,
  callNumber,
  completeService,
  getAppointmentStats
} from '@/api/merchant/pms/appointment'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'

interface Appointment {
  id: number
  userId: number
  userName: string
  userPhone: string
  petId: number
  petName: string
  serviceItemId: number
  serviceItemName: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  appointmentTime: string
  duration: number
  status: string
  source: string
  totalPrice: number
  deposit: number
  queueNumber?: number
  remark?: string
  cancelReason?: string
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const filterStatus = ref('all')
const dialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)
const cancelReason = ref('')
const cancelDialogVisible = ref(false)

const searchKeyword = ref('')
const searchUserName = ref('')
const selectedDateRange = ref<[string, string] | null>(null)
const searchStatus = ref('')
const searchSource = ref('')

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

let statsTimer: number | null = null

const statusTabs = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'checked_in', label: '排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const todayAppointments = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return appointments.value.filter(item =>
    dayjs(item.appointmentTime).format('YYYY-MM-DD') === today
  )
})

const todayStats = computed(() => {
  const today = todayAppointments.value
  return {
    total: today.length,
    waiting: today.filter(item => ['confirmed', 'checked_in'].includes(item.status)).length,
    completed: today.filter(item => item.status === 'completed').length,
    inService: today.filter(item => item.status === 'in_service').length
  }
})

const queueCount = computed(() => {
  return appointments.value.filter(item => item.status === 'checked_in').length
})

const filteredAppointments = computed(() => {
  let result = appointments.value

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.id.toString().includes(keyword) ||
      item.serviceItemName.toLowerCase().includes(keyword)
    )
  }

  if (searchUserName.value) {
    const userName = searchUserName.value.toLowerCase()
    result = result.filter(item => item.userName.toLowerCase().includes(userName))
  }

  if (selectedDateRange.value && selectedDateRange.value[0] && selectedDateRange.value[1]) {
    const startDate = dayjs(selectedDateRange.value[0])
    const endDate = dayjs(selectedDateRange.value[1]).endOf('day')
    result = result.filter(item => {
      const appointmentTime = dayjs(item.appointmentTime)
      return appointmentTime.isAfter(startDate) && appointmentTime.isBefore(endDate)
    })
  }

  if (searchStatus.value) {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (searchSource.value) {
    result = result.filter(item => item.source === searchSource.value)
  }

  return result
})

const paginatedAppointments = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredAppointments.value.slice(start, end)
})

const totalCount = computed(() => filteredAppointments.value.length)

const getStatusBadgeVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' => {
  const map: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary'> = {
    pending: 'warning',
    confirmed: 'default',
    checked_in: 'warning',
    in_service: 'default',
    completed: 'success',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    checked_in: '排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getSourceText = (source: string) => {
  const map: Record<string, string> = {
    online: '线上预约',
    offline: '到店预约',
    phone: '电话预约'
  }
  return map[source] || source
}

const getTimeSlot = (appointmentTime: string) => {
  const hour = dayjs(appointmentTime).hour()
  if (hour >= 8 && hour < 12) return '上午'
  if (hour >= 12 && hour < 14) return '中午'
  if (hour >= 14 && hour < 18) return '下午'
  if (hour >= 18 && hour < 22) return '晚间'
  return '其他时段'
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (filterStatus.value !== 'all') {
      params.status = filterStatus.value
    }

    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }

    if (searchUserName.value) {
      params.keyword = searchUserName.value
    }

    if (selectedDateRange.value && selectedDateRange.value[0]) {
      params.startDate = selectedDateRange.value[0]
    }

    if (selectedDateRange.value && selectedDateRange.value[1]) {
      params.endDate = selectedDateRange.value[1]
    }

    const res = await getAppointmentList(params)
    appointments.value = res || []
    setTotal(appointments.value.length)
  } catch (error) {
    console.error('获取预约列表失败:', error)
    toast.error('获取预约列表失败，请稍后重试')
    appointments.value = []
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const startDate = dayjs().format('YYYY-MM-DD')
    const endDate = startDate
    const stats = await getAppointmentStats({ startDate, endDate })
    console.log('今日统计:', stats)
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleViewDetail = (row: Appointment) => {
  currentAppointment.value = row
  dialogVisible.value = true
}

const handleEdit = (row: Appointment) => {
  router.push(`/merchant/appointments/edit/${row.id}`)
}

const handleCallNumber = async (row: Appointment) => {
  try {
    await callNumber(row.id)
    toast.success('叫号成功，请开始服务')
    fetchAppointments()
  } catch (error) {
    console.error('叫号失败:', error)
    toast.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: Appointment) => {
  try {
    await completeService(row.id)
    toast.success('服务已完成')
    fetchAppointments()
  } catch (error) {
    console.error('完成服务失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleCancel = () => {
  if (!currentAppointment.value) return
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentAppointment.value) return
  if (!cancelReason.value.trim()) {
    toast.warning('请填写取消原因')
    return
  }
  try {
    await cancelAppointment(currentAppointment.value.id, cancelReason.value)
    toast.success('已取消')
    dialogVisible.value = false
    cancelDialogVisible.value = false
    cancelReason.value = ''
    fetchAppointments()
  } catch (error) {
    console.error('取消失败:', error)
    toast.error('取消失败，请稍后重试')
  }
}

const handleConfirm = async (row: Appointment) => {
  try {
    await confirmAppointment(row.id)
    toast.success('已确认')
    fetchAppointments()
  } catch (error) {
    console.error('确认失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  cancelReason.value = ''
  currentAppointment.value = null
}

const closeCancelDialog = () => {
  cancelDialogVisible.value = false
  cancelReason.value = ''
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchUserName.value = ''
  selectedDateRange.value = null
  searchStatus.value = ''
  searchSource.value = ''
  filterStatus.value = 'all'
  setPage(1)
}

const goToQueueManagement = () => {
  router.push('/merchant/appointments/queue')
}

const goToCalendar = () => {
  router.push('/merchant/appointments/calendar')
}

const goToAllocation = () => {
  router.push('/merchant/appointments/allocation')
}

const handleTabChange = (value: string) => {
  filterStatus.value = value
  setPage(1)
  fetchAppointments()
}

const exportAppointments = () => {
  const data = filteredAppointments.value
  if (data.length === 0) {
    toast.warning('没有可导出的数据')
    return
  }

  const headers = ['预约编号', '用户名称', '用户电话', '宠物名称', '服务名称', '技师', '预约时间', '时段', '排队号', '总价', '状态', '来源', '备注']
  const rows = data.map(item => [
    item.id,
    item.userName,
    item.userPhone || '-',
    item.petName,
    item.serviceItemName,
    item.technicianName || item.veterinarianName || '-',
    dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
    getTimeSlot(item.appointmentTime),
    item.queueNumber || '-',
    `¥${item.totalPrice.toFixed(2)}`,
    getStatusText(item.status),
    getSourceText(item.source),
    item.remark || '-'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `预约订单_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  toast.success('导出成功')
}

const startAutoRefresh = () => {
  statsTimer = window.setInterval(() => {
    fetchStats()
  }, 30000)
}

const stopAutoRefresh = () => {
  if (statsTimer) {
    clearInterval(statsTimer)
    statsTimer = null
  }
}

onMounted(() => {
  fetchAppointments()
  fetchStats()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<template>
  <div class="pms-appointments p-6 space-y-4">
    <Card>
      <CardContent class="p-4">
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div class="p-2 rounded-full bg-blue-100 text-blue-600">
              <User class="h-5 w-5" />
            </div>
            <div>
              <div class="text-sm text-muted-foreground">今日预约</div>
              <div class="text-2xl font-bold">{{ todayStats.total }}</div>
            </div>
          </div>
          <div class="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div class="p-2 rounded-full bg-orange-100 text-orange-600">
              <Timer class="h-5 w-5" />
            </div>
            <div>
              <div class="text-sm text-muted-foreground">等待中</div>
              <div class="text-2xl font-bold">{{ todayStats.waiting }}</div>
            </div>
          </div>
          <div class="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div class="p-2 rounded-full bg-purple-100 text-purple-600">
              <Bell class="h-5 w-5" />
            </div>
            <div>
              <div class="text-sm text-muted-foreground">服务中</div>
              <div class="text-2xl font-bold">{{ todayStats.inService }}</div>
            </div>
          </div>
          <div class="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div class="p-2 rounded-full bg-green-100 text-green-600">
              <Check class="h-5 w-5" />
            </div>
            <div>
              <div class="text-sm text-muted-foreground">已完成</div>
              <div class="text-2xl font-bold">{{ todayStats.completed }}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <CardTitle>PMS 预约管理</CardTitle>
          <div class="flex flex-wrap gap-2">
            <Button variant="secondary" @click="goToQueueManagement" class="text-xs">
              <Bell class="mr-1 h-3 w-3" /> 排队管理
              <Badge v-if="queueCount > 0" variant="destructive" class="ml-1 text-xs px-1">
                {{ queueCount }}人
              </Badge>
            </Button>
            <Button variant="outline" @click="goToCalendar" class="text-xs">
              <Calendar class="mr-1 h-3 w-3" /> 日历视图
            </Button>
            <Button variant="default" @click="goToAllocation" class="text-xs">
              <List class="mr-1 h-3 w-3" /> 预约分配
            </Button>
            <Button variant="outline" size="sm" @click="fetchAppointments">
              <RefreshCw class="mr-1 h-3 w-3" /> 刷新
            </Button>
            <Button variant="secondary" size="sm" @click="exportAppointments">
              <Download class="mr-1 h-3 w-3" /> 导出
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex gap-2 mb-4 flex-wrap">
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            @click="handleTabChange(tab.value)"
            :class="[
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              filterStatus === tab.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            ]"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="flex flex-wrap gap-3 mb-4">
          <Input
            v-model="searchKeyword"
            placeholder="搜索预约编号/服务名称"
            class="w-[180px]"
            @keyup.enter="setPage(1)"
          />
          <Input
            v-model="searchUserName"
            placeholder="搜索用户名称"
            class="w-[160px]"
            @keyup.enter="setPage(1)"
          />
          <input
            v-model="selectedDateRange"
            type="date"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            @change="setPage(1)"
          />
          <select
            v-model="searchStatus"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">预约状态</option>
            <option value="pending">待确认</option>
            <option value="confirmed">已确认</option>
            <option value="checked_in">排队中</option>
            <option value="in_service">服务中</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
          <select
            v-model="searchSource"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">预约来源</option>
            <option value="online">线上预约</option>
            <option value="offline">到店预约</option>
            <option value="phone">电话预约</option>
          </select>
          <Button variant="outline" size="sm" @click="resetFilters">重置</Button>
        </div>

        <div class="relative overflow-x-auto rounded-md border">
          <table class="w-full text-sm">
            <thead class="bg-muted">
              <tr>
                <th class="px-3 py-3 text-left font-medium">预约编号</th>
                <th class="px-3 py-3 text-left font-medium">用户名称</th>
                <th class="px-3 py-3 text-left font-medium">宠物名称</th>
                <th class="px-3 py-3 text-left font-medium">服务项目</th>
                <th class="px-3 py-3 text-left font-medium">技师/兽医</th>
                <th class="px-3 py-3 text-left font-medium">预约时间</th>
                <th class="px-3 py-3 text-center font-medium">排队号</th>
                <th class="px-3 py-3 text-right font-medium">总价</th>
                <th class="px-3 py-3 text-center font-medium">来源</th>
                <th class="px-3 py-3 text-center font-medium">状态</th>
                <th class="px-3 py-3 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="11" class="px-3 py-8 text-center text-muted-foreground">
                  <div class="flex items-center justify-center gap-2">
                    <svg class="h-5 w-5 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    加载中...
                  </div>
                </td>
              </tr>
              <tr v-else-if="paginatedAppointments.length === 0">
                <td colspan="11" class="px-3 py-8 text-center text-muted-foreground">暂无预约数据</td>
              </tr>
              <tr v-else v-for="row in paginatedAppointments" :key="row.id" class="border-t hover:bg-muted/50">
                <td class="px-3 py-3">{{ row.id }}</td>
                <td class="px-3 py-3">{{ row.userName }}</td>
                <td class="px-3 py-3">{{ row.petName }}</td>
                <td class="px-3 py-3">{{ row.serviceItemName }}</td>
                <td class="px-3 py-3">{{ row.technicianName || row.veterinarianName || '-' }}</td>
                <td class="px-3 py-3">
                  <div>{{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}</div>
                  <Badge variant="secondary" class="mt-1 text-xs">{{ getTimeSlot(row.appointmentTime) }}</Badge>
                </td>
                <td class="px-3 py-3 text-center">
                  <Badge v-if="row.queueNumber" variant="warning" class="text-sm px-2 py-0.5">
                    {{ row.queueNumber }}
                  </Badge>
                  <span v-else>-</span>
                </td>
                <td class="px-3 py-3 text-right font-mono">¥{{ row.totalPrice.toFixed(2) }}</td>
                <td class="px-3 py-3 text-center">
                  <Badge variant="secondary" class="text-xs">{{ getSourceText(row.source) }}</Badge>
                </td>
                <td class="px-3 py-3 text-center">
                  <Badge :variant="getStatusBadgeVariant(row.status)" class="text-xs">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </td>
                <td class="px-3 py-3 text-right">
                  <div class="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" class="h-7 px-2 text-xs" @click="handleViewDetail(row)">
                      详情
                    </Button>
                    <Button v-if="['pending', 'confirmed'].includes(row.status)" variant="ghost" size="sm" class="h-7 px-2 text-xs" @click="handleEdit(row)">
                      编辑
                    </Button>
                    <Button v-if="row.status === 'checked_in'" variant="ghost" size="sm" class="h-7 px-2 text-xs text-green-600" @click="handleCallNumber(row)">
                      叫号
                    </Button>
                    <Button v-if="row.status === 'in_service'" variant="ghost" size="sm" class="h-7 px-2 text-xs text-green-600" @click="handleComplete(row)">
                      完成
                    </Button>
                    <Button v-if="row.status === 'pending'" variant="ghost" size="sm" class="h-7 px-2 text-xs text-green-600" @click="handleConfirm(row)">
                      确认
                    </Button>
                    <Button v-if="['pending', 'confirmed'].includes(row.status)" variant="ghost" size="sm" class="h-7 px-2 text-xs text-red-600" @click="handleCancel()">
                      取消
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ totalCount }} 条，每页
            <select v-model.number="pageSize" @change="handleSizeChange(Number(pageSize))" class="border rounded px-2 py-1 text-sm">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select>
            条
          </div>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="page <= 1" @click="handlePageChange(page - 1)">
              上一页
            </Button>
            <span class="flex items-center px-3 text-sm">第 {{ page }} 页</span>
            <Button variant="outline" size="sm" :disabled="page >= Math.ceil(totalCount / pageSize)" @click="handlePageChange(page + 1)">
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible" @update:open="closeDialog">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>预约详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentAppointment" class="space-y-3 py-4">
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">预约编号</span>
            <span class="text-sm font-medium">{{ currentAppointment.id }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">用户名称</span>
            <span class="text-sm">{{ currentAppointment.userName }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">用户电话</span>
            <span class="text-sm">{{ currentAppointment.userPhone || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">宠物名称</span>
            <span class="text-sm">{{ currentAppointment.petName }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">服务项目</span>
            <span class="text-sm">{{ currentAppointment.serviceItemName }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">技师/兽医</span>
            <span class="text-sm">{{ currentAppointment.technicianName || currentAppointment.veterinarianName || '未分配' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">预约时间</span>
            <div class="flex items-center gap-2">
              <span class="text-sm">{{ dayjs(currentAppointment.appointmentTime).format('YYYY-MM-DD HH:mm') }}</span>
              <Badge variant="secondary" class="text-xs">{{ getTimeSlot(currentAppointment.appointmentTime) }}</Badge>
            </div>
          </div>
          <div v-if="currentAppointment.queueNumber" class="flex justify-between">
            <span class="text-sm text-muted-foreground">排队号</span>
            <Badge variant="warning" class="text-sm">{{ currentAppointment.queueNumber }}</Badge>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">预约来源</span>
            <Badge variant="secondary" class="text-xs">{{ getSourceText(currentAppointment.source) }}</Badge>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">总价</span>
            <span class="text-sm font-medium">¥{{ currentAppointment.totalPrice.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-muted-foreground">状态</span>
            <Badge :variant="getStatusBadgeVariant(currentAppointment.status)" class="text-xs">
              {{ getStatusText(currentAppointment.status) }}
            </Badge>
          </div>
          <div v-if="currentAppointment.remark" class="flex justify-between">
            <span class="text-sm text-muted-foreground">备注</span>
            <span class="text-sm">{{ currentAppointment.remark }}</span>
          </div>
          <div v-if="currentAppointment.cancelReason" class="flex justify-between">
            <span class="text-sm text-muted-foreground">取消原因</span>
            <span class="text-sm">{{ currentAppointment.cancelReason }}</span>
          </div>
        </div>
        <DialogFooter>
          <div v-if="currentAppointment && currentAppointment.status === 'pending'" class="flex gap-2">
            <Button variant="secondary" @click="handleConfirm(currentAppointment)">
              <Check class="mr-1 h-4 w-4" /> 确认
            </Button>
            <Button variant="destructive" @click="handleCancel">
              <X class="mr-1 h-4 w-4" /> 取消
            </Button>
          </div>
          <div v-else>
            <Button variant="outline" @click="closeDialog">关闭</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="cancelDialogVisible" @update:open="closeCancelDialog">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>取消预约</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <label class="text-sm font-medium">取消原因</label>
          <textarea
            v-model="cancelReason"
            rows="4"
            placeholder="请输入取消原因"
            class="flex mt-2 min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          ></textarea>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeCancelDialog">取消</Button>
          <Button variant="destructive" @click="confirmCancel">确认取消</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
