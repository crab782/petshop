<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface BrushOrder {
  id: number
  orderNo: string
  userId: number
  userName: string
  riskType: string
  riskScore: number
  status: string
  createdAt: string
}

const loading = ref(false)
const statsLoading = ref(false)
const chartVisible = ref(false)

const searchForm = reactive({
  orderNo: '',
  userName: '',
  riskType: '',
  status: ''
})

const pagination = reactive({
  page: 0,
  pageSize: 10,
  total: 0
})

const tableData = ref<BrushOrder[]>([])
const selectedRows = ref<BrushOrder[]>([])

const stats = ref({
  total: 0,
  confirmed: 0,
  falsePositive: 0,
  ignored: 0
})

const riskTypeOptions = [
  { value: 'frequent_order', label: '频繁下单' },
  { value: 'abnormal_time', label: '异常时间' },
  { value: 'same_address', label: '相同地址' },
  { value: 'bulk_purchase', label: '批量购买' },
  { value: 'new_user', label: '新用户异常' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'confirmed', label: '已确认' },
  { value: 'false_positive', label: '误报' },
  { value: 'ignored', label: '已忽略' }
]

const fetchBrushOrders = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.orderNo && { orderNo: searchForm.orderNo }),
      ...(searchForm.userName && { userName: searchForm.userName }),
      ...(searchForm.riskType && { riskType: searchForm.riskType }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/brush-orders?${params}`)
    if (!response.ok) throw new Error('获取刷单记录失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取刷单记录失败')
    console.error('Error fetching brush orders:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  statsLoading.value = true
  try {
    const response = await fetch('/api/risk-control/brush-orders/stats')
    if (!response.ok) throw new Error('获取统计数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value = data.data
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  } finally {
    statsLoading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 0
  fetchBrushOrders()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.userName = ''
  searchForm.riskType = ''
  searchForm.status = ''
  pagination.page = 0
  fetchBrushOrders()
}

const handleConfirm = (row: BrushOrder) => {
  ElMessageBox.confirm('确定要确认该订单为刷单行为吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/brush-orders/${row.id}/confirm`, {
        method: 'POST'
      })
      
      if (!response.ok) throw new Error('确认失败')
      
      ElMessage.success('已确认为刷单')
      fetchBrushOrders()
      fetchStats()
    } catch (error) {
      ElMessage.error('确认失败')
      console.error('Error confirming:', error)
    }
  })
}

const handleFalsePositive = (row: BrushOrder) => {
  ElMessageBox.confirm('确定要标记为误报吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/brush-orders/${row.id}/false-positive`, {
        method: 'POST'
      })
      
      if (!response.ok) throw new Error('标记失败')
      
      ElMessage.success('已标记为误报')
      fetchBrushOrders()
      fetchStats()
    } catch (error) {
      ElMessage.error('标记失败')
      console.error('Error marking false positive:', error)
    }
  })
}

const handleIgnore = (row: BrushOrder) => {
  ElMessageBox.confirm('确定要忽略该记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/brush-orders/${row.id}/ignore`, {
        method: 'POST'
      })
      
      if (!response.ok) throw new Error('忽略失败')
      
      ElMessage.success('已忽略')
      fetchBrushOrders()
      fetchStats()
    } catch (error) {
      ElMessage.error('忽略失败')
      console.error('Error ignoring:', error)
    }
  })
}

const handlePageChange = (page: number) => {
  pagination.page = page - 1
  fetchBrushOrders()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 0
  fetchBrushOrders()
}

const getRiskLevel = (score: number) => {
  if (score >= 90) return 'critical'
  if (score >= 70) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
}

const getRiskLevelType = (score: number) => {
  const level = getRiskLevel(score)
  const typeMap: Record<string, string> = {
    'low': 'info',
    'medium': 'warning',
    'high': 'danger',
    'critical': 'danger'
  }
  return typeMap[level] || 'info'
}

const getRiskLevelLabel = (score: number) => {
  const level = getRiskLevel(score)
  const labelMap: Record<string, string> = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'critical': '危急'
  }
  return labelMap[level] || '未知'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'pending': 'warning',
    'confirmed': 'danger',
    'false_positive': 'success',
    'ignored': 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getRiskTypeLabel = (type: string) => {
  const option = riskTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

onMounted(() => {
  fetchBrushOrders()
  fetchStats()
})
</script>

<template>
  <div class="brush-orders-page">
    <div class="stats-section" v-loading="statsLoading">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-orange-500/20">
                <i class="fa fa-exclamation-triangle text-orange-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-label">总记录数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-red-500/20">
                <i class="fa fa-check-circle text-red-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.confirmed }}</div>
                <div class="stat-label">已确认刷单</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-green-500/20">
                <i class="fa fa-times-circle text-green-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.falsePositive }}</div>
                <div class="stat-label">误报</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-gray-500/20">
                <i class="fa fa-eye-slash text-gray-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.ignored }}</div>
                <div class="stat-label">已忽略</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <h2 class="page-title">刷单监控</h2>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="订单号">
            <el-input 
              v-model="searchForm.orderNo" 
              placeholder="请输入订单号" 
              clearable
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="用户名">
            <el-input 
              v-model="searchForm.userName" 
              placeholder="请输入用户名" 
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="风险类型">
            <el-select v-model="searchForm.riskType" placeholder="请选择类型" clearable style="width: 150px">
              <el-option
                v-for="option in riskTypeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option
                v-for="option in statusOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-container" v-loading="loading">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="orderNo" label="订单号" width="150" />
          <el-table-column prop="userName" label="用户" width="120" />
          <el-table-column prop="riskType" label="风险类型" width="120">
            <template #default="{ row }">
              <span>{{ getRiskTypeLabel(row.riskType) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="riskScore" label="风险评分" width="100">
            <template #default="{ row }">
              <el-tag :type="getRiskLevelType(row.riskScore)" size="small">
                {{ row.riskScore }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="风险等级" width="100">
            <template #default="{ row }">
              <el-tag :type="getRiskLevelType(row.riskScore)" size="small">
                {{ getRiskLevelLabel(row.riskScore) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="发现时间" width="160" />
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button 
                v-if="row.status === 'pending'"
                type="success" 
                link 
                size="small" 
                @click="handleConfirm(row)"
              >
                <i class="fa fa-check"></i> 确认
              </el-button>
              <el-button 
                v-if="row.status === 'pending'"
                type="info" 
                link 
                size="small" 
                @click="handleFalsePositive(row)"
              >
                <i class="fa fa-times"></i> 误报
              </el-button>
              <el-button 
                v-if="row.status === 'pending'"
                type="warning" 
                link 
                size="small" 
                @click="handleIgnore(row)"
              >
                <i class="fa fa-eye-slash"></i> 忽略
              </el-button>
              <el-button 
                type="primary" 
                link 
                size="small"
              >
                <i class="fa fa-eye"></i> 详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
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
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.brush-orders-page {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stats-section {
  margin-bottom: 8px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999999;
  margin-top: 4px;
}

.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.search-form {
  margin-bottom: 20px;
}

.table-container {
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
