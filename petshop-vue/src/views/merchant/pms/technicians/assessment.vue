﻿<template>
  <div class="p-6">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold text-gray-800 mb-1">{{ stats.avgScore }}</div>
            <div class="text-sm text-gray-500">平均分数</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600 mb-1">{{ stats.passRate }}%</div>
            <div class="text-sm text-gray-500">通过率</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-4">
          <div class="text-center">
            <div class="text-3xl font-bold text-gray-800 mb-1">{{ stats.total }}</div>
            <div class="text-sm text-gray-500">总考核数</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-6">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-end">
          <div>
            <Label class="mb-1 block text-sm">技师</Label>
            <Select v-model="filterForm.technicianId">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="选择技师" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                  {{ tech.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block text-sm">考核类型</Label>
            <Select v-model="filterForm.assessmentType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skill">技能考核</SelectItem>
                <SelectItem value="theory">理论考核</SelectItem>
                <SelectItem value="practical">实操考核</SelectItem>
                <SelectItem value="comprehensive">综合考核</SelectItem>
                <SelectItem value="performance">绩效考核</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block text-sm">日期范围</Label>
            <div class="flex gap-2">
              <Input v-model="filterForm.startDate" type="date" class="w-[140px]" />
              <span class="text-gray-400 self-center">至</span>
              <Input v-model="filterForm.endDate" type="date" class="w-[140px]" />
            </div>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-1" />
              重置
            </Button>
            <Button @click="handleAddAssessment">
              <Plus class="w-4 h-4 mr-1" />
              添加考核
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="lg:col-span-2">
        <Card>
          <CardContent class="p-4">
            <div class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="bg-gray-50 border-b">
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">ID</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">技师</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">考核类型</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">分数</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">等级</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">考核日期</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">考核人</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">备注</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in tableData" :key="row.id" class="border-b hover:bg-gray-50">
                    <td class="px-3 py-3 text-sm border-r">{{ row.id }}</td>
                    <td class="px-3 py-3 text-sm border-r">{{ row.technicianName }}</td>
                    <td class="px-3 py-3 text-sm border-r">
                      <Badge :variant="getTypeBadgeVariant(row.assessmentType)">
                        {{ getTypeLabel(row.assessmentType) }}
                      </Badge>
                    </td>
                    <td class="px-3 py-3 text-sm border-r">{{ row.score }}</td>
                    <td class="px-3 py-3 text-sm border-r">
                      <Badge :variant="getLevelBadgeVariant(row.performanceLevel)">
                        {{ row.performanceLevel }}
                      </Badge>
                    </td>
                    <td class="px-3 py-3 text-sm border-r">{{ row.assessmentDate }}</td>
                    <td class="px-3 py-3 text-sm border-r">{{ row.assessor }}</td>
                    <td class="px-3 py-3 text-sm border-r truncate max-w-[200px]" :title="row.remark">{{ row.remark || '-' }}</td>
                    <td class="px-3 py-3">
                      <Button variant="link" class="p-0 h-auto" @click="handleViewDetail(row)">详情</Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="flex justify-end items-center gap-4 mt-4">
              <span class="text-sm text-gray-600">共 {{ pagination.total }} 条</span>
              <div class="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="pagination.page === 1"
                  @click="pagination.page--; fetchData()"
                >
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="pagination.page * pagination.pageSize >= pagination.total"
                  @click="pagination.page++; fetchData()"
                >
                  下一页
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>考核等级分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div ref="pieChartRef" class="h-[300px] w-full"></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>考核趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div ref="lineChartRef" class="h-[300px] w-full"></div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="assessmentDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>添加考核记录</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div>
            <Label class="mb-1 block">技师</Label>
            <Select v-model="assessmentForm.technicianId">
              <SelectTrigger>
                <SelectValue placeholder="选择技师" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                  {{ tech.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label class="mb-1 block">考核类型</Label>
            <Select v-model="assessmentForm.assessmentType">
              <SelectTrigger>
                <SelectValue placeholder="选择考核类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skill">技能考核</SelectItem>
                <SelectItem value="theory">理论考核</SelectItem>
                <SelectItem value="practical">实操考核</SelectItem>
                <SelectItem value="comprehensive">综合考核</SelectItem>
                <SelectItem value="performance">绩效考核</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="mb-1 block">考核分数</Label>
              <Input v-model.number="assessmentForm.score" type="number" min="0" max="100" />
            </div>
            <div>
              <Label class="mb-1 block">考核日期</Label>
              <Input v-model="assessmentForm.assessmentDate" type="date" />
            </div>
          </div>

          <div>
            <Label class="mb-1 block">考核人</Label>
            <Input v-model="assessmentForm.assessor" placeholder="请输入考核人" />
          </div>

          <div>
            <Label class="mb-1 block">备注</Label>
            <textarea
              v-model="assessmentForm.remark"
              rows="3"
              class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入备注"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="assessmentDialogVisible = false">取消</Button>
          <Button :disabled="submitting" @click="handleAssessmentSubmit">
            {{ submitting ? '提交中...' : '确定' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>考核详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentAssessment" class="py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">技师</span>
              <span>{{ currentAssessment.technicianName }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">考核类型</span>
              <span>{{ getTypeLabel(currentAssessment.assessmentType) }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">分数</span>
              <span>{{ currentAssessment.score }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">等级</span>
              <Badge :variant="getLevelBadgeVariant(currentAssessment.performanceLevel)">
                {{ currentAssessment.performanceLevel }}
              </Badge>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">考核日期</span>
              <span>{{ currentAssessment.assessmentDate }}</span>
            </div>
            <div class="flex border-b pb-2">
              <span class="text-gray-500 w-24">考核人</span>
              <span>{{ currentAssessment.assessor }}</span>
            </div>
            <div class="flex border-b pb-2 col-span-2">
              <span class="text-gray-500 w-24">备注</span>
              <span>{{ currentAssessment.remark || '-' }}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Search, RefreshCw, Plus } from 'lucide-vue-next'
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
  
  window.addEventListener('resize', () => {
    pieChart?.resize()
    lineChart?.resize()
  })
})
</script>
