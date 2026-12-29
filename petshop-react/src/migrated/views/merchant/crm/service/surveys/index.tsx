// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/service/surveys/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, BarChart3, Download } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  getServiceSurveys, createSurvey, getSurveyStats, type ServiceSurvey, type ServiceSurveyListParams,
  type SurveyQuestion, type SurveyStats
} from '@/api/crm'
import { createAsync } from '@/migration/compat/useAsync'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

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

const { loading, error, execute } = createAsync(getServiceSurveys)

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

    return { __jsx: () => (
<div className={"vs-mbz99m service-surveys-page max-w-7xl mx-auto space-y-4"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><h2 className={"text-xl font-semibold"}>满意度调查</h2>
<Button className={"flex items-center gap-2"} onClick={handleCreate}><Plus className={"w-4 h-4"} />
 创建调查 </Button></div></CardHeader></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium"}>关键字</label>
<input className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-48"} placeholder={"调查名称"} /></div>
<div className={"space-y-1"}><label className={"text-sm font-medium"}>调查类型</label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"service"}>服务调查</SelectItem>
<SelectItem value={"product"}>商品调查</SelectItem>
<SelectItem value={"overall"}>总体调查</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm font-medium"}>状态</label>
<Select ><SelectTrigger className={"w-24"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"ended"}>已结束</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2 self-end"}><Button className={"flex items-center gap-2"} onClick={handleSearch}><Search className={"w-4 h-4"} />
 查询 </Button>
<Button className={"flex items-center gap-2"} variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; dialogVisible.value = false }}><div className={"bg-background rounded-lg shadow-lg max-w-3xl w-full p-6 max-h-[80vh] overflow-auto"}><h3 className={"text-lg font-semibold mb-4"}>创建调查</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>调查标题 
<span className={"text-red-500"}>*</span></label>
<input className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} placeholder={"请输入调查标题"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>调查描述</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-ring"} placeholder={"请输入调查描述"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>调查类型 
<span className={"text-red-500"}>*</span></label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"service"}>服务调查</SelectItem>
<SelectItem value={"product"}>商品调查</SelectItem>
<SelectItem value={"overall"}>总体调查</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>问题列表 
<span className={"text-red-500"}>*</span></label>
<Button className={"mb-2"} variant={"outline"} size={"sm"} onClick={handleAddQuestion}>添加问题</Button>
<div className={"space-y-2 border rounded-lg p-3"}>{(surveyForm.value?.questions)?.map((question, index) => (<div className={"flex items-center gap-2 p-2 border-b last:border-0"} key={question.id}><Select ><SelectTrigger className={"w-28"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"rating"}>评分题</SelectItem>
<SelectItem value={"choice"}>选择题</SelectItem>
<SelectItem value={"text"}>文本题</SelectItem></SelectContent></Select>
<input className={"flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} placeholder={"请输入问题"} />
<label className={"flex items-center gap-1 text-sm"}><input className={"rounded"} type={"checkbox"} />
 必填 </label>
<Button className={"text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveQuestion(index) }}>删除</Button></div>))}</div></div></div>
<div className={"flex justify-end gap-2 mt-6"}><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></div></div></div>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; statsDialogVisible.value = false }}><div className={"bg-background rounded-lg shadow-lg max-w-3xl w-full p-6 max-h-[80vh] overflow-auto"}><h3 className={"text-lg font-semibold mb-4"}>调查统计</h3>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"rounded-lg border p-4"}><div className={"text-sm text-muted-foreground"}>调查名称</div>
<div className={"font-medium mt-1"}>{selectedSurvey.value?.title}</div></div>
<div className={"rounded-lg border p-4"}><div className={"text-sm text-muted-foreground"}>回收数量</div>
<div className={"font-medium mt-1"}>{surveyStats.value?.totalResponses}</div></div>
<div className={"rounded-lg border p-4"}><div className={"text-sm text-muted-foreground"}>平均满意度</div>
<div className={"font-medium mt-1"}>{getStarsDisplay(surveyStats.value?.avgSatisfaction)}</div></div></div>
<div className={"space-y-3"}><h4 className={"font-medium"}>满意度分布</h4>
{(surveyStats.value?.satisfactionDistribution)?.map((item) => (<div className={"flex items-center gap-3"} key={item.rating}><span className={"text-sm font-medium w-12 text-right"}>{item.rating}
星</span>
<div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full"} style={[{ width: item.percentage + '%', backgroundColor: item.rating >= 4 ? '#22c55e' : item.rating >= 3 ? '#eab308' : '#ef4444' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm text-muted-foreground w-32"}>{item.count}
人 (
{item.percentage}
%)</span></div>))}</div></div>
<div className={"flex justify-end mt-6"}><Button onClick={(e) => { statsDialogVisible.value = false }}>关闭</Button></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
