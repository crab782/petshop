﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
} from '@/api/admin/crm'
import type { Coupon, CouponListParams, CouponParams } from '@/api/admin/crm'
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

const loading = ref(false)
const couponList = ref<Coupon[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const currentCoupon = ref<Coupon | null>(null)
const couponForm = reactive<CouponParams>({
  name: '',
  type: 'fixed',
  value: 0,
  minAmount: 0,
  totalCount: 0,
  perUserLimit: 1,
  startTime: '',
  endTime: '',
  status: 'active'
})

const typeOptions = [
  { label: '固定金额', value: 'fixed' },
  { label: '百分比折扣', value: 'percent' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadCoupons()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadCoupons()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadCoupons()
}

const loadCoupons = async () => {
  loading.value = true
  try {
    const params: CouponListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getCoupons(params)
    couponList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载优惠券列表失败')
    console.error('Error loading coupons:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentCoupon.value = null
  couponForm.name = ''
  couponForm.type = 'fixed'
  couponForm.value = 0
  couponForm.minAmount = 0
  couponForm.totalCount = 0
  couponForm.perUserLimit = 1
  couponForm.startTime = ''
  couponForm.endTime = ''
  couponForm.status = 'active'
  dialogVisible.value = true
}

const handleOpenEdit = (coupon: Coupon) => {
  isEdit.value = true
  currentCoupon.value = coupon
  couponForm.name = coupon.name
  couponForm.type = coupon.type
  couponForm.value = coupon.value
  couponForm.minAmount = coupon.minAmount
  couponForm.totalCount = coupon.totalCount
  couponForm.perUserLimit = coupon.perUserLimit
  couponForm.startTime = coupon.startTime
  couponForm.endTime = coupon.endTime
  couponForm.status = coupon.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!couponForm.name.trim()) {
    toast.warning('请输入优惠券名称')
    return
  }
  
  try {
    if (isEdit.value && currentCoupon.value) {
      await updateCoupon(currentCoupon.value.id, couponForm)
      toast.success('更新成功')
    } else {
      await createCoupon(couponForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadCoupons()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving coupon:', error)
  }
}

const handleDelete = async (coupon: Coupon) => {
  if (!confirm(`确定要删除优惠券「${coupon.name}」吗？`)) return
  
  try {
    await deleteCoupon(coupon.id)
    toast.success('删除成功')
    await loadCoupons()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting coupon:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    fixed: { variant: 'default', label: '固定金额' },
    percent: { variant: 'secondary', label: '百分比' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '启用' },
    inactive: { variant: 'secondary', label: '禁用' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadCoupons()
})
</script>

<template>
  <div class="coupon-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">优惠券管理</span>
    </nav>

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
                placeholder="优惠券名称"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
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
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">优惠券列表</CardTitle>
          <Button @click="handleOpenCreate">
            <Plus class="h-4 w-4 mr-2" /> 新建优惠券
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium">优惠值</th>
                <th class="px-4 py-3 text-left text-sm font-medium">最低消费</th>
                <th class="px-4 py-3 text-left text-sm font-medium">发放/已用</th>
                <th class="px-4 py-3 text-left text-sm font-medium">有效期</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="couponList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="coupon in couponList" :key="coupon.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ coupon.id }}</td>
                <td class="px-4 py-3 text-sm">{{ coupon.name }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getTypeBadge(coupon.type).variant">
                    {{ getTypeBadge(coupon.type).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  {{ coupon.type === 'fixed' ? `¥${coupon.value}` : `${coupon.value}%` }}
                </td>
                <td class="px-4 py-3 text-sm">¥{{ coupon.minAmount }}</td>
                <td class="px-4 py-3 text-sm">{{ coupon.usedCount }}/{{ coupon.totalCount }}</td>
                <td class="px-4 py-3 text-sm">
                  <div>{{ coupon.startTime }}</div>
                  <div class="text-muted-foreground">至 {{ coupon.endTime }}</div>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(coupon.status).variant">
                    {{ getStatusBadge(coupon.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleOpenEdit(coupon)">
                      <Edit class="h-4 w-4 mr-1" /> 编辑
                    </Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(coupon)">
                      <Trash2 class="h-4 w-4 mr-1" /> 删除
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

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑优惠券' : '新建优惠券' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>优惠券名称</Label>
            <Input v-model="couponForm.name" placeholder="请输入优惠券名称" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>优惠类型</Label>
              <Select v-model="couponForm.type">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>{{ couponForm.type === 'fixed' ? '优惠金额 (元)' : '折扣比例 (%)' }}</Label>
              <Input v-model.number="couponForm.value" type="number" placeholder="优惠值" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>最低消费金额 (元)</Label>
              <Input v-model.number="couponForm.minAmount" type="number" placeholder="最低消费金额" />
            </div>
            <div class="space-y-2">
              <Label>发放总量</Label>
              <Input v-model.number="couponForm.totalCount" type="number" placeholder="发放总量" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>开始时间</Label>
              <Input v-model="couponForm.startTime" type="datetime-local" />
            </div>
            <div class="space-y-2">
              <Label>结束时间</Label>
              <Input v-model="couponForm.endTime" type="datetime-local" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>每人限领</Label>
              <Input v-model.number="couponForm.perUserLimit" type="number" placeholder="每人限领数量" />
            </div>
            <div class="space-y-2">
              <Label>状态</Label>
              <Select v-model="couponForm.status">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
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
