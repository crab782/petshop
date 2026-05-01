<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  Plus,
  Trash2,
  ArrowLeft,
  Eye,
  Save,
  Settings,
} from 'lucide-vue-next'
import type { Report, ReportConfig } from '@/api/bi/reports'
import { createReport, updateReport, getReportDetail } from '@/api/bi/reports'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const route = useRoute()
const router = useRouter()

const reportId = computed(() => Number(route.query.id) || 0)
const isEdit = computed(() => !!reportId.value)

const loading = ref(false)
const saving = ref(false)
const previewVisible = ref(false)

const reportForm = reactive<Partial<Report>>({
  name: '',
  description: '',
  category: 'revenue',
  type: 'daily',
  status: 'draft',
  config: {
    dateRange: {
      type: 'relative',
      value: 30,
      unit: 'day'
    },
    metrics: [],
    dimensions: [],
    filters: [],
    charts: [],
    layout: 'grid'
  },
  schedule: {
    enabled: false,
    cron: '',
    recipients: []
  }
})

const categoryOptions = [
  { label: '营收报表', value: 'revenue' },
  { label: '订单报表', value: 'order' },
  { label: '用户报表', value: 'user' },
  { label: '商家报表', value: 'merchant' },
  { label: '商品报表', value: 'product' },
  { label: '服务报表', value: 'service' },
  { label: '综合报表', value: 'comprehensive' },
]

const typeOptions = [
  { label: '日报', value: 'daily' },
  { label: '周报', value: 'weekly' },
  { label: '月报', value: 'monthly' },
  { label: '季报', value: 'quarterly' },
  { label: '年报', value: 'yearly' },
  { label: '自定义', value: 'custom' },
]

const metricOptions = [
  { label: '营收金额', value: 'revenue_amount', category: 'revenue' },
  { label: '订单数量', value: 'order_count', category: 'order' },
  { label: '用户数量', value: 'user_count', category: 'user' },
  { label: '商家数量', value: 'merchant_count', category: 'merchant' },
  { label: '商品销量', value: 'product_sales', category: 'product' },
  { label: '服务预约', value: 'service_booking', category: 'service' },
  { label: '转化率', value: 'conversion_rate', category: 'conversion' },
  { label: '客单价', value: 'avg_order_value', category: 'revenue' },
]

const dimensionOptions = [
  { label: '日期', value: 'date' },
  { label: '小时', value: 'hour' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
  { label: '商品', value: 'product' },
  { label: '服务', value: 'service' },
  { label: '商家', value: 'merchant' },
  { label: '用户', value: 'user' },
  { label: '地区', value: 'region' },
  { label: '渠道', value: 'channel' },
]

const chartTypeOptions = [
  { label: '折线图', value: 'line' },
  { label: '柱状图', value: 'bar' },
  { label: '饼图', value: 'pie' },
  { label: '面积图', value: 'area' },
  { label: '散点图', value: 'scatter' },
  { label: '雷达图', value: 'radar' },
]

const activeStep = ref(0)

const steps = [
  { title: '基本信息', description: '设置报表名称和类型' },
  { title: '数据配置', description: '选择指标和维度' },
  { title: '图表配置', description: '配置图表类型和样式' },
  { title: '定时设置', description: '设置报表生成计划' },
]

const loadReport = async () => {
  if (!reportId.value) return
  
  loading.value = true
  try {
    const data = await getReportDetail(reportId.value)
    Object.assign(reportForm, data)
  } catch (error) {
    toast.error('加载报表失败')
  } finally {
    loading.value = false
  }
}

const handleAddMetric = () => {
  if (!reportForm.config) return
  if (!reportForm.config.metrics) {
    reportForm.config.metrics = []
  }
  reportForm.config.metrics.push({
    id: Date.now(),
    field: '',
    aggregation: 'sum',
    alias: ''
  })
}

const handleRemoveMetric = (index: number) => {
  reportForm.config?.metrics?.splice(index, 1)
}

const handleAddDimension = () => {
  if (!reportForm.config) return
  if (!reportForm.config.dimensions) {
    reportForm.config.dimensions = []
  }
  reportForm.config.dimensions.push({
    id: Date.now(),
    field: '',
    alias: ''
  })
}

const handleRemoveDimension = (index: number) => {
  reportForm.config?.dimensions?.splice(index, 1)
}

const handleAddChart = () => {
  if (!reportForm.config) return
  if (!reportForm.config.charts) {
    reportForm.config.charts = []
  }
  reportForm.config.charts.push({
    id: Date.now(),
    title: '',
    type: 'line',
    metrics: [],
    dimensions: [],
    options: {}
  })
}

const handleRemoveChart = (index: number) => {
  reportForm.config?.charts?.splice(index, 1)
}

const handlePrevStep = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const handleNextStep = () => {
  if (activeStep.value < steps.length - 1) {
    activeStep.value++
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const handleSave = async () => {
  saving.value = true
  try {
    if (isEdit.value) {
      await updateReport(reportId.value, reportForm)
      toast.success('更新报表成功')
    } else {
      await createReport(reportForm)
      toast.success('创建报表成功')
    }
    router.push('/admin/bi/reports')
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  if (isEdit.value) {
    loadReport()
  }
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="outline" @click="handleCancel">
        <ArrowLeft class="w-4 h-4 mr-2" />
        返回
      </Button>
      <h2 class="text-2xl font-bold text-gray-900 flex-1">{{ isEdit ? '编辑报表' : '创建报表' }}</h2>
      <div class="flex gap-3">
        <Button variant="outline" @click="handlePreview">
          <Eye class="w-4 h-4 mr-2" />
          预览
        </Button>
        <Button @click="handleSave" :disabled="saving">
          <Save class="w-4 h-4 mr-2" />
          保存
        </Button>
      </div>
    </div>

    <div class="flex gap-6">
      <div class="w-64 shrink-0">
        <Card>
          <CardContent class="pt-6">
            <div class="space-y-4">
              <div
                v-for="(step, index) in steps"
                :key="index"
                class="flex items-start gap-3 cursor-pointer"
                :class="{ 'opacity-50': index > activeStep }"
                @click="activeStep = index"
              >
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0"
                  :class="index < activeStep ? 'bg-green-500 text-white' : index === activeStep ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'"
                >
                  {{ index < activeStep ? '✓' : index + 1 }}
                </div>
                <div>
                  <div class="font-medium text-sm">{{ step.title }}</div>
                  <div class="text-xs text-gray-500">{{ step.description }}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="flex-1">
        <Card v-show="activeStep === 0">
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="name">报表名称 <span class="text-red-500">*</span></Label>
                  <Input id="name" v-model="reportForm.name" placeholder="请输入报表名称" />
                </div>
                <div class="space-y-2">
                  <Label for="category">报表类别 <span class="text-red-500">*</span></Label>
                  <Select v-model="reportForm.category">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择报表类别" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="type">报表类型 <span class="text-red-500">*</span></Label>
                  <Select v-model="reportForm.type">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择报表类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="space-y-2">
                  <Label for="status">状态</Label>
                  <Select v-model="reportForm.status">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择状态" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">草稿</SelectItem>
                      <SelectItem value="published">已发布</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div class="space-y-2">
                <Label for="description">报表描述</Label>
                <textarea
                  id="description"
                  v-model="reportForm.description"
                  rows="3"
                  placeholder="请输入报表描述"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card v-show="activeStep === 1">
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>数据配置</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div class="space-y-6">
              <div>
                <div class="flex justify-between items-center mb-4">
                  <h4 class="font-medium">指标配置</h4>
                  <Button variant="outline" size="sm" @click="handleAddMetric">
                    <Plus class="w-4 h-4 mr-2" />
                    添加指标
                  </Button>
                </div>
                <div v-for="(metric, index) in reportForm.config?.metrics" :key="metric.id" class="bg-gray-50 rounded-lg p-4 mb-4">
                  <div class="flex justify-between items-center mb-4">
                    <span class="font-medium">指标 {{ index + 1 }}</span>
                    <Button variant="ghost" size="sm" class="text-red-600" @click="handleRemoveMetric(index)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                    <div class="space-y-2">
                      <Label>指标字段</Label>
                      <Select v-model="metric.field">
                        <SelectTrigger>
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="opt in metricOptions" :key="opt.value" :value="opt.value">
                            {{ opt.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div class="space-y-2">
                      <Label>聚合方式</Label>
                      <Select v-model="metric.aggregation">
                        <SelectTrigger>
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sum">求和</SelectItem>
                          <SelectItem value="avg">平均值</SelectItem>
                          <SelectItem value="max">最大值</SelectItem>
                          <SelectItem value="min">最小值</SelectItem>
                          <SelectItem value="count">计数</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div class="space-y-2">
                      <Label>别名</Label>
                      <Input v-model="metric.alias" placeholder="显示名称" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div class="flex justify-between items-center mb-4">
                  <h4 class="font-medium">维度配置</h4>
                  <Button variant="outline" size="sm" @click="handleAddDimension">
                    <Plus class="w-4 h-4 mr-2" />
                    添加维度
                  </Button>
                </div>
                <div v-for="(dimension, index) in reportForm.config?.dimensions" :key="dimension.id" class="bg-gray-50 rounded-lg p-4 mb-4">
                  <div class="flex justify-between items-center mb-4">
                    <span class="font-medium">维度 {{ index + 1 }}</span>
                    <Button variant="ghost" size="sm" class="text-red-600" @click="handleRemoveDimension(index)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                      <Label>维度字段</Label>
                      <Select v-model="dimension.field">
                        <SelectTrigger>
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="opt in dimensionOptions" :key="opt.value" :value="opt.value">
                            {{ opt.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div class="space-y-2">
                      <Label>别名</Label>
                      <Input v-model="dimension.alias" placeholder="显示名称" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card v-show="activeStep === 2">
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>图表配置</CardTitle>
              <Button variant="outline" size="sm" @click="handleAddChart">
                <Plus class="w-4 h-4 mr-2" />
                添加图表
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div v-for="(chart, index) in reportForm.config?.charts" :key="chart.id" class="bg-gray-50 rounded-lg p-4 mb-4">
              <div class="flex justify-between items-center mb-4">
                <span class="font-medium">图表 {{ index + 1 }}</span>
                <Button variant="ghost" size="sm" class="text-red-600" @click="handleRemoveChart(index)">
                  <Trash2 class="w-4 h-4 mr-1" />
                  删除
                </Button>
              </div>
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div class="space-y-2">
                  <Label>图表标题</Label>
                  <Input v-model="chart.title" placeholder="请输入图表标题" />
                </div>
                <div class="space-y-2">
                  <Label>图表类型</Label>
                  <Select v-model="chart.type">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="opt in chartTypeOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card v-show="activeStep === 3">
          <CardHeader>
            <CardTitle>定时设置</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div class="flex items-center space-x-2">
                <Checkbox id="schedule-enabled" v-model:checked="reportForm.schedule!.enabled" />
                <Label for="schedule-enabled" class="cursor-pointer">启用定时生成</Label>
              </div>
              
              <div v-if="reportForm.schedule?.enabled" class="space-y-4">
                <div class="space-y-2">
                  <Label for="cron">生成时间 (Cron 表达式)</Label>
                  <Input id="cron" v-model="reportForm.schedule.cron" placeholder="0 9 * * * (每天 9 点)" />
                  <div class="text-xs text-gray-500">
                    常用表达式：<br />
                    每天 9 点：0 9 * * *<br />
                    每周一 9 点：0 9 * * 1<br />
                    每月 1 日 9 点：0 9 1 * *
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div class="flex justify-between mt-6">
          <Button variant="outline" @click="handlePrevStep" :disabled="activeStep === 0">
            上一步
          </Button>
          <Button @click="handleNextStep" :disabled="activeStep === steps.length - 1">
            下一步
          </Button>
        </div>
      </div>
    </div>

    <Dialog v-model:open="previewVisible">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>报表预览</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-sm text-gray-500">报表名称</label>
              <div class="text-sm font-medium">{{ reportForm.name || '-' }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">报表类别</label>
              <div class="text-sm font-medium">{{ categoryOptions.find(o => o.value === reportForm.category)?.label || '-' }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">报表类型</label>
              <div class="text-sm font-medium">{{ typeOptions.find(o => o.value === reportForm.type)?.label || '-' }}</div>
            </div>
            <div class="space-y-1">
              <label class="text-sm text-gray-500">状态</label>
              <div>
                <Badge :variant="reportForm.status === 'published' ? 'default' : 'secondary'">
                  {{ reportForm.status === 'published' ? '已发布' : '草稿' }}
                </Badge>
              </div>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">报表描述</label>
            <div class="text-sm font-medium">{{ reportForm.description || '-' }}</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">指标数量</label>
            <div class="text-sm font-medium">{{ reportForm.config?.metrics?.length || 0 }} 个</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">维度数量</label>
            <div class="text-sm font-medium">{{ reportForm.config?.dimensions?.length || 0 }} 个</div>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-gray-500">图表数量</label>
            <div class="text-sm font-medium">{{ reportForm.config?.charts?.length || 0 }} 个</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
