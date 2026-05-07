﻿﻿<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, Eye, Users, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import {
  getCustomers, deleteCustomer, type Customer, type CustomerListParams,
  getCustomerStats, type CustomerStats, addCustomerTag, removeCustomerTag
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

const router = useRouter()

const customers = ref<Customer[]>([])
const selectedRows = ref<Customer[]>([])
const customerStats = ref<CustomerStats | null>(null)
const tagDialogVisible = ref(false)
const selectedCustomer = ref<Customer | null>(null)
const availableTags = ref([
  { id: 1, name: 'VIP 客户', color: 'bg-yellow-500' },
  { id: 2, name: '普通客户', color: 'bg-blue-500' },
  { id: 3, name: '新客户', color: 'bg-green-500' },
  { id: 4, name: '沉睡客户', color: 'bg-gray-500' },
  { id: 5, name: '投诉客户', color: 'bg-red-500' }
])

const { loading, error, execute } = useAsync(getCustomers)
const pagination = usePagination(1, 10)
const search = useSearch(300)

const queryParams = ref<CustomerListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  levelId: undefined,
  tagId: undefined,
  source: undefined,
  gender: undefined,
  minConsumption: undefined,
  maxConsumption: undefined,
  startDate: undefined,
  endDate: undefined,
  status: undefined
})

const totalPages = computed(() => Math.ceil(pagination.total.value / pagination.pageSize.value))

const loadCustomerStats = async () => {
  try {
    const stats = await getCustomerStats()
    customerStats.value = stats
  } catch (err: any) {
    console.error('获取客户统计失败:', err)
  }
}

const fetchCustomers = async () => {
  const params: CustomerListParams = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    keyword: queryParams.value.keyword || undefined,
    levelId: queryParams.value.levelId,
    tagId: queryParams.value.tagId,
    source: queryParams.value.source,
    gender: queryParams.value.gender,
    minConsumption: queryParams.value.minConsumption,
    maxConsumption: queryParams.value.maxConsumption,
    startDate: queryParams.value.startDate,
    endDate: queryParams.value.endDate,
    status: queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    customers.value = result.data || []
    pagination.setTotal(result.total || 0)
  }

  if (error.value) {
    toast.error('获取客户列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchCustomers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    tagId: undefined,
    source: undefined,
    gender: undefined,
    minConsumption: undefined,
    maxConsumption: undefined,
    startDate: undefined,
    endDate: undefined,
    status: undefined
  }
  pagination.reset()
  fetchCustomers()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchCustomers()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchCustomers()
}

const handleSelectionChange = (row: Customer, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleDelete = async (row: Customer) => {
  if (!confirm(`确定要删除客户「${row.name}」吗？`)) return

  try {
    await deleteCustomer(row.id)
    toast.success('删除成功')

    if (customers.value.length === 1 && pagination.page.value > 1) {
      pagination.prevPage()
    }
    fetchCustomers()
    loadCustomerStats()
  } catch (err: any) {
    toast.error(err.message || '删除失败')
  }
}

const handleView = (row: Customer) => {
  router.push(`/merchant/crm/customers/detail?id=${row.id}`)
}

const handleEdit = (row: Customer) => {
  router.push(`/merchant/crm/customers/edit?id=${row.id}`)
}

const handleAdd = () => {
  router.push('/merchant/crm/customers/edit')
}

const handleAddTag = async (customerId: number, tagId: number) => {
  try {
    await addCustomerTag(customerId, tagId)
    toast.success('添加标签成功')
    fetchCustomers()
  } catch (err: any) {
    toast.error(err.message || '添加标签失败')
  }
}

const handleRemoveTag = async (customerId: number, tagId: number) => {
  try {
    await removeCustomerTag(customerId, tagId)
    toast.success('删除标签成功')
    fetchCustomers()
  } catch (err: any) {
    toast.error(err.message || '删除标签失败')
  }
}

const formatCurrency = (value: number) => {
  if (value === undefined || value === null) return '-'
  return `¥${value.toFixed(2)}`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getGenderLabel = (gender: string | undefined) => {
  if (!gender) return '未知'
  return gender === 'male' ? '男' : '女'
}

const getLevelTagClass = (level: string | undefined): string => {
  if (!level) return 'bg-gray-100 text-gray-800'
  const levelMap: Record<string, string> = {
    'VIP': 'bg-red-100 text-red-800',
    '黄金': 'bg-yellow-100 text-yellow-800',
    '白银': 'bg-green-100 text-green-800',
    '普通': 'bg-gray-100 text-gray-800'
  }
  return levelMap[level] || 'bg-gray-100 text-gray-800'
}

const getTagColorClass = (color: string): string => {
  const colorMap: Record<string, string> = {
    '#E6A23C': 'bg-yellow-500',
    '#409EFF': 'bg-blue-500',
    '#67C23A': 'bg-green-500',
    '#909399': 'bg-gray-500',
    '#F56C6C': 'bg-red-500'
  }
  return colorMap[color] || 'bg-gray-500'
}

watch(
  () => search.debouncedKeyword.value,
  (newKeyword) => {
    queryParams.value.keyword = newKeyword
    pagination.firstPage()
    fetchCustomers()
  }
)

onMounted(async () => {
  await loadCustomerStats()
  fetchCustomers()
})

import { computed } from 'vue'
</script>

<template>
  <div class="crm-customers p-6">
    <div class="grid grid-cols-4 gap-5 mb-6">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center">
              <Users class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ customerStats?.totalCustomers || 0 }}</div>
              <div class="text-sm text-gray-500">总客户数</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center">
              <Plus class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ customerStats?.newCustomersThisMonth || 0 }}</div>
              <div class="text-sm text-gray-500">本月新增</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center">
              <Eye class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ customerStats?.activeCustomers || 0 }}</div>
              <div class="text-sm text-gray-500">活跃客户</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-red-500 flex items-center justify-center">
              <Users class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ customerStats?.highValueCustomers || 0 }}</div>
              <div class="text-sm text-gray-500">高价值客户</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="flex justify-between items-center mb-5">
      <h2 class="text-xl font-semibold text-gray-900">客户管理</h2>
      <Button class="bg-primary" @click="handleAdd">
        <Plus class="h-4 w-4 mr-1" />
        添加客户
      </Button>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">关键字</label>
            <Input
              v-model="queryParams.keyword"
              placeholder="客户姓名/电话"
              class="w-[180px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">客户等级</label>
            <Select v-model="queryParams.levelId">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">VIP</SelectItem>
                <SelectItem value="2">黄金</SelectItem>
                <SelectItem value="3">白银</SelectItem>
                <SelectItem value="4">普通</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">性别</label>
            <Select v-model="queryParams.gender">
              <SelectTrigger class="w-[100px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">男</SelectItem>
                <SelectItem value="female">女</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="handleSearch">
              <Search class="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="error" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">加载失败，请重试</p>
        </div>

        <div v-else-if="customers.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">客户信息</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">等级</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">积分</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">消费统计</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">标签</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">最后到店</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">注册时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in customers" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                      <Users class="w-5 h-5" />
                    </div>
                    <div>
                      <div class="font-medium text-gray-900">{{ row.name }}</div>
                      <div class="text-xs text-gray-500">{{ row.phone }}</div>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <Badge v-if="row.level" :class="getLevelTagClass(row.level)">
                    {{ row.level }}
                  </Badge>
                  <span v-else class="text-gray-400">-</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.points }}</td>
                <td class="py-3 px-4">
                  <div>
                    <div class="text-red-600 font-medium">{{ formatCurrency(row.totalConsumption) }}</div>
                    <div class="text-xs text-gray-500">{{ row.orderCount || 0 }}单</div>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <div class="flex flex-wrap gap-1">
                    <Badge
                      v-for="tag in row.tags"
                      :key="tag.id"
                      :class="getTagColorClass(tag.color)"
                      class="text-white border-0"
                    >
                      {{ tag.name }}
                    </Badge>
                    <Button
                      v-if="!row.tags || row.tags.length < 3"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-primary"
                      @click="selectedCustomer = row; tagDialogVisible = true"
                    >
                      + 添加
                    </Button>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.lastVisitTime) }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.createTime) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleView(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(row)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-red-600" @click="handleDelete(row)">
                      <Trash2 class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.total.value > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ pagination.total.value }} 条</span>
            <span>每页</span>
            <Select :model-value="pagination.pageSize.value.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === 1"
              @click="handlePageChange(pagination.page.value - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ pagination.page.value }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === totalPages"
              @click="handlePageChange(pagination.page.value + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page.value === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="tagDialogVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>选择标签</DialogTitle>
        </DialogHeader>

        <div class="flex flex-wrap gap-2 py-4">
          <Badge
            v-for="tag in availableTags"
            :key="tag.id"
            :class="[tag.color, 'text-white border-0 cursor-pointer hover:opacity-80']"
            @click="selectedCustomer && handleAddTag(selectedCustomer.id, tag.id)"
          >
            {{ tag.name }}
          </Badge>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="tagDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.crm-customers {
  padding: 0;
}
</style>
