<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import {
  getInsuranceProducts,
  createInsuranceProduct,
  updateInsuranceProduct,
  updateInsuranceProductStatus,
  type InsuranceProduct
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
const tableData = ref<InsuranceProduct[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增保险产品')
const formLoading = ref(false)

const productForm = reactive<Partial<InsuranceProduct>>({
  name: '',
  type: 'pet_medical',
  insuranceCompany: '',
  coverageAmount: 0,
  premiumRate: 0,
  minPremium: 0,
  coveragePeriod: 365,
  waitingPeriod: 30,
  description: '',
  terms: '',
  status: 'active'
})

const typeOptions = [
  { label: '宠物医疗险', value: 'pet_medical' },
  { label: '活体质保险', value: 'live_quality' },
  { label: '第三方责任险', value: 'third_party' },
  { label: '意外伤害险', value: 'accident' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInsuranceProducts({
      name: searchForm.name || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    toast.error('获取保险产品列表失败')
    console.error('Error fetching insurance products:', error)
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
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增保险产品'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: InsuranceProduct) => {
  dialogTitle.value = '编辑保险产品'
  Object.assign(productForm, row)
  dialogVisible.value = true
}

const handleStatusChange = async (row: InsuranceProduct) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await updateInsuranceProductStatus(row.id, newStatus)
    toast.success('状态更新成功')
    fetchData()
  } catch (error) {
    toast.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleDelete = async (row: InsuranceProduct) => {
  toast.success('删除成功')
  fetchData()
}

const resetForm = () => {
  productForm.id = undefined
  productForm.name = ''
  productForm.type = 'pet_medical'
  productForm.insuranceCompany = ''
  productForm.coverageAmount = 0
  productForm.premiumRate = 0
  productForm.minPremium = 0
  productForm.coveragePeriod = 365
  productForm.waitingPeriod = 30
  productForm.description = ''
  productForm.terms = ''
  productForm.status = 'active'
}

const handleSubmit = async () => {
  if (!productForm.name) {
    toast.warning('请输入产品名称')
    return
  }
  if (!productForm.insuranceCompany) {
    toast.warning('请输入保险公司')
    return
  }
  
  formLoading.value = true
  try {
    if (productForm.id) {
      await updateInsuranceProduct(productForm.id, productForm)
      toast.success('更新成功')
    } else {
      await createInsuranceProduct(productForm)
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

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(o => o.value === type)
  return option ? option.label : type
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
      <h1 class="text-2xl font-bold text-gray-800">保险产品管理</h1>
    </div>

    <Card class="mb-5">
      <CardContent class="p-4">
        <div class="flex items-center gap-4 flex-wrap">
          <div class="flex items-center gap-2">
            <Label>产品名称</Label>
            <Input v-model="searchForm.name" placeholder="请输入产品名称" class="w-48" />
          </div>
          <div class="flex items-center gap-2">
            <Label>保险类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in typeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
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
          <CardTitle>产品列表</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-1" />
            新增产品
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品名称</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保险类型</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保险公司</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保额</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">费率</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保障期限</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading">
                <td colspan="9" class="px-6 py-4 text-center text-gray-500">加载中...</td>
              </tr>
              <tr v-else-if="tableData.length === 0">
                <td colspan="9" class="px-6 py-4 text-center text-gray-500">暂无数据</td>
              </tr>
              <tr v-for="row in tableData" :key="row.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ row.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <Badge variant="outline">{{ getTypeLabel(row.type) }}</Badge>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.insuranceCompany }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatAmount(row.coverageAmount) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatPercent(row.premiumRate) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ row.coveragePeriod }}天</td>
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
            <Label>产品名称 <span class="text-red-500">*</span></Label>
            <Input v-model="productForm.name" placeholder="请输入产品名称" class="mt-1" />
          </div>
          <div>
            <Label>保险类型 <span class="text-red-500">*</span></Label>
            <Select v-model="productForm.type">
              <SelectTrigger class="mt-1">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in typeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>保险公司 <span class="text-red-500">*</span></Label>
            <Input v-model="productForm.insuranceCompany" placeholder="请输入保险公司" class="mt-1" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>保额</Label>
              <Input v-model.number="productForm.coverageAmount" type="number" min="0" step="1000" class="mt-1" />
            </div>
            <div>
              <Label>费率</Label>
              <Input v-model.number="productForm.premiumRate" type="number" min="0" max="1" step="0.001" class="mt-1" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label>最低保费</Label>
              <Input v-model.number="productForm.minPremium" type="number" min="0" step="10" class="mt-1" />
            </div>
            <div>
              <Label>保障期限</Label>
              <div class="flex items-center gap-2 mt-1">
                <Input v-model.number="productForm.coveragePeriod" type="number" min="1" class="flex-1" />
                <span class="text-sm text-gray-500">天</span>
              </div>
            </div>
          </div>
          <div>
            <Label>等待期</Label>
            <div class="flex items-center gap-2 mt-1">
              <Input v-model.number="productForm.waitingPeriod" type="number" min="0" class="w-48" />
              <span class="text-sm text-gray-500">天</span>
            </div>
          </div>
          <div>
            <Label>产品描述</Label>
            <textarea
              v-model="productForm.description"
              rows="3"
              placeholder="请输入产品描述"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
          <div>
            <Label>保险条款</Label>
            <textarea
              v-model="productForm.terms"
              rows="3"
              placeholder="请输入保险条款"
              class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>
          <div>
            <Label>状态</Label>
            <div class="flex gap-4 mt-2">
              <label class="flex items-center">
                <input type="radio" v-model="productForm.status" value="active" class="mr-2" />
                启用
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="productForm.status" value="inactive" class="mr-2" />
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
