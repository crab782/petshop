<template>
  <div class="p-5">
    <div class="flex justify-between items-center mb-5">
      <h2 class="m-0 text-xl text-gray-800">服务数据分析</h2>
      <div class="flex gap-3">
        <div class="flex gap-2 items-center">
          <input
            v-model="startDate"
            type="date"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <span class="text-gray-500">至</span>
          <input
            v-model="endDate"
            type="date"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>
        <Button @click="fetchData">查询</Button>
        <Button variant="default" @click="exportReport">导出报表</Button>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="page-content">
      <div class="grid grid-cols-4 gap-4 mb-5 max-[1200px]:grid-cols-2">
        <StatCard title="总预约数" :value="stats?.summary?.totalBookings || 0" unit="次" />
        <StatCard title="完成预约" :value="stats?.summary?.completedBookings || 0" unit="次" />
        <StatCard title="取消预约" :value="stats?.summary?.cancelledBookings || 0" unit="次" />
        <StatCard title="爽约数" :value="stats?.summary?.noShowBookings || 0" unit="次" />
        <StatCard title="总收入" :value="stats?.summary?.totalRevenue || 0" unit="元" :formatter="formatMoney" />
        <StatCard title="平均评分" :value="stats?.summary?.avgRating || 0" unit="分" :formatter="formatRating" />
        <StatCard title="客户满意度" :value="stats?.summary?.customerSatisfaction || 0" unit="分" :formatter="formatRating" />
        <StatCard title="准时率" :value="stats?.summary?.onTimeRate || 0" unit="%" :formatter="formatPercent" />
      </div>

      <div class="grid grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">服务满意度雷达图</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart chart-type="radar" :data="satisfactionData" height="350px" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">预约时段分布</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart chart-type="bar" :data="timeSlotData" height="350px" />
          </CardContent>
        </Card>
      </div>

      <Card class="mt-5">
        <CardHeader>
          <CardTitle class="text-lg">热门服务排行</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gray-50 border-b">
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务ID</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">预约数</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">收入</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">评分</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">满意度</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in stats?.topServices || []"
                  :key="index"
                  class="border-b hover:bg-gray-50"
                >
                  <td class="px-4 py-3 text-sm">{{ row.serviceId }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.serviceName }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.bookingCount }}</td>
                  <td class="px-4 py-3 text-sm">{{ formatMoney(row.revenue) }} 元</td>
                  <td class="px-4 py-3 text-sm">
                    <div class="flex items-center gap-1">
                      <div class="flex">
                        <Star
                          v-for="i in 5"
                          :key="i"
                          class="w-4 h-4"
                          :class="i <= Math.round(row.avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'"
                        />
                      </div>
                      <span class="ml-1">{{ formatRating(row.avgRating) }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ formatRating(row.satisfaction) }} 分</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card class="mt-5">
        <CardHeader>
          <CardTitle class="text-lg">技师业绩统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gray-50 border-b">
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">技师ID</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">技师姓名</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务次数</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">收入</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">评分</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">提成</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in stats?.technicianStats || []"
                  :key="index"
                  class="border-b hover:bg-gray-50"
                >
                  <td class="px-4 py-3 text-sm">{{ row.technicianId }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.technicianName }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.serviceCount }}</td>
                  <td class="px-4 py-3 text-sm">{{ formatMoney(row.revenue) }} 元</td>
                  <td class="px-4 py-3 text-sm">
                    <div class="flex items-center gap-1">
                      <div class="flex">
                        <Star
                          v-for="i in 5"
                          :key="i"
                          class="w-4 h-4"
                          :class="i <= Math.round(row.avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'"
                        />
                      </div>
                      <span class="ml-1">{{ formatRating(row.avgRating) }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ formatMoney(row.commission) }} 元</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Star } from 'lucide-vue-next'
import BaseChart from '@/components/charts/BaseChart.vue'
import StatCard from '@/components/charts/StatCard.vue'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { getServiceAnalysis, exportReportToExcel, downloadFile, type ServiceAnalysis } from '@/api/analytics'

const loading = ref(false)
const startDate = ref(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])
const stats = ref<ServiceAnalysis>()

const satisfactionData = computed(() => {
  return {
    indicators: [
      { name: '服务态度', max: 5 },
      { name: '专业水平', max: 5 },
      { name: '响应速度', max: 5 },
      { name: '价格合理', max: 5 },
      { name: '环境整洁', max: 5 }
    ],
    values: [4.5, 4.3, 4.2, 4.4, 4.6]
  }
})

const timeSlotData = computed(() => {
  if (!stats.value?.timeSlotStats) {
    return {
      categories: ['9:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
      values: [15, 25, 30, 20, 35, 40, 30, 25, 20]
    }
  }
  return {
    categories: stats.value.timeSlotStats.map(t => t.timeSlot),
    values: stats.value.timeSlotStats.map(t => t.bookingCount)
  }
})

function formatMoney(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

function formatRating(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(1)
}

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(1)
}

async function fetchData() {
  loading.value = true
  try {
    const response = await getServiceAnalysis(
      startDate.value,
      endDate.value
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch service analysis:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const blob = await exportReportToExcel(3, {
      startDate: startDate.value,
      endDate: endDate.value
    })
    downloadFile(blob.data, 'service_analysis_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>
