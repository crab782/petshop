// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/assessment.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, reactive, onMounted, nextTick } from '@/migration/compat'
import { Search, RefreshCw, Plus } from '@/migration/compat/icons'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getAssessments,
  createAssessment,
  getTechnicianList
} from '@/api/pms/technician'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Assessment = AssessmentPage
export default function AssessmentPage() {
  const __vm = useCompatSetup(() => {
interface Technician {
  id: number
  name: string
}

interface Assessment {
  id: number
  technicianId: number
  technicianName: string
  assessmentType: string
  score: number
  performanceLevel: string
  assessmentDate: string
  assessor: string
  remark: string
}

const loading = ref(false)
const tableData = ref<Assessment[]>([])
const technicianList = ref<Technician[]>([])
const assessmentDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const submitting = ref(false)
const currentAssessment = ref<Assessment | null>(null)
const pieChartRef = ref<HTMLElement>()
const lineChartRef = ref<HTMLElement>()

const stats = reactive({
  avgScore: 0,
  passRate: 0,
  total: 0
})

const filterForm = reactive({
  technicianId: null as number | null,
  assessmentType: '',
  startDate: '',
  endDate: ''
})

const assessmentForm = reactive({
  technicianId: null as number | null,
  assessmentType: 'skill',
  score: 80,
  assessmentDate: '',
  assessor: '',
  remark: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

let pieChart: echarts.ECharts | null = null
let lineChart: echarts.ECharts | null = null

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getAssessments(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    calculateStats()
    renderCharts()
  } catch (error) {
    toast.error('获取考核记录失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.total = tableData.value.length
  
  if (stats.total > 0) {
    const totalScore = tableData.value.reduce((sum, a) => sum + a.score, 0)
    stats.avgScore = Math.round(totalScore / stats.total)
    
    const passCount = tableData.value.filter(a => a.score >= 60).length
    stats.passRate = Math.round((passCount / stats.total) * 100)
  } else {
    stats.avgScore = 0
    stats.passRate = 0
  }
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.technicianId = null
  filterForm.assessmentType = ''
  filterForm.startDate = ''
  filterForm.endDate = ''
  pagination.page = 1
  fetchData()
}

const handleAddAssessment = () => {
  Object.assign(assessmentForm, {
    technicianId: null,
    assessmentType: 'skill',
    score: 80,
    assessmentDate: new Date().toISOString().split('T')[0],
    assessor: '',
    remark: ''
  })
  assessmentDialogVisible.value = true
}

const handleViewDetail = (row: Assessment) => {
  currentAssessment.value = row
  detailDialogVisible.value = true
}

const handleAssessmentSubmit = async () => {
  try {
    submitting.value = true
    
    const data = {
      ...assessmentForm,
      assessmentDate: assessmentForm.assessmentDate,
      score: assessmentForm.score
    }

    await createAssessment(data)
    toast.success('保存成功')
    assessmentDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const renderCharts = async () => {
  await nextTick()
  
  if (pieChartRef.value) {
    if (!pieChart) {
      pieChart = echarts.init(pieChartRef.value)
    }
    
    const levelCount: Record<string, number> = {}
    tableData.value.forEach(a => {
      levelCount[a.performanceLevel] = (levelCount[a.performanceLevel] || 0) + 1
    })
    
    const pieOptions: EChartsOption = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '等级分布',
          type: 'pie',
          radius: '70%',
          data: Object.entries(levelCount).map(([name, value]) => ({ name, value })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }
    
    pieChart.setOption(pieOptions)
  }
  
  if (lineChartRef.value) {
    if (!lineChart) {
      lineChart = echarts.init(lineChartRef.value)
    }
    
    const dateMap: Record<string, number> = {}
    tableData.value.forEach(a => {
      dateMap[a.assessmentDate] = (dateMap[a.assessmentDate] || 0) + a.score
    })
    
    const dates = Object.keys(dateMap).sort()
    const scores = dates.map(date => dateMap[date])
    
    const lineOptions: EChartsOption = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: dates,
        name: '日期'
      },
      yAxis: {
        type: 'value',
        name: '分数',
        min: 0,
        max: 100
      },
      series: [
        {
          name: '平均分数',
          type: 'line',
          data: scores,
          smooth: true,
          itemStyle: {
            color: '#3b82f6'
          },
          areaStyle: {
            color: 'rgba(59, 130, 246, 0.2)'
          }
        }
      ]
    }
    
    lineChart.setOption(lineOptions)
  }
}

const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    skill: '技能考核',
    theory: '理论考核',
    practical: '实操考核',
    comprehensive: '综合考核',
    performance: '绩效考核'
  }
  return map[type] || type
}

const getTypeBadgeVariant = (type: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    skill: 'default',
    theory: 'secondary',
    practical: 'outline',
    comprehensive: 'destructive',
    performance: 'outline'
  }
  return map[type] || 'outline' as const
}

const getLevelBadgeVariant = (level: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    A: 'default',
    B: 'secondary',
    C: 'outline',
    D: 'destructive'
  }
  return map[level] || 'outline' as const
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
  
    const __compatWindowListener1 = () => {
      pieChart?.resize()
      lineChart?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

    return { __jsx: () => (
<div className={"vs-gby1m6 p-6"}><div className={"grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"}><Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-gray-800 mb-1"}>{stats.avgScore}</div>
<div className={"text-sm text-gray-500"}>平均分数</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-green-600 mb-1"}>{stats.passRate}
%</div>
<div className={"text-sm text-gray-500"}>通过率</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-gray-800 mb-1"}>{stats.total}</div>
<div className={"text-sm text-gray-500"}>总考核数</div></div></CardContent></Card></div>
<Card className={"mb-6"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div ><Label className={"mb-1 block text-sm"}>技师</Label>
<Select value={filterForm.technicianId} onValueChange={(v) => { filterForm.technicianId = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div ><Label className={"mb-1 block text-sm"}>考核类型</Label>
<Select value={filterForm.assessmentType} onValueChange={(v) => { filterForm.assessmentType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"skill"}>技能考核</SelectItem>
<SelectItem value={"theory"}>理论考核</SelectItem>
<SelectItem value={"practical"}>实操考核</SelectItem>
<SelectItem value={"comprehensive"}>综合考核</SelectItem>
<SelectItem value={"performance"}>绩效考核</SelectItem></SelectContent></Select></div>
<div ><Label className={"mb-1 block text-sm"}>日期范围</Label>
<div className={"flex gap-2"}><Input className={"w-[140px]"} value={filterForm.startDate ?? ''} onChange={(e) => { filterForm.startDate = e.target?.value ?? e }} type={"date"} />
<span className={"text-gray-400 self-center"}>至</span>
<Input className={"w-[140px]"} value={filterForm.endDate ?? ''} onChange={(e) => { filterForm.endDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button>
<Button onClick={handleAddAssessment}><Plus className={"w-4 h-4 mr-1"} />
 添加考核 </Button></div></div></CardContent></Card>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-4"}><div className={"lg:col-span-2"}><Card ><CardContent className={"p-4"}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b"}><th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>ID</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>技师</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>考核类型</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>分数</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>等级</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>考核日期</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>考核人</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>备注</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-3 py-3 text-sm border-r"}>{row.id}</td>
<td className={"px-3 py-3 text-sm border-r"}>{row.technicianName}</td>
<td className={"px-3 py-3 text-sm border-r"}><Badge variant={getTypeBadgeVariant(row.assessmentType)}>{getTypeLabel(row.assessmentType)}</Badge></td>
<td className={"px-3 py-3 text-sm border-r"}>{row.score}</td>
<td className={"px-3 py-3 text-sm border-r"}><Badge variant={getLevelBadgeVariant(row.performanceLevel)}>{row.performanceLevel}</Badge></td>
<td className={"px-3 py-3 text-sm border-r"}>{row.assessmentDate}</td>
<td className={"px-3 py-3 text-sm border-r"}>{row.assessor}</td>
<td className={"px-3 py-3 text-sm border-r truncate max-w-[200px]"} title={row.remark}>{row.remark || '-'}</td>
<td className={"px-3 py-3"}><Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { handleViewDetail(row) }}>详情</Button></td></tr>))}</tbody></table></div>
<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-gray-600"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card></div>
<div className={"space-y-4"}><Card ><CardHeader ><CardTitle >考核等级分布</CardTitle></CardHeader>
<CardContent ><div className={"h-[300px] w-full"} ref={__bindRef(pieChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle >考核趋势</CardTitle></CardHeader>
<CardContent ><div className={"h-[300px] w-full"} ref={__bindRef(lineChartRef)} /></CardContent></Card></div></div>
<Dialog open={assessmentDialogVisible.value} onOpenChange={(v) => { assessmentDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >添加考核记录</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div ><Label className={"mb-1 block"}>技师</Label>
<Select value={assessmentForm.technicianId} onValueChange={(v) => { assessmentForm.technicianId = v }}><SelectTrigger ><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div ><Label className={"mb-1 block"}>考核类型</Label>
<Select value={assessmentForm.assessmentType} onValueChange={(v) => { assessmentForm.assessmentType = v }}><SelectTrigger ><SelectValue placeholder={"选择考核类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"skill"}>技能考核</SelectItem>
<SelectItem value={"theory"}>理论考核</SelectItem>
<SelectItem value={"practical"}>实操考核</SelectItem>
<SelectItem value={"comprehensive"}>综合考核</SelectItem>
<SelectItem value={"performance"}>绩效考核</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label className={"mb-1 block"}>考核分数</Label>
<Input value={assessmentForm.score ?? ''} onChange={(e) => { assessmentForm.score = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div ><Label className={"mb-1 block"}>考核日期</Label>
<Input value={assessmentForm.assessmentDate ?? ''} onChange={(e) => { assessmentForm.assessmentDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div ><Label className={"mb-1 block"}>考核人</Label>
<Input value={assessmentForm.assessor ?? ''} onChange={(e) => { assessmentForm.assessor = e.target?.value ?? e }} placeholder={"请输入考核人"} /></div>
<div ><Label className={"mb-1 block"}>备注</Label>
<textarea className={"w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"} value={assessmentForm.remark ?? ''} onChange={(e) => { assessmentForm.remark = e.target.value }} rows={"3"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { assessmentDialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={handleAssessmentSubmit}>{submitting.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >考核详情</DialogTitle></DialogHeader>
{currentAssessment.value ? (<div className={"py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>技师</span>
<span >{currentAssessment.value?.technicianName}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>考核类型</span>
<span >{getTypeLabel(currentAssessment.value?.assessmentType)}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>分数</span>
<span >{currentAssessment.value?.score}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>等级</span>
<Badge variant={getLevelBadgeVariant(currentAssessment.value?.performanceLevel)}>{currentAssessment.value?.performanceLevel}</Badge></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>考核日期</span>
<span >{currentAssessment.value?.assessmentDate}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>考核人</span>
<span >{currentAssessment.value?.assessor}</span></div>
<div className={"flex border-b pb-2 col-span-2"}><span className={"text-gray-500 w-24"}>备注</span>
<span >{currentAssessment.value?.remark || '-'}</span></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
