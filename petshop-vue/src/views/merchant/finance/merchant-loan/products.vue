﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCw, ChevronRight, AlertCircle } from 'lucide-vue-next'
import { getLoanProducts, getAvailableProducts, type MerchantLoanProduct } from '@/api/merchant-loan'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()

const loading = ref(false)
const products = ref<MerchantLoanProduct[]>([])
const selectedProduct = ref<MerchantLoanProduct | null>(null)
const detailDialogVisible = ref(false)

const filterForm = ref({
  amount: 100000,
  period: 12
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(0) + '万'
  }
  return amount.toLocaleString() + '元'
}

const loadProducts = async () => {
  loading.value = true
  try {
    const res = await getLoanProducts()
    products.value = res.data || []
  } catch (error) {
    toast.error('加载贷款产品失败')
  } finally {
    loading.value = false
  }
}

const searchProducts = async () => {
  loading.value = true
  try {
    const res = await getAvailableProducts(filterForm.value.amount, filterForm.value.period)
    products.value = res.data || []
    if (products.value.length === 0) {
      toast.info('没有符合条件的贷款产品')
    }
  } catch (error) {
    toast.error('查询失败')
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  filterForm.value = {
    amount: 100000,
    period: 12
  }
  loadProducts()
}

const applyProduct = (product: MerchantLoanProduct) => {
  router.push({
    path: '/finance/merchant-loan/apply',
    query: { productId: product.id }
  })
}

const viewDetail = (product: MerchantLoanProduct) => {
  selectedProduct.value = product
  detailDialogVisible.value = true
}

onMounted(() => {
  loadProducts()
})
</script>

<template>
  <div class="loan-products">
    <Card class="mb-4">
      <CardHeader>
        <div class="header-content">
          <CardTitle class="text-xl font-semibold">贷款产品</CardTitle>
          <p class="text-sm text-gray-500 mt-1">选择适合您的贷款产品，助力业务发展</p>
        </div>
      </CardHeader>
    </Card>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">申请金额</label>
            <Input
              v-model.number="filterForm.amount"
              type="number"
              placeholder="申请金额"
              class="w-[200px]"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">申请期限（月）</label>
            <Input
              v-model.number="filterForm.period"
              type="number"
              placeholder="申请期限"
              class="w-[200px]"
            />
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="searchProducts">
              <Search class="h-4 w-4 mr-1" />
              查询可用产品
            </Button>
            <Button variant="outline" @click="resetFilter">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="products.length === 0" class="text-center py-8">
      <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
        <AlertCircle class="w-8 h-8 text-gray-400" />
      </div>
      <p class="text-gray-500">暂无可用贷款产品</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card v-for="product in products" :key="product.id" class="hover:shadow-lg transition cursor-pointer">
        <CardContent class="pt-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold text-gray-900">{{ product.name }}</h3>
            <Badge :class="product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'">
              {{ product.status === 'active' ? '可申请' : '已下架' }}
            </Badge>
          </div>
          
          <div class="space-y-3 mb-4">
            <div class="flex justify-between items-center py-2 border-b border-dashed border-gray-200">
              <span class="text-sm text-gray-500">贷款额度</span>
              <span class="text-sm font-medium text-gray-900">{{ formatMoney(product.minAmount) }} - {{ formatMoney(product.maxAmount) }}</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-dashed border-gray-200">
              <span class="text-sm text-gray-500">贷款期限</span>
              <span class="text-sm font-medium text-gray-900">{{ product.minPeriod }} - {{ product.maxPeriod }} 个月</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-dashed border-gray-200">
              <span class="text-sm text-gray-500">年化利率</span>
              <span class="text-sm font-medium text-red-600">{{ (product.minInterestRate * 100).toFixed(2) }}% - {{ (product.maxInterestRate * 100).toFixed(2) }}%</span>
            </div>
          </div>

          <div v-if="product.requirement" class="text-sm text-gray-500 mb-4">
            {{ product.requirement }}
          </div>

          <div class="flex gap-2">
            <Button 
              class="flex-1 bg-primary" 
              :disabled="product.status !== 'active'"
              @click="applyProduct(product)"
            >
              立即申请
            </Button>
            <Button variant="outline" class="flex-1" @click="viewDetail(product)">
              查看详情
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>产品详情</DialogTitle>
        </DialogHeader>

        <div v-if="selectedProduct" class="space-y-3">
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">产品名称</Label>
            <span class="text-sm">{{ selectedProduct.name }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">贷款额度</Label>
            <span class="text-sm">{{ formatMoney(selectedProduct.minAmount) }} - {{ formatMoney(selectedProduct.maxAmount) }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">贷款期限</Label>
            <span class="text-sm">{{ selectedProduct.minPeriod }} - {{ selectedProduct.maxPeriod }} 个月</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">年化利率</Label>
            <span class="text-sm text-red-600">{{ (selectedProduct.minInterestRate * 100).toFixed(2) }}% - {{ (selectedProduct.maxInterestRate * 100).toFixed(2) }}%</span>
          </div>
          <div v-if="selectedProduct.requirement" class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">申请条件</Label>
            <span class="text-sm">{{ selectedProduct.requirement }}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.loan-products {
  padding: 0;
}
</style>
