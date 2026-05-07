﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, BarChart3, Download } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  getServiceSurveys, createSurvey, getSurveyStats, type ServiceSurvey, type ServiceSurveyListParams,
  type SurveyQuestion, type SurveyStats
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'

const router = useRouter()

const surveys = ref<ServiceSurvey[]>([])
const dialogVisible = ref(false)
const statsDialogVisible = ref(false)
const selectedSurvey = ref<ServiceSurvey | null>(null)
const surveyStats = ref<SurveyStats | null>(null)

const queryParams = ref<ServiceSurveyListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: undefined
})

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0
})

const surveyForm = ref<Partial<ServiceSurvey>>({
  title: '',
  description: '',
  type: 'service',
  questions: [],
  status: 'draft'
})

const questionForm = ref<Partial<SurveyQuestion>>({
  type: 'rating',
  content: '',
  required: true,
  sort: 0
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { text: '草稿', variant: 'outline' },
  active: { text: '进行中', variant: 'secondary' },
  ended: { text: '已结束', variant: 'default' }
}

const typeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  service: { text: '服务调查', variant: 'default' },
  product: { text: '商品调查', variant: 'secondary' },
  overall: { text: '总体调查', variant: 'outline' }
}

const { loading, error, execute } = useAsync(getServiceSurveys)

const fetchSurveys = async () => {
  const params: ServiceSurveyListParams = {
    page: pagination.value.page - 1,
    pageSize: pagination.value.pageSize,
    keyword: queryParams.value.keyword || undefined,
    type: queryParams.value.type,
    status: queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    surveys.value = result.data || []
    pagination.value.total = result.total || 0
  }

  if (error.value) {
    toast.error('获取调查列表失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchSurveys()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: undefined,
    status: undefined
  }
  pagination.value = { page: 1, pageSize: 10, total: 0 }
  fetchSurveys()
}

const handleView = (row: ServiceSurvey) => {
  router.push(`/merchant/crm/service/surveys/${row.id}`)
}

const handleStats = async (row: ServiceSurvey) => {
  try {
    const stats = await getSurveyStats(row.id)
    surveyStats.value = stats
    selectedSurvey.value = row
    statsDialogVisible.value = true
  } catch (error) {
    toast.error('获取统计信息失败')
  }
}

const handleCreate = () => {
  surveyForm.value = {
    title: '',
    description: '',
    type: 'service',
    questions: [],
    status: 'draft'
  }
  dialogVisible.value = true
}

const handleAddQuestion = () => {
  if (!surveyForm.value.questions) {
    surveyForm.value.questions = []
  }
  surveyForm.value.questions.push({
    id: Date.now(),
    type: 'rating',
    content: '',
    required: true,
    sort: surveyForm.value.questions.length
  })
}

const handleRemoveQuestion = (index: number) => {
  surveyForm.value.questions?.splice(index, 1)
}

const handleSubmit = async () => {
  if (!surveyForm.value.title) {
    toast.warning('请输入调查标题')
    return
  }

  if (!surveyForm.value.questions?.length) {
    toast.warning('请至少添加一个问题')
    return
  }

  try {
    await createSurvey(surveyForm.value as ServiceSurvey)
    toast.success('创建成功')
    dialogVisible.value = false
    fetchSurveys()
  } catch (error) {
    toast.error('创建失败')
  }
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const getStarsDisplay = (rating: number) => {
  return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))
}

onMounted(() => {
  fetchSurveys()
})
</script>

<template>
  <div class="service-surveys-page max-w-7xl mx-auto space-y-4">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-semibold">满意度调查</h2>
          <Button @click="handleCreate" class="flex items-center gap-2">
            <Plus class="w-4 h-4" />
            创建调查
          </Button>
        </div>
      </CardHeader>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-center gap-4">
          <div class="space-y-1">
            <label class="text-sm font-medium">关键字</label>
            <input
              v-model="queryParams.keyword"
              class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-48"
              placeholder="调查名称"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">调查类型</label>
            <Select v-model="queryParams.type">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="service">服务调查</SelectItem>
                <SelectItem value="product">商品调查</SelectItem>
                <SelectItem value="overall">总体调查</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-24">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="ended">已结束</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2 self-end">
            <Button @click="handleSearch" class="flex items-center gap-2">
              <Search class="w-4 h-4" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset" class="flex items-center gap-2">
              <RefreshCw class="w-4 h-4" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <div v-else-if="surveys.length === 0" class="text-center text-muted-foreground py-8">暂无数据</div>
        <div v-else>
          <div class="rounded-md border overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="p-3 text-left font-medium w-20">调查 ID</th>
                  <th class="p-3 text-left font-medium">调查名称</th>
                  <th class="p-3 text-left font-medium w-24">类型</th>
                  <th class="p-3 text-left font-medium w-24">状态</th>
                  <th class="p-3 text-left font-medium w-20">回收数</th>
                  <th class="p-3 text-left font-medium w-24">平均评分</th>
                  <th class="p-3 text-left font-medium w-40">开始时间</th>
                  <th class="p-3 text-left font-medium w-40">结束时间</th>
                  <th class="p-3 text-right font-medium w-48">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in surveys" :key="row.id" class="border-b hover:bg-muted/30">
                  <td class="p-3">{{ row.id }}</td>
                  <td class="p-3 font-medium truncate max-w-[200px]" :title="row.title">{{ row.title }}</td>
                  <td class="p-3"><Badge :variant="typeMap[row.type]?.variant" class="text-xs">{{ typeMap[row.type]?.text }}</Badge></td>
                  <td class="p-3"><Badge :variant="statusMap[row.status]?.variant" class="text-xs">{{ statusMap[row.status]?.text }}</Badge></td>
                  <td class="p-3">{{ row.responseCount }}</td>
                  <td class="p-3">{{ row.avgSatisfaction ? row.avgSatisfaction.toFixed(1) + '分' : '-' }}</td>
                  <td class="p-3 text-muted-foreground">{{ row.startTime }}</td>
                  <td class="p-3 text-muted-foreground">{{ row.endTime }}</td>
                  <td class="p-3 text-right">
                    <div class="flex justify-end gap-2">
                      <Button size="sm" variant="outline" @click="handleView(row)">详情</Button>
                      <Button size="sm" variant="outline" @click="handleStats(row)" class="flex items-center gap-1">
                        <BarChart3 class="w-3 h-3" />
                        统计
                      </Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div class="flex justify-between items-center mt-4">
            <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
            <div class="flex gap-2">
              <select v-model="pagination.pageSize" @change="fetchSurveys" class="rounded-md border px-2 py-1 text-sm">
                <option :value="10">10条/页</option>
                <option :value="20">20条/页</option>
                <option :value="50">50条/页</option>
                <option :value="100">100条/页</option>
              </select>
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchSurveys()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)" @click="pagination.page++; fetchSurveys()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="dialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="dialogVisible = false">
      <div class="bg-background rounded-lg shadow-lg max-w-3xl w-full p-6 max-h-[80vh] overflow-auto">
        <h3 class="text-lg font-semibold mb-4">创建调查</h3>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">调查标题 <span class="text-red-500">*</span></label>
            <input
              v-model="surveyForm.title"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入调查标题"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">调查描述</label>
            <textarea
              v-model="surveyForm.description"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入调查描述"
            ></textarea>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">调查类型 <span class="text-red-500">*</span></label>
            <Select v-model="surveyForm.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="service">服务调查</SelectItem>
                <SelectItem value="product">商品调查</SelectItem>
                <SelectItem value="overall">总体调查</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">问题列表 <span class="text-red-500">*</span></label>
            <Button variant="outline" size="sm" @click="handleAddQuestion" class="mb-2">添加问题</Button>
            <div class="space-y-2 border rounded-lg p-3">
              <div v-for="(question, index) in surveyForm.questions" :key="question.id" class="flex items-center gap-2 p-2 border-b last:border-0">
                <Select v-model="question.type">
                  <SelectTrigger class="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">评分题</SelectItem>
                    <SelectItem value="choice">选择题</SelectItem>
                    <SelectItem value="text">文本题</SelectItem>
                  </SelectContent>
                </Select>
                <input
                  v-model="question.content"
                  class="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="请输入问题"
                />
                <label class="flex items-center gap-1 text-sm">
                  <input type="checkbox" v-model="question.required" class="rounded" />
                  必填
                </label>
                <Button variant="ghost" size="sm" @click="handleRemoveQuestion(index)" class="text-destructive">删除</Button>
              </div>
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </div>
      </div>
    </div>

    <div v-if="statsDialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="statsDialogVisible = false">
      <div class="bg-background rounded-lg shadow-lg max-w-3xl w-full p-6 max-h-[80vh] overflow-auto">
        <h3 class="text-lg font-semibold mb-4">调查统计</h3>
        <div v-if="surveyStats && selectedSurvey" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="rounded-lg border p-4">
              <div class="text-sm text-muted-foreground">调查名称</div>
              <div class="font-medium mt-1">{{ selectedSurvey.title }}</div>
            </div>
            <div class="rounded-lg border p-4">
              <div class="text-sm text-muted-foreground">回收数量</div>
              <div class="font-medium mt-1">{{ surveyStats.totalResponses }}</div>
            </div>
            <div class="rounded-lg border p-4">
              <div class="text-sm text-muted-foreground">平均满意度</div>
              <div class="font-medium mt-1">{{ getStarsDisplay(surveyStats.avgSatisfaction) }}</div>
            </div>
          </div>
          <div class="space-y-3">
            <h4 class="font-medium">满意度分布</h4>
            <div v-for="item in surveyStats.satisfactionDistribution" :key="item.rating" class="flex items-center gap-3">
              <span class="text-sm font-medium w-12 text-right">{{ item.rating }}星</span>
              <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="h-full rounded-full" :style="{ width: item.percentage + '%', backgroundColor: item.rating >= 4 ? '#22c55e' : item.rating >= 3 ? '#eab308' : '#ef4444' }"></div>
              </div>
              <span class="text-sm text-muted-foreground w-32">{{ item.count }}人 ({{ item.percentage }}%)</span>
            </div>
          </div>
        </div>
        <div class="flex justify-end mt-6">
          <Button @click="statsDialogVisible = false">关闭</Button>
        </div>
      </div>
    </div>
  </div>
</template>
