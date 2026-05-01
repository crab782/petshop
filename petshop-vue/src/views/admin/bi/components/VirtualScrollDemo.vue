<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { TrendingUp, TrendingDown, BarChart3, RefreshCw, Eye, Trash2, Loader2 } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const loading = ref(false)
const tableData = ref<any[]>([])

const tableHeight = ref(500)

const pagination = ref({
  currentPage: 1,
  pageSize: 50,
  total: 0
})

const loadData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const mockData = Array.from({ length: 1000 }, (_, index) => ({
      id: index + 1,
      rank: index + 1,
      name: `商品/服务 ${index + 1}`,
      value: Math.floor(Math.random() * 10000),
      revenue: Math.floor(Math.random() * 100000),
      unit: '单',
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable'
    }))
    
    tableData.value = mockData
    pagination.value.total = mockData.length
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

const handleView = (row: any) => {
  console.log('查看:', row)
}

const handleDelete = (row: any) => {
  console.log('删除:', row)
}

const handlePageChange = (page: number) => {
  pagination.value.currentPage = page
}

const getTrendIcon = (trend: string) => {
  if (trend === 'up') return TrendingUp
  if (trend === 'down') return TrendingDown
  return TrendingUp
}

const getTrendColor = (trend: string) => {
  if (trend === 'up') return 'text-green-600'
  if (trend === 'down') return 'text-red-600'
  return 'text-gray-400'
}

const getRankBadgeVariant = (rank: number) => {
  if (rank === 1) return 'default'
  if (rank === 2) return 'secondary'
  if (rank === 3) return 'outline'
  return 'secondary'
}

const totalPages = Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="virtual-scroll-demo p-6">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="flex items-center gap-2">
            <BarChart3 class="w-5 h-5" />
            虚拟滚动演示 ({{ tableData.length }}条数据)
          </CardTitle>
          <Button size="sm" @click="loadData" :disabled="loading">
            <RefreshCw class="w-4 h-4 mr-2" :class="{ 'animate-spin': loading }" />
            刷新数据
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div v-if="loading" class="flex justify-center items-center py-12">
          <Loader2 class="w-6 h-6 animate-spin text-gray-400" />
        </div>
        
        <div v-else class="border rounded-lg overflow-hidden">
          <div class="max-h-[500px] overflow-y-auto">
            <table class="w-full">
              <thead class="bg-gray-50 sticky top-0">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-20">排名</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">名称</th>
                  <th class="px-4 py-3 text-right text-sm font-medium text-gray-500 w-32">数值</th>
                  <th class="px-4 py-3 text-right text-sm font-medium text-gray-500 w-32">营收</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-500 w-24">趋势</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-500 w-28">操作</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="row in tableData" :key="row.id" class="hover:bg-gray-50">
                  <td class="px-4 py-3">
                    <Badge :variant="getRankBadgeVariant(row.rank)" size="sm">
                      {{ row.rank }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                  <td class="px-4 py-3 text-sm text-right">{{ row.value.toLocaleString() }} {{ row.unit }}</td>
                  <td class="px-4 py-3 text-sm text-right">¥{{ row.revenue?.toLocaleString() || '-' }}</td>
                  <td class="px-4 py-3 text-center">
                    <component
                      :is="getTrendIcon(row.trend)"
                      class="w-4 h-4 mx-auto"
                      :class="getTrendColor(row.trend)"
                    />
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex justify-center gap-2">
                      <Button size="sm" variant="ghost" @click="handleView(row)">
                        <Eye class="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" @click="handleDelete(row)">
                        <Trash2 class="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div v-if="!loading && tableData.length > 0" class="flex justify-end items-center gap-4 mt-4">
          <span class="text-sm text-gray-500">共 {{ pagination.total }} 条</span>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.currentPage === 1"
              @click="handlePageChange(pagination.currentPage - 1)"
            >
              上一页
            </Button>
            <span class="flex items-center text-sm">
              {{ pagination.currentPage }} / {{ totalPages || 1 }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.currentPage >= totalPages"
              @click="handlePageChange(pagination.currentPage + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
