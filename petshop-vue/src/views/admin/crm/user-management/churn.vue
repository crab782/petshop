﻿<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, Mail, Gift, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getChurnUsers,
  getChurnStats,
  sendRetentionMessage,
  createRetentionCoupon
} from '@/api/admin/crm'
import type { CRMUser, ChurnStats, UserListParams } from '@/api/admin/crm'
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
import { Checkbox } from '@/components/ui/checkbox'

const loading = ref(false)
const churnUsers = ref<CRMUser[]>([])
const churnStats = ref<ChurnStats | null>(null)
const selectedUsers = ref<CRMUser[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  churnRisk: '',
  lastActiveDays: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const messageDialogVisible = ref(false)
const couponDialogVisible = ref(false)
const messageForm = reactive({
  title: '',
  content: ''
})
const couponForm = reactive({
  name: '',
  discountType: 'fixed' as 'fixed' | 'percent',
  discountValue: 0,
  minAmount: 0,
  validDays: 30
})

const churnChartRef = ref<HTMLElement | null>(null)
let churnChart: echarts.ECharts | null = null

const churnRiskOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' }
]

const lastActiveOptions = [
  { label: '7天未活跃', value: '7' },
  { label: '14天未活跃', value: '14' },
  { label: '30天未活跃', value: '30' },
  { label: '60天未活跃', value: '60' },
  { label: '90天未活跃', value: '90' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadChurnUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.churnRisk = ''
  searchForm.lastActiveDays = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadChurnUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadChurnUsers()
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === churnUsers.value.length) {
    selectedIds.value = []
    selectedUsers.value = []
  } else {
    selectedIds.value = churnUsers.value.map(u => u.id)
    selectedUsers.value = [...churnUsers.value]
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

const loadChurnUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      churnRisk: searchForm.churnRisk || undefined
    }
    
    const response = await getChurnUsers(params)
    churnUsers.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载流失用户列表失败')
    console.error('Error loading churn users:', error)
  } finally {
    loading.value = false
  }
}

const loadChurnStats = async () => {
  try {
    churnStats.value = await getChurnStats()
    await nextTick()
    initChurnChart()
  } catch (error) {
    console.error('Error loading churn stats:', error)
  }
}

const initChurnChart = () => {
  if (!churnChartRef.value || !churnStats.value) return
  
  if (churnChart) {
    churnChart.dispose()
  }
  churnChart = echarts.init(churnChartRef.value)
  
  const option: EChartsOption = {
    title: {
      text: '流失用户趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增流失', '挽回用户', '累计流失'],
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
      data: churnStats.value.churnTrend.map(item => item.date)
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '新增流失',
        type: 'bar',
        data: churnStats.value.churnTrend.map(item => item.newChurn),
        itemStyle: {
          color: '#F56C6C'
        }
      },
      {
        name: '挽回用户',
        type: 'bar',
        data: churnStats.value.churnTrend.map(item => item.retained),
        itemStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '累计流失',
        type: 'line',
        data: churnStats.value.churnTrend.map(item => item.totalChurn),
        itemStyle: {
          color: '#E6A23C'
        }
      }
    ]
  }
  
  churnChart.setOption(option)
  
  window.addEventListener('resize', () => {
    churnChart?.resize()
  })
}

const handleOpenMessageDialog = () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要发送消息的用户')
    return
  }
  messageForm.title = ''
  messageForm.content = ''
  messageDialogVisible.value = true
}

const handleSendMessage = async () => {
  if (!messageForm.title.trim() || !messageForm.content.trim()) {
    toast.warning('请填写消息标题和内容')
    return
  }
  
  try {
    await sendRetentionMessage({
      userIds: selectedIds.value,
      title: messageForm.title,
      content: messageForm.content
    })
    toast.success('消息发送成功')
    messageDialogVisible.value = false
    selectedIds.value = []
    selectedUsers.value = []
  } catch (error) {
    toast.error('消息发送失败')
    console.error('Error sending message:', error)
  }
}

const handleOpenCouponDialog = () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要发放优惠券的用户')
    return
  }
  couponForm.name = ''
  couponForm.discountType = 'fixed'
  couponForm.discountValue = 0
  couponForm.minAmount = 0
  couponForm.validDays = 30
  couponDialogVisible.value = true
}

const handleSendCoupon = async () => {
  if (!couponForm.name.trim()) {
    toast.warning('请输入优惠券名称')
    return
  }
  if (couponForm.discountValue <= 0) {
    toast.warning('请输入有效的优惠金额/折扣')
    return
  }
  
  try {
    await createRetentionCoupon({
      userIds: selectedIds.value,
      name: couponForm.name,
      discountType: couponForm.discountType,
      discountValue: couponForm.discountValue,
      minAmount: couponForm.minAmount,
      validDays: couponForm.validDays
    })
    toast.success('优惠券发放成功')
    couponDialogVisible.value = false
    selectedIds.value = []
    selectedUsers.value = []
  } catch (error) {
    toast.error('优惠券发放失败')
    console.error('Error sending coupon:', error)
  }
}

const getChurnRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: level }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadChurnUsers()
  loadChurnStats()
})

onBeforeUnmount(() => {
  churnChart?.dispose()
})
</script>

<template>
  <div class="churn-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">流失管理</span>
    </nav>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-red-100">
              <AlertTriangle class="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ churnStats?.totalChurnUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">流失用户总数</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-orange-100">
              <AlertTriangle class="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ churnStats?.highRiskUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">高风险流失</p>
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
              <p class="text-2xl font-bold">{{ churnStats?.mediumRiskUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">中风险流失</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-green-100">
              <Eye class="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ churnStats?.retainedUsers || 0 }}</p>
              <p class="text-sm text-muted-foreground">已挽回用户</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div ref="churnChartRef" class="h-[300px]"></div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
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
            <Label>流失风险</Label>
            <Select v-model="searchForm.churnRisk">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in churnRiskOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>未活跃时间</Label>
            <Select v-model="searchForm.lastActiveDays">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in lastActiveOptions" :key="opt.value" :value="opt.value">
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
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-4">
            <span class="text-sm text-muted-foreground">已选择 {{ selectedUsers.length }} 项</span>
            <Button variant="outline" size="sm" @click="handleOpenMessageDialog">
              <Mail class="h-4 w-4 mr-2" /> 发送关怀消息
            </Button>
            <Button variant="outline" size="sm" @click="handleOpenCouponDialog">
              <Gift class="h-4 w-4 mr-2" /> 发放优惠券
            </Button>
          </div>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="w-12 px-4 py-3 text-left">
                  <Checkbox
                    :checked="selectedIds.length === churnUsers.length && churnUsers.length > 0"
                    @update:checked="toggleSelectAll"
                  />
                </th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户名</th>
                <th class="px-4 py-3 text-left text-sm font-medium">手机号</th>
                <th class="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                <th class="px-4 py-3 text-left text-sm font-medium">流失风险</th>
                <th class="px-4 py-3 text-left text-sm font-medium">最后活跃</th>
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
              <tr v-else-if="churnUsers.length === 0">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="user in churnUsers" :key="user.id" class="hover:bg-muted/50">
                <td class="px-4 py-3">
                  <Checkbox
                    :checked="selectedIds.includes(user.id)"
                    @update:checked="toggleSelect(user)"
                  />
                </td>
                <td class="px-4 py-3 text-sm">{{ user.id }}</td>
                <td class="px-4 py-3 text-sm">{{ user.username }}</td>
                <td class="px-4 py-3 text-sm">{{ user.phone || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ user.email || '-' }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getChurnRiskBadge(user.churnRisk || 'low').variant">
                    {{ getChurnRiskBadge(user.churnRisk || 'low').label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ user.lastActiveTime || '-' }}</td>
                <td class="px-4 py-3 text-sm">
                  <div>订单：{{ user.orderCount || 0 }}</div>
                  <div>金额：¥{{ (user.totalConsumption || 0).toFixed(2) }}</div>
                </td>
                <td class="px-4 py-3 text-sm">{{ user.createTime }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline">
                      <Eye class="h-4 w-4 mr-1" /> 详情
                    </Button>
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

    <Dialog v-model:open="messageDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>发送关怀消息</DialogTitle>
          <DialogDescription>
            将向 {{ selectedUsers.length }} 位用户发送消息
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>消息标题</Label>
            <Input v-model="messageForm.title" placeholder="请输入消息标题" />
          </div>
          <div class="space-y-2">
            <Label>消息内容</Label>
            <textarea
              v-model="messageForm.content"
              class="w-full min-h-[100px] p-2 border rounded-md"
              placeholder="请输入消息内容"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="messageDialogVisible = false">取消</Button>
          <Button @click="handleSendMessage">发送</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="couponDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>发放优惠券</DialogTitle>
          <DialogDescription>
            将向 {{ selectedUsers.length }} 位用户发放优惠券
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>优惠券名称</Label>
            <Input v-model="couponForm.name" placeholder="请输入优惠券名称" />
          </div>
          <div class="space-y-2">
            <Label>优惠类型</Label>
            <Select v-model="couponForm.discountType">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">固定金额</SelectItem>
                <SelectItem value="percent">百分比折扣</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>{{ couponForm.discountType === 'fixed' ? '优惠金额 (元)' : '折扣比例 (%)' }}</Label>
            <Input
              v-model.number="couponForm.discountValue"
              type="number"
              :placeholder="couponForm.discountType === 'fixed' ? '请输入优惠金额' : '请输入折扣比例'"
            />
          </div>
          <div class="space-y-2">
            <Label>最低消费金额 (元)</Label>
            <Input
              v-model.number="couponForm.minAmount"
              type="number"
              placeholder="请输入最低消费金额"
            />
          </div>
          <div class="space-y-2">
            <Label>有效天数</Label>
            <Input
              v-model.number="couponForm.validDays"
              type="number"
              placeholder="请输入有效天数"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="couponDialogVisible = false">取消</Button>
          <Button @click="handleSendCoupon">发放</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
