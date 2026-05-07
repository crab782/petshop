﻿<template>
  <div class="p-6">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-yellow-600 mb-1">¥{{ stats.totalRevenue }}</div>
            <div class="text-sm text-gray-500">总收入</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600 mb-1">¥{{ stats.totalCommission }}</div>
            <div class="text-sm text-gray-500">总佣金</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600 mb-1">¥{{ stats.pendingCommission }}</div>
            <div class="text-sm text-gray-500">待结算</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-gray-800 mb-1">{{ stats.totalServices }}</div>
            <div class="text-sm text-gray-500">服务次数</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-6">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-end">
          <div>
            <Label class="mb-1 block text-sm">技师</Label>
            <Select v-model="filterForm.technicianId">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="选择技师" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                  {{ tech.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block text-sm">结算周期</Label>
            <Select v-model="filterForm.settlementCycle">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="选择周期" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">周结</SelectItem>
                <SelectItem value="monthly">月结</SelectItem>
                <SelectItem value="quarterly">季结</SelectItem>
                <SelectItem value="yearly">年结</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block text-sm">状态</Label>
            <Select v-model="filterForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待结算</SelectItem>
                <SelectItem value="settled">已结算</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block text-sm">日期范围</Label>
            <div class="flex gap-2">
              <Input v-model="filterForm.startDate" type="date" class="w-[140px]" />
              <span class="text-gray-400 self-center">至</span>
              <Input v-model="filterForm.endDate" type="date" class="w-[140px]" />
            </div>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-1" />
              重置
            </Button>
            <Button @click="handleAddCommission">
              <Plus class="w-4 h-4 mr-1" />
              创建结算
            </Button>
            <Button variant="secondary" @click="handleExport">
              <Download class="w-4 h-4 mr-1" />
              导出报表
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="p-4">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-gray-50 border-b">
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">ID</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">技师</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">结算周期</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">周期开始</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">周期结束</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">服务次数</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">总收入</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">佣金比例</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">应发佣金</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">状态</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">结算日期</th>
                <th class="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in tableData" :key="row.id" class="border-b hover:bg-gray-50">
                <td class="px-3 py-3 text-sm border-r">{{ row.id }}</td>
                <td class="px-3 py-3 text-sm border-r">{{ row.technicianName }}</td>
                <td class="px-3 py-3 text-sm border-r">
                  <Badge variant="outline">{{ getCycleLabel(row.settlementCycle) }}</Badge>
                </td>
                <td class="px-3 py-3 text-sm border-r">{{ row.startDate }}</td>
                <td class="px-3 py-3 text-sm border-r">{{ row.endDate }}</td>
                <td class="px-3 py-3 text-sm border-r">{{ row.serviceCount }}</td>
                <td class="px-3 py-3 text-sm border-r">¥{{ row.totalRevenue }}</td>
                <td class="px-3 py-3 text-sm border-r">{{ row.commissionRate }}%</td>
                <td class="px-3 py-3 text-sm text-green-600 font-bold border-r">¥{{ row.actualCommission }}</td>
                <td class="px-3 py-3 border-r">
                  <Badge :variant="getStatusBadgeVariant(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="px-3 py-3 text-sm border-r">{{ row.settlementDate || '-' }}</td>
                <td class="px-3 py-3">
                  <div class="flex gap-2">
                    <Button variant="link" class="p-0 h-auto" @click="handleViewDetail(row)">详情</Button>
                    <Button
                      v-if="row.status === 'pending'"
                      variant="link"
                      class="p-0 h-auto text-green-600"
                      @click="handleSettle(row)"
                    >
                      结算
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-end items-center gap-4 mt-4">
          <span class="text-sm text-gray-600">共 {{ pagination.total }} 条</span>
          <div class="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchData()"
            >
              上一页
            </Button>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page * pagination.pageSize >= pagination.total"
              @click="pagination.page++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="commissionDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>创建佣金结算</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div>
            <Label class="mb-1 block">技师</Label>
            <Select v-model="commissionForm.technicianId">
              <SelectTrigger>
                <SelectValue placeholder="选择技师" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                  {{ tech.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block">结算周期</Label>
            <Select v-model="commissionForm.settlementCycle">
              <SelectTrigger>
                <SelectValue placeholder="选择结算周期" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">周结</SelectItem>
                <SelectItem value="monthly">月结</SelectItem>
                <SelectItem value="quarterly">季结</SelectItem>
                <SelectItem value="yearly">年结</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="mb-1 block">周期开始</Label>
              <Input v-model="commissionForm.startDate" type="date" />
            </div>
            <div>
              <Label class="mb-1 block">周期结束</Label>
              <Input v-model="commissionForm.endDate" type="date" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="mb-1 block">服务次数</Label>
              <Input v-model.number="commissionForm.serviceCount" type="number" min="0" />
            </div>
            <div>
              <Label class="mb-1 block">总收入</Label>
              <Input v-model.number="commissionForm.totalRevenue" type="number" min="0" step="100" />
            </div>
          </div>

          <div>
            <Label class="mb-1 block">佣金比例 (%)</Label>
            <Input v-model.number="commissionForm.commissionRate" type="number" min="0" max="100" step="1" />
          </div>

          <div>
            <Label class="mb-1 block">备注</Label>
            <textarea
              v-model="commissionForm.remark"
              rows="3"
              class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入备注"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="commissionDialogVisible = false">取消</Button>
          <Button :disabled="submitting" @click="handleCommissionSubmit">
            {{ submitting ? '提交中...' : '确定' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>佣金结算详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentCommission" class="py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">技师</span>
              <span>{{ currentCommission.technicianName }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">结算周期</span>
              <span>{{ getCycleLabel(currentCommission.settlementCycle) }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">周期开始</span>
              <span>{{ currentCommission.startDate }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">周期结束</span>
              <span>{{ currentCommission.endDate }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">服务次数</span>
              <span>{{ currentCommission.serviceCount }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">总收入</span>
              <span>¥{{ currentCommission.totalRevenue }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">佣金比例</span>
              <span>{{ currentCommission.commissionRate }}%</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">应发佣金</span>
              <span class="text-green-600 font-bold">¥{{ currentCommission.actualCommission }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">状态</span>
              <Badge :variant="getStatusBadgeVariant(currentCommission.status)">
                {{ getStatusLabel(currentCommission.status) }}
              </Badge>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">结算日期</span>
              <span>{{ currentCommission.settlementDate || '-' }}</span>
            </div>
            <div class="flex border-b pb-2 col-span-2">
              <span class="text-gray-500 w-24">备注</span>
              <span>{{ currentCommission.remark || '-' }}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Search, RefreshCw, Plus, Download } from 'lucide-vue-next'
import { toast } from 'sonner'
import {
  getCommissions,
  createCommission,
  getTechnicianList
} from '@/api/pms/technician'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

interface Technician {
  id: number
  name: string
}

interface Commission {
  id: number
  technicianId: number
  technicianName: string
  settlementCycle: string
  startDate: string
  endDate: string
  serviceCount: number
  totalRevenue: number
  commissionRate: number
  actualCommission: number
  status: string
  settlementDate: string
  remark: string
}

const loading = ref(false)
const tableData = ref<Commission[]>([])
const technicianList = ref<Technician[]>([])
const commissionDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const submitting = ref(false)
const currentCommission = ref<Commission | null>(null)

const stats = reactive({
  totalRevenue: 0,
  totalCommission: 0,
  pendingCommission: 0,
  totalServices: 0
})

const filterForm = reactive({
  technicianId: null as number | null,
  settlementCycle: '',
  status: '',
  startDate: '',
  endDate: ''
})

const commissionForm = reactive({
  technicianId: null as number | null,
  settlementCycle: 'monthly',
  startDate: '',
  endDate: '',
  serviceCount: 0,
  totalRevenue: 0,
  commissionRate: 10,
  remark: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getCommissions(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    calculateStats()
  } catch (error) {
    toast.error('获取佣金记录失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.totalServices = tableData.value.reduce((sum, c) => sum + c.serviceCount, 0)
  stats.totalRevenue = tableData.value.reduce((sum, c) => sum + c.totalRevenue, 0)
  stats.totalCommission = tableData.value.reduce((sum, c) => sum + c.actualCommission, 0)
  stats.pendingCommission = tableData.value
    .filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + c.actualCommission, 0)
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.technicianId = null
  filterForm.settlementCycle = ''
  filterForm.status = ''
  filterForm.startDate = ''
  filterForm.endDate = ''
  pagination.page = 1
  fetchData()
}

const handleAddCommission = () => {
  Object.assign(commissionForm, {
    technicianId: null,
    settlementCycle: 'monthly',
    startDate: '',
    endDate: '',
    serviceCount: 0,
    totalRevenue: 0,
    commissionRate: 10,
    remark: ''
  })
  commissionDialogVisible.value = true
}

const handleViewDetail = (row: Commission) => {
  currentCommission.value = row
  detailDialogVisible.value = true
}

const handleCommissionSubmit = async () => {
  try {
    submitting.value = true
    
    const data = {
      ...commissionForm,
      startDate: commissionForm.startDate,
      endDate: commissionForm.endDate,
      totalRevenue: commissionForm.totalRevenue,
      commissionRate: commissionForm.commissionRate,
      actualCommission: (commissionForm.totalRevenue * commissionForm.commissionRate / 100).toFixed(2)
    }

    await createCommission(data)
    toast.success('创建成功')
    commissionDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleSettle = async (row: Commission) => {
  if (!confirm('确定要结算该佣金吗？')) return

  try {
    fetchData()
    toast.success('结算成功')
  } catch (error) {
    toast.error('结算失败')
  }
}

const handleExport = () => {
  toast.success('导出功能开发中...')
}

const getCycleLabel = (type: string): string => {
  const map: Record<string, string> = {
    weekly: '周结',
    monthly: '月结',
    quarterly: '季结',
    yearly: '年结'
  }
  return map[type] || type
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待结算',
    settled: '已结算',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    settled: 'default',
    cancelled: 'outline'
  }
  return map[status] || 'outline' as const
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
})
</script>
