<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, User, CircleCheck, Star, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle, Edit, Trash2 } from 'lucide-vue-next'
import {
  getTechnicianList,
  deleteTechnician
} from '@/api/pms/technician'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Label from '@/components/ui/label/Label.vue'

interface Technician {
  id: number
  merchantId: number
  userId: number
  employeeNo: string
  name: string
  technicianType: string
  level: string
  phone: string
  email: string
  avatar: string
  bio: string
  specialization: string[]
  certificates: string[]
  workStatus: string
  hireDate: string
  resignationDate: string
  commissionRate: number
  baseSalary: number
  totalServices: number
  totalRevenue: number
  avgRating: number
}

const loading = ref(false)
const tableData = ref<Technician[]>([])
const statsDialogVisible = ref(false)
const currentTechnician = ref<Technician | null>(null)

const stats = reactive({
  total: 0,
  active: 0,
  avgRating: 0
})

const searchForm = reactive({
  name: '',
  technicianType: '',
  level: '',
  workStatus: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getTechnicianList(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    stats.total = tableData.value.length
    stats.active = tableData.value.filter(t => t.workStatus === 'active').length
    const avgRating = tableData.value.reduce((sum, t) => sum + (t.avgRating || 0), 0)
    stats.avgRating = stats.total > 0 ? Number((avgRating / stats.total).toFixed(1)) : 0
  } catch (error) {
    toast.error('获取技师列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.technicianType = ''
  searchForm.level = ''
  searchForm.workStatus = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  window.location.href = '/merchant/pms/technicians/edit'
}

const handleEdit = (row: Technician) => {
  window.location.href = `/merchant/pms/technicians/edit?id=${row.id}`
}

const handleViewStats = (row: Technician) => {
  currentTechnician.value = row
  statsDialogVisible.value = true
}

const handleStatusChange = async (row: Technician) => {
  const newStatus = row.workStatus === 'active' ? 'resigned' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'

  if (!confirm(`确定要${action}该技师吗？`)) return

  try {
    toast.success(`${action}成功`)
    fetchData()
  } catch (error: any) {
    toast.error(`${action}失败`)
  }
}

const handleDelete = async (row: Technician) => {
  if (!confirm('确定要删除该技师吗？')) return

  try {
    await deleteTechnician(row.id)
    toast.success('删除成功')
    fetchData()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const handlePageChange = (newPage: number) => {
  pagination.page = newPage
  fetchData()
}

const handleSizeChange = (newSize: number) => {
  pagination.pageSize = newSize
  fetchData()
}

const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    technician: '技师',
    veterinarian: '兽医',
    nurse: '护士'
  }
  return map[type] || type
}

const getTypeClass = (type: string): string => {
  const map: Record<string, string> = {
    technician: 'bg-gray-100 text-gray-800',
    veterinarian: 'bg-green-100 text-green-800',
    nurse: 'bg-yellow-100 text-yellow-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const getLevelLabel = (level: string): string => {
  const map: Record<string, string> = {
    junior: '初级',
    intermediate: '中级',
    senior: '高级',
    expert: '专家'
  }
  return map[level] || level
}

const getLevelClass = (level: string): string => {
  const map: Record<string, string> = {
    junior: 'bg-gray-100 text-gray-800',
    intermediate: 'bg-green-100 text-green-800',
    senior: 'bg-yellow-100 text-yellow-800',
    expert: 'bg-red-100 text-red-800'
  }
  return map[level] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    active: '在职',
    on_leave: '休假',
    resigned: '离职'
  }
  return map[status] || status
}

const getStatusClass = (status: string): string => {
  const map: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    on_leave: 'bg-yellow-100 text-yellow-800',
    resigned: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const renderStars = (rating: number) => {
  return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))
}

onMounted(() => {
  fetchData()
})

import { computed } from 'vue'
</script>

<template>
  <div class="technicians-container p-5">
    <div class="grid grid-cols-3 gap-5 mb-5">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center">
              <User class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.total }}</div>
              <div class="text-sm text-gray-500">总人数</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center">
              <CircleCheck class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.active }}</div>
              <div class="text-sm text-gray-500">在职人数</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center">
              <Star class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.avgRating }}</div>
              <div class="text-sm text-gray-500">平均评分</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-5">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">姓名</label>
            <Input
              v-model="searchForm.name"
              placeholder="请输入姓名"
              class="w-[200px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">技师类型</label>
            <Select v-model="searchForm.technicianType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="technician">技师</SelectItem>
                <SelectItem value="veterinarian">兽医</SelectItem>
                <SelectItem value="nurse">护士</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">技能等级</label>
            <Select v-model="searchForm.level">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="junior">初级</SelectItem>
                <SelectItem value="intermediate">中级</SelectItem>
                <SelectItem value="senior">高级</SelectItem>
                <SelectItem value="expert">专家</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="searchForm.workStatus">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">在职</SelectItem>
                <SelectItem value="on_leave">休假</SelectItem>
                <SelectItem value="resigned">离职</SelectItem>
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
        <div class="flex justify-end mb-5">
          <Button class="bg-primary" @click="handleCreate">
            <Plus class="h-4 w-4 mr-1" />
            添加技师
          </Button>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="tableData.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无技师数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">工号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">姓名</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">技能等级</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务次数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">评分</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">电话</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in tableData" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.employeeNo }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.name }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getTypeClass(row.technicianType)">
                    {{ getTypeLabel(row.technicianType) }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <Badge :class="getLevelClass(row.level)">
                    {{ getLevelLabel(row.level) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.totalServices }}</td>
                <td class="py-3 px-4">
                  <span class="text-yellow-500">{{ renderStars(row.avgRating) }}</span>
                  <span class="text-sm text-gray-500 ml-1">{{ row.avgRating }}</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.phone }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.workStatus)">
                    {{ getStatusLabel(row.workStatus) }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(row)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleViewStats(row)">
                      统计
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-yellow-600" @click="handleStatusChange(row)">
                      {{ row.workStatus === 'active' ? '禁用' : '启用' }}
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

        <div v-if="pagination.total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ pagination.total }} 条</span>
            <span>每页</span>
            <Select :model-value="pagination.pageSize.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === 1"
              @click="handlePageChange(pagination.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ pagination.page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === totalPages"
              @click="handlePageChange(pagination.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.page === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="statsDialogVisible">
      <DialogContent class="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>技师统计</DialogTitle>
        </DialogHeader>

        <div v-if="currentTechnician" class="grid grid-cols-2 gap-4">
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">姓名</Label>
            <span class="text-sm">{{ currentTechnician.name }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">工号</Label>
            <span class="text-sm">{{ currentTechnician.employeeNo }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">类型</Label>
            <span class="text-sm">{{ getTypeLabel(currentTechnician.technicianType) }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">技能等级</Label>
            <span class="text-sm">{{ getLevelLabel(currentTechnician.level) }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">服务次数</Label>
            <span class="text-sm">{{ currentTechnician.totalServices }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">总收入</Label>
            <span class="text-sm">¥{{ currentTechnician.totalRevenue }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">平均评分</Label>
            <span class="text-sm">{{ currentTechnician.avgRating }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">佣金比例</Label>
            <span class="text-sm">{{ currentTechnician.commissionRate }}%</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.technicians-container {
  padding: 20px;
}
</style>
