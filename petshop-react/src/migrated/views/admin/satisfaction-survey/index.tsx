// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/satisfaction-survey/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, Send, Pause, Eye, BarChart3 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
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

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-b4mx2q p-6 space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-gray-600"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span >/</span>
<span >营销运营</span>
<span >/</span>
<span className={"text-gray-900 font-medium"}>满意度调查</span></nav>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >满意度调查管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 创建调查 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"space-y-2"}><Label >调查名称</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"pl-10 w-[200px]"} placeholder={"请输入调查名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >调查类型</Label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"satisfaction"}>满意度调查</SelectItem>
<SelectItem value={"feedback"}>意见反馈</SelectItem>
<SelectItem value={"research"}>市场调研</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"paused"}>已暂停</SelectItem>
<SelectItem value={"closed"}>已关闭</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>
null
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select modelValue={String(pagination.size)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[800px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{currentSurvey.value?.id ? '编辑调查' : '创建调查'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >调查名称 
<span className={"text-red-500"}>*</span></Label>
<Input placeholder={"请输入调查名称"} /></div>
<div className={"space-y-2"}><Label >调查描述</Label>
<textarea className={"w-full min-h-[80px] p-2 border rounded-md resize-none"} rows={"3"} placeholder={"请输入调查描述"} /></div>
<div className={"space-y-2"}><Label >调查类型 
<span className={"text-red-500"}>*</span></Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"satisfaction"}>满意度调查</SelectItem>
<SelectItem value={"feedback"}>意见反馈</SelectItem>
<SelectItem value={"research"}>市场调研</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >奖励设置</Label>
<div className={"flex gap-2 items-center"}><Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"none"}>无奖励</SelectItem>
<SelectItem value={"points"}>积分</SelectItem>
<SelectItem value={"coupon"}>优惠券</SelectItem></SelectContent></Select>
<Input className={"w-[150px]"} type={"number"} min={0} step={0.01} placeholder={"奖励金额"} /></div></div>
<div className={"space-y-2"}><Label >开始时间 
<span className={"text-red-500"}>*</span></Label>
<input className={"w-full p-2 border rounded-md"} type={"datetime-local"} /></div>
<div className={"space-y-2"}><Label >结束时间 
<span className={"text-red-500"}>*</span></Label>
<input className={"w-full p-2 border rounded-md"} type={"datetime-local"} /></div>
<hr className={"my-4"} />
<div ><div className={"flex items-center justify-between mb-4"}><h4 className={"font-medium"}>问题配置</h4>
<Button size={"sm"} onClick={addQuestion}><Plus className={"w-4 h-4 mr-2"} />
 添加问题 </Button></div>
{(currentSurvey.value?.questions)?.map((question, qIndex) => (<div className={"mb-4 p-4 border rounded-lg space-y-3"} key={question.id}><div className={"flex items-center justify-between"}><span className={"font-medium"}>问题 
{qIndex + 1}</span>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { removeQuestion(qIndex) }}><Trash2 className={"w-4 h-4"} />
<span className={"ml-1"}>删除</span></Button></div>
<div className={"space-y-2"}><Label >问题类型</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(questionTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >问题内容</Label>
<textarea className={"w-full min-h-[60px] p-2 border rounded-md resize-none"} rows={"2"} placeholder={"请输入问题内容"} /></div>
<div className={"flex items-center gap-2"}><Switch id={`required-${qIndex}`} />
<Label htmlFor={`required-${qIndex}`}>是否必填</Label></div>
<div className={"space-y-2"}><Label >选项列表</Label>
{(question.options)?.map((option, oIndex) => (<div className={"flex items-center gap-2 mb-2"} key={oIndex}><Input className={"flex-1"} placeholder={"请输入选项内容"} />
<Button size={"sm"} variant={"destructive"} onClick={(e) => { removeOption(question, oIndex) }}><Trash2 className={"w-4 h-4"} /></Button></div>))}
<Button size={"sm"} onClick={(e) => { addOption(question) }}><Plus className={"w-4 h-4 mr-2"} />
 添加选项 </Button></div></div>))}</div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >调查回复</DialogTitle></DialogHeader>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[120px]"}>用户</TableHead>
<TableHead className={"w-[100px]"}>评分</TableHead>
<TableHead className={"w-[160px]"}>回复时间</TableHead>
<TableHead className={"w-[120px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(currentResponses.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.username}</TableCell>
<TableCell ><div className={"flex items-center gap-1"}>{(renderStars(row.score))?.map((star, idx) => (<span className={"text-lg"} key={idx}><span className={"text-yellow-500"}>★</span>
null
null</span>))}</div>
null</TableCell>
<TableCell >{new Date(row.createdAt).toLocaleString('zh-CN')}</TableCell>
<TableCell className={"text-right"}><Button size={"sm"} variant={"link"} onClick={(e) => { handleGrantReward(row) }}> 发放奖励 </Button></TableCell></TableRow>))}</TableBody></Table>
<DialogFooter ><Button onClick={(e) => { responsesDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >调查统计</DialogTitle></DialogHeader>
<div className={"py-4 space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>总参与人数</span>
<p className={"font-medium text-lg"}>{currentStats.value?.totalParticipants}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>完成率</span>
<p className={"font-medium text-lg"}>{(currentStats.value?.completionRate * 100).toFixed(2)}
%</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>平均评分</span>
<p className={"font-medium text-lg"}>{currentStats.value?.averageScore.toFixed(2)}</p></div></div>
<hr className={"my-4"} />
<div ><h4 className={"font-medium mb-3"}>问题统计</h4>
{(currentStats.value?.questionStats)?.map((stat) => (<div className={"mb-4"} key={stat.questionId}><p className={"text-sm font-medium text-gray-700 mb-2"}>{stat.question}</p>
{(stat.answers)?.map((answer) => (<div className={"mb-2"} key={answer.option}><div className={"flex items-center justify-between text-sm mb-1"}><span >{answer.option}</span>
<span className={"text-gray-500"}>{answer.count}
 (
{(answer.percentage * 100).toFixed(2)}
%)</span></div>
<div className={"w-full bg-gray-200 rounded-full h-2"}><div className={"bg-blue-600 h-2 rounded-full transition-all"} style={[{ width: `${answer.percentage * 100}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></div>))}</div>))}</div></div>
<DialogFooter ><Button onClick={(e) => { statsDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >发放奖励</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >奖励类型</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"points"}>积分</SelectItem>
<SelectItem value={"coupon"}>优惠券</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >奖励数量</Label>
<Input type={"number"} min={0} step={0.01} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { rewardDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmitReward}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
