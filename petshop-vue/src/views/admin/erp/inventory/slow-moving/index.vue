<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { ShoppingBag, Box, Wallet, Timer, BadgePercent, Info } from 'lucide-vue-next'
import { getSlowMovingProductList } from '@/api/erp/inventory-slow-moving'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'

interface Product {
  productCode: string
  productName: string
  category: string
  stockQuantity: number
  noSalesDays: number
  unitPrice: number
  totalValue: number
}

const statistics = ref({ totalCount: 0, totalStock: 0, totalValue: 0, avgDays: 0 })
const searchForm = reactive({ productName: '', category: '' })
const tableData = ref<Product[]>([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentProduct = ref<Product>({ productCode: '', productName: '', category: '', stockQuantity: 0, noSalesDays: 0, unitPrice: 0, totalValue: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSlowMovingProductList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.totalStock = res.data.records.reduce((sum: number, item: Product) => sum + item.stockQuantity, 0)
      statistics.value.totalValue = res.data.records.reduce((sum: number, item: Product) => sum + item.totalValue, 0)
      statistics.value.avgDays = res.data.records.length > 0 
        ? Math.round(res.data.records.reduce((sum: number, item: Product) => sum + item.noSalesDays, 0) / res.data.records.length)
        : 0
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handlePromote = (row: Product) => { 
  toast.info('促销功能待实现')
}

const handlePromotion = () => { 
  toast.info('批量促销功能待实现')
}

const handleViewDetail = (row: Product) => { 
  currentProduct.value = { ...row }
  dialogVisible.value = true 
}

onMounted(() => { fetchData() })
</script>

<template>
  <div class="slow-moving-container p-6">
    <Card>
      <CardHeader>
        <div class="card-header flex justify-between items-center">
          <CardTitle>滞销品管理</CardTitle>
          <Button @click="handlePromotion">
            <BadgePercent class="w-4 h-4 mr-2" />
            批量促销
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="stats-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div class="stat-card p-4 border rounded-lg">
            <div class="stat-title text-sm text-muted-foreground mb-1">滞销商品数</div>
            <div class="stat-value text-2xl font-bold flex items-center">
              <ShoppingBag class="w-5 h-5 mr-2" />
              {{ statistics.totalCount }}
            </div>
          </div>
          <div class="stat-card p-4 border rounded-lg">
            <div class="stat-title text-sm text-muted-foreground mb-1">滞销库存总量</div>
            <div class="stat-value text-2xl font-bold flex items-center">
              <Box class="w-5 h-5 mr-2" />
              {{ statistics.totalStock }}
            </div>
          </div>
          <div class="stat-card p-4 border rounded-lg">
            <div class="stat-title text-sm text-muted-foreground mb-1">滞销库存价值</div>
            <div class="stat-value text-2xl font-bold flex items-center">
              <Wallet class="w-5 h-5 mr-2" />
              ¥{{ statistics.totalValue.toFixed(2) }}
            </div>
          </div>
          <div class="stat-card p-4 border rounded-lg">
            <div class="stat-title text-sm text-muted-foreground mb-1">平均滞销天数</div>
            <div class="stat-value text-2xl font-bold flex items-center">
              <Timer class="w-5 h-5 mr-2" />
              {{ statistics.avgDays }}天
            </div>
          </div>
        </div>

        <div class="table-container">
          <table class="w-full border-collapse border border-border">
            <thead>
              <tr class="bg-muted">
                <th class="border border-border p-3 text-left">商品编码</th>
                <th class="border border-border p-3 text-left">商品名称</th>
                <th class="border border-border p-3 text-left">分类</th>
                <th class="border border-border p-3 text-center">库存数量</th>
                <th class="border border-border p-3 text-center">无销售天数</th>
                <th class="border border-border p-3 text-right">成本价</th>
                <th class="border border-border p-3 text-right">库存价值</th>
                <th class="border border-border p-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in tableData" :key="row.productCode" class="hover:bg-muted/50">
                <td class="border border-border p-3">{{ row.productCode }}</td>
                <td class="border border-border p-3">{{ row.productName }}</td>
                <td class="border border-border p-3">{{ row.category }}</td>
                <td class="border border-border p-3 text-center">{{ row.stockQuantity }}</td>
                <td class="border border-border p-3 text-center">
                  <span :class="row.noSalesDays > 90 ? 'text-red-600 font-bold' : ''">
                    {{ row.noSalesDays }}天
                  </span>
                </td>
                <td class="border border-border p-3 text-right">¥{{ row.unitPrice.toFixed(2) }}</td>
                <td class="border border-border p-3 text-right">
                  <span class="text-red-600">¥{{ row.totalValue.toFixed(2) }}</span>
                </td>
                <td class="border border-border p-3 text-center">
                  <div class="flex justify-center gap-2">
                    <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                    <Button variant="link" size="sm" class="text-yellow-600" @click="handlePromote(row)">促销</Button>
                  </div>
                </td>
              </tr>
              <tr v-if="tableData.length === 0 && !loading">
                <td colspan="8" class="border border-border p-8 text-center text-muted-foreground">
                  <Info class="w-12 h-12 mx-auto mb-2 opacity-50" />
                  暂无滞销商品数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="loading" class="flex justify-center items-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div class="pagination flex justify-end items-center gap-2 mt-4">
          <Button
            variant="outline"
            size="sm"
            :disabled="pagination.page === 1"
            @click="pagination.page--; fetchData()"
          >
            上一页
          </Button>
          <span class="text-sm text-muted-foreground">
            第 {{ pagination.page }} 页 / 共 {{ Math.ceil(pagination.total / pagination.size) }} 页
          </span>
          <Button
            variant="outline"
            size="sm"
            :disabled="pagination.page >= Math.ceil(pagination.total / pagination.size)"
            @click="pagination.page++; fetchData()"
          >
            下一页
          </Button>
          <select
            v-model="pagination.size"
            class="border border-input rounded-md px-2 py-1 text-sm"
            @change="fetchData"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
            <option :value="100">100 条/页</option>
          </select>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>滞销品详情</DialogTitle>
          <DialogDescription>
            查看滞销品的详细信息
          </DialogDescription>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4 py-4">
          <div class="flex justify-between p-2 border rounded">
            <Label class="font-medium">商品编码</Label>
            <span>{{ currentProduct.productCode }}</span>
          </div>
          <div class="flex justify-between p-2 border rounded">
            <Label class="font-medium">商品名称</Label>
            <span>{{ currentProduct.productName }}</span>
          </div>
          <div class="flex justify-between p-2 border rounded">
            <Label class="font-medium">分类</Label>
            <span>{{ currentProduct.category }}</span>
          </div>
          <div class="flex justify-between p-2 border rounded">
            <Label class="font-medium">库存数量</Label>
            <span>{{ currentProduct.stockQuantity }}</span>
          </div>
          <div class="flex justify-between p-2 border rounded">
            <Label class="font-medium">无销售天数</Label>
            <span :class="currentProduct.noSalesDays > 90 ? 'text-red-600 font-bold' : ''">
              {{ currentProduct.noSalesDays }}天
            </span>
          </div>
          <div class="flex justify-between p-2 border rounded">
            <Label class="font-medium">成本价</Label>
            <span>¥{{ currentProduct.unitPrice.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between p-2 border rounded col-span-2">
            <Label class="font-medium">库存价值</Label>
            <span class="text-red-600">¥{{ currentProduct.totalValue.toFixed(2) }}</span>
          </div>
        </div>
        <DialogFooter>
          <Button @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.slow-moving-container {
  background-color: hsl(var(--background));
}
</style>
