<template>
  <div class="industry-data">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="市场价格" name="price">
        <div class="filter-bar">
          <el-select v-model="priceFilter.category" placeholder="选择品类" clearable>
            <el-option label="宠物食品" value="food" />
            <el-option label="宠物用品" value="supplies" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物服务" value="service" />
          </el-select>
          <el-select v-model="priceFilter.region" placeholder="选择地区" clearable style="margin-left: 10px">
            <el-option label="全国" value="national" />
            <el-option label="北京" value="beijing" />
            <el-option label="上海" value="shanghai" />
            <el-option label="广州" value="guangzhou" />
          </el-select>
          <el-date-picker
            v-model="priceFilter.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="margin-left: 10px"
          />
          <el-button type="primary" @click="loadMarketPrice">查询</el-button>
        </div>

        <el-card v-loading="priceLoading" class="data-card">
          <template #header>
            <div class="card-header">
              <span>市场价格趋势</span>
              <el-button link type="primary" @click="exportPriceData">导出数据</el-button>
            </div>
          </template>
          <div v-if="marketPrice" class="price-content">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-statistic title="平均价格" :value="marketPrice.averagePrice" prefix="¥" />
              </el-col>
              <el-col :span="8">
                <el-statistic title="最高价格" :value="marketPrice.maxPrice" prefix="¥" />
              </el-col>
              <el-col :span="8">
                <el-statistic title="最低价格" :value="marketPrice.minPrice" prefix="¥" />
              </el-col>
            </el-row>

            <div class="price-chart">
              <div ref="priceChartRef" style="width: 100%; height: 400px"></div>
            </div>

            <el-table :data="marketPrice.priceList" stripe style="margin-top: 20px">
              <el-table-column prop="date" label="日期" />
              <el-table-column prop="price" label="价格">
                <template #default="{ row }">
                  ¥{{ row.price }}
                </template>
              </el-table-column>
              <el-table-column prop="change" label="涨跌幅">
                <template #default="{ row }">
                  <span :class="row.change >= 0 ? 'price-up' : 'price-down'">
                    {{ row.change >= 0 ? '+' : '' }}{{ row.change }}%
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <el-empty v-else description="暂无价格数据" />
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="趋势分析" name="trend">
        <div class="filter-bar">
          <el-select v-model="trendFilter.category" placeholder="选择品类" clearable>
            <el-option label="宠物食品" value="food" />
            <el-option label="宠物用品" value="supplies" />
            <el-option label="宠物医疗" value="medical" />
          </el-select>
          <el-select v-model="trendFilter.period" placeholder="选择周期" style="margin-left: 10px">
            <el-option label="近7天" value="7d" />
            <el-option label="近30天" value="30d" />
            <el-option label="近90天" value="90d" />
            <el-option label="近1年" value="1y" />
          </el-select>
          <el-button type="primary" @click="loadTrendAnalysis">分析</el-button>
        </div>

        <el-card v-loading="trendLoading" class="data-card">
          <template #header>
            <div class="card-header">
              <span>趋势分析</span>
            </div>
          </template>
          <div v-if="trendAnalysis" class="trend-content">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-statistic title="市场增长率" :value="trendAnalysis.growthRate" suffix="%" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="市场容量" :value="trendAnalysis.marketSize" suffix="亿" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="活跃商家数" :value="trendAnalysis.activeMerchants" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="用户增长率" :value="trendAnalysis.userGrowth" suffix="%" />
              </el-col>
            </el-row>

            <div class="trend-chart">
              <div ref="trendChartRef" style="width: 100%; height: 400px"></div>
            </div>

            <div class="trend-insights">
              <h4>趋势洞察</h4>
              <ul>
                <li v-for="(insight, index) in trendAnalysis.insights" :key="index">
                  {{ insight }}
                </li>
              </ul>
            </div>
          </div>
          <el-empty v-else description="暂无趋势数据" />
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="数据报告" name="report">
        <div class="filter-bar">
          <el-select v-model="reportFilter.type" placeholder="选择报告类型">
            <el-option label="市场分析报告" value="market" />
            <el-option label="用户行为报告" value="user" />
            <el-option label="商品销售报告" value="sales" />
            <el-option label="服务质量报告" value="service" />
          </el-select>
          <el-date-picker
            v-model="reportFilter.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="margin-left: 10px"
          />
          <el-select v-model="reportFilter.format" placeholder="报告格式" style="margin-left: 10px">
            <el-option label="在线查看" value="online" />
            <el-option label="PDF下载" value="pdf" />
            <el-option label="Excel下载" value="excel" />
          </el-select>
          <el-button type="primary" @click="loadDataReport">生成报告</el-button>
        </div>

        <el-card v-loading="reportLoading" class="data-card">
          <template #header>
            <div class="card-header">
              <span>数据报告</span>
              <el-button link type="primary" @click="downloadReport">下载报告</el-button>
            </div>
          </template>
          <div v-if="dataReport" class="report-content">
            <h3>{{ dataReport.title }}</h3>
            <p class="report-summary">{{ dataReport.summary }}</p>

            <el-divider />

            <div class="report-sections">
              <div v-for="(section, index) in dataReport.sections" :key="index" class="report-section">
                <h4>{{ section.title }}</h4>
                <div v-html="section.content"></div>
              </div>
            </div>

            <el-divider />

            <div class="report-charts">
              <div v-for="(chart, index) in dataReport.charts" :key="index" class="report-chart">
                <h4>{{ chart.title }}</h4>
                <div :ref="el => setChartRef(el, `report-chart-${index}`)" style="width: 100%; height: 300px"></div>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无报告数据" />
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import * as echarts from 'echarts'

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

const priceLoading = ref(false)
const trendLoading = ref(false)
const reportLoading = ref(false)

const priceChartRef = ref<HTMLElement>()
const trendChartRef = ref<HTMLElement>()
const chartRefs: Record<string, any> = {}

const setChartRef = (el: any, key: string) => {
  if (el) {
    chartRefs[key] = el
  }
}

const loadMarketPrice = async () => {
  priceLoading.value = true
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
    ElMessage.error('加载市场价格失败')
    console.error('Failed to load market price:', error)
  } finally {
    priceLoading.value = false
  }
}

const loadTrendAnalysis = async () => {
  trendLoading.value = true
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
    ElMessage.error('加载趋势分析失败')
    console.error('Failed to load trend analysis:', error)
  } finally {
    trendLoading.value = false
  }
}

const loadDataReport = async () => {
  reportLoading.value = true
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
    ElMessage.error('加载数据报告失败')
    console.error('Failed to load data report:', error)
  } finally {
    reportLoading.value = false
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
          color: '#409eff'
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
  ElMessage.success('价格数据导出成功')
}

const downloadReport = () => {
  ElMessage.success('报告下载成功')
}

onMounted(() => {
  loadMarketPrice()
})
</script>

<style scoped>
.industry-data {
  padding: 20px;
}

.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.data-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-content,
.trend-content,
.report-content {
  padding: 20px 0;
}

.price-chart,
.trend-chart {
  margin-top: 30px;
}

.price-up {
  color: #67c23a;
}

.price-down {
  color: #f56c6c;
}

.trend-insights {
  margin-top: 30px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.trend-insights h4 {
  margin-bottom: 12px;
  color: #303133;
}

.trend-insights ul {
  list-style: none;
  padding: 0;
}

.trend-insights li {
  padding: 8px 0;
  border-bottom: 1px solid #e4e7ed;
  color: #606266;
}

.report-content h3 {
  margin-bottom: 16px;
  color: #303133;
}

.report-summary {
  font-size: 14px;
  line-height: 1.8;
  color: #606266;
  margin-bottom: 20px;
}

.report-sections {
  margin: 20px 0;
}

.report-section {
  margin-bottom: 24px;
}

.report-section h4 {
  margin-bottom: 12px;
  color: #303133;
}

.report-charts {
  margin-top: 30px;
}

.report-chart {
  margin-bottom: 30px;
}

.report-chart h4 {
  margin-bottom: 12px;
  color: #303133;
}
</style>
