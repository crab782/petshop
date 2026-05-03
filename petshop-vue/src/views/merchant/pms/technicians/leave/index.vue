<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { toast } from 'sonner'
import { useRouter } from 'vue-router'
import {
  Search,
  RefreshCw,
  Plus,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { getTechnicianLeaveRecords, createTechnicianLeave, getTechnicianList, type TechnicianLeave } from '@/api/pms/technician'

const router = useRouter()
const loading = ref(false)
const leaveList = ref<TechnicianLeave[]>([])
const technicianList = ref<any[]>([])
const dialogVisible = ref(false)
const submitting = ref(false)

const searchKeyword = ref('')
const searchStatus = ref('all')

const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已批准' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'cancelled', label: '已取消' }
]

const leaveForm = reactive({
  technicianId: null as number | null,
  leaveType: 'personal',
  startDate: '',
  endDate: '',
  reason: ''
})

const filteredLeaves = computed(() => {
  let result = leaveList.value
  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.technicianName?.toLowerCase().includes(keyword) ||
      item.reason?.toLowerCase().includes(keyword)
    )
  }
  return result
})

const paginatedLeaves = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredLeaves.value.slice(start, start + pagination.pageSize)
})

const totalCount = computed(() => filteredLeaves.value.length)

const getStatusVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'outline',
    approved: 'default',
    rejected: 'destructive',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已批准',
    rejected: '已拒绝',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getLeaveTypeText = (type: string) => {
  const map: Record<string, string> = {
    personal: '事假',
    sick: '病假',
    annual: '年假',
    other: '其他'
  }
  return map[type] || type
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getTechnicianLeaveRecords()
    leaveList.value = res || []
    pagination.total = leaveList.value.length
  } catch (error) {
    toast.error('获取请假记录失败')
  } finally {
    loading.value = false
  }
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchStatus.value = 'all'
  pagination.page = 1
}

const handleAddLeave = () => {
  Object.assign(leaveForm, {
    technicianId: null,
    leaveType: 'personal',
    startDate: '',
    endDate: '',
    reason: ''
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!leaveForm.technicianId || !leaveForm.startDate || !leaveForm.endDate) {
    toast.warning('请填写完整信息')
    return
  }
  submitting.value = true
  try {
    await createTechnicianLeave(leaveForm)
    toast.success('创建成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('创建失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>技师请假记录</CardTitle>
        <Button @click="handleAddLeave">
          <Plus class="w-4 h-4 mr-2" />
          添加请假
        </Button>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <div class="text-sm text-gray-500 mb-1">总请假数</div>
            <div class="text-3xl font-bold">{{ totalCount }}</div>
          </div>
          <div>
            <div class="text-sm text-gray-500 mb-1">待审批</div>
            <div class="text-3xl font-bold text-yellow-600">
              {{ leaveList.filter(r => r.status === 'pending').length }}
            </div>
          </div>
          <div>
            <div class="text-sm text-gray-500 mb-1">已批准</div>
            <div class="text-3xl font-bold text-green-600">
              {{ leaveList.filter(r => r.status === 'approved').length }}
            </div>
          </div>
          <div>
            <div class="text-sm text-gray-500 mb-1">已拒绝</div>
            <div class="text-3xl font-bold text-red-600">
              {{ leaveList.filter(r => r.status === 'rejected').length }}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-3 mb-6">
          <Input v-model="searchKeyword" placeholder="搜索技师/原因" class="w-48" />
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
                <TableHead class="w-16">ID</TableHead>
                <TableHead class="w-24">技师</TableHead>
                <TableHead class="w-20">请假类型</TableHead>
                <TableHead class="w-28">开始日期</TableHead>
                <TableHead class="w-28">结束日期</TableHead>
                <TableHead class="w-16">天数</TableHead>
                <TableHead class="w-24">状态</TableHead>
                <TableHead class="w-32">原因</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedLeaves" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.technicianName }}</TableCell>
                <TableCell>{{ getLeaveTypeText(row.leaveType) }}</TableCell>
                <TableCell>{{ row.startDate }}</TableCell>
                <TableCell>{{ row.endDate }}</TableCell>
                <TableCell>{{ row.leaveDays }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </TableCell>
                <TableCell class="max-w-32 truncate">{{ row.reason }}</TableCell>
              </TableRow>
              <TableRow v-if="paginatedLeaves.length === 0">
                <TableCell colspan="8" class="text-center py-8 text-gray-500">暂无数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">共 {{ totalCount }} 条记录</div>
          <div class="flex items-center gap-2">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--">
              <ChevronLeft class="w-4 h-4" />
            </Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page >= Math.ceil(totalCount / pagination.pageSize)"
              @click="pagination.page++"
            >
              <ChevronRight class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>添加请假记录</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>技师</Label>
            <Select v-model="leaveForm.technicianId">
              <SelectTrigger><SelectValue placeholder="选择技师" /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                  {{ tech.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>请假类型</Label>
            <Select v-model="leaveForm.leaveType">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">事假</SelectItem>
                <SelectItem value="sick">病假</SelectItem>
                <SelectItem value="annual">年假</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>开始日期</Label>
              <Input v-model="leaveForm.startDate" type="date" />
            </div>
            <div class="space-y-2">
              <Label>结束日期</Label>
              <Input v-model="leaveForm.endDate" type="date" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>原因</Label>
            <textarea v-model="leaveForm.reason" rows="3" class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" placeholder="请输入请假原因" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :disabled="submitting" @click="handleSubmit">{{ submitting ? '提交中...' : '确定' }}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
