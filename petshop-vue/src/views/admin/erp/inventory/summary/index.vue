<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">库存汇总</span>
          <Button @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出报表
          </Button>
        </div>
      </template>

      <div class="grid grid-cols-4 gap-5 mb-4">
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <ShoppingBag class="w-4 h-4" />
            <span class="text-sm">库存商品总数</span>
          </div>
          <div class="text-2xl font-bold">{{ statistics.totalProducts }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <Wallet class="w-4 h-4" />
            <span class="text-sm">库存总价值</span>
          </div>
          <div class="text-2xl font-bold">¥{{ statistics.totalValue.toFixed(2) }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <AlertTriangle class="w-4 h-4" />
            <span class="text-sm">预警商品数</span>
          </div>
          <div class="text-2xl font-bold text-red-500">{{ statistics.warningCount }}</div>
        </div>
        <div class="p-4 rounded-lg border bg-card">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <XCircle class="w-4 h-4" />
            <span class="text-sm">缺货商品数</span>
          </div>
          <div class="text-2xl font-bold text-red-500">{{ statistics.outOfStockCount }}</div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">商品名称</label>
          <Input v-model="searchForm.productName" placeholder="请输入商品名称" class="w-48" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">商品分类</label>
          <Select v-model="searchForm.category">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="product">商品</SelectItem>
              <SelectItem value="medicine">药品</SelectItem>
              <SelectItem value="consumable">耗材</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">仓库</label>
          <Input v-model="searchForm.warehouse" placeholder="请输入仓库名称" class="w-36" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-muted-foreground">库存状态</label>
          <Select v-model="searchForm.stockStatus">
            <SelectTrigger class="w-36">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">正常</SelectItem>
              <SelectItem value="warning">预警</SelectItem>
              <SelectItem value="out_of_stock">缺货</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex gap-2">
          <Button @click="handleSearch">
            <Search class="w-4 h-4 mr-2" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="w-4 h-4 mr-2" />
            重置
          </Button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品编码</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品名称</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">分类</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">仓库</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">库存数量</th>
              <th class="px-4 py-3 text-right text-sm font-medium border-b">成本单价</th>
              <th class="px-4 py-3 text-right text-sm font-medium border-b">库存价值</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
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
              <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
            </tr>
            <tr v-else v-for="row in tableData" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 text-sm border-b">{{ row.productCode }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productName }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.category === 'product'" variant="default">商品</Badge>
                <Badge v-else-if="row.category === 'medicine'" variant="default" class="bg-green-500">药品</Badge>
                <Badge v-else-if="row.category === 'consumable'" variant="secondary">耗材</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">{{ row.warehouse }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <span :class="row.stockQuantity <= row.warningStock ? 'text-red-500 font-bold' : ''">
                  {{ row.stockQuantity }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-right border-b">¥{{ row.unitPrice.toFixed(2) }}</td>
              <td class="px-4 py-3 text-sm text-right border-b text-red-500 font-medium">¥{{ row.totalValue.toFixed(2) }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.stockStatus === 'normal'" variant="default" class="bg-green-500">正常</Badge>
                <Badge v-else-if="row.stockStatus === 'warning'" variant="secondary">预警</Badge>
                <Badge v-else variant="destructive">缺货</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="ghost" size="sm" class="text-yellow-600 hover:text-yellow-700" @click="handleTransfer(row)">调拨</Button>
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
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>库存详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">商品编码</label>
            <p class="text-sm font-medium">{{ currentInventory.productCode }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">商品名称</label>
            <p class="text-sm font-medium">{{ currentInventory.productName }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">分类</label>
            <p>
              <Badge v-if="currentInventory.category === 'product'" variant="default">商品</Badge>
              <Badge v-else-if="currentInventory.category === 'medicine'" variant="default" class="bg-green-500">药品</Badge>
              <Badge v-else-if="currentInventory.category === 'consumable'" variant="secondary">耗材</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">仓库</label>
            <p class="text-sm font-medium">{{ currentInventory.warehouse }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">库存数量</label>
            <p class="text-sm font-medium">{{ currentInventory.stockQuantity }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">预警库存</label>
            <p class="text-sm font-medium">{{ currentInventory.warningStock }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">成本单价</label>
            <p class="text-sm font-medium">¥{{ currentInventory.unitPrice.toFixed(2) }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">库存价值</label>
            <p class="text-sm font-medium text-red-500">¥{{ currentInventory.totalValue.toFixed(2) }}</p>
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
import { ShoppingBag, Wallet, AlertTriangle, XCircle, Search, RefreshCw, Download } from 'lucide-vue-next'
import { getInventorySummaryList } from '@/api/erp/inventory-summary'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const statistics = ref({ totalProducts: 0, totalValue: 0, warningCount: 0, outOfStockCount: 0 })
const searchForm = reactive({ productName: '', category: '', warehouse: '', stockStatus: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentInventory = ref({ productCode: '', productName: '', category: '', warehouse: '', stockQuantity: 0, warningStock: 0, unitPrice: 0, totalValue: 0, stockStatus: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventorySummaryList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.totalProducts = res.data.total
      statistics.value.warningCount = res.data.records.filter((item: any) => item.stockStatus === 'warning').length
      statistics.value.outOfStockCount = res.data.records.filter((item: any) => item.stockStatus === 'out_of_stock').length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.productName = ''; searchForm.category = ''; searchForm.warehouse = ''; searchForm.stockStatus = ''; handleSearch() }
const handleViewDetail = (row: any) => { currentInventory.value = { ...row }; dialogVisible.value = true }
const handleTransfer = (row: any) => { toast.info('调拨功能待实现') }
const handleExport = () => { toast.info('导出功能待实现') }

onMounted(() => { fetchData() })
</script>
