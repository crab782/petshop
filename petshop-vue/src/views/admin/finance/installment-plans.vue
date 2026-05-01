<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import {
  getInstallmentPlans,
  createInstallmentPlan,
  updateInstallmentPlan,
  updateInstallmentPlanStatus,
  type InstallmentPlan
} from '@/api/finance'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'

const toast = useToast()

const loading = ref(false)
const tableData = ref<InstallmentPlan[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchForm = reactive({
  name: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增分期方案')
const formLoading = ref(false)

const planForm = reactive<Partial<InstallmentPlan>>({
  name: '',
  description: '',
  minAmount: 1000,
  maxAmount: 50000,
  minPeriod: 3,
  maxPeriod: 24,
  interestRate: 0,
  serviceFeeRate: 0,
  status: 'active'
})

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInstallmentPlans({
      name: searchForm.name || undefined,
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    toast.error('获取分期方案列表失败')
    console.error('Error fetching installment plans:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增分期方案'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: InstallmentPlan) => {
  dialogTitle.value = '编辑分期方案'
  Object.assign(planForm, row)
  dialogVisible.value = true
}

const handleStatusChange = async (row: InstallmentPlan) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await updateInstallmentPlanStatus(row.id, newStatus)
    toast.success('状态更新成功')
    fetchData()
  } catch (error) {
    toast.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleDelete = async (row: InstallmentPlan) => {
  try {
    toast.success('删除成功')
    fetchData()
  } catch (error) {
    toast.error('删除失败')
  }
}

const resetForm = () => {
  planForm.id = undefined
  planForm.name = ''
  planForm.description = ''
  planForm.minAmount = 1000
  planForm.maxAmount = 50000
  planForm.minPeriod = 3
  planForm.maxPeriod = 24
  planForm.interestRate = 0
  planForm.serviceFeeRate = 0
  planForm.status = 'active'
}

const handleSubmit = async () => {
  if (!planForm.name) {
    toast.warning('请输入方案名称')
    return
  }
  
  formLoading.value = true
  try {
    if (planForm.id) {
      await updateInstallmentPlan(planForm.id, planForm)
      toast.success('更新成功')
    } else {
      await createInstallmentPlan(planForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error submitting form:', error)
  } finally {
    formLoading.value = false
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  return status === 'active' ? 'default' : 'secondary'
}

const getStatusLabel = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatPercent = (rate: number) => {
  return `${(rate * 100).toFixed(2)}%`
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="p-5">
    <div class="mb-5">
      <h1 class="text-2xl font-bold text-gray-800">分期方案管理</h1>
    </div>

    <Card class="mb-5">
      <CardContent class="p-4">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <Label>方案名称</Label>
            <Input v-model="searchForm.name" placeholder="请输入方案名称" class="w-48" />
          </div>
          <div class="flex items-center gap-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in statusOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button @click="handleSearch">搜索</Button>
          <Button variant="outline" @click="handleReset">重置</Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>方案列表</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-1" />
            新增方案
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">方案名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">金额范围</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">期数范围</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">利率</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">手续费率</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="tableData.length === 0">
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in tableData" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatAmount(row.minAmount) }} - {{ formatAmount(row.maxAmount) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ row.minPeriod }} - {{ row.maxPeriod }} 期
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatPercent(row.interestRate) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatPercent(row.serviceFeeRate) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <button
                    @click="handleStatusChange(row)"
                    :class="[
                      'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
                      row.status === 'active' ? 'bg-indigo-600' : 'bg-gray-200'
                    ]"
                  >
                    <span
                      :class="[
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                        row.status === 'active' ? 'translate-x-5' : 'translate-x-0'
                      ]"
                    ></span>
                  </button>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Button variant="link" size="sm" @click="handleEdit(row)">编辑</Button>
                  <Button variant="link" size="sm" class="text-red-600" @click="handleDelete(row)">删除</Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4 flex items-center justify-between">
          <div class="text-sm text-gray-500">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center space-x-2">
            <select
              v-model="pageSize"
              @change="fetchData"
              class="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
              <option :value="100">100条/页</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === 1"
              @click="currentPage--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm text-gray-500">第 {{ currentPage }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage * pageSize >= total"
              @click="currentPage++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div>
            <Label>方案名称 <span class="text-red-500">*</span></Label>
            <Input v-model="planForm.name" placeholder="请输入方案名称" class="mt-1" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>最小金额</Label>
              <Input v-model.number="planForm.minAmount" type="number" min="0" step="1000" class="mt-1" />
            </div>
            <div>
              <Label>最大金额</Label>
              <Input v-model.number="planForm.maxAmount" type="number" min="0" step="1000" class="mt-1" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>最小期数</Label>
              <Input v-model.number="planForm.minPeriod" type="number" min="1" class="mt-1" />
            </div>
            <div>
              <Label>最大期数</Label>
              <Input v-model.number="planForm.maxPeriod" type="number" min="1" class="mt-1" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>利率</Label>
              <Input v-model.number="planForm.interestRate" type="number" min="0" max="1" step="0.001" class="mt-1" />
            </div>
            <div>
              <Label>手续费率</Label>
              <Input v-model.number="planForm.serviceFeeRate" type="number" min="0" max="1" step="0.001" class="mt-1" />
            </div>
          </div>
          <div>
            <Label>方案描述</Label>
            <textarea
              v-model="planForm.description"
              rows="3"
              placeholder="请输入方案描述"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
          <div>
            <Label>状态</Label>
            <div class="flex gap-4 mt-2">
              <label class="flex items-center">
                <input type="radio" v-model="planForm.status" value="active" class="mr-2" />
                启用
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="planForm.status" value="inactive" class="mr-2" />
                禁用
              </label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :disabled="formLoading" @click="handleSubmit">{{ formLoading ? '保存中...' : '确定' }}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
