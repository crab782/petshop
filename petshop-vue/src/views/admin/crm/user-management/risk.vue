﻿<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, CircleCheck, XCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRiskUsers,
  getRiskStats,
  recordViolation,
  getViolationRecords,
  getUserViolations,
  updateViolationStatus,
  adjustRiskLevel
} from '@/api/admin/crm'
import type { CRMUser, RiskStats, ViolationRecord, UserListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const loading = ref(false)
const riskUsers = ref<CRMUser[]>([])
const riskStats = ref<RiskStats | null>(null)
const selectedUsers = ref<CRMUser[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  riskLevel: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const violationDialogVisible = ref(false)
const currentUserId = ref<number | null>(null)
const currentUsername = ref('')
const userViolations = ref<ViolationRecord[]>([])
const violationForm = reactive({
  userId: 0,
  type: 'other' as 'spam' | 'fraud' | 'abuse' | 'cancel' | 'other',
  description: '',
  level: 'warning' as 'warning' | 'minor' | 'serious' | 'critical',
  penalty: ''
})

const riskChartRef = ref<HTMLElement | null>(null)
let riskChart: echarts.ECharts | null = null

const riskLevelOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' }
]

const violationTypeOptions = [
  { label: '垃圾信息', value: 'spam' },
  { label: '欺诈行为', value: 'fraud' },
  { label: '恶意行为', value: 'abuse' },
  { label: '恶意取消', value: 'cancel' },
  { label: '其他', value: 'other' }
]

const violationLevelOptions = [
  { label: '警告', value: 'warning' },
  { label: '轻微', value: 'minor' },
  { label: '严重', value: 'serious' },
  { label: '危急', value: 'critical' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadRiskUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.riskLevel = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadRiskUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadRiskUsers()
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === riskUsers.value.length) {
    selectedIds.value = []
    selectedUsers.value = []
  } else {
    selectedIds.value = riskUsers.value.map(u => u.id)
    selectedUsers.value = [...riskUsers.value]
  }
}

const toggleSelect = (user: CRMUser) => {
  const index = selectedIds.value.indexOf(user.id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
    selectedUsers.value = selectedUsers.value.filter(u => u.id !== user.id)
  } else {
    selectedIds.value.push(user.id)
    selectedUsers.value.push(user)
  }
}

const loadRiskUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      riskLevel: searchForm.riskLevel || undefined
    }
    
    const response = await getRiskUsers(params)
    riskUsers.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载风险用户列表失败')
    console.error('Error loading risk users:', error)
  } finally {
    loading.value = false
  }
}

const loadRiskStats = async () => {
  try {
    riskStats.value = await getRiskStats()
    await nextTick()
    initRiskChart()
  } catch (error) {
    console.error('Error loading risk stats:', error)
  }
}

const initRiskChart = () => {
  if (!riskChartRef.value || !riskStats.value) return
  
  if (riskChart) {
    riskChart.dispose()
  }
  riskChart = echarts.init(riskChartRef.value)
  
  const option: EChartsOption = {
    title: {
      text: '风险用户趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['高风险', '中风险', '低风险'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: riskStats.value.riskTrend.map(item => item.date)
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '高风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.highRisk),
        itemStyle: {
          color: '#F56C6C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '中风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.mediumRisk),
        itemStyle: {
          color: '#E6A23C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '低风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.lowRisk),
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          opacity: 0.3
        }
      }
    ]
  }
  
  riskChart.setOption(option)
  
  window.addEventListener('resize', () => {
    riskChart?.resize()
  })
}

const handleViewDetail = (user: CRMUser) => {
  currentUserId.value = user.id
  currentUsername.value = user.username
  loadUserViolations(user.id)
  violationDialogVisible.value = true
}

const loadUserViolations = async (userId: number) => {
  try {
    userViolations.value = await getUserViolations(userId)
  } catch (error) {
    console.error('Error loading user violations:', error)
  }
}

const handleRecordViolation = async () => {
  if (!currentUserId.value) return
  
  const description = prompt('请输入违规描述')
  if (!description) {
    toast.warning('请输入违规描述')
    return
  }
  
  try {
    await recordViolation({
      userId: currentUserId.value,
      type: violationForm.type,
      description,
      level: violationForm.level
    })
    toast.success('违规记录成功')
    loadUserViolations(currentUserId.value)
    loadRiskStats()
  } catch (error) {
    toast.error('记录违规失败')
    console.error('Error recording violation:', error)
  }
}

const handleAdjustRiskLevel = async (user: CRMUser, newLevel: 'low' | 'medium' | 'high') => {
  try {
    await adjustRiskLevel(user.id, newLevel)
    toast.success('调整成功')
    await loadRiskUsers()
    await loadRiskStats()
  } catch (error) {
    toast.error('调整失败')
    console.error('Error adjusting risk level:', error)
  }
}

const handleProcessViolation = async (violation: ViolationRecord) => {
  const penalty = prompt('请输入处罚措施:')
  if (penalty === null) return
  
  try {
    await updateViolationStatus(violation.id, 'processed', penalty || undefined)
    toast.success('处理成功')
    if (currentUserId.value) {
      loadUserViolations(currentUserId.value)
    }
  } catch (error) {
    toast.error('处理失败')
    console.error('Error processing violation:', error)
  }
}

const getRiskLevelBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: level }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadRiskUsers()
  loadRiskStats()
})

onBeforeUnmount(() => {
  riskChart?.dispose()
})
</script>

<template>
  <div class="risk-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">风险管理</span>
    </nav>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-blue-100">
              <AlertTriangle class="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ riskStats?.totalRiskUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">风险用户总数</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-red-100">
              <XCircle class="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ riskStats?.highRiskUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">高风险用户</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-yellow-100">
              <AlertTriangle class="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ riskStats?.mediumRiskUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">中风险用户</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-green-100">
              <CircleCheck class="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ riskStats?.lowRiskUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">低风险用户</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div ref="riskChartRef" class="h-[300px]"></div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-2">
            <Label>关键词</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="用户名/手机号"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>风险等级</Label>
            <Select v-model="searchForm.riskLevel">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in riskLevelOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-end gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" /> 重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="text-sm text-muted-foreground mb-4">已选择 {{ selectedUsers.length }} 项</div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="w-12 px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    :checked="selectedIds.length === riskUsers.length && riskUsers.length > 0"
                    @change="toggleSelectAll"
                    class="h-4 w-4"
                  />
                </th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户名</th>
                <th class="px-4 py-3 text-left text-sm font-medium">手机号</th>
                <th class="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                <th class="px-4 py-3 text-left text-sm font-medium">风险等级</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">消费统计</th>
                <th class="px-4 py-3 text-left text-sm font-medium">注册时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="riskUsers.length === 0">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="user in riskUsers" :key="user.id" class="hover:bg-muted/50">
                <td class="px-4 py-3">
                  <input
                    type="checkbox"
                    :checked="selectedIds.includes(user.id)"
                    @change="toggleSelect(user)"
                    class="h-4 w-4"
                  />
                </td>
                <td class="px-4 py-3 text-sm">{{ user.id }}</td>
                <td class="px-4 py-3 text-sm">{{ user.username }}</td>
                <td class="px-4 py-3 text-sm">{{ user.phone || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ user.email || '-' }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getRiskLevelBadge(user.riskLevel || 'low').variant">
                    {{ getRiskLevelBadge(user.riskLevel || 'low').label }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(user.status).variant">
                    {{ getStatusBadge(user.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  <div>订单：{{ user.orderCount || 0 }}</div>
                  <div>金额：¥{{ (user.totalConsumption || 0).toFixed(2) }}</div>
                </td>
                <td class="px-4 py-3 text-sm">{{ user.createTime }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleViewDetail(user)">
                      <Eye class="h-4 w-4 mr-1" /> 详情
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger as-child>
                        <Button size="sm" variant="outline">
                          调整等级
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem @click="handleAdjustRiskLevel(user, 'low')">
                          调至低风险
                        </DropdownMenuItem>
                        <DropdownMenuItem @click="handleAdjustRiskLevel(user, 'medium')">
                          调至中风险
                        </DropdownMenuItem>
                        <DropdownMenuItem @click="handleAdjustRiskLevel(user, 'high')">
                          调至高风险
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(1)"
              >
                <ChevronsLeft class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </Button>
              <span class="px-4 text-sm">
                {{ pagination.current }} / {{ totalPages() }}
              </span>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(pagination.current + 1)"
              >
                <ChevronRight class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(totalPages())"
              >
                <ChevronsRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="violationDialogVisible">
      <DialogContent class="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{{ currentUsername }} - 违规管理</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h4 class="font-medium">违规记录</h4>
            <Button size="sm" @click="handleRecordViolation">
              记录违规
            </Button>
          </div>
          
          <div class="border rounded-lg overflow-hidden">
            <table class="w-full">
              <thead class="bg-muted/50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">处罚</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">时间</th>
                  <th v-if="userViolations.some(v => v.status === 'pending')" class="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="violation in userViolations" :key="violation.id" class="hover:bg-muted/50">
                  <td class="px-4 py-3 text-sm">{{ violation.type }}</td>
                  <td class="px-4 py-3 text-sm">{{ violation.description }}</td>
                  <td class="px-4 py-3">
                    <Badge :variant="getRiskLevelBadge(violation.level).variant">
                      {{ getRiskLevelBadge(violation.level).label }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">
                    <Badge :variant="violation.status === 'processed' ? 'default' : 'secondary'">
                      {{ violation.status === 'pending' ? '待处理' : '已处理' }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ violation.penalty }}</td>
                  <td class="px-4 py-3 text-sm">{{ violation.createTime }}</td>
                  <td v-if="userViolations.some(v => v.status === 'pending')" class="px-4 py-3">
                    <Button
                      v-if="violation.status === 'pending'"
                      size="sm"
                      @click="handleProcessViolation(violation)"
                    >
                      处理
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
