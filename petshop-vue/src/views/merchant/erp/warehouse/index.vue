﻿﻿﻿<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { RefreshCw, Building2, Grid3X3, MapPin, Thermometer, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle, ArrowUp, ArrowDown } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const router = useRouter()

const stats = ref({
  warehouseCount: 0,
  shelfCount: 0,
  productCount: 0,
  todayTransactions: 0
})

const loading = ref(false)
const inventoryRecords = ref<any[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

const loadStats = async () => {
  try {
    stats.value = {
      warehouseCount: 5,
      shelfCount: 120,
      productCount: 3500,
      todayTransactions: 45
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadInventoryRecords = async () => {
  loading.value = true
  try {
    inventoryRecords.value = [
      { type: 'in', product_name: '狗粮 10kg', quantity: 100, warehouse_name: '主仓库', location: 'A-01-02', operator: '张三', created_at: '2024-01-15 10:30:00' },
      { type: 'out', product_name: '猫砂 5kg', quantity: 50, warehouse_name: '主仓库', location: 'B-02-01', operator: '李四', created_at: '2024-01-15 10:25:00' },
      { type: 'in', product_name: '宠物零食', quantity: 200, warehouse_name: '冷链仓库', location: 'C-01-03', operator: '王五', created_at: '2024-01-15 10:20:00' },
      { type: 'out', product_name: '宠物玩具', quantity: 30, warehouse_name: '主仓库', location: 'A-03-01', operator: '张三', created_at: '2024-01-15 10:15:00' },
      { type: 'in', product_name: '宠物药品', quantity: 80, warehouse_name: '冷链仓库', location: 'C-02-01', operator: '李四', created_at: '2024-01-15 10:10:00' },
      { type: 'out', product_name: '狗粮 5kg', quantity: 60, warehouse_name: '主仓库', location: 'A-01-01', operator: '王五', created_at: '2024-01-15 10:05:00' },
      { type: 'in', product_name: '猫粮 10kg', quantity: 120, warehouse_name: '主仓库', location: 'B-01-02', operator: '张三', created_at: '2024-01-15 10:00:00' },
      { type: 'out', product_name: '宠物用品', quantity: 40, warehouse_name: '主仓库', location: 'A-02-03', operator: '李四', created_at: '2024-01-15 09:55:00' }
    ]
    pagination.total = inventoryRecords.value.length
  } catch (error) {
    console.error('加载库存记录失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  loadStats()
  loadInventoryRecords()
}

const handlePageChange = (page: number) => {
  pagination.page = page
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
}

const getTypeClass = (type: string) => {
  return type === 'in' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
}

const getTypeLabel = (type: string) => {
  return type === 'in' ? '入库' : '出库'
}

onMounted(() => {
  loadStats()
  loadInventoryRecords()
})

import { reactive, computed } from 'vue'
</script>

<template>
  <div class="warehouse-dashboard">
    <div class="grid grid-cols-4 gap-4 mb-5">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center">
              <Building2 class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.warehouseCount }}</div>
              <div class="text-sm text-gray-500">仓库数量</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center">
              <Grid3X3 class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.shelfCount }}</div>
              <div class="text-sm text-gray-500">货架总数</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center">
              <MapPin class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.productCount }}</div>
              <div class="text-sm text-gray-500">库存商品数</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-cyan-500 flex items-center justify-center">
              <Thermometer class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.todayTransactions }}</div>
              <div class="text-sm text-gray-500">今日出入库数</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-4 gap-4 mb-5">
      <Card class="cursor-pointer hover:shadow-lg transition" @click="router.push('/merchant/erp/warehouse/warehouse-list')">
        <CardContent class="pt-6">
          <Button class="w-full h-12 bg-blue-500 hover:bg-blue-600">
            <Building2 class="h-5 w-5 mr-2" />
            仓库管理
          </Button>
        </CardContent>
      </Card>
      <Card class="cursor-pointer hover:shadow-lg transition" @click="router.push('/merchant/erp/warehouse/shelf-list')">
        <CardContent class="pt-6">
          <Button class="w-full h-12 bg-green-500 hover:bg-green-600">
            <Grid3X3 class="h-5 w-5 mr-2" />
            货架管理
          </Button>
        </CardContent>
      </Card>
      <Card class="cursor-pointer hover:shadow-lg transition" @click="router.push('/merchant/erp/warehouse/location')">
        <CardContent class="pt-6">
          <Button class="w-full h-12 bg-yellow-500 hover:bg-yellow-600">
            <MapPin class="h-5 w-5 mr-2" />
            库存定位
          </Button>
        </CardContent>
      </Card>
      <Card class="cursor-pointer hover:shadow-lg transition" @click="router.push('/merchant/erp/warehouse/cold-chain')">
        <CardContent class="pt-6">
          <Button class="w-full h-12 bg-cyan-500 hover:bg-cyan-600">
            <Thermometer class="h-5 w-5 mr-2" />
            冷链监控
          </Button>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-4">
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg font-semibold">实时库存变动</CardTitle>
          <Button variant="outline" size="sm" @click="refreshData">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="inventoryRecords.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无库存变动记录</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">数量</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">仓库</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">库位</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in inventoryRecords" :key="row.created_at" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4">
                  <Badge :class="getTypeClass(row.type)">
                    <ArrowUp v-if="row.type === 'in'" class="h-3 w-3 mr-1" />
                    <ArrowDown v-else class="h-3 w-3 mr-1" />
                    {{ getTypeLabel(row.type) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.product_name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.quantity }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.warehouse_name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.location }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.operator }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.created_at }}</td>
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
  </div>
</template>

<style scoped>
.warehouse-dashboard {
  padding: 0;
}
</style>
