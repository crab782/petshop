<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getPerformances,
  getPerformanceById,
  addPerformance,
  updatePerformance,
  deletePerformance,
  getKPIS,
  addKPI,
  updateKPI,
  deleteKPI,
  getPerformanceStats,
  getOperationUsers,
  type Performance,
  type KPI,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, Refresh, Plus, Delete, View, Setting, TrendCharts } from '@element-plus/icons-vue'

const loading = ref(false)
const performanceList = ref<Performance[]>([])
const kpiList = ref<KPI[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const periodFilter = ref('')
const gradeFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const kpiDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentPerformance = ref<Performance | null>(null)
const currentKPI = ref<KPI | null>(null)
const isEditKPI = ref(false)
const statsData = ref<any>({})

const formData = ref({
  name: '',
  description: '',
  targetValue: 0,
  weight: 0,
  unit: ''
})

const formRef = ref()

const rules = {
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
  targetValue: [{ required: true, message: '请输入目标值', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入权重', trigger: 'blur' }]
}

const filteredPerformance = computed(() => {
  let result = performanceList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }
  
  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }
  
  if (periodFilter.value) {
    result = result.filter(item => item.period === periodFilter.value)
  }
  
  if (gradeFilter.value) {
    result = result.filter(item => item.grade === gradeFilter.value)
  }
  
  return result
})

const paginatedPerformance = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredPerformance.value.length
  return filteredPerformance.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.name,
    value: user.id.toString()
  }))
})

const gradeMap: Record<string, { label: string; type: string }> = {
  A: { label: 'A', type: 'success' },
  B: { label: 'B', type: 'primary' },
  C: { label: 'C', type: 'info' },
  D: { label: 'D', type: 'warning' },
  E: { label: 'E', type: 'danger' }
}

const periodTypeMap: Record<string, string> = {
  monthly: '月度',
  quarterly: '季度',
  yearly: '年度'
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  periodFilter.value = ''
  gradeFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewDetail = async (row: Performance) => {
  currentPerformance.value = row
  try {
    const data = await getPerformanceById(row.id)
    currentPerformance.value = data
    ElMessage.success('加载成功')
  } catch (error) {
    ElMessage.error('加载详情失败')
  }
}

const handleDelete = async (row: Performance) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 ${row.userName} 的 ${row.period} 绩效考核吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deletePerformance(row.id)
    ElMessage.success('删除成功')
    loadPerformances()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleViewKPI = () => {
  kpiDialogVisible.value = true
}

const handleAddKPI = () => {
  isEditKPI.value = false
  currentKPI.value = null
  formData.value = {
    name: '',
    description: '',
    targetValue: 0,
    weight: 0,
    unit: ''
  }
  kpiDialogVisible.value = true
}

const handleEditKPI = (row: KPI) => {
  isEditKPI.value = true
  currentKPI.value = row
  formData.value = {
    name: row.name,
    description: row.description || '',
    targetValue: row.targetValue,
    weight: row.weight,
    unit: row.unit || ''
  }
}

const handleDeleteKPI = async (row: KPI) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 KPI 指标 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteKPI(row.id)
    ElMessage.success('删除成功')
    loadKPIs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSubmitKPI = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    try {
      if (isEditKPI.value && currentKPI.value) {
        await updateKPI(currentKPI.value.id, {
          name: formData.value.name,
          description: formData.value.description,
          targetValue: formData.value.targetValue,
          weight: formData.value.weight,
          unit: formData.value.unit
        })
        ElMessage.success('更新成功')
      } else {
        await addKPI({
          name: formData.value.name,
          description: formData.value.description,
          targetValue: formData.value.targetValue,
          weight: formData.value.weight,
          unit: formData.value.unit,
          status: 'active'
        })
        ElMessage.success('添加成功')
      }
      kpiDialogVisible.value = false
      loadKPIs()
    } catch (error) {
      ElMessage.error(isEditKPI.value ? '更新失败' : '添加失败')
    }
  })
}

const handleViewStats = async () => {
  statsDialogVisible.value = true
  loading.value = true
  try {
    const params: any = {}
    if (periodFilter.value) {
      params.period = periodFilter.value
    }
    const data = await getPerformanceStats(params)
    statsData.value = data
  } catch (error) {
    ElMessage.error('加载统计失败')
  } finally {
    loading.value = false
  }
}

const loadPerformances = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (periodFilter.value) {
      params.period = periodFilter.value
    }
    if (gradeFilter.value) {
      params.grade = gradeFilter.value
    }
    const data = await getPerformances(params)
    performanceList.value = data
    pagination.value.total = data.length
  } catch (error) {
    ElMessage.error('加载绩效考核列表失败')
  } finally {
    loading.value = false
  }
}

const loadKPIs = async () => {
  try {
    const data = await getKPIS()
    kpiList.value = data
  } catch (error) {
    ElMessage.error('加载 KPI 列表失败')
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data
  } catch (error) {
    ElMessage.error('加载用户列表失败')
  }
}

const generatePeriodOptions = () => {
  const periods: string[] = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    periods.push(`${year}-${month}`)
  }
  return periods
}

const periodOptions = generatePeriodOptions()

onMounted(() => {
  loadUsers()
  loadPerformances()
  loadKPIs()
})
</script>

<template>
  <div class="operation-performance-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>绩效考核</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入人员姓名"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="人员筛选">
          <el-select
            v-model="userFilter"
            placeholder="全部人员"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in userOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="考核周期">
          <el-select
            v-model="periodFilter"
            placeholder="全部周期"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="period in periodOptions"
              :key="period"
              :label="period"
              :value="period"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="等级筛选">
          <el-select
            v-model="gradeFilter"
            placeholder="全部等级"
            clearable
            style="width: 120px"
          >
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="C" value="C" />
            <el-option label="D" value="D" />
            <el-option label="E" value="E" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="info" :icon="Setting" @click="handleViewKPI">
            KPI 设置
          </el-button>
          <el-button type="success" :icon="TrendCharts" @click="handleViewStats">
            绩效统计
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedPerformance"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="人员" min-width="120" />
        <el-table-column prop="period" label="考核周期" width="120" />
        <el-table-column prop="periodType" label="周期类型" width="100">
          <template #default="{ row }">
            {{ periodTypeMap[row.periodType] || row.periodType }}
          </template>
        </el-table-column>
        <el-table-column prop="kpiScore" label="KPI 得分" width="100">
          <template #default="{ row }">
            {{ row.kpiScore.toFixed(1) }}
          </template>
        </el-table-column>
        <el-table-column prop="performanceScore" label="绩效得分" width="100">
          <template #default="{ row }">
            {{ row.performanceScore.toFixed(1) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalScore" label="总分" width="100">
          <template #default="{ row }">
            <span style="color: #67c23a; font-weight: bold">
              {{ row.totalScore.toFixed(1) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="grade" label="等级" width="80">
          <template #default="{ row }">
            <el-tag
              :type="gradeMap[row.grade]?.type || 'info'"
              size="small"
            >
              {{ gradeMap[row.grade]?.label || row.grade }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              v-if="row.status === 'submitted'"
              type="success"
              size="small"
            >
              已提交
            </el-tag>
            <el-tag
              v-else-if="row.status === 'approved'"
              type="primary"
              size="small"
            >
              已批准
            </el-tag>
            <el-tag v-else type="info" size="small">
              草稿
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="评语" min-width="150">
          <template #default="{ row }">
            {{ row.comment || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="info"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="kpiDialogVisible"
      :title="isEditKPI ? '编辑 KPI' : 'KPI 设置'"
      width="900px"
    >
      <div class="kpi-toolbar">
        <el-button type="primary" :icon="Plus" @click="handleAddKPI">
          添加 KPI
        </el-button>
      </div>

      <el-table
        :data="kpiList"
        stripe
        style="width: 100%; margin-top: 16px"
      >
        <el-table-column prop="name" label="指标名称" min-width="200" />
        <el-table-column prop="description" label="描述" min-width="200">
          <template #default="{ row }">
            {{ row.description || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="targetValue" label="目标值" width="100">
          <template #default="{ row }">
            {{ row.targetValue }}{{ row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="weight" label="权重" width="80">
          <template #default="{ row }">
            {{ (row.weight * 100).toFixed(0) }}%
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag
              v-if="row.status === 'active'"
              type="success"
              size="small"
            >
              启用
            </el-tag>
            <el-tag v-else type="info" size="small">
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleEditKPI(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDeleteKPI(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog
      v-model="statsDialogVisible"
      title="绩效统计"
      width="900px"
    >
      <el-row :gutter="20">
        <el-col :span="8">
          <el-statistic title="平均总分" :value="statsData.avgTotalScore || 0" :precision="1">
            <template #suffix>分</template>
          </el-statistic>
        </el-col>
        <el-col :span="8">
          <el-statistic title="参与人数" :value="statsData.totalUsers || 0" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="考核次数" :value="statsData.totalPerformances || 0" />
        </el-col>
      </el-row>

      <el-divider />

      <h4>等级分布</h4>
      <el-table :data="statsData.gradeDistribution || []" stripe>
        <el-table-column prop="grade" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="gradeMap[row.grade]?.type || 'info'" size="small">
              {{ row.grade }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="count" label="人数" />
        <el-table-column prop="percentage" label="占比">
          <template #default="{ row }">
            {{ row.percentage }}%
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.operation-performance-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.kpi-toolbar {
  margin-bottom: 16px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
