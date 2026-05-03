<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">临期商品管理</span>
          <Button @click="handleClearance">
            <ShoppingCart class="w-4 h-4 mr-2" />
            批量清仓
          </Button>
        </div>
      </template>

      <div class="grid grid-cols-4 gap-5 mb-4">
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <AlertTriangle class="w-4 h-4" />
            <span class="text-sm">临期商品数</span>
          </div>
          <div class="text-2xl font-bold text-red-500">{{ statistics.totalCount }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Clock class="w-4 h-4" />
            <span class="text-sm">即将过期 (7 天)</span>
          </div>
          <div class="text-2xl font-bold text-red-500">{{ statistics.expired7Count }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Timer class="w-4 h-4" />
            <span class="text-sm">即将过期 (30 天)</span>
          </div>
          <div class="text-2xl font-bold text-yellow-500">{{ statistics.expired30Count }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Wallet class="w-4 h-4" />
            <span class="text-sm">临期商品价值</span>
          </div>
          <div class="text-2xl font-bold">¥{{ statistics.totalValue.toFixed(2) }}</div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品编码</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">生产批号</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">生产日期</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">有效期至</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">剩余天数</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">库存数量</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                <div class="flex items-center justify-center">
                  <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  加载中...
                </div>
              </td>
            </tr>
            <tr v-else-if="tableData.length === 0">
              <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
            </tr>
            <tr v-else v-for="row in tableData" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 text-sm border-b">{{ row.productCode }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productName }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.batchNo }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productionDate }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <span :class="row.daysToExpiry <= 7 ? 'text-red-500 font-bold' : row.daysToExpiry <= 30 ? 'text-yellow-500 font-bold' : ''">
                  {{ row.expiryDate }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.daysToExpiry <= 7" variant="destructive">{{ row.daysToExpiry }}天</Badge>
                <Badge v-else-if="row.daysToExpiry <= 30" variant="secondary">{{ row.daysToExpiry }}天</Badge>
                <Badge v-else variant="outline">{{ row.daysToExpiry }}天</Badge>
              </td>
              <td class="px-4 py-3 text-sm text-center border-b">{{ row.stockQuantity }}</td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="ghost" size="sm" class="text-yellow-600 hover:text-yellow-700" @click="handleClearanceItem(row)">清仓</Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">
          共 {{ pagination.total }} 条记录
        </div>
        <div class="flex items-center gap-2">
          <select v-model="pagination.size" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchData">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchData()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="pagination.page++; fetchData()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>临期商品详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">商品编码</label>
            <p class="text-sm font-medium">{{ currentProduct.productCode }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">商品名称</label>
            <p class="text-sm font-medium">{{ currentProduct.productName }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">生产批号</label>
            <p class="text-sm font-medium">{{ currentProduct.batchNo }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">生产日期</label>
            <p class="text-sm font-medium">{{ currentProduct.productionDate }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">有效期至</label>
            <p class="text-sm font-medium" :class="currentProduct.daysToExpiry <= 7 ? 'text-red-500' : 'text-yellow-500'">
              {{ currentProduct.expiryDate }}
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">剩余天数</label>
            <p>
              <Badge v-if="currentProduct.daysToExpiry <= 7" variant="destructive">{{ currentProduct.daysToExpiry }}天</Badge>
              <Badge v-else variant="secondary">{{ currentProduct.daysToExpiry }}天</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">库存数量</label>
            <p class="text-sm font-medium">{{ currentProduct.stockQuantity }}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { AlertTriangle, Clock, Timer, Wallet, ShoppingCart } from 'lucide-vue-next'
import { getExpiringProductList } from '@/api/erp/inventory-expiring'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const statistics = ref({ totalCount: 0, expired7Count: 0, expired30Count: 0, totalValue: 0 })
const searchForm = reactive({ productName: '', daysRange: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentProduct = ref({ productCode: '', productName: '', batchNo: '', productionDate: '', expiryDate: '', daysToExpiry: 0, stockQuantity: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getExpiringProductList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalCount = res.data.total
      statistics.value.expired7Count = res.data.records.filter((item: any) => item.daysToExpiry <= 7).length
      statistics.value.expired30Count = res.data.records.filter((item: any) => item.daysToExpiry <= 30 && item.daysToExpiry > 7).length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleClearanceItem = (row: any) => { toast.info('清仓功能待实现') }
const handleClearance = () => { toast.info('批量清仓功能待实现') }
const handleViewDetail = (row: any) => { currentProduct.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })
</script>
