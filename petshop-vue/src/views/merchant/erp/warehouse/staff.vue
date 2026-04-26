<template>
  <div class="staff-page">
    <el-card shadow="never">
      <!-- 统计卡片 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
                <el-icon :size="32"><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ staffStats.total }}</div>
                <div class="stat-label">总人数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
                <el-icon :size="32"><UserFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ staffStats.onDuty }}</div>
                <div class="stat-label">在岗人数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
                <el-icon :size="32"><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ staffStats.avgPerformance }}</div>
                <div class="stat-label">平均绩效</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%)">
                <el-icon :size="32"><Finished /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ staffStats.todayTasks }}</div>
                <div class="stat-label">今日任务</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 搜索和筛选 -->
      <div class="search-area">
        <el-form :model="searchForm" inline>
          <el-form-item label="姓名">
            <el-input
              v-model="searchForm.name"
              placeholder="请输入姓名"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="岗位">
            <el-select
              v-model="searchForm.position"
              placeholder="请选择岗位"
              clearable
              style="width: 150px"
            >
              <el-option label="仓库管理员" value="admin" />
              <el-option label="拣货员" value="picker" />
              <el-option label="理货员" value="stocker" />
              <el-option label="质检员" value="inspector" />
              <el-option label="叉车司机" value="forklift" />
            </el-select>
          </el-form-item>
          <el-form-item label="负责区域">
            <el-input
              v-model="searchForm.zone"
              placeholder="请输入区域"
              clearable
              style="width: 120px"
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
          </el-form-item>
        </el-form>
      </div>

      <!-- 操作按钮 -->
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          添加人员
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出报表
        </el-button>
      </div>

      <!-- 人员列表表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        border
      >
        <el-table-column prop="id" label="工号" width="100" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="avatar" label="头像" width="60" align="center">
          <template #default="{ row }">
            <el-avatar :src="row.avatar || ''" :size="40">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="position" label="岗位" width="120">
          <template #default="{ row }">
            <el-tag :type="getPositionTag(row.position)">
              {{ getPositionLabel(row.position) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="zone" label="负责区域" width="100" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'on_duty' ? 'success' : 'info'">
              {{ row.status === 'on_duty' ? '在岗' : '离岗' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="performanceScore" label="绩效得分" width="100" align="right">
          <template #default="{ row }">
            <el-tag :type="getPerformanceTag(row.performanceScore)" effect="dark">
              {{ row.performanceScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="绩效详情" min-width="200">
          <template #default="{ row }">
            <div class="performance-detail">
              <span>拣货：{{ row.pickCount }}</span>
              <span>准确率：{{ row.accuracyRate }}%</span>
              <span>效率：{{ row.efficiency }}%</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">详情</el-button>
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="primary" @click="handleAssignTask(row)">分配任务</el-button>
            <el-button
              link
              :type="row.status === 'on_duty' ? 'warning' : 'success'"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'on_duty' ? '设为离岗' : '设为在岗' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-area">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 人员详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="人员详情"
      width="900px"
      destroy-on-close
    >
      <el-tabs>
        <el-tab-pane label="基本信息">
          <el-descriptions :column="2" border v-if="currentStaff">
            <el-descriptions-item label="工号">{{ currentStaff.id }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ currentStaff.name }}</el-descriptions-item>
            <el-descriptions-item label="岗位">
              <el-tag>{{ getPositionLabel(currentStaff.position) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="负责区域">{{ currentStaff.zone }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ currentStaff.phone }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ currentStaff.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="currentStaff.status === 'on_duty' ? 'success' : 'info'">
                {{ currentStaff.status === 'on_duty' ? '在岗' : '离岗' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="入职日期">{{ currentStaff.joinDate }}</el-descriptions-item>
            <el-descriptions-item label="绩效得分" :span="2">
              <el-progress
                :percentage="currentStaff.performanceScore"
                :status="currentStaff.performanceScore >= 90 ? 'success' : undefined"
              />
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane label="绩效统计">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-item-value">{{ currentStaff?.pickCount || 0 }}</div>
                <div class="stat-item-label">累计拣货量 (件)</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-item-value">{{ currentStaff?.accuracyRate || 0 }}%</div>
                <div class="stat-item-label">拣货准确率</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-item-value">{{ currentStaff?.efficiency || 0 }}%</div>
                <div class="stat-item-label">工作效率</div>
              </div>
            </el-col>
          </el-row>
          <el-divider />
          <div ref="performanceChartRef" class="chart-container"></div>
        </el-tab-pane>

        <el-tab-pane label="工作记录">
          <el-table :data="workRecords" border>
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="taskType" label="任务类型" width="120" />
            <el-table-column prop="quantity" label="完成数量" width="100" align="right" />
            <el-table-column prop="accuracy" label="准确率" width="100" align="right" />
            <el-table-column prop="duration" label="耗时 (分钟)" width="100" align="right" />
            <el-table-column prop="rating" label="评分" width="80" align="center">
              <template #default="{ row }">
                <el-rate v-model="row.rating" disabled />
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 添加/编辑人员对话框 -->
    <el-dialog
      v-model="formDialogVisible"
      :title="formDialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="岗位" prop="position">
          <el-select v-model="formData.position" placeholder="请选择岗位" style="width: 100%">
            <el-option label="仓库管理员" value="admin" />
            <el-option label="拣货员" value="picker" />
            <el-option label="理货员" value="stocker" />
            <el-option label="质检员" value="inspector" />
            <el-option label="叉车司机" value="forklift" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责区域" prop="zone">
          <el-input v-model="formData.zone" placeholder="请输入负责区域" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="on_duty">在岗</el-radio>
            <el-radio label="off_duty">离岗</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 分配任务对话框 -->
    <el-dialog
      v-model="taskDialogVisible"
      title="分配任务"
      width="600px"
    >
      <el-form :model="taskForm" label-width="100px">
        <el-form-item label="任务类型">
          <el-select v-model="taskForm.type" placeholder="请选择任务类型" style="width: 100%">
            <el-option label="拣货任务" value="pick" />
            <el-option label="理货任务" value="stock" />
            <el-option label="盘点任务" value="check" />
            <el-option label="质检任务" value="inspect" />
          </el-select>
        </el-form-item>
        <el-form-item label="任务区域">
          <el-input v-model="taskForm.zone" placeholder="请输入任务区域" />
        </el-form-item>
        <el-form-item label="任务数量">
          <el-input-number v-model="taskForm.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="截止时间">
          <el-date-picker
            v-model="taskForm.deadline"
            type="datetime"
            placeholder="选择截止时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="taskForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAssignTaskConfirm">分配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Plus, Download, User, UserFilled, TrendCharts, Finished } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import type { FormInstance, FormRules } from 'element-plus'

// 类型定义
interface Staff {
  id: number
  name: string
  avatar?: string
  position: string
  zone: string
  phone: string
  email?: string
  status: string
  joinDate: string
  performanceScore: number
  pickCount: number
  accuracyRate: number
  efficiency: number
}

interface WorkRecord {
  date: string
  taskType: string
  quantity: number
  accuracy: number
  duration: number
  rating: number
}

// 人员统计
const staffStats = reactive({
  total: 0,
  onDuty: 0,
  avgPerformance: 0,
  todayTasks: 0
})

// 搜索表单
const searchForm = reactive({
  name: '',
  position: '',
  zone: ''
})

// 表格数据
const tableData = ref<Staff[]>([])
const loading = ref(false)

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const formDialogVisible = ref(false)
const taskDialogVisible = ref(false)
const formDialogTitle = ref('添加人员')
const currentStaff = ref<Staff | null>(null)

// 表单
const formRef = ref<FormInstance>()
const submitting = ref(false)
const formData = reactive<Staff>({
  id: 0,
  name: '',
  position: 'picker',
  zone: '',
  phone: '',
  email: '',
  status: 'on_duty',
  joinDate: '',
  performanceScore: 0,
  pickCount: 0,
  accuracyRate: 0,
  efficiency: 0
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  position: [{ required: true, message: '请选择岗位', trigger: 'change' }],
  zone: [{ required: true, message: '请输入负责区域', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

// 任务表单
const taskForm = reactive({
  type: 'pick',
  zone: '',
  quantity: 1,
  deadline: '',
  remark: ''
})

// 工作记录
const workRecords = ref<WorkRecord[]>([])

// 图表
const performanceChartRef = ref<HTMLElement | null>(null)
let performanceChart: ECharts | null = null

// 岗位标签映射
const getPositionTag = (position: string) => {
  const tagMap: Record<string, any> = {
    admin: '',
    picker: 'success',
    stocker: 'warning',
    inspector: 'info',
    forklift: 'danger'
  }
  return tagMap[position] || ''
}

// 岗位标签文本
const getPositionLabel = (position: string) => {
  const labelMap: Record<string, string> = {
    admin: '仓库管理员',
    picker: '拣货员',
    stocker: '理货员',
    inspector: '质检员',
    forklift: '叉车司机'
  }
  return labelMap[position] || position
}

// 绩效标签
const getPerformanceTag = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return ''
  if (score >= 60) return 'warning'
  return 'danger'
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // TODO: 调用后端 API
    // 模拟数据
    staffStats.total = 25
    staffStats.onDuty = 18
    staffStats.avgPerformance = 87
    staffStats.todayTasks = 45

    tableData.value = [
      {
        id: 1001,
        name: '张三',
        position: 'picker',
        zone: 'A 区',
        phone: '13800138001',
        email: 'zhangsan@example.com',
        status: 'on_duty',
        joinDate: '2023-01-15',
        performanceScore: 92,
        pickCount: 1580,
        accuracyRate: 99.5,
        efficiency: 95
      },
      {
        id: 1002,
        name: '李四',
        position: 'stocker',
        zone: 'B 区',
        phone: '13800138002',
        status: 'on_duty',
        joinDate: '2023-02-20',
        performanceScore: 88,
        pickCount: 0,
        accuracyRate: 98.2,
        efficiency: 90
      },
      {
        id: 1003,
        name: '王五',
        position: 'inspector',
        zone: 'C 区',
        phone: '13800138003',
        status: 'off_duty',
        joinDate: '2023-03-10',
        performanceScore: 85,
        pickCount: 0,
        accuracyRate: 99.8,
        efficiency: 88
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadData()
}

// 重置
const handleReset = () => {
  searchForm.name = ''
  searchForm.position = ''
  searchForm.zone = ''
  handleSearch()
}

// 查看详情
const handleView = (row: Staff) => {
  currentStaff.value = row
  workRecords.value = [
    { date: '2024-01-20', taskType: '拣货', quantity: 150, accuracy: 99.5, duration: 45, rating: 5 },
    { date: '2024-01-19', taskType: '拣货', quantity: 180, accuracy: 98.9, duration: 50, rating: 5 },
    { date: '2024-01-18', taskType: '理货', quantity: 200, accuracy: 99.2, duration: 60, rating: 4 }
  ]
  dialogVisible.value = true
  
  nextTick(() => {
    initPerformanceChart()
  })
}

// 初始化绩效图表
const initPerformanceChart = () => {
  if (!performanceChartRef.value) return

  performanceChart = echarts.init(performanceChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['拣货量', '准确率', '效率']
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: [
      {
        type: 'value',
        name: '拣货量',
        min: 0,
        max: 300
      },
      {
        type: 'value',
        name: '百分比',
        min: 0,
        max: 100
      }
    ],
    series: [
      {
        name: '拣货量',
        type: 'bar',
        data: [150, 180, 160, 200, 170, 140, 130]
      },
      {
        name: '准确率',
        type: 'line',
        yAxisIndex: 1,
        data: [99.5, 98.9, 99.2, 99.0, 98.8, 99.3, 99.1]
      },
      {
        name: '效率',
        type: 'line',
        yAxisIndex: 1,
        data: [95, 92, 94, 96, 93, 91, 90]
      }
    ]
  }

  performanceChart.setOption(option)
}

// 添加
const handleAdd = () => {
  formDialogTitle.value = '添加人员'
  Object.assign(formData, {
    id: 0,
    name: '',
    position: 'picker',
    zone: '',
    phone: '',
    email: '',
    status: 'on_duty'
  })
  formRef.value?.clearValidate()
  formDialogVisible.value = true
}

// 编辑
const handleEdit = (row: Staff) => {
  formDialogTitle.value = '编辑人员'
  Object.assign(formData, row)
  formRef.value?.clearValidate()
  formDialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success(formData.id ? '更新成功' : '添加成功')
      formDialogVisible.value = false
      loadData()
    } catch (error) {
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

// 切换状态
const handleToggleStatus = async (row: Staff) => {
  const newStatus = row.status === 'on_duty' ? 'off_duty' : 'on_duty'
  row.status = newStatus
  ElMessage.success('状态已更新')
}

// 分配任务
const handleAssignTask = (row: Staff) => {
  currentStaff.value = row
  taskDialogVisible.value = true
}

// 确认分配任务
const handleAssignTaskConfirm = () => {
  ElMessage.success('任务分配成功')
  taskDialogVisible.value = false
}

// 导出
const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

// 分页变化
const handleSizeChange = () => loadData()
const handlePageChange = () => loadData()

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  if (performanceChart) {
    performanceChart.resize()
  }
}

onMounted(async () => {
  await loadData()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped lang="scss">
.staff-page {
  padding: 20px;
  
  .stats-row {
    margin-bottom: 20px;
    
    .stat-card {
      border-radius: 8px;
      
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .stat-icon {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        
        .stat-info {
          flex: 1;
          
          .stat-value {
            font-size: 28px;
            font-weight: bold;
            color: #303133;
            line-height: 1;
            margin-bottom: 4px;
          }
          
          .stat-label {
            font-size: 14px;
            color: #909399;
          }
        }
      }
    }
  }
  
  .search-area {
    margin-bottom: 20px;
  }
  
  .toolbar {
    margin-bottom: 16px;
  }
  
  .pagination-area {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .performance-detail {
    display: flex;
    gap: 16px;
    font-size: 13px;
    color: #606266;
  }
  
  .stat-item {
    text-align: center;
    padding: 20px;
    
    .stat-item-value {
      font-size: 32px;
      font-weight: bold;
      color: #303133;
      margin-bottom: 8px;
    }
    
    .stat-item-label {
      font-size: 14px;
      color: #909399;
    }
  }
  
  .chart-container {
    height: 300px;
    width: 100%;
  }
}
</style>
