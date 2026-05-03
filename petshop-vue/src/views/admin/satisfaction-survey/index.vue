<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, Send, Pause, Eye, BarChart3 } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  getPlatformSurveys,
  getPlatformSurvey,
  createPlatformSurvey,
  updatePlatformSurvey,
  deletePlatformSurvey,
  publishSurvey,
  pauseSurvey,
  closeSurvey,
  getSurveyResponses,
  getSurveyStats,
  grantReward,
  type PlatformSurvey,
  type SurveyQuestion,
  type SurveyResponse,
  type SurveyStats
} from '@/api/platform-operations'

const loading = ref(false)
const dialogVisible = ref(false)
const responsesDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const rewardDialogVisible = ref(false)

const currentSurvey = ref<Partial<PlatformSurvey>>({
  type: 'satisfaction',
  status: 'draft',
  questions: [],
  rewardType: 'none'
})
const currentResponses = ref<SurveyResponse[]>([])
const currentStats = ref<SurveyStats | null>(null)
const selectedResponse = ref<any>(null)

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const surveyList = ref<PlatformSurvey[]>([])

const questionTypes = [
  { value: 'single_choice', label: '单选题' },
  { value: 'multiple_choice', label: '多选题' },
  { value: 'text', label: '文本题' },
  { value: 'rating', label: '评分题' },
  { value: 'scale', label: '量表题' }
]

const fetchSurveys = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getPlatformSurveys(params)
    if (response.data && response.data.data) {
      const data = response.data.data as any
      surveyList.value = data.data || []
      pagination.total = data.total || 0
    }
  } catch (error) {
    toast.error('获取调查列表失败')
    console.error('Error fetching surveys:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchSurveys()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchSurveys()
}

const handleAdd = () => {
  currentSurvey.value = {
    type: 'satisfaction',
    status: 'draft',
    questions: [],
    rewardType: 'none'
  }
  dialogVisible.value = true
}

const handleEdit = async (row: PlatformSurvey) => {
  try {
    const response = await getPlatformSurvey(row.id)
    if (response.data && response.data.data) {
      currentSurvey.value = response.data.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取调查详情失败')
  }
}

const handleDelete = async (row: PlatformSurvey) => {
  if (!confirm('确定要删除该调查吗？')) return
  try {
    await deletePlatformSurvey(row.id)
    toast.success('删除成功')
    fetchSurveys()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
    }
  }
}

const handlePublish = async (row: PlatformSurvey) => {
  if (!confirm('确定要发布该调查吗？')) return
  try {
    await publishSurvey(row.id)
    toast.success('发布成功')
    fetchSurveys()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('发布失败')
    }
  }
}

const handlePause = async (row: PlatformSurvey) => {
  try {
    await pauseSurvey(row.id)
    toast.success('已暂停调查')
    fetchSurveys()
  } catch (error) {
    toast.error('暂停失败')
  }
}

const handleClose = async (row: PlatformSurvey) => {
  if (!confirm('确定要关闭该调查吗？')) return
  try {
    await closeSurvey(row.id)
    toast.success('关闭成功')
    fetchSurveys()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('关闭失败')
    }
  }
}

const handleViewResponses = async (row: PlatformSurvey) => {
  try {
    const response = await getSurveyResponses(row.id, { page: 1, size: 100 })
    if (response.data && response.data.data) {
      currentResponses.value = response.data.data.data || []
      responsesDialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取回复数据失败')
  }
}

const handleViewStats = async (row: PlatformSurvey) => {
  try {
    const response = await getSurveyStats(row.id)
    if (response.data && response.data.data) {
      currentStats.value = response.data.data
      statsDialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取统计数据失败')
  }
}

const handleGrantReward = (response: any) => {
  selectedResponse.value = response
  rewardDialogVisible.value = true
}

const handleSubmitReward = async () => {
  try {
    if (!selectedResponse.value || !currentSurvey.value.rewardType || !currentSurvey.value.rewardAmount) {
      toast.warning('请选择奖励类型和金额')
      return
    }
    
    await grantReward(selectedResponse.value.id, {
      rewardType: currentSurvey.value.rewardType!,
      rewardAmount: Number(currentSurvey.value.rewardAmount)
    })
    
    toast.success('奖励发放成功')
    rewardDialogVisible.value = false
  } catch (error) {
    toast.error('奖励发放失败')
  }
}

const handleSubmit = async () => {
  try {
    if (!currentSurvey.value.title) {
      toast.warning('请输入调查名称')
      return
    }
    if (!currentSurvey.value.type) {
      toast.warning('请选择调查类型')
      return
    }
    if (!currentSurvey.value.startDate) {
      toast.warning('请选择开始时间')
      return
    }
    if (!currentSurvey.value.endDate) {
      toast.warning('请选择结束时间')
      return
    }
    
    const data: any = {
      title: currentSurvey.value.title,
      description: currentSurvey.value.description,
      type: currentSurvey.value.type,
      questions: currentSurvey.value.questions,
      startDate: currentSurvey.value.startDate,
      endDate: currentSurvey.value.endDate,
      status: currentSurvey.value.status,
      rewardType: currentSurvey.value.rewardType,
      rewardAmount: currentSurvey.value.rewardAmount ? Number(currentSurvey.value.rewardAmount) : undefined
    }
    
    if (currentSurvey.value.id) {
      await updatePlatformSurvey(currentSurvey.value.id, data)
    } else {
      await createPlatformSurvey(data)
    }
    
    toast.success('保存成功')
    dialogVisible.value = false
    fetchSurveys()
  } catch (error: any) {
    if (error?.message !== 'validate') {
      toast.error('保存失败')
    }
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchSurveys()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.page = 1
  fetchSurveys()
}

const getStatusBadgeClass = (status: string) => {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    closed: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    active: '进行中',
    paused: '已暂停',
    closed: '已关闭'
  }
  return map[status] || status
}

const getTypeBadgeClass = (type: string) => {
  const map: Record<string, string> = {
    satisfaction: 'bg-blue-100 text-blue-800',
    feedback: 'bg-green-100 text-green-800',
    research: 'bg-yellow-100 text-yellow-800',
    other: 'bg-gray-100 text-gray-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    satisfaction: '满意度调查',
    feedback: '意见反馈',
    research: '市场调研',
    other: '其他'
  }
  return map[type] || type
}

const addQuestion = () => {
  if (!currentSurvey.value.questions) {
    currentSurvey.value.questions = []
  }
  currentSurvey.value.questions.push({
    id: Date.now(),
    type: 'single_choice',
    question: '',
    options: [],
    required: false,
    order: currentSurvey.value.questions.length
  })
}

const removeQuestion = (index: number) => {
  currentSurvey.value.questions?.splice(index, 1)
}

const addOption = (question: SurveyQuestion) => {
  if (!question.options) {
    question.options = []
  }
  question.options.push('')
}

const removeOption = (question: SurveyQuestion, optionIndex: number) => {
  question.options?.splice(optionIndex, 1)
}

const renderStars = (score: number) => {
  const fullStars = Math.floor(score)
  const hasHalf = score - fullStars >= 0.5
  const stars = []
  for (let i = 0; i < fullStars; i++) {
    stars.push('full')
  }
  if (hasHalf) {
    stars.push('half')
  }
  const emptyCount = 5 - stars.length
  for (let i = 0; i < emptyCount; i++) {
    stars.push('empty')
  }
  return stars
}

onMounted(() => {
  fetchSurveys()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-gray-600">
      <RouterLink to="/admin/dashboard" class="hover:text-blue-600 transition-colors">首页</RouterLink>
      <span>/</span>
      <span>营销运营</span>
      <span>/</span>
      <span class="text-gray-900 font-medium">满意度调查</span>
    </nav>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>满意度调查管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" /> 创建调查
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4 mb-4">
          <div class="space-y-2">
            <Label>调查名称</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入调查名称"
                class="pl-10 w-[200px]"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label>调查类型</Label>
            <Select v-model="searchForm.type">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="satisfaction">满意度调查</SelectItem>
                <SelectItem value="feedback">意见反馈</SelectItem>
                <SelectItem value="research">市场调研</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="paused">已暂停</SelectItem>
                <SelectItem value="closed">已关闭</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" /> 重置
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">调查 ID</TableHead>
              <TableHead>调查名称</TableHead>
              <TableHead class="w-[120px]">类型</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[100px]">回复数</TableHead>
              <TableHead class="w-[100px]">平均评分</TableHead>
              <TableHead class="w-[160px]">开始时间</TableHead>
              <TableHead class="w-[160px]">结束时间</TableHead>
              <TableHead class="w-[360px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in surveyList" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>{{ row.title }}</TableCell>
              <TableCell>
                <Badge :class="getTypeBadgeClass(row.type)">
                  {{ getTypeLabel(row.type) }}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :class="getStatusBadgeClass(row.status)">
                  {{ getStatusLabel(row.status) }}
                </Badge>
              </TableCell>
              <TableCell>{{ row.currentParticipants }}</TableCell>
              <TableCell>
                <div v-if="row.averageScore" class="flex items-center gap-1">
                  <span v-for="(star, idx) in renderStars(row.averageScore)" :key="idx" class="text-lg">
                    <span v-if="star === 'full'" class="text-yellow-500">★</span>
                    <span v-else-if="star === 'half'" class="text-yellow-500">☆</span>
                    <span v-else class="text-gray-300">☆</span>
                  </span>
                </div>
                <span v-else>-</span>
              </TableCell>
              <TableCell>{{ new Date(row.startDate).toLocaleString('zh-CN') }}</TableCell>
              <TableCell>{{ new Date(row.endDate).toLocaleString('zh-CN') }}</TableCell>
              <TableCell class="text-right space-x-2">
                <Button
                  v-if="row.status === 'draft'"
                  size="sm"
                  variant="success"
                  @click="handlePublish(row)"
                >
                  <Send class="w-4 h-4" />
                  <span class="ml-1">发布</span>
                </Button>
                <Button
                  v-if="row.status === 'active'"
                  size="sm"
                  variant="warning"
                  @click="handlePause(row)"
                >
                  <Pause class="w-4 h-4" />
                  <span class="ml-1">暂停</span>
                </Button>
                <Button
                  v-if="row.status === 'paused'"
                  size="sm"
                  variant="success"
                  @click="handlePublish(row)"
                >
                  <Send class="w-4 h-4" />
                  <span class="ml-1">恢复</span>
                </Button>
                <Button
                  v-if="row.status !== 'closed'"
                  size="sm"
                  variant="outline"
                  @click="handleClose(row)"
                >
                  <span>关闭</span>
                </Button>
                <Button size="sm" @click="handleEdit(row)">
                  <Edit class="w-4 h-4" />
                  <span class="ml-1">编辑</span>
                </Button>
                <Button size="sm" @click="handleViewResponses(row)">
                  <Eye class="w-4 h-4" />
                  <span class="ml-1">回复</span>
                </Button>
                <Button size="sm" @click="handleViewStats(row)">
                  <BarChart3 class="w-4 h-4" />
                  <span class="ml-1">统计</span>
                </Button>
                <Button size="sm" variant="destructive" @click="handleDelete(row)">
                  <Trash2 class="w-4 h-4" />
                  <span class="ml-1">删除</span>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select :model-value="String(pagination.size)" @update:model-value="handleSizeChange(Number($event))">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page === 1"
                @click="handlePageChange(pagination.page - 1)"
              >
                上一页
              </Button>
              <span class="text-sm">{{ pagination.page }}</span>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page * pagination.size >= pagination.total"
                @click="handlePageChange(pagination.page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[800px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ currentSurvey.id ? '编辑调查' : '创建调查' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>调查名称 <span class="text-red-500">*</span></Label>
            <Input v-model="currentSurvey.title" placeholder="请输入调查名称" />
          </div>
          <div class="space-y-2">
            <Label>调查描述</Label>
            <textarea
              v-model="currentSurvey.description"
              class="w-full min-h-[80px] p-2 border rounded-md resize-none"
              rows="3"
              placeholder="请输入调查描述"
            ></textarea>
          </div>
          <div class="space-y-2">
            <Label>调查类型 <span class="text-red-500">*</span></Label>
            <Select v-model="currentSurvey.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="satisfaction">满意度调查</SelectItem>
                <SelectItem value="feedback">意见反馈</SelectItem>
                <SelectItem value="research">市场调研</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>奖励设置</Label>
            <div class="flex gap-2 items-center">
              <Select v-model="currentSurvey.rewardType">
                <SelectTrigger class="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">无奖励</SelectItem>
                  <SelectItem value="points">积分</SelectItem>
                  <SelectItem value="coupon">优惠券</SelectItem>
                </SelectContent>
              </Select>
              <Input
                v-if="currentSurvey.rewardType && currentSurvey.rewardType !== 'none'"
                v-model="currentSurvey.rewardAmount"
                type="number"
                :min="0"
                :step="0.01"
                placeholder="奖励金额"
                class="w-[150px]"
              />
            </div>
          </div>
          <div class="space-y-2">
            <Label>开始时间 <span class="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              v-model="currentSurvey.startDate"
              class="w-full p-2 border rounded-md"
            />
          </div>
          <div class="space-y-2">
            <Label>结束时间 <span class="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              v-model="currentSurvey.endDate"
              class="w-full p-2 border rounded-md"
            />
          </div>
          
          <hr class="my-4" />
          
          <div>
            <div class="flex items-center justify-between mb-4">
              <h4 class="font-medium">问题配置</h4>
              <Button size="sm" @click="addQuestion">
                <Plus class="w-4 h-4 mr-2" /> 添加问题
              </Button>
            </div>
            
            <div v-for="(question, qIndex) in currentSurvey.questions" :key="question.id" class="mb-4 p-4 border rounded-lg space-y-3">
              <div class="flex items-center justify-between">
                <span class="font-medium">问题 {{ qIndex + 1 }}</span>
                <Button size="sm" variant="destructive" @click="removeQuestion(qIndex)">
                  <Trash2 class="w-4 h-4" />
                  <span class="ml-1">删除</span>
                </Button>
              </div>
              
              <div class="space-y-2">
                <Label>问题类型</Label>
                <Select v-model="question.type">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="type in questionTypes"
                      :key="type.value"
                      :value="type.value"
                    >
                      {{ type.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div class="space-y-2">
                <Label>问题内容</Label>
                <textarea
                  v-model="question.question"
                  class="w-full min-h-[60px] p-2 border rounded-md resize-none"
                  rows="2"
                  placeholder="请输入问题内容"
                ></textarea>
              </div>
              
              <div class="flex items-center gap-2">
                <Switch :id="`required-${qIndex}`" v-model="question.required" />
                <Label :for="`required-${qIndex}`">是否必填</Label>
              </div>
              
              <div v-if="['single_choice', 'multiple_choice', 'scale'].includes(question.type)" class="space-y-2">
                <Label>选项列表</Label>
                <div v-for="(option, oIndex) in question.options" :key="oIndex" class="flex items-center gap-2 mb-2">
                  <Input
                    v-model="question.options[oIndex]"
                    placeholder="请输入选项内容"
                    class="flex-1"
                  />
                  <Button size="sm" variant="destructive" @click="removeOption(question, oIndex)">
                    <Trash2 class="w-4 h-4" />
                  </Button>
                </div>
                <Button size="sm" @click="addOption(question)">
                  <Plus class="w-4 h-4 mr-2" /> 添加选项
                </Button>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="responsesDialogVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>调查回复</DialogTitle>
        </DialogHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[120px]">用户</TableHead>
              <TableHead class="w-[100px]">评分</TableHead>
              <TableHead class="w-[160px]">回复时间</TableHead>
              <TableHead class="w-[120px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in currentResponses" :key="row.id">
              <TableCell>{{ row.username }}</TableCell>
              <TableCell>
                <div v-if="row.score" class="flex items-center gap-1">
                  <span v-for="(star, idx) in renderStars(row.score)" :key="idx" class="text-lg">
                    <span v-if="star === 'full'" class="text-yellow-500">★</span>
                    <span v-else-if="star === 'half'" class="text-yellow-500">☆</span>
                    <span v-else class="text-gray-300">☆</span>
                  </span>
                </div>
                <span v-else>-</span>
              </TableCell>
              <TableCell>{{ new Date(row.createdAt).toLocaleString('zh-CN') }}</TableCell>
              <TableCell class="text-right">
                <Button size="sm" variant="link" @click="handleGrantReward(row)">
                  发放奖励
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DialogFooter>
          <Button @click="responsesDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="statsDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>调查统计</DialogTitle>
        </DialogHeader>
        <div v-if="currentStats" class="py-4 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">总参与人数</span>
              <p class="font-medium text-lg">{{ currentStats.totalParticipants }}</p>
            </div>
            <div class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">完成率</span>
              <p class="font-medium text-lg">{{ (currentStats.completionRate * 100).toFixed(2) }}%</p>
            </div>
            <div v-if="currentStats.averageScore" class="p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-500">平均评分</span>
              <p class="font-medium text-lg">{{ currentStats.averageScore.toFixed(2) }}</p>
            </div>
          </div>
          
          <hr class="my-4" />
          
          <div>
            <h4 class="font-medium mb-3">问题统计</h4>
            <div v-for="stat in currentStats.questionStats" :key="stat.questionId" class="mb-4">
              <p class="text-sm font-medium text-gray-700 mb-2">{{ stat.question }}</p>
              <div v-for="answer in stat.answers" :key="answer.option" class="mb-2">
                <div class="flex items-center justify-between text-sm mb-1">
                  <span>{{ answer.option }}</span>
                  <span class="text-gray-500">{{ answer.count }} ({{ (answer.percentage * 100).toFixed(2) }}%)</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div
                    class="bg-blue-600 h-2 rounded-full transition-all"
                    :style="{ width: `${answer.percentage * 100}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button @click="statsDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="rewardDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>发放奖励</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>奖励类型</Label>
            <Select v-model="currentSurvey.rewardType">
              <SelectTrigger>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="points">积分</SelectItem>
                <SelectItem value="coupon">优惠券</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>奖励数量</Label>
            <Input
              v-model="currentSurvey.rewardAmount"
              type="number"
              :min="0"
              :step="0.01"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="rewardDialogVisible = false">取消</Button>
          <Button @click="handleSubmitReward">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
