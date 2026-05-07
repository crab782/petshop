﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getAttendance,
  getAttendanceStats,
  getOperationUsers,
  type Attendance,
  type AttendanceStats,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Calendar, Clock } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'

const loading = ref(false)
const attendanceList = ref<Attendance[]>([])
const attendanceStats = ref<AttendanceStats[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const statusFilter = ref('')
const dateRange = ref<[Date, Date] | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const statsVisible = ref(false)

const filteredAttendance = computed(() => {
  let result = attendanceList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }

  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = dateRange.value[0].getTime()
    const endDate = dateRange.value[1].getTime()
    result = result.filter(item => {
      const itemDate = new Date(item.date).getTime()
      return itemDate >= startDate && itemDate <= endDate
    })
  }

  return result
})

const paginatedAttendance = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredAttendance.value.length
  return filteredAttendance.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.name,
    value: user.id.toString()
  }))
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  normal: { label: '正常', variant: 'default' },
  late: { label: '迟到', variant: 'outline' },
  early_leave: { label: '早退', variant: 'outline' },
  absent: { label: '缺勤', variant: 'destructive' }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  statusFilter.value = ''
  dateRange.value = null
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewStats = async () => {
  statsVisible.value = true
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.month = `${dateRange.value[0].getFullYear()}-${String(dateRange.value[0].getMonth() + 1).padStart(2, '0')}`
    }
    const data = await getAttendanceStats(params)
    attendanceStats.value = data
  } catch (error) {
    toast.error('加载考勤统计失败')
  } finally {
    loading.value = false
  }
}

const loadAttendance = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0].toISOString().split('T')[0]
      params.endDate = dateRange.value[1].toISOString().split('T')[0]
    }
    const data = await getAttendance(params)
    attendanceList.value = data
    pagination.value.total = data.length
  } catch (error) {
    toast.error('加载考勤记录失败')
  } finally {
    loading.value = false
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data
  } catch (error) {
    toast.error('加载用户列表失败')
  }
}

onMounted(() => {
  loadUsers()
  loadAttendance()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">考勤管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>筛选搜索</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <label class="text-sm font-medium">关键词搜索</label>
            <div class="relative w-[200px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input v-model="searchQuery" placeholder="请输入人员姓名" class="pl-8" @keyup.enter="handleSearch" />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">人员筛选</label>
            <Select v-model="userFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部人员" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in userOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">状态筛选</label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">正常</SelectItem>
                <SelectItem value="late">迟到</SelectItem>
                <SelectItem value="early_leave">早退</SelectItem>
                <SelectItem value="absent">缺勤</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">日期范围</label>
            <div class="flex gap-2">
              <Input type="date" v-model="dateRange" class="w-[120px]" @change="handleSearch" />
              <span class="self-center text-sm text-muted-foreground">至</span>
              <Input type="date" v-model="dateRange" class="w-[120px]" @change="handleSearch" />
            </div>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch"><Search class="mr-2 h-4 w-4" />搜索</Button>
            <Button variant="outline" @click="handleReset"><RefreshCw class="mr-2 h-4 w-4" />重置</Button>
            <Button variant="secondary" @click="handleViewStats"><Calendar class="mr-2 h-4 w-4" />考勤统计</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="rounded-md border">
          <Table v-if="!loading">
            <TableHeader>
              <TableRow>
                <TableHead class="w-[80px]">ID</TableHead>
                <TableHead>人员</TableHead>
                <TableHead class="w-[120px]">日期</TableHead>
                <TableHead class="w-[160px]">上班打卡</TableHead>
                <TableHead class="w-[160px]">下班打卡</TableHead>
                <TableHead class="w-[100px]">工作时长</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedAttendance" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.userName }}</TableCell>
                <TableCell>{{ new Date(row.date).toLocaleDateString('zh-CN') }}</TableCell>
                <TableCell>
                  <span v-if="row.checkInTime" class="flex items-center gap-1">
                    <Clock class="h-3 w-3" /> {{ row.checkInTime }}
                  </span>
                  <span v-else>-</span>
                </TableCell>
                <TableCell>
                  <span v-if="row.checkOutTime" class="flex items-center gap-1">
                    <Clock class="h-3 w-3" /> {{ row.checkOutTime }}
                  </span>
                  <span v-else>-</span>
                </TableCell>
                <TableCell>
                  {{ row.workHours ? `${row.workHours}小时` : '-' }}
                </TableCell>
                <TableCell>
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedAttendance.length === 0">
                <TableCell colspan="7" class="text-center text-muted-foreground">暂无数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex items-center justify-center py-8">
            <RefreshCw class="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <Select :model-value="pagination.pageSize.toString()" @update:model-value="handlePageSizeChange(parseInt($event))">
            <SelectTrigger class="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" :disabled="pagination.current === 1" @click="handlePageChange(pagination.current - 1)">上一页</Button>
          <span class="text-sm">第 {{ pagination.current }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.current * pagination.pageSize >= pagination.total" @click="handlePageChange(pagination.current + 1)">下一页</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="statsVisible">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>考勤统计</DialogTitle>
        </DialogHeader>
        <div class="rounded-md border">
          <Table v-if="!loading">
            <TableHeader>
              <TableRow>
                <TableHead>人员</TableHead>
                <TableHead class="w-[120px]">月份</TableHead>
                <TableHead class="w-[100px]">出勤天数</TableHead>
                <TableHead class="w-[100px]">迟到天数</TableHead>
                <TableHead class="w-[100px]">早退天数</TableHead>
                <TableHead class="w-[100px]">缺勤天数</TableHead>
                <TableHead class="w-[100px]">总工时</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in attendanceStats" :key="row.userName + row.month">
                <TableCell>{{ row.userName }}</TableCell>
                <TableCell>{{ row.month }}</TableCell>
                <TableCell>{{ row.workDays }}</TableCell>
                <TableCell>
                  <Badge variant="outline">{{ row.lateDays }}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{{ row.earlyLeaveDays }}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="destructive">{{ row.absentDays }}</Badge>
                </TableCell>
                <TableCell>{{ row.totalWorkHours }}小时</TableCell>
              </TableRow>
              <TableRow v-if="attendanceStats.length === 0">
                <TableCell colspan="7" class="text-center text-muted-foreground">暂无统计数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex items-center justify-center py-8">
            <RefreshCw class="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
