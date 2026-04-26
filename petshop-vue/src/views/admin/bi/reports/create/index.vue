<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Save,
  Document,
  ChartLine,
  Setting,
  Filter,
  Table,
  Picture,
  Download,
  ArrowLeft,
  Plus,
  Delete,
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import type { Report, ReportTemplate, ReportSection, ChartConfig } from '@/api/bi/reports'
import {
  createReport,
  updateReport,
  getReportDetail,
  getReportTemplates,
  saveReportAsTemplate,
} from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'

const route = useRoute()
const router = useRouter()
const reportsStore = useBiReportsStore()

const isEdit = computed(() => !!route.query.id)
const reportId = computed(() => Number(route.query.id) || 0)

const loading = ref(false)
const saving = ref(false)
const activeStep = ref(0)

const form = reactive<Partial<Report>>({
  name: '',
  type: 'custom',
  category: 'comprehensive',
  description: '',
  status: 'draft',
  config: {
    metrics: [],
    dimensions: [],
    filters: [],
    charts: [],
    tables: [],
  },
})

const metricOptions = [
  { label: '总收入', value: 'total_revenue' },
  { label: '订单数', value: 'order_count' },
  { label: '用户数', value: 'user_count' },
  { label: '商家数', value: 'merchant_count' },
  { label: '商品销量', value: 'product_sales' },
  { label: '服务次数', value: 'service_count' },
  { label: '平均客单价', value: 'avg_order_value' },
  { label: '转化率', value: 'conversion_rate' },
  { label: '复购率', value: 'repurchase_rate' },
  { label: '满意度', value: 'satisfaction_rate' },
]

const dimensionOptions = [
  { label: '时间', value: 'time' },
  { label: '日期', value: 'date' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年', value: 'year' },
  { label: '商品类别', value: 'product_category' },
  { label: '服务类别', value: 'service_category' },
  { label: '用户类型', value: 'user_type' },
  { label: '商家类型', value: 'merchant_type' },
  { label: '地区', value: 'region' },
  { label: '渠道', value: 'channel' },
]

const chartTypeOptions = [
  { label: '折线图', value: 'line', icon: '📈' },
  { label: '柱状图', value: 'bar', icon: '📊' },
  { label: '饼图', value: 'pie', icon: '🥧' },
  { label: '面积图', value: 'area', icon: '📉' },
  { label: '散点图', value: 'scatter', icon: '⚬' },
  { label: '雷达图', value: 'radar', icon: '🕸️' },
  { label: '漏斗图', value: 'funnel', icon: '🌪️' },
  { label: '热力图', value: 'heatmap', icon: '🔥' },
]

const filterOperators = [
  { label: '等于', value: '=' },
  { label: '不等于', value: '!=' },
  { label: '大于', value: '>' },
  { label: '小于', value: '<' },
  { label: '大于等于', value: '>=' },
  { label: '小于等于', value: '<=' },
  { label: '包含', value: 'like' },
  { label: '不包含', value: 'not like' },
  { label: '在...之间', value: 'between' },
]

const templates = ref<ReportTemplate[]>([])
const selectedTemplate = ref('')
const chartContainerRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const steps = [
  { title: '基本信息', description: '设置报表名称和类别' },
  { title: '数据配置', description: '选择指标和维度' },
  { title: '筛选条件', description: '配置数据筛选条件' },
  { title: '图表配置', description: '选择图表类型和样式' },
  { title: '预览保存', description: '预览报表并保存' },
]

const addFilter = () => {
  if (!form.config?.filters) {
    form.config.filters = []
  }
  form.config.filters.push({
    field: '',
    operator: '=',
    value: '',
    enabled: true,
  })
}

const removeFilter = (index: number) => {
  form.config?.filters?.splice(index, 1)
}

const addChart = () => {
  if (!form.config?.charts) {
    form.config.charts = []
  }
  form.config.charts.push({
    id: `chart_${Date.now()}`,
    type: 'line',
    title: '新图表',
    metrics: [],
    dimensions: [],
    order: form.config.charts.length,
  })
}

const removeChart = (index: number) => {
  form.config?.charts?.splice(index, 1)
}

const initChart = () => {
  if (!chartContainerRef.value) return
  
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(chartContainerRef.value)
  
  const option: EChartsOption = {
    title: {
      text: form.config?.charts?.[0]?.title || '报表预览',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: form.config?.charts?.[0]?.metrics || [],
      top: 30,
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
    },
    series: (form.config?.charts?.[0]?.metrics || []).map((metric: string) => ({
      name: metric,
      type: form.config?.charts?.[0]?.type || 'line',
      data: Array(7).fill(0).map(() => Math.floor(Math.random() * 1000)),
      smooth: true,
    })),
  }
  
  chartInstance.setOption(option)
}

const handlePreview = async () => {
  activeStep.value = 4
  await nextTick()
  initChart()
}

const handleSave = async () => {
  if (!form.name) {
    ElMessage.warning('请填写报表名称')
    activeStep.value = 0
    return
  }

  saving.value = true
  try {
    if (isEdit.value && reportId.value) {
      await reportsStore.updateExistingReport(reportId.value, form)
      ElMessage.success('更新成功')
    } else {
      await reportsStore.createNewReport(form)
      ElMessage.success('创建成功')
    }
    router.push('/admin/bi/reports')
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const handleSaveAsTemplate = async () => {
  if (!form.name) {
    ElMessage.warning('请填写报表名称')
    return
  }
  
  try {
    await saveReportAsTemplate(reportId.value || 0, {
      name: form.name,
      type: form.type || 'custom',
      category: form.category || 'comprehensive',
      config: form.config,
    })
    ElMessage.success('保存为模板成功')
  } catch (error: any) {
    ElMessage.error(error.message || '保存模板失败')
  }
}

const handleTemplateChange = (templateId: string) => {
  const template = templates.value.find((t) => t.id === Number(templateId))
  if (template) {
    form.name = template.name
    form.category = template.category as any
    form.config = {
      metrics: [],
      dimensions: [],
      filters: [],
      charts: template.charts || [],
      tables: template.tables || [],
    }
  }
}

const loadReport = async () => {
  if (!isEdit.value || !reportId.value) return
  
  loading.value = true
  try {
    const detail = await reportsStore.fetchReportDetail(reportId.value)
    Object.assign(form, detail)
  } catch (error) {
    ElMessage.error('加载报表失败')
  } finally {
    loading.value = false
  }
}

const loadTemplates = async () => {
  try {
    await reportsStore.fetchReportTemplates()
    templates.value = reportsStore.reportTemplates
  } catch (error) {
    console.error('加载模板失败')
  }
}

const handleNext = () => {
  if (activeStep.value < steps.length - 1) {
    activeStep.value++
  }
}

const handlePrev = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

onMounted(async () => {
  await loadTemplates()
  await loadReport()
})
</script>

<template>
  <div class="report-create">
    <div class="page-header">
      <el-button @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <h2 class="page-title">{{ isEdit ? '编辑报表' : '创建自定义报表' }}</h2>
      <div class="header-actions">
        <el-button @click="handleSaveAsTemplate">
          <el-icon><Document /></el-icon>
          保存为模板
        </el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">
          <el-icon><Save /></el-icon>
          保存报表
        </el-button>
      </div>
    </div>

    <el-card shadow="hover">
      <el-steps :active="activeStep" finish-status="success" align-center>
        <el-step
          v-for="step in steps"
          :key="step.title"
          :title="step.title"
          :description="step.description"
        />
      </el-steps>

      <div class="step-content" v-loading="loading">
        <el-form :model="form" label-width="120px" style="margin-top: 24px">
          <div v-show="activeStep === 0">
            <el-form-item label="报表名称" required>
              <el-input v-model="form.name" placeholder="请输入报表名称" style="width: 400px" />
            </el-form-item>
            <el-form-item label="报表类别" required>
              <el-select v-model="form.category" placeholder="请选择报表类别" style="width: 400px">
                <el-option label="营收报表" value="revenue" />
                <el-option label="订单报表" value="order" />
                <el-option label="用户报表" value="user" />
                <el-option label="商家报表" value="merchant" />
                <el-option label="商品报表" value="product" />
                <el-option label="服务报表" value="service" />
                <el-option label="综合报表" value="comprehensive" />
              </el-select>
            </el-form-item>
            <el-form-item label="报表类型">
              <el-select v-model="form.type" placeholder="请选择报表类型" style="width: 400px">
                <el-option label="日报" value="daily" />
                <el-option label="周报" value="weekly" />
                <el-option label="月报" value="monthly" />
                <el-option label="季报" value="quarterly" />
                <el-option label="年报" value="yearly" />
                <el-option label="自定义" value="custom" />
              </el-select>
            </el-form-item>
            <el-form-item label="报表描述">
              <el-input
                v-model="form.description"
                type="textarea"
                :rows="4"
                placeholder="请输入报表描述"
                style="width: 600px"
              />
            </el-form-item>
            <el-form-item label="模板选择">
              <el-select
                v-model="selectedTemplate"
                placeholder="选择模板快速配置"
                clearable
                style="width: 400px"
                @change="handleTemplateChange"
              >
                <el-option
                  v-for="tpl in templates"
                  :key="tpl.id"
                  :label="tpl.name"
                  :value="tpl.id"
                />
              </el-select>
            </el-form-item>
          </div>

          <div v-show="activeStep === 1">
            <el-form-item label="选择指标" required>
              <el-select
                v-model="form.config?.metrics"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请选择指标"
                style="width: 600px"
              >
                <el-option
                  v-for="opt in metricOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
              <div class="form-tip">可多选，支持自定义输入</div>
            </el-form-item>
            <el-form-item label="选择维度">
              <el-select
                v-model="form.config?.dimensions"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请选择维度"
                style="width: 600px"
              >
                <el-option
                  v-for="opt in dimensionOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
              <div class="form-tip">用于数据分组和展示维度</div>
            </el-form-item>
          </div>

          <div v-show="activeStep === 2">
            <div class="filter-section">
              <div class="section-header">
                <span class="section-title">筛选条件</span>
                <el-button type="primary" size="small" @click="addFilter">
                  <el-icon><Plus /></el-icon>
                  添加条件
                </el-button>
              </div>
              <div v-for="(filter, index) in form.config?.filters" :key="index" class="filter-item">
                <el-select v-model="filter.field" placeholder="字段" style="width: 150px">
                  <el-option label="订单金额" value="order_amount" />
                  <el-option label="订单数量" value="order_count" />
                  <el-option label="用户数" value="user_count" />
                  <el-option label="时间" value="time" />
                </el-select>
                <el-select v-model="filter.operator" placeholder="操作符" style="width: 120px">
                  <el-option
                    v-for="op in filterOperators"
                    :key="op.value"
                    :label="op.label"
                    :value="op.value"
                  />
                </el-select>
                <el-input
                  v-model="filter.value"
                  placeholder="值"
                  style="width: 150px"
                />
                <el-switch v-model="filter.enabled" active-text="启用" />
                <el-button type="danger" size="small" @click="removeFilter(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
              <el-empty v-if="!form.config?.filters?.length" description="暂无筛选条件" />
            </div>
          </div>

          <div v-show="activeStep === 3">
            <div class="chart-section">
              <div class="section-header">
                <span class="section-title">图表配置</span>
                <el-button type="primary" size="small" @click="addChart">
                  <el-icon><Plus /></el-icon>
                  添加图表
                </el-button>
              </div>
              <div v-for="(chart, index) in form.config?.charts" :key="chart.id" class="chart-item">
                <el-card shadow="hover">
                  <div class="chart-header">
                    <el-input
                      v-model="chart.title"
                      placeholder="图表标题"
                      style="width: 200px"
                    />
                    <el-select v-model="chart.type" placeholder="图表类型" style="width: 150px">
                      <el-option
                        v-for="opt in chartTypeOptions"
                        :key="opt.value"
                        :label="opt.label"
                        :value="opt.value"
                      />
                    </el-select>
                    <el-select
                      v-model="chart.metrics"
                      multiple
                      placeholder="选择指标"
                      style="width: 200px"
                    >
                      <el-option
                        v-for="opt in metricOptions"
                        :key="opt.value"
                        :label="opt.label"
                        :value="opt.value"
                      />
                    </el-select>
                    <el-button type="danger" size="small" @click="removeChart(index)">
                      <el-icon><Delete /></el-icon>
                      删除
                    </el-button>
                  </div>
                </el-card>
              </div>
            </div>
          </div>

          <div v-show="activeStep === 4">
            <el-form-item label="报表预览">
              <div ref="chartContainerRef" class="chart-preview"></div>
            </el-form-item>
            <el-form-item label="数据预览">
              <el-table :data="[]" border style="width: 100%">
                <el-table-column prop="date" label="日期" />
                <el-table-column prop="revenue" label="收入" />
                <el-table-column prop="orders" label="订单数" />
                <el-table-column prop="users" label="用户数" />
              </el-table>
              <div class="form-tip">实际数据将在生成报表时加载</div>
            </el-form-item>
          </div>
        </el-form>
      </div>

      <div class="step-actions">
        <el-button @click="handlePrev" :disabled="activeStep === 0">上一步</el-button>
        <el-button
          v-if="activeStep < steps.length - 1"
          type="primary"
          @click="handleNext"
        >
          下一步
        </el-button>
        <el-button
          v-else
          type="primary"
          @click="handlePreview"
        >
          预览并保存
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.report-create {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-title {
  flex: 1;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.step-content {
  min-height: 400px;
  padding: 20px 0;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.filter-section,
.chart-section {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.chart-item {
  margin-bottom: 16px;
}

.chart-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-preview {
  width: 100%;
  height: 400px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.step-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}
</style>
