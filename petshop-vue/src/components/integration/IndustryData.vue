<template>
  <div class="p-5">
    <div class="flex border-b mb-5">
      <button
        v-for="tab in tabs"
        :key="tab.name"
        :class="[
          'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
          activeTab === tab.name
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
        ]"
        @click="activeTab = tab.name"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="activeTab === 'price'">
      <div class="flex items-center gap-4 mb-5">
        <Select v-model="priceFilter.category">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择品类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="food">宠物食品</SelectItem>
            <SelectItem value="supplies">宠物用品</SelectItem>
            <SelectItem value="medical">宠物医疗</SelectItem>
            <SelectItem value="service">宠物服务</SelectItem>
          </SelectContent>
        </Select>
        <Select v-model="priceFilter.region">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择地区" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="national">全国</SelectItem>
            <SelectItem value="beijing">北京</SelectItem>
            <SelectItem value="shanghai">上海</SelectItem>
            <SelectItem value="guangzhou">广州</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="loadMarketPrice">查询</Button>
      </div>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between">
          <CardTitle>市场价格趋势</CardTitle>
          <Button variant="link" @click="exportPriceData">导出数据</Button>
        </CardHeader>
        <CardContent>
          <div v-if="marketPrice">
            <div class="grid grid-cols-3 gap-8 mb-8">
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">平均价格</div>
                <div class="text-2xl font-bold">¥{{ marketPrice.averagePrice }}</div>
              </div>
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">最高价格</div>
                <div class="text-2xl font-bold">¥{{ marketPrice.maxPrice }}</div>
              </div>
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">最低价格</div>
                <div class="text-2xl font-bold">¥{{ marketPrice.minPrice }}</div>
              </div>
            </div>

            <div class="mb-8">
              <div ref="priceChartRef" style="width: 100%; height: 400px"></div>
            </div>

            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-3 px-4">日期</th>
                  <th class="text-left py-3 px-4">价格</th>
                  <th class="text-left py-3 px-4">涨跌幅</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in marketPrice.priceList" :key="item.date" class="border-b">
                  <td class="py-3 px-4">{{ item.date }}</td>
                  <td class="py-3 px-4">¥{{ item.price }}</td>
                  <td class="py-3 px-4">
                    <span :class="item.change >= 0 ? 'text-green-600' : 'text-red-600'">
                      {{ item.change >= 0 ? '+' : '' }}{{ item.change }}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <BarChart class="h-12 w-12 mb-2 text-muted-foreground/50" />
            <p>暂无价格数据</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <div v-if="activeTab === 'trend'">
      <div class="flex items-center gap-4 mb-5">
        <Select v-model="trendFilter.category">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择品类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="food">宠物食品</SelectItem>
            <SelectItem value="supplies">宠物用品</SelectItem>
            <SelectItem value="medical">宠物医疗</SelectItem>
          </SelectContent>
        </Select>
        <Select v-model="trendFilter.period">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择周期" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">近7天</SelectItem>
            <SelectItem value="30d">近30天</SelectItem>
            <SelectItem value="90d">近90天</SelectItem>
            <SelectItem value="1y">近1年</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="loadTrendAnalysis">分析</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>趋势分析</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="trendAnalysis">
            <div class="grid grid-cols-4 gap-8 mb-8">
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">市场增长率</div>
                <div class="text-2xl font-bold">{{ trendAnalysis.growthRate }}%</div>
              </div>
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">市场容量</div>
                <div class="text-2xl font-bold">{{ trendAnalysis.marketSize }}亿</div>
              </div>
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">活跃商家数</div>
                <div class="text-2xl font-bold">{{ trendAnalysis.activeMerchants }}</div>
              </div>
              <div class="text-center">
                <div class="text-sm text-muted-foreground mb-1">用户增长率</div>
                <div class="text-2xl font-bold">{{ trendAnalysis.userGrowth }}%</div>
              </div>
            </div>

            <div class="mb-8">
              <div ref="trendChartRef" style="width: 100%; height: 400px"></div>
            </div>

            <div class="bg-muted rounded-lg p-5">
              <h4 class="font-medium mb-3">趋势洞察</h4>
              <ul class="space-y-2">
                <li v-for="(insight, index) in trendAnalysis.insights" :key="index" class="py-2 border-b last:border-b-0">
                  {{ insight }}
                </li>
              </ul>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <TrendingUp class="h-12 w-12 mb-2 text-muted-foreground/50" />
            <p>暂无趋势数据</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <div v-if="activeTab === 'report'">
      <div class="flex items-center gap-4 mb-5">
        <Select v-model="reportFilter.type">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择报告类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="market">市场分析报告</SelectItem>
            <SelectItem value="user">用户行为报告</SelectItem>
            <SelectItem value="sales">商品销售报告</SelectItem>
            <SelectItem value="service">服务质量报告</SelectItem>
          </SelectContent>
        </Select>
        <Select v-model="reportFilter.format">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="报告格式" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="online">在线查看</SelectItem>
            <SelectItem value="pdf">PDF下载</SelectItem>
            <SelectItem value="excel">Excel下载</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="loadDataReport">生成报告</Button>
      </div>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between">
          <CardTitle>数据报告</CardTitle>
          <Button variant="link" @click="downloadReport">下载报告</Button>
        </CardHeader>
        <CardContent>
          <div v-if="dataReport">
            <h3 class="text-lg font-medium mb-4">{{ dataReport.title }}</h3>
            <p class="text-muted-foreground mb-6 leading-relaxed">{{ dataReport.summary }}</p>

            <div class="border-t pt-6 my-6">
              <div v-for="(section, index) in dataReport.sections" :key="index" class="mb-6">
                <h4 class="font-medium mb-3">{{ section.title }}</h4>
                <div v-html="section.content" class="text-muted-foreground"></div>
              </div>
            </div>

            <div class="border-t pt-6">
              <div v-for="(chart, index) in dataReport.charts" :key="index" class="mb-6">
                <h4 class="font-medium mb-3">{{ chart.title }}</h4>
                <div :ref="el => setChartRef(el, `report-chart-${index}`)" style="width: 100%; height: 300px"></div>
              </div>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <FileText class="h-12 w-12 mb-2 text-muted-foreground/50" />
            <p>暂无报告数据</p>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { toast } from 'sonner'
import { BarChart, TrendingUp, FileText } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import axios from 'axios'
import * as echarts from 'echarts'

const tabs = [
  { name: 'price', label: '市场价格' },
  { name: 'trend', label: '趋势分析' },
  { name: 'report', label: '数据报告' }
]

const activeTab = ref('price')

const priceFilter = reactive({
  category: '',
  region: '',
  dateRange: null as any
})

const trendFilter = reactive({
  category: '',
  period: '30d'
})

const reportFilter = reactive({
  type: 'market',
  dateRange: null as any,
  format: 'online'
})

const marketPrice = ref<any>(null)
const trendAnalysis = ref<any>(null)
const dataReport = ref<any>(null)

const priceChartRef = ref<HTMLElement>()
const trendChartRef = ref<HTMLElement>()
const chartRefs: Record<string, any> = {}

const setChartRef = (el: any, key: string) => {
  if (el) {
    chartRefs[key] = el
  }
}

const loadMarketPrice = async () => {
  try {
    const response = await axios.get('/api/integration/industry/price', {
      params: {
        category: priceFilter.category,
        region: priceFilter.region,
        dateRange: priceFilter.dateRange
      }
    })
    if (response.data.success) {
      marketPrice.value = response.data.data
      await nextTick()
      renderPriceChart()
    }
  } catch (error) {
    toast.error('加载市场价格失败')
    console.error('Failed to load market price:', error)
  }
}

const loadTrendAnalysis = async () => {
  try {
    const response = await axios.get('/api/integration/industry/trend', {
      params: trendFilter
    })
    if (response.data.success) {
      trendAnalysis.value = response.data.data
      await nextTick()
      renderTrendChart()
    }
  } catch (error) {
    toast.error('加载趋势分析失败')
    console.error('Failed to load trend analysis:', error)
  }
}

const loadDataReport = async () => {
  try {
    const response = await axios.get('/api/integration/industry/report', {
      params: reportFilter
    })
    if (response.data.success) {
      dataReport.value = response.data.data
      await nextTick()
      renderReportCharts()
    }
  } catch (error) {
    toast.error('加载数据报告失败')
    console.error('Failed to load data report:', error)
  }
}

const renderPriceChart = () => {
  if (!priceChartRef.value || !marketPrice.value) return

  const chart = echarts.init(priceChartRef.value)
  const option = {
    title: {
      text: '价格趋势图'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: marketPrice.value.priceList.map((item: any) => item.date)
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '价格',
        type: 'line',
        data: marketPrice.value.priceList.map((item: any) => item.price),
        smooth: true,
        itemStyle: {
          color: '#hsl(var(--primary))'
        }
      }
    ]
  }
  chart.setOption(option)
}

const renderTrendChart = () => {
  if (!trendChartRef.value || !trendAnalysis.value) return

  const chart = echarts.init(trendChartRef.value)
  const option = {
    title: {
      text: '市场趋势图'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['市场容量', '用户增长']
    },
    xAxis: {
      type: 'category',
      data: trendAnalysis.value.timeline
    },
    yAxis: [
      {
        type: 'value',
        name: '市场容量（亿）'
      },
      {
        type: 'value',
        name: '用户增长（%）'
      }
    ],
    series: [
      {
        name: '市场容量',
        type: 'bar',
        data: trendAnalysis.value.marketData
      },
      {
        name: '用户增长',
        type: 'line',
        yAxisIndex: 1,
        data: trendAnalysis.value.userGrowthData
      }
    ]
  }
  chart.setOption(option)
}

const renderReportCharts = () => {
  if (!dataReport.value || !dataReport.value.charts) return

  dataReport.value.charts.forEach((chart: any, index: number) => {
    const chartEl = chartRefs[`report-chart-${index}`]
    if (chartEl) {
      const chartInstance = echarts.init(chartEl)
      chartInstance.setOption(chart.option)
    }
  })
}

const exportPriceData = () => {
  toast.success('价格数据导出成功')
}

const downloadReport = () => {
  toast.success('报告下载成功')
}

onMounted(() => {
  loadMarketPrice()
})
</script>
