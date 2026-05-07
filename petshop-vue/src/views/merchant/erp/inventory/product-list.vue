﻿<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Edit, Download, Upload } from 'lucide-vue-next'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Button from '@/components/ui/button/Button.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Badge from '@/components/ui/badge/Badge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import Input from '@/components/ui/input/Input.vue'
import { Checkbox } from '@/components/ui/checkbox'

interface InventoryProduct {
  id: number
  name: string
  category: string
  currentStock: number
  lockedStock: number
  availableStock: number
  warehouse: string
  stockStatus: 'sufficient' | 'low' | 'out_of_stock'
  unit: string
  price: number
}

const products = ref<InventoryProduct[]>([])
const selectedRows = ref<InventoryProduct[]>([])
const editDialogVisible = ref(false)
const editingProduct = ref<InventoryProduct | null>(null)
const editForm = ref({
  stock: 0
})

const queryParams = ref({
  name: '',
  categoryId: 'all',
  warehouseId: 'all',
  stockStatus: 'all'
})

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const totalElements = ref(50)

const fetchProducts = async () => {
  loading.value = true
  try {
    products.value = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `商品名称${i + 1}`,
      category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
      currentStock: Math.floor(Math.random() * 100),
      lockedStock: Math.floor(Math.random() * 10),
      availableStock: Math.floor(Math.random() * 90),
      warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      stockStatus: ['sufficient', 'low', 'out_of_stock'][Math.floor(Math.random() * 3)] as any,
      unit: '件',
      price: Math.floor(Math.random() * 500) + 10
    }))
    totalElements.value = 50
  } catch (error) {
    toast.error('获取商品库存列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProducts()
}

const handleReset = () => {
  queryParams.value = {
    name: '',
    categoryId: 'all',
    warehouseId: 'all',
    stockStatus: 'all'
  }
  currentPage.value = 1
  fetchProducts()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchProducts()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchProducts()
}

const handleSelectionChange = (row: InventoryProduct, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleEdit = (row: InventoryProduct) => {
  editingProduct.value = row
  editForm.value.stock = row.availableStock
  editDialogVisible.value = true
}

const handleSaveEdit = async () => {
  if (editingProduct.value) {
    editingProduct.value.availableStock = editForm.value.stock
    toast.success('库存修改成功')
    editDialogVisible.value = false
  }
}

const handleExport = () => {
  toast.success('导出成功')
}

const handleImport = () => {
  toast.info('导入功能开发中')
}

const getStockStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    sufficient: '库存充足',
    low: '库存紧张',
    out_of_stock: '缺货'
  }
  return map[status] || '-'
}

const getStockStatusVariant = (status: string): 'success' | 'warning' | 'destructive' => {
  const map: Record<string, 'success' | 'warning' | 'destructive'> = {
    sufficient: 'success',
    low: 'warning',
    out_of_stock: 'destructive'
  }
  return map[status] || 'warning'
}

const totalPages = computed(() => Math.ceil(totalElements.value / pageSize.value))
const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="p-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>商品库存列表</CardTitle>
          <div class="flex items-center gap-2">
            <Button variant="outline" @click="handleImport">
              <Upload class="w-4 h-4 mr-2" />
              导入
            </Button>
            <Button variant="outline" @click="handleExport">
              <Download class="w-4 h-4 mr-2" />
              导出
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">商品名称</label>
            <Input
              v-model="queryParams.name"
              placeholder="请输入商品名称"
              class="w-[200px]"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">商品分类</label>
            <Select v-model="queryParams.categoryId">
              <SelectTrigger class="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="main_food">主粮</SelectItem>
                <SelectItem value="snack">零食</SelectItem>
                <SelectItem value="supplies">用品</SelectItem>
                <SelectItem value="medicine">药品</SelectItem>
                <SelectItem value="toy">玩具</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">仓库</label>
            <Select v-model="queryParams.warehouseId">
              <SelectTrigger class="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="main">主仓库</SelectItem>
                <SelectItem value="sub_a">分仓库 A</SelectItem>
                <SelectItem value="sub_b">分仓库 B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">库存状态</label>
            <Select v-model="queryParams.stockStatus">
              <SelectTrigger class="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="sufficient">库存充足</SelectItem>
                <SelectItem value="low">库存紧张</SelectItem>
                <SelectItem value="out_of_stock">缺货</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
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

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[55px]">
                <Checkbox />
              </TableHead>
              <TableHead class="min-w-[180px]">商品名称</TableHead>
              <TableHead class="w-[120px]">分类</TableHead>
              <TableHead class="w-[120px]">仓库</TableHead>
              <TableHead class="w-[280px]">库存数量</TableHead>
              <TableHead class="w-[120px]">库存状态</TableHead>
              <TableHead class="w-[120px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in products" :key="row.id">
              <TableCell>
                <Checkbox
                  :checked="selectedRows.some(r => r.id === row.id)"
                  @update:checked="(checked: boolean) => handleSelectionChange(row, checked)"
                />
              </TableCell>
              <TableCell>{{ row.name }}</TableCell>
              <TableCell>{{ row.category }}</TableCell>
              <TableCell>{{ row.warehouse }}</TableCell>
              <TableCell>
                <div class="space-y-1 text-sm">
                  <div class="flex gap-2">
                    <span class="text-muted-foreground">当前库存:</span>
                    <span class="font-semibold">{{ row.currentStock }} {{ row.unit }}</span>
                  </div>
                  <div class="flex gap-2">
                    <span class="text-muted-foreground">锁定库存:</span>
                    <span class="font-semibold text-yellow-600">{{ row.lockedStock }} {{ row.unit }}</span>
                  </div>
                  <div class="flex gap-2">
                    <span class="text-muted-foreground">可用库存:</span>
                    <span class="font-semibold text-green-600">{{ row.availableStock }} {{ row.unit }}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge :variant="getStockStatusVariant(row.stockStatus)">
                  {{ getStockStatusLabel(row.stockStatus) }}
                </Badge>
              </TableCell>
              <TableCell>
                <Button variant="link" size="sm" @click="handleEdit(row)">
                  <Edit class="w-4 h-4 mr-1" />
                  编辑库存
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ totalElements }} 条
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pageSize" @update:model-value="handleSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 条/页</SelectItem>
                <SelectItem value="20">20 条/页</SelectItem>
                <SelectItem value="50">50 条/页</SelectItem>
                <SelectItem value="100">100 条/页</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === 1"
              @click="handlePageChange(currentPage - 1)"
            >
              上一页
            </Button>
            <Button
              v-for="page in visiblePages"
              :key="page"
              :variant="currentPage === page ? 'default' : 'outline'"
              size="sm"
              @click="handlePageChange(page)"
            >
              {{ page }}
            </Button>
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === totalPages"
              @click="handlePageChange(currentPage + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="editDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>编辑库存</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">商品名称</label>
            <Input :value="editingProduct?.name" disabled class="col-span-3" />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">当前库存</label>
            <Input :value="editingProduct?.currentStock?.toString()" disabled class="col-span-3" />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">可用库存</label>
            <div class="col-span-3">
              <Input
                v-model.number="editForm.stock"
                type="number"
                :min="0"
                :max="editingProduct?.currentStock || 0"
                class="w-[200px]"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="editDialogVisible = false">取消</Button>
          <Button @click="handleSaveEdit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
