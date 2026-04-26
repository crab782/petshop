<template>
  <div class="assessment-container">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value">{{ stats.avgScore }}</div>
              <div class="stat-label">平均分数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #67C23A">{{ stats.passRate }}%</div>
              <div class="stat-label">通过率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总考核数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="技师">
          <el-select
            v-model="filterForm.technicianId"
            placeholder="选择技师"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="考核类型">
          <el-select
            v-model="filterForm.assessmentType"
            placeholder="选择类型"
            clearable
            style="width: 150px"
          >
            <el-option label="技能考核" value="skill" />
            <el-option label="理论考核" value="theory" />
            <el-option label="实操考核" value="practical" />
            <el-option label="综合考核" value="comprehensive" />
            <el-option label="绩效考核" value="performance" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button type="primary" @click="handleAddAssessment">
            <el-icon><Plus /></el-icon>
            添加考核
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card class="table-card">
          <el-table
            v-loading="loading"
            :data="tableData"
            border
            stripe
            style="width: 100%"
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="technicianName" label="技师" width="120" />
            <el-table-column prop="assessmentType" label="考核类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getTypeTag(row.assessmentType)">
                  {{ getTypeLabel(row.assessmentType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="score" label="分数" width="80" />
            <el-table-column prop="performanceLevel" label="等级" width="80">
              <template #default="{ row }">
                <el-tag :type="getLevelTag(row.performanceLevel)">
                  {{ row.performanceLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="assessmentDate" label="考核日期" width="120" />
            <el-table-column prop="assessor" label="考核人" width="120" />
            <el-table-column prop="remark" label="备注" width="200" show-overflow-tooltip />
            <el-table-column label="操作" fixed="right" width="120">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewDetail(row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.pageSize"
              :total="pagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchData"
              @current-change="fetchData"
            />
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span>考核等级分布</span>
          </template>
          <div ref="pieChartRef" class="chart"></div>
        </el-card>

        <el-card class="chart-card" style="margin-top: 20px">
          <template #header>
            <span>考核趋势</span>
          </template>
          <div ref="lineChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="assessmentDialogVisible"
      title="添加考核记录"
      width="600px"
    >
      <el-form
        ref="assessmentFormRef"
        :model="assessmentForm"
        :rules="assessmentRules"
        label-width="100px"
      >
        <el-form-item label="技师" prop="technicianId">
          <el-select
            v-model="assessmentForm.technicianId"
            placeholder="选择技师"
            style="width: 100%"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="考核类型" prop="assessmentType">
          <el-select v-model="assessmentForm.assessmentType" placeholder="选择考核类型" style="width: 100%">
            <el-option label="技能考核" value="skill" />
            <el-option label="理论考核" value="theory" />
            <el-option label="实操考核" value="practical" />
            <el-option label="综合考核" value="comprehensive" />
            <el-option label="绩效考核" value="performance" />
          </el-select>
        </el-form-item>
        <el-form-item label="考核分数" prop="score">
          <el-input-number
            v-model="assessmentForm.score"
            :min="0"
            :max="100"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="考核日期" prop="assessmentDate">
          <el-date-picker
            v-model="assessmentForm.assessmentDate"
            type="date"
            placeholder="选择考核日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="考核人" prop="assessor">
          <el-input v-model="assessmentForm.assessor" placeholder="请输入考核人" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="assessmentForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assessmentDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAssessmentSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="考核详情" width="600px">
      <div v-if="currentAssessment" class="assessment-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="技师">{{ currentAssessment.technicianName }}</el-descriptions-item>
          <el-descriptions-item label="考核类型">{{ getTypeLabel(currentAssessment.assessmentType) }}</el-descriptions-item>
          <el-descriptions-item label="分数">{{ currentAssessment.score }}</el-descriptions-item>
          <el-descriptions-item label="等级">
            <el-tag :type="getLevelTag(currentAssessment.performanceLevel)">
              {{ currentAssessment.performanceLevel }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="考核日期">{{ currentAssessment.assessmentDate }}</el-descriptions-item>
          <el-descriptions-item label="考核人">{{ currentAssessment.assessor }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentAssessment.remark || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import {
  getAssessments,
  createAssessment,
  getTechnicianList
} from '@/api/pms/technician'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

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
  dateRange: [] as string[]
})

const assessmentForm = reactive({
  technicianId: null as number | null,
  assessmentType: 'skill',
  score: 80,
  assessmentDate: '',
  assessor: '',
  remark: ''
})

const assessmentRules = reactive<FormRules>({
  technicianId: [{ required: true, message: '请选择技师', trigger: 'change' }],
  assessmentType: [{ required: true, message: '请选择考核类型', trigger: 'change' }],
  score: [{ required: true, message: '请输入考核分数', trigger: 'blur' }],
  assessmentDate: [{ required: true, message: '请选择考核日期', trigger: 'change' }],
  assessor: [{ required: true, message: '请输入考核人', trigger: 'blur' }]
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
    ElMessage.error('获取考核记录失败')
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
    ElMessage.error('获取技师列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.technicianId = null
  filterForm.assessmentType = ''
  filterForm.dateRange = []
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
    ElMessage.success('保存成功')
    assessmentDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const renderCharts = async () => {
  await nextTick()
  
  // 饼图 - 等级分布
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
  
  // 折线图 - 考核趋势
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
            color: '#409EFF'
          },
          areaStyle: {
            color: 'rgba(64, 158, 255, 0.2)'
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

const getTypeTag = (type: string): string => {
  const map: Record<string, string> = {
    skill: '',
    theory: 'success',
    practical: 'warning',
    comprehensive: 'danger',
    performance: 'info'
  }
  return map[type] || ''
}

const getLevelTag = (level: string): string => {
  const map: Record<string, string> = {
    A: 'success',
    B: '',
    C: 'warning',
    D: 'danger'
  }
  return map[level] || ''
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

<style scoped lang="scss">
.assessment-container {
  padding: 20px;

  .stats-cards {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      justify-content: center;
      align-items: center;

      .stat-info {
        text-align: center;

        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;
        }

        .stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }

  .filter-card {
    margin-bottom: 20px;

    .el-form {
      .el-form-item {
        margin-bottom: 0;
        margin-right: 20px;
      }
    }
  }

  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .chart-card {
    .chart {
      height: 300px;
      width: 100%;
    }
  }

  .assessment-detail {
    padding: 20px 0;
  }
}
</style>
