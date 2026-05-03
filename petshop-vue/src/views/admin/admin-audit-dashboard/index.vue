<template>
  <div class="p-5">
    <Card class="mb-4">
      <div class="flex justify-between items-center p-4">
        <h2 class="text-xl font-bold">安全审计概览</h2>
        <div class="w-64">
          <input
            type="date"
            v-model="startDate"
            class="px-3 py-2 border rounded-md text-sm"
          />
          <span class="mx-2">至</span>
          <input
            type="date"
            v-model="endDate"
            class="px-3 py-2 border rounded-md text-sm"
          />
        </div>
      </div>
    </Card>

    <div class="grid grid-cols-4 gap-5 mb-6">
      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">操作日志总数</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">
                {{ overview.operationLog?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                成功率：{{ overview.operationLog?.successRate || 0 }}%
              </p>
            </div>
            <FileText class="w-12 h-12 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">登录日志总数</p>
              <p class="text-3xl font-bold text-green-600 mt-2">
                {{ overview.loginLog?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                异常登录：{{ overview.loginLog?.abnormalCount || 0 }}
              </p>
            </div>
            <User class="w-12 h-12 text-green-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">API 调用总数</p>
              <p class="text-3xl font-bold text-purple-600 mt-2">
                {{ overview.apiLog?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                平均耗时：{{ overview.apiLog?.avgExecutionTime || 0 }}ms
              </p>
            </div>
            <Activity class="w-12 h-12 text-purple-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">安全告警</p>
              <p class="text-3xl font-bold text-red-600 mt-2">
                {{ overview.securityAlert?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                待处理：{{ overview.securityAlert?.pendingCount || 0 }}
              </p>
            </div>
            <AlertTriangle class="w-12 h-12 text-red-500" />
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-2 gap-5 mb-6">
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle class="font-bold">操作日志趋势</CardTitle>
            <div class="flex gap-2">
              <Button
                :variant="chartType === 'operation' ? 'default' : 'outline'"
                size="sm"
                @click="chartType = 'operation'; loadCharts()"
              >
                操作
              </Button>
              <Button
                :variant="chartType === 'login' ? 'default' : 'outline'"
                size="sm"
                @click="chartType = 'login'; loadCharts()"
              >
                登录
              </Button>
              <Button
                :variant="chartType === 'api' ? 'default' : 'outline'"
                size="sm"
                @click="chartType = 'api'; loadCharts()"
              >
                API
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div ref="trendChartRef" class="h-80"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="font-bold">安全告警分布</CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="alertChartRef" class="h-80"></div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="font-bold">最近安全告警</CardTitle>
          <Button size="sm" @click="$router.push('/admin/audit/alert')">
            查看全部
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-28">告警类型</TableHead>
                <TableHead class="w-20">级别</TableHead>
                <TableHead>标题</TableHead>
                <TableHead class="w-24">状态</TableHead>
                <TableHead class="w-40">时间</TableHead>
                <TableHead class="w-28">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in recentAlerts" :key="row.id">
                <TableCell>{{ row.alertType }}</TableCell>
                <TableCell>
                  <Badge :variant="getAlertLevelVariant(row.alertLevel)">
                    {{ row.alertLevel }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.alertTitle }}</TableCell>
                <TableCell>
                  <Badge :variant="getAlertStatusVariant(row.status)">
                    {{ row.status }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.createdAt }}</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" @click="handleAlert(row)">处理</Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="alertDialogOpen" @update:open="alertDialogOpen = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>处理安全告警</DialogTitle>
          <DialogDescription>请输入处理结果</DialogDescription>
        </DialogHeader>
        <textarea
          v-model="alertResult"
          class="w-full h-24 p-2 border rounded-md resize-none"
          placeholder="请输入处理结果..."
        ></textarea>
        <DialogFooter>
          <Button variant="outline" @click="alertDialogOpen = false">取消</Button>
          <Button @click="confirmHandleAlert">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { FileText, User, Activity, AlertTriangle } from 'lucide-vue-next'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import { getAuditOverview, getAuditStats, getSecurityAlertPage, handleSecurityAlert } from '@/api/audit'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const startDate = ref('')
const endDate = ref('')
const chartType = ref('operation')
const trendChartRef = ref<HTMLElement>()
const alertChartRef = ref<HTMLElement>()
const alertDialogOpen = ref(false)
const alertResult = ref('')
const currentAlert = ref<any>(null)
let trendChart: ECharts | null = null
let alertChart: ECharts | null = null

const overview = reactive({
  operationLog: null as any,
  loginLog: null as any,
  apiLog: null as any,
  securityAlert: null as any,
})

const recentAlerts = ref<any[]>([])

const loadOverview = async () => {
  try {
    const res = await getAuditOverview()
    if (res.code === 200) {
      Object.assign(overview, res.data)
    }
  } catch (error) {
    console.error('加载概览数据失败:', error)
  }
}

const loadCharts = async () => {
  try {
    const res = await getAuditStats(chartType.value)
    if (res.code === 200) {
      initTrendChart(res.data)
      initAlertChart(res.data)
    }
  } catch (error) {
    console.error('加载图表数据失败:', error)
  }
}

const initTrendChart = (data: any) => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: 'line',
        smooth: true,
        areaStyle: {},
      },
    ],
  }

  trendChart.setOption(option)
}

const initAlertChart = (data: any) => {
  if (!alertChartRef.value) return
  
  if (!alertChart) {
    alertChart = echarts.init(alertChartRef.value)
  }

  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '告警类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 10, name: '异地登录' },
          { value: 5, name: '频繁请求' },
          { value: 3, name: '异常操作' },
          { value: 2, name: '其他' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  }

  alertChart.setOption(option)
}

const loadRecentAlerts = async () => {
  try {
    const res = await getSecurityAlertPage({ pageNum: 1, pageSize: 10 })
    if (res.code === 200) {
      recentAlerts.value = res.data.records || []
    }
  } catch (error) {
    console.error('加载最近告警失败:', error)
  }
}

const handleAlert = (row: any) => {
  currentAlert.value = row
  alertResult.value = ''
  alertDialogOpen.value = true
}

const confirmHandleAlert = async () => {
  if (!currentAlert.value) return
  try {
    await handleSecurityAlert(currentAlert.value.id, alertResult.value || '已处理')
    toast.success('处理成功')
    alertDialogOpen.value = false
    loadRecentAlerts()
  } catch (error) {
    toast.error('处理失败')
  }
}

const getAlertLevelVariant = (level: string) => {
  const map: Record<string, any> = {
    LOW: 'secondary',
    MEDIUM: 'warning',
    HIGH: 'destructive',
    CRITICAL: 'destructive',
  }
  return map[level] || 'secondary'
}

const getAlertStatusVariant = (status: string) => {
  const map: Record<string, any> = {
    PENDING: 'warning',
    PROCESSING: 'default',
    RESOLVED: 'success',
    IGNORED: 'secondary',
  }
  return map[status] || 'secondary'
}

window.addEventListener('resize', () => {
  trendChart?.resize()
  alertChart?.resize()
})

onMounted(() => {
  loadOverview()
  loadCharts()
  loadRecentAlerts()
})
</script>
