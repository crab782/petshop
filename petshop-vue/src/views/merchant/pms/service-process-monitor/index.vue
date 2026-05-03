<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  Search,
  RefreshCw,
  FileText,
  Plus,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getServiceRecords, type ServiceRecordDTO } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

const processMonitorList = ref<ServiceRecordDTO[]>([])
const loading = ref(false)
const searchStatus = ref('all')
const searchTechnician = ref('')
const page = ref(1)
const pageSize = ref(10)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const technicianOptions = [
  { value: '', label: '全部' },
  { value: '张师傅', label: '张师傅' },
  { value: '李师傅', label: '李师傅' },
  { value: '王师傅', label: '王师傅' }
]

const getStatusType = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive'> = {
    in_progress: 'default',
    completed: 'secondary',
    cancelled: 'destructive'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const filteredRecords = computed(() => {
  let result = processMonitorList.value

  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (searchTechnician.value) {
    result = result.filter(item => item.technicianName?.includes(searchTechnician.value))
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

const totalCount = computed(() => filteredRecords.value.length)

const fetchProcessMonitorData = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      processMonitorList.value = res.list
    } else {
      processMonitorList.value = []
    }
  } catch (error) {
    console.error('获取服务流程监控数据失败:', error)
    toast.error('获取服务流程监控数据失败，请稍后重试')
    processMonitorList.value = []
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  searchStatus.value = 'all'
  searchTechnician.value = ''
  page.value = 1
}

onMounted(() => {
  fetchProcessMonitorData()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>服务流程监控</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <div class="text-sm text-gray-500 mb-1">总服务数</div>
            <div class="text-3xl font-bold">{{ totalCount }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500 mb-1">进行中</div>
            <div class="text-3xl font-bold text-blue-600">
              {{ processMonitorList.filter(r => r.status === 'in_progress').length }}
            </div>
          </div>
          <div>
            <div class="text-sm text-gray-500 mb-1">已完成</div>
            <div class="text-3xl font-bold text-green-600">
              {{ processMonitorList.filter(r => r.status === 'completed').length }}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-3 mb-6">
          <Input
            v-model="searchTechnician"
            placeholder="搜索技师"
            class="w-40"
          />
          <Select v-model="searchStatus">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" @click="resetFilters">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-28">服务记录编号</TableHead>
                <TableHead class="w-36">预约时间</TableHead>
                <TableHead class="w-20">用户</TableHead>
                <TableHead class="w-24">服务类型</TableHead>
                <TableHead class="w-20">技师</TableHead>
                <TableHead class="w-24">开始时间</TableHead>
                <TableHead class="w-24">结束时间</TableHead>
                <TableHead class="w-24">状态</TableHead>
                <TableHead class="w-32">进度</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedRecords" :key="row.id">
                <TableCell class="font-mono text-sm">{{ row.recordNo || row.appointmentNo || '-' }}</TableCell>
                <TableCell>{{ dayjs(row.appointmentDate).format('YYYY-MM-DD HH:mm') }}</TableCell>
                <TableCell>{{ row.userName || '-' }}</TableCell>
                <TableCell>{{ row.serviceItemName || '-' }}</TableCell>
                <TableCell>{{ row.technicianName || '-' }}</TableCell>
                <TableCell>{{ row.startTime ? dayjs(row.startTime).format('YYYY-MM-DD HH:mm') : '-' }}</TableCell>
                <TableCell>{{ row.endTime ? dayjs(row.endTime).format('YYYY-MM-DD HH:mm') : '-' }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusType(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-blue-500 rounded-full transition-all"
                        :style="{ width: row.status === 'completed' ? '100%' : row.status === 'in_progress' ? '60%' : '0%' }"
                      />
                    </div>
                    <span class="text-xs text-gray-500">
                      {{ row.status === 'completed' ? '100%' : row.status === 'in_progress' ? '60%' : '0%' }}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedRecords.length === 0">
                <TableCell colspan="9" class="text-center py-8 text-gray-500">暂无数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">共 {{ totalCount }} 条记录</div>
          <div class="flex items-center gap-2">
            <Select v-model="pageSize">
              <SelectTrigger class="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10/页</SelectItem>
                <SelectItem value="20">20/页</SelectItem>
                <SelectItem value="50">50/页</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              :disabled="page <= 1"
              @click="page--"
            >
              <ChevronLeft class="w-4 h-4" />
            </Button>
            <span class="text-sm">第 {{ page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="page >= Math.ceil(totalCount / pageSize)"
              @click="page++"
            >
              <ChevronRight class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
