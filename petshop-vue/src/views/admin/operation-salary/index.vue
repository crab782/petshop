﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getSalaries,
  getSalaryById,
  addSalary,
  updateSalary,
  deleteSalary,
  calculateSalary,
  getSalarySettings,
  updateSalarySetting,
  getOperationUsers,
  type Salary,
  type SalarySetting,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Plus, Trash2, Eye, Calculator, Settings } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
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
const salaryList = ref<Salary[]>([])
const salarySettings = ref<SalarySetting[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const monthFilter = ref('')
const statusFilter = ref('')
const selectedMonth = ref('')
const selectedUserId = ref('')
const settingsDialogVisible = ref(false)
const calculateDialogVisible = ref(false)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredSalary = computed(() => {
  let result = salaryList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }

  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }

  if (monthFilter.value) {
    result = result.filter(item => item.month === monthFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  return result
})

const paginatedSalary = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredSalary.value.length
  return filteredSalary.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.name,
    value: user.id.toString()
  }))
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待发放', variant: 'outline' },
  paid: { label: '已发放', variant: 'default' },
  error: { label: '异常', variant: 'destructive' }
}

const currentSalary = ref<Salary | null>(null)
const currentSetting = ref<SalarySetting | null>(null)

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  monthFilter.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewDetail = async (row: Salary) => {
  currentSalary.value = row
  try {
    const data = await getSalaryById(row.id)
    currentSalary.value = data
    toast.success('加载成功')
  } catch (error) {
    toast.error('加载详情失败')
  }
}

const handleDelete = async (row: Salary) => {
  try {
    if (confirm(`确定要删除 ${row.userName} 的 ${row.month} 薪资记录吗？`)) {
      await deleteSalary(row.id)
      toast.success('删除成功')
      loadSalaries()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleCalculate = () => {
  calculateDialogVisible.value = true
  selectedMonth.value = ''
  selectedUserId.value = ''
}

const handleSubmitCalculate = async () => {
  if (!selectedUserId.value || !selectedMonth.value) {
    toast.warning('请选择人员和月份')
    return
  }

  loading.value = true
  try {
    await calculateSalary(parseInt(selectedUserId.value), selectedMonth.value)
    toast.success('计算成功')
    calculateDialogVisible.value = false
    loadSalaries()
  } catch (error) {
    toast.error('计算失败')
  } finally {
    loading.value = false
  }
}

const handleSettings = async () => {
  settingsDialogVisible.value = true
  loading.value = true
  try {
    const data = await getSalarySettings()
    salarySettings.value = data
  } catch (error) {
    toast.error('加载薪资设置失败')
  } finally {
    loading.value = false
  }
}

const handleUpdateSetting = async (setting: SalarySetting) => {
  try {
    await updateSalarySetting(setting.id, {
      baseSalary: setting.baseSalary,
      performanceCoefficient: setting.performanceCoefficient,
      commissionRate: setting.commissionRate
    })
    toast.success('更新成功')
  } catch (error) {
    toast.error('更新失败')
  }
}

const loadSalaries = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (monthFilter.value) {
      params.month = monthFilter.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    const data = await getSalaries(params)
    salaryList.value = data
    pagination.value.total = data.length
  } catch (error) {
    toast.error('加载薪资列表失败')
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

const generateMonthOptions = () => {
  const months: string[] = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    months.push(`${year}-${month}`)
  }
  return months
}

const monthOptions = generateMonthOptions()

onMounted(() => {
  loadUsers()
  loadSalaries()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">薪资管理</span>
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
            <label class="text-sm font-medium">月份筛选</label>
            <Select v-model="monthFilter">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部月份" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="month in monthOptions" :key="month" :value="month">
                  {{ month }}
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
                <SelectItem value="pending">待发放</SelectItem>
                <SelectItem value="paid">已发放</SelectItem>
                <SelectItem value="error">异常</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch"><Search class="mr-2 h-4 w-4" />搜索</Button>
            <Button variant="outline" @click="handleReset"><RefreshCw class="mr-2 h-4 w-4" />重置</Button>
            <Button variant="secondary" @click="handleCalculate"><Calculator class="mr-2 h-4 w-4" />计算薪资</Button>
            <Button variant="outline" @click="handleSettings"><Settings class="mr-2 h-4 w-4" />薪资设置</Button>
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
                <TableHead class="w-[120px]">月份</TableHead>
                <TableHead class="w-[100px]">基本工资</TableHead>
                <TableHead class="w-[100px]">绩效</TableHead>
                <TableHead class="w-[100px]">提成</TableHead>
                <TableHead class="w-[100px]">奖金</TableHead>
                <TableHead class="w-[100px]">扣款</TableHead>
                <TableHead class="w-[120px]">应发总额</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[120px]">发放日期</TableHead>
                <TableHead class="w-[150px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedSalary" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.userName }}</TableCell>
                <TableCell>{{ row.month }}</TableCell>
                <TableCell>¥{{ row.baseSalary.toFixed(2) }}</TableCell>
                <TableCell>¥{{ row.performance.toFixed(2) }}</TableCell>
                <TableCell>¥{{ row.commission.toFixed(2) }}</TableCell>
                <TableCell>
                  <span v-if="row.bonus">¥{{ row.bonus.toFixed(2) }}</span>
                  <span v-else>-</span>
                </TableCell>
                <TableCell>
                  <span v-if="row.deduction" class="text-destructive">-¥{{ row.deduction.toFixed(2) }}</span>
                  <span v-else>-</span>
                </TableCell>
                <TableCell class="text-green-600 font-bold">¥{{ row.totalSalary.toFixed(2) }}</TableCell>
                <TableCell>
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </TableCell>
                <TableCell>
                  {{ row.payDate ? new Date(row.payDate).toLocaleDateString('zh-CN') : '-' }}
                </TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                      <Eye class="mr-1 h-3 w-3" />详情
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="mr-1 h-3 w-3" />删除
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedSalary.length === 0">
                <TableCell colspan="12" class="text-center text-muted-foreground">暂无数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex items-center justify-center py-8">
            <RefreshCw class="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条
          </span>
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
          <Button variant="outline" size="sm" :disabled="pagination.current === 1" @click="handlePageChange(pagination.current - 1)">
            上一页
          </Button>
          <span class="text-sm">第 {{ pagination.current }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.current * pagination.pageSize >= pagination.total" @click="handlePageChange(pagination.current + 1)">
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="calculateDialogVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>计算薪资</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">选择人员</label>
            <Select v-model="selectedUserId">
              <SelectTrigger>
                <SelectValue placeholder="请选择人员" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in userOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">选择月份</label>
            <Select v-model="selectedMonth">
              <SelectTrigger>
                <SelectValue placeholder="请选择月份" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="month in monthOptions" :key="month" :value="month">
                  {{ month }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="calculateDialogVisible = false">取消</Button>
          <Button @click="handleSubmitCalculate">计算</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="settingsDialogVisible">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>薪资设置</DialogTitle>
        </DialogHeader>
        <div class="rounded-md border">
          <Table v-if="!loading">
            <TableHeader>
              <TableRow>
                <TableHead class="w-[150px]">角色</TableHead>
                <TableHead class="w-[150px]">基本工资</TableHead>
                <TableHead class="w-[150px]">绩效系数</TableHead>
                <TableHead class="w-[150px]">提成比例</TableHead>
                <TableHead class="w-[100px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in salarySettings" :key="row.id">
                <TableCell>{{ row.roleName }}</TableCell>
                <TableCell>
                  <Input type="number" v-model="row.baseSalary" :min="0" step="0.01" />
                </TableCell>
                <TableCell>
                  <Input type="number" v-model="row.performanceCoefficient" :min="0" :max="2" step="0.1" />
                </TableCell>
                <TableCell>
                  <Input type="number" v-model="row.commissionRate" :min="0" :max="1" step="0.01" />
                </TableCell>
                <TableCell>
                  <Button size="sm" @click="handleUpdateSetting(row)">保存</Button>
                </TableCell>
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
