﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import {
  getIncentives,
  createIncentive,
  updateIncentive,
  deleteIncentive
} from '@/api/admin/crm'
import type { Incentive, IncentiveListParams, IncentiveParams } from '@/api/admin/crm'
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
const incentiveList = ref<Incentive[]>([])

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
const currentIncentive = ref<Incentive | null>(null)
const incentiveForm = reactive<IncentiveParams>({
  name: '',
  type: 'points',
  value: 0,
  condition: {
    minRating: 5,
    minOrders: 0
  },
  description: '',
  status: 'active'
})

const typeOptions = [
  { label: '积分奖励', value: 'points' },
  { label: '优惠券奖励', value: 'coupon' },
  { label: '现金奖励', value: 'cash' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadIncentives()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadIncentives()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadIncentives()
}

const loadIncentives = async () => {
  loading.value = true
  try {
    const params: IncentiveListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getIncentives(params)
    incentiveList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载激励规则列表失败')
    console.error('Error loading incentives:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentIncentive.value = null
  incentiveForm.name = ''
  incentiveForm.type = 'points'
  incentiveForm.value = 0
  incentiveForm.condition = { minRating: 5, minOrders: 0 }
  incentiveForm.description = ''
  incentiveForm.status = 'active'
  dialogVisible.value = true
}

const handleOpenEdit = (incentive: Incentive) => {
  isEdit.value = true
  currentIncentive.value = incentive
  incentiveForm.name = incentive.name
  incentiveForm.type = incentive.type
  incentiveForm.value = incentive.value
  incentiveForm.condition = incentive.condition || { minRating: 5, minOrders: 0 }
  incentiveForm.description = incentive.description || ''
  incentiveForm.status = incentive.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!incentiveForm.name.trim()) {
    toast.warning('请输入规则名称')
    return
  }
  
  try {
    if (isEdit.value && currentIncentive.value) {
      await updateIncentive(currentIncentive.value.id, incentiveForm)
      toast.success('更新成功')
    } else {
      await createIncentive(incentiveForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadIncentives()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving incentive:', error)
  }
}

const handleDelete = async (incentive: Incentive) => {
  if (!confirm(`确定要删除规则「${incentive.name}」吗？`)) return
  
  try {
    await deleteIncentive(incentive.id)
    toast.success('删除成功')
    await loadIncentives()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting incentive:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    points: { variant: 'default', label: '积分' },
    coupon: { variant: 'secondary', label: '优惠券' },
    cash: { variant: 'destructive', label: '现金' }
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
  loadIncentives()
})
</script>

<template>
  <div class="incentive-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">激励管理</span>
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
                placeholder="规则名称"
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
          <CardTitle class="text-lg">激励规则列表</CardTitle>
          <Button @click="handleOpenCreate">
            <Plus class="h-4 w-4 mr-2" /> 新建规则
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">规则名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium">奖励值</th>
                <th class="px-4 py-3 text-left text-sm font-medium">触发条件</th>
                <th class="px-4 py-3 text-left text-sm font-medium">已发放</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="incentiveList.length === 0">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="incentive in incentiveList" :key="incentive.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ incentive.id }}</td>
                <td class="px-4 py-3 text-sm">{{ incentive.name }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getTypeBadge(incentive.type).variant">
                    {{ getTypeBadge(incentive.type).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">
                  {{ incentive.type === 'points' ? `${incentive.value}积分` : 
                     incentive.type === 'cash' ? `¥${incentive.value}` : `${incentive.value}张` }}
                </td>
                <td class="px-4 py-3 text-sm">
                  {{ incentive.condition?.minRating || 5 }}星评价
                  <span v-if="incentive.condition?.minOrders">，{{ incentive.condition.minOrders }}单以上</span>
                </td>
                <td class="px-4 py-3 text-sm">{{ incentive.grantedCount || 0 }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(incentive.status).variant">
                    {{ getStatusBadge(incentive.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleOpenEdit(incentive)">
                      <Edit class="h-4 w-4 mr-1" /> 编辑
                    </Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(incentive)">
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
          <DialogTitle>{{ isEdit ? '编辑规则' : '新建规则' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>规则名称</Label>
            <Input v-model="incentiveForm.name" placeholder="请输入规则名称" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>奖励类型</Label>
              <Select v-model="incentiveForm.type">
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
              <Label>奖励值</Label>
              <Input v-model.number="incentiveForm.value" type="number" placeholder="奖励值" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>最低评分</Label>
              <Input v-model.number="incentiveForm.condition.minRating" type="number" min="1" max="5" placeholder="最低评分" />
            </div>
            <div class="space-y-2">
              <Label>最低订单数</Label>
              <Input v-model.number="incentiveForm.condition.minOrders" type="number" placeholder="最低订单数" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>描述</Label>
            <textarea
              v-model="incentiveForm.description"
              class="w-full min-h-[80px] p-2 border rounded-md"
              placeholder="请输入规则描述"
            ></textarea>
          </div>
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="incentiveForm.status">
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
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
