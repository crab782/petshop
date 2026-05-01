<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>保险产品列表</CardTitle>
          <Button @click="handleSearch">刷新</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-5">
          <div class="space-y-2">
            <Label>产品名称</Label>
            <Input v-model="searchForm.name" placeholder="请输入产品名称" class="w-[180px]" />
          </div>
          <div class="space-y-2">
            <Label>保险类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pet_medical">宠物医疗</SelectItem>
                <SelectItem value="live_quality">活体质保</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>保险公司</Label>
            <Input v-model="searchForm.insuranceCompany" placeholder="请输入保险公司" class="w-[180px]" />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">查询</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center items-center py-10">
          <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left text-sm font-medium min-w-[150px]">产品名称</th>
                <th class="p-3 text-left text-sm font-medium w-28">保险类型</th>
                <th class="p-3 text-left text-sm font-medium w-36">保险公司</th>
                <th class="p-3 text-left text-sm font-medium w-28">保额</th>
                <th class="p-3 text-left text-sm font-medium w-24">费率</th>
                <th class="p-3 text-left text-sm font-medium w-28">最低保费</th>
                <th class="p-3 text-left text-sm font-medium w-28">保障期限</th>
                <th class="p-3 text-left text-sm font-medium w-24">等待期</th>
                <th class="p-3 text-center text-sm font-medium w-24">状态</th>
                <th class="p-3 text-left text-sm font-medium w-36">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in products" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3 text-sm">{{ row.name }}</td>
                <td class="p-3 text-sm">
                  <Badge v-if="row.type === 'pet_medical'" class="bg-green-500">宠物医疗</Badge>
                  <Badge v-else-if="row.type === 'live_quality'" class="bg-yellow-500">活体质保</Badge>
                </td>
                <td class="p-3 text-sm">{{ row.insuranceCompany }}</td>
                <td class="p-3 text-sm">¥{{ row.coverageAmount.toLocaleString() }}</td>
                <td class="p-3 text-sm">{{ (row.premiumRate * 100).toFixed(2) }}%</td>
                <td class="p-3 text-sm">¥{{ row.minPremium.toLocaleString() }}</td>
                <td class="p-3 text-sm">{{ row.coveragePeriod }}天</td>
                <td class="p-3 text-sm">{{ row.waitingPeriod }}天</td>
                <td class="p-3 text-center">
                  <Badge v-if="row.status === 'active'" class="bg-green-500">启用</Badge>
                  <Badge v-else variant="secondary">禁用</Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" class="p-0 h-auto text-primary" @click="handlePurchase(row)">购买</Button>
                    <Button variant="link" class="p-0 h-auto text-muted-foreground" @click="handleViewDetail(row)">详情</Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-5">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button variant="outline" size="sm" :disabled="pagination.page === 1" @click="handlePrevPage">上一页</Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="handleNextPage">下一页</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>产品详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentProduct" class="py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">产品名称</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentProduct.name }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保险类型</div>
              <div class="px-4 py-3 text-sm flex-1">
                <Badge v-if="currentProduct.type === 'pet_medical'" class="bg-green-500">宠物医疗</Badge>
                <Badge v-else-if="currentProduct.type === 'live_quality'" class="bg-yellow-500">活体质保</Badge>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保险公司</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentProduct.insuranceCompany }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保额</div>
              <div class="px-4 py-3 text-sm flex-1">¥{{ currentProduct.coverageAmount.toLocaleString() }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">费率</div>
              <div class="px-4 py-3 text-sm flex-1">{{ (currentProduct.premiumRate * 100).toFixed(2) }}%</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">最低保费</div>
              <div class="px-4 py-3 text-sm flex-1">¥{{ currentProduct.minPremium.toLocaleString() }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保障期限</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentProduct.coveragePeriod }}天</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">等待期</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentProduct.waitingPeriod }}天</div>
            </div>
            <div class="flex border rounded-md col-span-2">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">产品描述</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentProduct.description || '暂无' }}</div>
            </div>
            <div class="flex border rounded-md col-span-2">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保险条款</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentProduct.terms || '暂无' }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getInsuranceProducts, type InsuranceProduct } from '@/api/insurance'

const router = useRouter()

const loading = ref(false)
const products = ref<InsuranceProduct[]>([])
const detailDialogVisible = ref(false)
const currentProduct = ref<InsuranceProduct | null>(null)

const searchForm = reactive({
  name: '',
  type: '',
  insuranceCompany: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size,
      status: 'active'
    }
    const data = await getInsuranceProducts(params)
    products.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    alert('获取保险产品列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchProducts()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.insuranceCompany = ''
  handleSearch()
}

const handlePrevPage = () => {
  if (pagination.page > 1) {
    pagination.page--
    fetchProducts()
  }
}

const handleNextPage = () => {
  if (pagination.page * pagination.size < pagination.total) {
    pagination.page++
    fetchProducts()
  }
}

const handlePurchase = (product: InsuranceProduct) => {
  router.push({
    path: '/finance/insurance/purchase',
    query: { productId: product.id }
  })
}

const handleViewDetail = (product: InsuranceProduct) => {
  currentProduct.value = product
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchProducts()
})
</script>
