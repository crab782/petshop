﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, Eye, Copy, TrendingUp, Users, DollarSign, Target } from 'lucide-vue-next'
import {
  getMarketingPromotionList,
  createMarketingPromotion,
  updateMarketingPromotion,
  deleteMarketingPromotion,
  getPromotionStats,
  type MarketingPromotion
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import Progress from '@/components/ui/progress/Progress.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

const activeTab = ref('all')
const loading = ref(false)
const promotionList = ref<MarketingPromotion[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增营销活动')
const promotionForm = reactive({
  id: null as number | null,
  name: '',
  type: 'coupon' as string,
  description: '',
  startDate: '',
  endDate: '',
  discountType: 'percentage' as string,
  discountValue: 0,
  minPurchase: 0,
  maxDiscount: 0,
  totalQuantity: 0,
  perUserLimit: 1,
  applicableScope: 'all' as string,
  isActive: true
})

const stats = reactive({
  totalPromotions: 0,
  activePromotions: 0,
  totalUsed: 0,
  totalRevenue: 0
})

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'coupon', label: '优惠券' },
  { value: 'discount', label: '折扣活动' },
  { value: 'flash_sale', label: '限时抢购' },
  { value: 'bundle', label: '套餐优惠' },
  { value: 'referral', label: '推荐奖励' }
]

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '进行中' },
  { value: 'pending', label: '未开始' },
  { value: 'ended', label: '已结束' },
  { value: 'disabled', label: '已禁用' }
]

const discountTypeOptions = [
  { value: 'percentage', label: '百分比折扣' },
  { value: 'fixed', label: '固定金额' }
]

const applicableScopeOptions = [
  { value: 'all', label: '全部服务' },
  { value: 'category', label: '指定分类' },
  { value: 'service', label: '指定服务' }
]

const fetchPromotions = async () => {
  loading.value = true
  try {
    const res = await getMarketingPromotionList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      name: searchForm.name,
      type: searchForm.type,
      status: searchForm.status
    })
    promotionList.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取营销活动列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const res = await getPromotionStats()
    if (res) {
      stats.totalPromotions = res.totalPromotions || 0
      stats.activePromotions = res.activePromotions || 0
      stats.totalUsed = res.totalUsed || 0
      stats.totalRevenue = res.totalRevenue || 0
    }
  } catch (error) {
    console.error('获取统计数据失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchPromotions()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchPromotions()
}

const handleCreate = () => {
  dialogTitle.value = '新增营销活动'
  Object.assign(promotionForm, {
    id: null,
    name: '',
    type: 'coupon',
    description: '',
    startDate: '',
    endDate: '',
    discountType: 'percentage',
    discountValue: 0,
    minPurchase: 0,
    maxDiscount: 0,
    totalQuantity: 0,
    perUserLimit: 1,
    applicableScope: 'all',
    isActive: true
  })
  dialogVisible.value = true
}

const handleEdit = (row: MarketingPromotion) => {
  dialogTitle.value = '编辑营销活动'
  Object.assign(promotionForm, {
    id: row.id,
    name: row.name,
    type: row.type,
    description: row.description,
    startDate: row.startDate,
    endDate: row.endDate,
    discountType: row.discountType || 'percentage',
    discountValue: row.discountValue || 0,
    minPurchase: row.minPurchase || 0,
    maxDiscount: row.maxDiscount || 0,
    totalQuantity: row.totalQuantity || 0,
    perUserLimit: row.perUserLimit || 1,
    applicableScope: row.applicableScope || 'all',
    isActive: row.isActive
  })
  dialogVisible.value = true
}

const handleView = (row: MarketingPromotion) => {
  alert(`
活动名称：${row.name}
活动类型：${getTypeLabel(row.type)}
活动描述：${row.description}
开始时间：${row.startDate}
结束时间：${row.endDate}
折扣类型：${row.discountType === 'percentage' ? '百分比' : '固定金额'}
折扣值：${row.discountType === 'percentage' ? row.discountValue + '%' : '¥' + row.discountValue}
最低消费：¥${row.minPurchase || 0}
最大优惠：¥${row.maxDiscount || 0}
发放总量：${row.totalQuantity}
已使用：${row.usedCount || 0}
使用率：${row.totalQuantity ? ((row.usedCount || 0) / row.totalQuantity * 100).toFixed(1) : 0}%
  `.trim())
}

const handleCopy = (row: MarketingPromotion) => {
  toast.success('活动链接已复制到剪贴板')
}

const handleDelete = async (row: MarketingPromotion) => {
  if (!confirm('确定要删除该营销活动吗？')) return
  
  try {
    await deleteMarketingPromotion(row.id)
    toast.success('删除成功')
    fetchPromotions()
    fetchStats()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: MarketingPromotion) => {
  try {
    await updateMarketingPromotion(row.id, {
      isActive: !row.isActive
    })
    toast.success(row.isActive ? '已禁用' : '已启用')
    fetchPromotions()
    fetchStats()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleSubmit = async () => {
  if (!promotionForm.name || !promotionForm.startDate || !promotionForm.endDate) {
    toast.warning('请填写完整信息')
    return
  }

  try {
    if (promotionForm.id) {
      await updateMarketingPromotion(promotionForm.id, promotionForm)
      toast.success('更新成功')
    } else {
      await createMarketingPromotion(promotionForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchPromotions()
    fetchStats()
  } catch (error) {
    toast.error(promotionForm.id ? '更新失败' : '创建失败')
  }
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    coupon: '优惠券',
    discount: '折扣活动',
    flash_sale: '限时抢购',
    bundle: '套餐优惠',
    referral: '推荐奖励'
  }
  return map[type] || type
}

const getTypeVariant = (type: string) => {
  const map: Record<string, any> = {
    coupon: 'default',
    discount: 'secondary',
    flash_sale: 'destructive',
    bundle: 'success',
    referral: 'warning'
  }
  return map[type] || 'default'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    active: '进行中',
    pending: '未开始',
    ended: '已结束',
    disabled: '已禁用'
  }
  return map[status] || status
}

const getStatusVariant = (status: string) => {
  const map: Record<string, any> = {
    active: 'success',
    pending: 'warning',
    ended: 'secondary',
    disabled: 'destructive'
  }
  return map[status] || 'default'
}

const getUsageRate = (row: MarketingPromotion) => {
  if (!row.totalQuantity) return 0
  return ((row.usedCount || 0) / row.totalQuantity) * 100
}

const filteredPromotions = computed(() => {
  let list = promotionList.value
  
  if (activeTab.value !== 'all') {
    list = list.filter(p => p.status === activeTab.value)
  }
  
  return list
})

onMounted(() => {
  fetchPromotions()
  fetchStats()
})
</script>

<template>
  <div class="marketing-promotions p-6 space-y-6">
    <div class="page-header">
      <h2 class="text-2xl font-semibold">营销活动管理</h2>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
            <Target class="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <div class="text-2xl font-bold">{{ stats.totalPromotions }}</div>
            <div class="text-sm text-muted-foreground">活动总数</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
            <TrendingUp class="h-6 w-6 text-green-600" />
          </div>
          <div>
            <div class="text-2xl font-bold">{{ stats.activePromotions }}</div>
            <div class="text-sm text-muted-foreground">进行中</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
            <Users class="h-6 w-6 text-orange-600" />
          </div>
          <div>
            <div class="text-2xl font-bold">{{ stats.totalUsed }}</div>
            <div class="text-sm text-muted-foreground">已使用次数</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
            <DollarSign class="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <div class="text-2xl font-bold">¥{{ stats.totalRevenue }}</div>
            <div class="text-sm text-muted-foreground">带来收入</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <label class="text-sm font-medium">活动名称</label>
            <Input
              v-model="searchForm.name"
              placeholder="请输入活动名称"
              class="w-[200px]"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">活动类型</label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">活动状态</label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="mr-1 h-4 w-4" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="mr-1 h-4 w-4" /> 重置
            </Button>
            <Button @click="handleCreate">
              <Plus class="mr-1 h-4 w-4" /> 新增活动
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="p-0">
        <Tabs v-model="activeTab" class="w-full">
          <div class="p-4 border-b">
            <TabsList>
              <TabsTrigger value="all">全部</TabsTrigger>
              <TabsTrigger value="active">进行中</TabsTrigger>
              <TabsTrigger value="pending">未开始</TabsTrigger>
              <TabsTrigger value="ended">已结束</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="all" class="m-0">
            <div v-if="loading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead>活动名称</TableHead>
                  <TableHead class="w-[100px]">类型</TableHead>
                  <TableHead class="w-[120px]">开始时间</TableHead>
                  <TableHead class="w-[120px]">结束时间</TableHead>
                  <TableHead class="w-[80px]">折扣</TableHead>
                  <TableHead class="w-[100px]">使用情况</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[80px]">启用</TableHead>
                  <TableHead class="w-[180px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in filteredPromotions" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell>
                    <Badge :variant="getTypeVariant(row.type)">
                      {{ getTypeLabel(row.type) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.startDate }}</TableCell>
                  <TableCell>{{ row.endDate }}</TableCell>
                  <TableCell>
                    {{ row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}` }}
                  </TableCell>
                  <TableCell>
                    <div class="space-y-1">
                      <div class="text-xs">{{ row.usedCount || 0 }} / {{ row.totalQuantity }}</div>
                      <Progress :model-value="getUsageRate(row)" class="h-2" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge :variant="getStatusVariant(row.status)">
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      :checked="row.isActive"
                      @update:checked="handleToggleStatus(row)"
                    />
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="ghost" size="icon" @click="handleView(row)">
                        <Eye class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleEdit(row)">
                        <Edit class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleCopy(row)">
                        <Copy class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" class="text-red-600" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="filteredPromotions.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="active" class="m-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead>活动名称</TableHead>
                  <TableHead class="w-[100px]">类型</TableHead>
                  <TableHead class="w-[120px]">开始时间</TableHead>
                  <TableHead class="w-[120px]">结束时间</TableHead>
                  <TableHead class="w-[80px]">折扣</TableHead>
                  <TableHead class="w-[100px]">使用情况</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[80px]">启用</TableHead>
                  <TableHead class="w-[180px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in filteredPromotions" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell>
                    <Badge :variant="getTypeVariant(row.type)">
                      {{ getTypeLabel(row.type) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.startDate }}</TableCell>
                  <TableCell>{{ row.endDate }}</TableCell>
                  <TableCell>
                    {{ row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}` }}
                  </TableCell>
                  <TableCell>
                    <div class="space-y-1">
                      <div class="text-xs">{{ row.usedCount || 0 }} / {{ row.totalQuantity }}</div>
                      <Progress :model-value="getUsageRate(row)" class="h-2" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge :variant="getStatusVariant(row.status)">
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      :checked="row.isActive"
                      @update:checked="handleToggleStatus(row)"
                    />
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="ghost" size="icon" @click="handleView(row)">
                        <Eye class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleEdit(row)">
                        <Edit class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleCopy(row)">
                        <Copy class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" class="text-red-600" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="filteredPromotions.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="pending" class="m-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead>活动名称</TableHead>
                  <TableHead class="w-[100px]">类型</TableHead>
                  <TableHead class="w-[120px]">开始时间</TableHead>
                  <TableHead class="w-[120px]">结束时间</TableHead>
                  <TableHead class="w-[80px]">折扣</TableHead>
                  <TableHead class="w-[100px]">使用情况</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[80px]">启用</TableHead>
                  <TableHead class="w-[180px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in filteredPromotions" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell>
                    <Badge :variant="getTypeVariant(row.type)">
                      {{ getTypeLabel(row.type) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.startDate }}</TableCell>
                  <TableCell>{{ row.endDate }}</TableCell>
                  <TableCell>
                    {{ row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}` }}
                  </TableCell>
                  <TableCell>
                    <div class="space-y-1">
                      <div class="text-xs">{{ row.usedCount || 0 }} / {{ row.totalQuantity }}</div>
                      <Progress :model-value="getUsageRate(row)" class="h-2" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge :variant="getStatusVariant(row.status)">
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      :checked="row.isActive"
                      @update:checked="handleToggleStatus(row)"
                    />
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="ghost" size="icon" @click="handleView(row)">
                        <Eye class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleEdit(row)">
                        <Edit class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleCopy(row)">
                        <Copy class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" class="text-red-600" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="filteredPromotions.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="ended" class="m-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead>活动名称</TableHead>
                  <TableHead class="w-[100px]">类型</TableHead>
                  <TableHead class="w-[120px]">开始时间</TableHead>
                  <TableHead class="w-[120px]">结束时间</TableHead>
                  <TableHead class="w-[80px]">折扣</TableHead>
                  <TableHead class="w-[100px]">使用情况</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[80px]">启用</TableHead>
                  <TableHead class="w-[180px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in filteredPromotions" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell>
                    <Badge :variant="getTypeVariant(row.type)">
                      {{ getTypeLabel(row.type) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.startDate }}</TableCell>
                  <TableCell>{{ row.endDate }}</TableCell>
                  <TableCell>
                    {{ row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}` }}
                  </TableCell>
                  <TableCell>
                    <div class="space-y-1">
                      <div class="text-xs">{{ row.usedCount || 0 }} / {{ row.totalQuantity }}</div>
                      <Progress :model-value="getUsageRate(row)" class="h-2" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge :variant="getStatusVariant(row.status)">
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      :checked="row.isActive"
                      @update:checked="handleToggleStatus(row)"
                    />
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="ghost" size="icon" @click="handleView(row)">
                        <Eye class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleEdit(row)">
                        <Edit class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="handleCopy(row)">
                        <Copy class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" class="text-red-600" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="filteredPromotions.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>

        <div v-if="pagination.total > 0" class="flex items-center justify-between p-4 border-t">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchPromotions()"
            >
              上一页
            </Button>
            <span class="flex items-center px-3 text-sm">{{ pagination.page }}</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page * pagination.pageSize >= pagination.total"
              @click="pagination.page++; fetchPromotions()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">活动名称</Label>
            <Input v-model="promotionForm.name" class="col-span-3" placeholder="请输入活动名称" />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">活动类型</Label>
            <Select v-model="promotionForm.type">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions.filter(o => o.value)" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">活动描述</Label>
            <textarea
              v-model="promotionForm.description"
              class="col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入活动描述"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">开始时间</Label>
            <Input
              v-model="promotionForm.startDate"
              type="datetime-local"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">结束时间</Label>
            <Input
              v-model="promotionForm.endDate"
              type="datetime-local"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">折扣类型</Label>
            <Select v-model="promotionForm.discountType">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择折扣类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in discountTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">折扣值</Label>
            <Input
              v-model.number="promotionForm.discountValue"
              type="number"
              class="col-span-3"
              placeholder="百分比或固定金额"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">最低消费</Label>
            <Input
              v-model.number="promotionForm.minPurchase"
              type="number"
              class="col-span-3"
              placeholder="0 表示无限制"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">最大优惠</Label>
            <Input
              v-model.number="promotionForm.maxDiscount"
              type="number"
              class="col-span-3"
              placeholder="0 表示无限制"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">发放总量</Label>
            <Input
              v-model.number="promotionForm.totalQuantity"
              type="number"
              class="col-span-3"
              placeholder="优惠券发放总量"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">每人限领</Label>
            <Input
              v-model.number="promotionForm.perUserLimit"
              type="number"
              min="1"
              class="col-span-3"
              placeholder="每个用户可领取次数"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">适用范围</Label>
            <Select v-model="promotionForm.applicableScope">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择适用范围" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in applicableScopeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">启用状态</Label>
            <div class="col-span-3 flex items-center gap-2">
              <Switch v-model:checked="promotionForm.isActive" />
              <span class="text-sm text-muted-foreground">{{ promotionForm.isActive ? '已启用' : '已禁用' }}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
