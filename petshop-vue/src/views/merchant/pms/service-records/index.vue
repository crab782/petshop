<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCw, Download, Plus, Eye, Check } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getServiceRecords, updateServiceRecord, type ServiceRecordDTO } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

const router = useRouter()
const serviceRecords = ref<ServiceRecordDTO[]>([])
const loading = ref(false)
const searchKeyword = ref('')
const searchStatus = ref('all')
const dateRange = ref<[string, string] | null>(null)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const filteredRecords = computed(() => {
  let result = serviceRecords.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.recordNo?.toLowerCase().includes(keyword) ||
      item.userName?.toLowerCase().includes(keyword) ||
      item.petName?.toLowerCase().includes(keyword) ||
      item.serviceItemName?.toLowerCase().includes(keyword) ||
      item.technicianName?.toLowerCase().includes(keyword)
    )
  }

  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => {
      const recordDate = dayjs(item.startTime)
      return recordDate.isAfter(dayjs(start).subtract(1, 'day')) && recordDate.isBefore(dayjs(end).add(1, 'day'))
    })
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

const totalCount = computed(() => filteredRecords.value.length)

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    in_progress: 'default',
    completed: 'default',
    cancelled: 'secondary'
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

const fetchServiceRecords = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: page.value - 1,
      size: pageSize.value,
      sortBy: 'createdAt',
      sortDir: 'desc',
      status: searchStatus.value !== 'all' ? searchStatus.value : undefined,
      keyword: searchKeyword.value || undefined
    })
    
    if (res && res.list) {
      serviceRecords.value = res.list
      total.value = res.total || 0
    } else {
      serviceRecords.value = []
      total.value = 0
    }
  } catch (error) {
    toast.error('获取服务记录列表失败')
    serviceRecords.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: ServiceRecordDTO) => {
  router.push(`/merchant/pms/service-records/detail?id=${row.id}`)
}

const handleComplete = async (row: ServiceRecordDTO) => {
  try {
    await updateServiceRecord(row.id, {
      endTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      status: 'completed'
    })
    toast.success('服务已完成')
    fetchServiceRecords()
  } catch (error) {
    toast.error('完成服务失败')
  }
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
  fetchServiceRecords()
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
  fetchServiceRecords()
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchStatus.value = 'all'
  dateRange.value = null
  page.value = 1
  fetchServiceRecords()
}

const goToCreateRecord = () => {
  router.push('/merchant/pms/service-records/create')
}

const exportRecords = () => {
  const data = filteredRecords.value
  if (data.length === 0) {
    toast.warning('没有可导出的数据')
    return
  }

  const headers = ['记录编号', '预约编号', '用户名称', '宠物名称', '服务名称', '技师', '开始时间', '结束时间', '时长 (分钟)', '状态', '质量评分']
  const rows = data.map(item => [
    item.recordNo || '-',
    item.appointmentNo || '-',
    item.userName || '-',
    item.petName || '-',
    item.serviceItemName || '-',
    item.technicianName || '-',
    dayjs(item.startTime).format('YYYY-MM-DD HH:mm:ss'),
    item.endTime ? dayjs(item.endTime).format('YYYY-MM-DD HH:mm:ss') : '-',
    item.actualDuration || '-',
    getStatusText(item.status),
    item.qualityScore ? item.qualityScore.toFixed(1) : '-'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `服务记录_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  toast.success('导出成功')
}

const inProgressCount = computed(() => serviceRecords.value.filter(r => r.status === 'in_progress').length)
const completedCount = computed(() => serviceRecords.value.filter(r => r.status === 'completed').length)
const avgScore = computed(() => {
  const scored = serviceRecords.value.filter(r => r.qualityScore)
  return scored.length > 0 ? (scored.reduce((sum, r) => sum + (r.qualityScore || 0), 0) / scored.length).toFixed(1) : '0.0'
})

onMounted(() => {
  fetchServiceRecords()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold">{{ totalCount }}</div>
            <div class="text-sm text-gray-500 mt-1">总记录数</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold text-blue-600">{{ inProgressCount }}</div>
            <div class="text-sm text-gray-500 mt-1">进行中</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600">{{ completedCount }}</div>
            <div class="text-sm text-gray-500 mt-1">已完成</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold text-orange-600">{{ avgScore }}</div>
            <div class="text-sm text-gray-500 mt-1">平均评分</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle>服务记录管理</CardTitle>
          <div class="flex items-center gap-2">
            <Button @click="goToCreateRecord">
              <Plus class="w-4 h-4 mr-2" />
              添加记录
            </Button>
            <Button variant="outline" @click="fetchServiceRecords">
              <RefreshCw class="w-4 h-4 mr-2" />
              刷新
            </Button>
            <Button variant="default" @click="exportRecords">
              <Download class="w-4 h-4 mr-2" />
              导出
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-3 mb-6">
          <Input v-model="searchKeyword" placeholder="搜索记录编号/用户/宠物/服务/技师" class="w-48" @keyup.enter="fetchServiceRecords" />
          <Select v-model="searchStatus" @update:model-value="fetchServiceRecords">
            <SelectTrigger class="w-32">
              <SelectValue placeholder="状态筛选" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <div class="flex items-center gap-2">
            <Input v-model="dateRange && dateRange[0]" type="date" class="w-32" placeholder="开始日期" />
            <span class="text-gray-500">至</span>
            <Input v-model="dateRange && dateRange[1]" type="date" class="w-32" placeholder="结束日期" />
          </div>
          <Button variant="outline" @click="resetFilters">重置</Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-28">记录编号</TableHead>
                <TableHead class="w-28">预约编号</TableHead>
                <TableHead class="w-24">用户名称</TableHead>
                <TableHead class="w-24">宠物名称</TableHead>
                <TableHead class="w-36">服务名称</TableHead>
                <TableHead class="w-24">技师</TableHead>
                <TableHead class="w-36">开始时间</TableHead>
                <TableHead class="w-36">结束时间</TableHead>
                <TableHead class="w-24">时长 (分钟)</TableHead>
                <TableHead class="w-20">质量评分</TableHead>
                <TableHead class="w-20">状态</TableHead>
                <TableHead class="w-32">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedRecords" :key="row.id">
                <TableCell>{{ row.recordNo }}</TableCell>
                <TableCell>{{ row.appointmentNo }}</TableCell>
                <TableCell>{{ row.userName }}</TableCell>
                <TableCell>{{ row.petName }}</TableCell>
                <TableCell>{{ row.serviceItemName }}</TableCell>
                <TableCell>{{ row.technicianName }}</TableCell>
                <TableCell>{{ dayjs(row.startTime).format('YYYY-MM-DD HH:mm') }}</TableCell>
                <TableCell>{{ row.endTime ? dayjs(row.endTime).format('YYYY-MM-DD HH:mm') : '-' }}</TableCell>
                <TableCell>{{ row.actualDuration || '-' }}</TableCell>
                <TableCell>
                  <Badge v-if="row.qualityScore" variant="default">
                    {{ row.qualityScore.toFixed(1) }}
                  </Badge>
                  <span v-else>-</span>
                </TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-2">
                    <Button variant="ghost" size="sm" @click="handleViewDetail(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      详情
                    </Button>
                    <Button v-if="row.status === 'in_progress'" variant="ghost" size="sm" class="text-green-600" @click="handleComplete(row)">
                      <Check class="w-4 h-4 mr-1" />
                      完成
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedRecords.length === 0">
                <TableCell colspan="12" class="text-center py-8 text-gray-500">暂无服务记录数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">共 {{ totalCount }} 条记录</div>
          <div class="flex items-center gap-2">
            <Select v-model="pageSize" @update:model-value="handleSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10条/页</SelectItem>
                <SelectItem :value="20">20条/页</SelectItem>
                <SelectItem :value="50">50条/页</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" :disabled="page <= 1" @click="page--; handlePageChange(page)">
              上一页
            </Button>
            <span class="text-sm">第 {{ page }} 页</span>
            <Button variant="outline" size="sm" :disabled="page >= Math.ceil(totalCount / pageSize)" @click="page++; handlePageChange(page)">
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
