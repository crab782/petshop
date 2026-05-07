﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Trash2, Eye, Settings, TrendingUp } from 'lucide-vue-next'
import {
  getPerformances,
  getPerformanceById,
  deletePerformance,
  getKPIS,
  deleteKPI,
  getPerformanceStats,
  getOperationUsers,
  type Performance,
  type KPI,
  type OperationUser
} from '@/api/admin/operationUser'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Label from '@/components/ui/label/Label.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'

const loading = ref(false)
const performanceList = ref<Performance[]>([])
const kpiList = ref<KPI[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const periodFilter = ref('')
const gradeFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const kpiDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentPerformance = ref<Performance | null>(null)
const currentKPI = ref<KPI | null>(null)
const isEditKPI = ref(false)
const statsData = ref<any>({})

const formData = ref({
  name: '',
  description: '',
  targetValue: 0,
  weight: 0,
  unit: ''
})

const filteredPerformance = computed(() => {
  let result = performanceList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }
  
  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }
  
  if (periodFilter.value) {
    result = result.filter(item => item.period === periodFilter.value)
  }
  
  if (gradeFilter.value) {
    result = result.filter(item => item.grade === gradeFilter.value)
  }
  
  return result
})

const paginatedPerformance = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredPerformance.value.length
  return filteredPerformance.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.name,
    value: user.id.toString()
  }))
})

const gradeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  A: { label: 'A', variant: 'default' },
  B: { label: 'B', variant: 'secondary' },
  C: { label: 'C', variant: 'outline' },
  D: { label: 'D', variant: 'outline' },
  E: { label: 'E', variant: 'destructive' }
}

const periodTypeMap: Record<string, string> = {
  monthly: '月度',
  quarterly: '季度',
  yearly: '年度'
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  periodFilter.value = ''
  gradeFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewDetail = async (row: Performance) => {
  currentPerformance.value = row
  try {
    const data = await getPerformanceById(row.id)
    currentPerformance.value = data
    toast.success('加载成功')
  } catch {
    toast.error('加载详情失败')
  }
}

const handleDelete = async (row: Performance) => {
  if (!confirm(`确定要删除 ${row.userName} 的 ${row.period} 绩效考核吗？`)) return
  try {
    await deletePerformance(row.id)
    toast.success('删除成功')
    loadPerformances()
  } catch {
    toast.error('删除失败')
  }
}

const handleViewKPI = () => {
  kpiDialogVisible.value = true
}

const handleAddKPI = () => {
  isEditKPI.value = false
  currentKPI.value = null
  formData.value = {
    name: '',
    description: '',
    targetValue: 0,
    weight: 0,
    unit: ''
  }
}

const handleEditKPI = (row: KPI) => {
  isEditKPI.value = true
  currentKPI.value = row
  formData.value = {
    name: row.name,
    description: row.description || '',
    targetValue: row.targetValue,
    weight: row.weight,
    unit: row.unit || ''
  }
}

const handleDeleteKPI = async (row: KPI) => {
  if (!confirm(`确定要删除 KPI 指标 "${row.name}" 吗？`)) return
  try {
    await deleteKPI(row.id)
    toast.success('删除成功')
    loadKPIs()
  } catch {
    toast.error('删除失败')
  }
}

const handleViewStats = async () => {
  statsDialogVisible.value = true
  loading.value = true
  try {
    const params: any = {}
    if (periodFilter.value) {
      params.period = periodFilter.value
    }
    const data = await getPerformanceStats(params)
    statsData.value = data
  } catch {
    toast.error('加载统计失败')
  } finally {
    loading.value = false
  }
}

const loadPerformances = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (periodFilter.value) {
      params.period = periodFilter.value
    }
    if (gradeFilter.value) {
      params.grade = gradeFilter.value
    }
    const data = await getPerformances(params)
    performanceList.value = data
    pagination.value.total = data.length
  } catch {
    toast.error('加载绩效考核列表失败')
  } finally {
    loading.value = false
  }
}

const loadKPIs = async () => {
  try {
    const data = await getKPIS()
    kpiList.value = data
  } catch {
    toast.error('加载 KPI 列表失败')
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data
  } catch {
    toast.error('加载用户列表失败')
  }
}

const generatePeriodOptions = () => {
  const periods: string[] = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    periods.push(`${year}-${month}`)
  }
  return periods
}

const periodOptions = generatePeriodOptions()

onMounted(() => {
  loadUsers()
  loadPerformances()
  loadKPIs()
})
</script>

<template>
  <div class="p-5">
    <div class="flex flex-col gap-5">
      <Card>
        <div class="p-4">
          <div class="flex flex-wrap gap-3">
            <div class="flex items-center gap-2">
              <Search class="w-4 h-4 text-gray-400" />
              <Input
                v-model="searchQuery"
                placeholder="请输入人员姓名"
                class="w-50"
                @keyup.enter="handleSearch"
              />
            </div>
            <Select v-model="userFilter" placeholder="全部人员" class="w-40">
              <SelectItem v-for="option in userOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </Select>
            <Select v-model="periodFilter" placeholder="全部周期" class="w-40">
              <SelectItem v-for="period in periodOptions" :key="period" :value="period">
                {{ period }}
              </SelectItem>
            </Select>
            <Select v-model="gradeFilter" placeholder="全部等级" class="w-30">
              <SelectItem value="A">A</SelectItem>
              <SelectItem value="B">B</SelectItem>
              <SelectItem value="C">C</SelectItem>
              <SelectItem value="D">D</SelectItem>
              <SelectItem value="E">E</SelectItem>
            </Select>
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
            <Button variant="secondary" @click="handleViewKPI">
              <Settings class="w-4 h-4 mr-2" />
              KPI 设置
            </Button>
            <Button variant="outline" @click="handleViewStats">
              <TrendingUp class="w-4 h-4 mr-2" />
              绩效统计
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div class="p-4">
          <div class="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-16">ID</TableHead>
                  <TableHead>人员</TableHead>
                  <TableHead>考核周期</TableHead>
                  <TableHead>周期类型</TableHead>
                  <TableHead>KPI 得分</TableHead>
                  <TableHead>绩效得分</TableHead>
                  <TableHead>总分</TableHead>
                  <TableHead>等级</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>评语</TableHead>
                  <TableHead class="w-40">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in paginatedPerformance" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.userName }}</TableCell>
                  <TableCell>{{ row.period }}</TableCell>
                  <TableCell>{{ periodTypeMap[row.periodType] || row.periodType }}</TableCell>
                  <TableCell>{{ row.kpiScore.toFixed(1) }}</TableCell>
                  <TableCell>{{ row.performanceScore.toFixed(1) }}</TableCell>
                  <TableCell class="text-green-600 font-bold">{{ row.totalScore.toFixed(1) }}</TableCell>
                  <TableCell>
                    <Badge :variant="gradeMap[row.grade]?.variant || 'outline'">
                      {{ gradeMap[row.grade]?.label || row.grade }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge v-if="row.status === 'submitted'" variant="default">已提交</Badge>
                    <Badge v-else-if="row.status === 'approved'" variant="secondary">已批准</Badge>
                    <Badge v-else variant="outline">草稿</Badge>
                  </TableCell>
                  <TableCell>{{ row.comment || '-' }}</TableCell>
                  <TableCell>
                    <div class="flex gap-2">
                      <Button variant="link" size="sm" @click="handleViewDetail(row)">
                        <Eye class="w-4 h-4 mr-1" />
                        详情
                      </Button>
                      <Button variant="link" size="sm" @click="handleDelete(row)">
                        <Trash2 class="w-4 h-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div class="flex justify-between items-center mt-4 pt-4 border-t">
            <span class="text-sm text-gray-500">共 {{ pagination.total }} 条</span>
            <div class="flex gap-2">
              <Select v-model="pagination.pageSize" class="w-20" @change="loadPerformances">
                <SelectItem value="10">10/页</SelectItem>
                <SelectItem value="20">20/页</SelectItem>
                <SelectItem value="50">50/页</SelectItem>
                <SelectItem value="100">100/页</SelectItem>
              </Select>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.current === 1"
                @click="() => handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
              <span class="text-sm">第 {{ pagination.current }} 页</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.current * pagination.pageSize >= pagination.total"
                @click="() => handlePageChange(pagination.current + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <Dialog v-model:open="kpiDialogVisible">
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b flex justify-between items-center">
            <h3 class="text-lg font-semibold text-gray-900">{{ isEditKPI ? '编辑 KPI' : 'KPI 设置' }}</h3>
            <Button @click="handleAddKPI">
              <Plus class="w-4 h-4 mr-2" />
              添加 KPI
            </Button>
          </div>
          
          <div class="p-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>指标名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>目标值</TableHead>
                  <TableHead>权重</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead class="w-40">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in kpiList" :key="row.id">
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell>{{ row.description || '-' }}</TableCell>
                  <TableCell>{{ row.targetValue }}{{ row.unit }}</TableCell>
                  <TableCell>{{ (row.weight * 100).toFixed(0) }}%</TableCell>
                  <TableCell>
                    <Badge v-if="row.status === 'active'" variant="default">启用</Badge>
                    <Badge v-else variant="outline">禁用</Badge>
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-2">
                      <Button variant="link" size="sm" @click="handleEditKPI(row)">编辑</Button>
                      <Button variant="link" size="sm" @click="handleDeleteKPI(row)">删除</Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div class="p-6 border-t flex justify-end gap-2">
            <Button variant="outline" @click="kpiDialogVisible = false">关闭</Button>
          </div>
        </div>
      </div>
    </Dialog>

    <Dialog v-model:open="statsDialogVisible">
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold text-gray-900">绩效统计</h3>
          </div>
          
          <div class="p-6">
            <div class="grid grid-cols-3 gap-4">
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-sm text-gray-500 mb-2">平均总分</div>
                <div class="text-3xl font-bold text-blue-500">{{ statsData.avgTotalScore || 0 }}分</div>
              </div>
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-sm text-gray-500 mb-2">参与人数</div>
                <div class="text-3xl font-bold text-green-500">{{ statsData.totalUsers || 0 }}</div>
              </div>
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-sm text-gray-500 mb-2">考核次数</div>
                <div class="text-3xl font-bold text-purple-500">{{ statsData.totalPerformances || 0 }}</div>
              </div>
            </div>

            <div class="border-t my-4"></div>

            <h4 class="text-base font-semibold text-gray-900 mb-3">等级分布</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-24">等级</TableHead>
                  <TableHead>人数</TableHead>
                  <TableHead>占比</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in statsData.gradeDistribution || []" :key="row.grade">
                  <TableCell>
                    <Badge :variant="gradeMap[row.grade]?.variant || 'outline'">
                      {{ row.grade }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.count }}</TableCell>
                  <TableCell>{{ row.percentage }}%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div class="p-6 border-t flex justify-end gap-2">
            <Button variant="outline" @click="statsDialogVisible = false">关闭</Button>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>
