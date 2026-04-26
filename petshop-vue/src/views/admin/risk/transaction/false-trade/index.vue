<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption, ElPagination, ElDialog, ElForm, ElFormItem, ElRate } from 'element-plus'
import { Search, Refresh, View, Check, Close } from '@element-plus/icons-vue'
import { getTransactionRiskList, handleTransactionRisk, type TransactionRisk } from '@/api/risk/transaction-control'

const loading = ref(false)
const dialogVisible = ref(false)
const currentRisk = ref<TransactionRisk | null>(null)
const handleForm = ref({
  handleResult: '',
  status: 'handled' as 'handled' | 'ignored'
})

const searchForm = ref({
  keyword: '',
  riskType: '',
  status: '',
  riskLevel: '',
  startDate: '',
  endDate: ''
})

const pagination = ref({
  page: 0,
  pageSize: 20,
  total: 0
})

const riskList = ref<TransactionRisk[]>([])

const riskTypeOptions = [
  { value: 'brush_order', label: '刷单' },
  { value: 'malicious', label: '恶意订单' },
  { value: 'abnormal_payment', label: '异常支付' },
  { value: 'frequent_cancel', label: '频繁取消' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'investigating', label: '调查中' },
  { value: 'handled', label: '已处理' },
  { value: 'ignored', label: '已忽略' }
]

const riskLevelOptions = [
  { value: 'low', label: '低风险' },
  { value: 'medium', label: '中风险' },
  { value: 'high', label: '高风险' },
  { value: 'critical', label: '严重' }
]

const getRiskLevelColor = (level: string) => {
  const colors: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return colors[level] || 'info'
}

const getRiskLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    critical: '严重'
  }
  return texts[level] || '未知'
}

const getRiskScoreColor = (score: number) => {
  if (score >= 80) return '#F56C6C'
  if (score >= 60) return '#E6A23C'
  if (score >= 40) return '#409EFF'
  return '#67C23A'
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    investigating: 'primary',
    handled: 'success',
    ignored: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    investigating: '调查中',
    handled: '已处理',
    ignored: '已忽略'
  }
  return texts[status] || '未知'
}

const fetchRiskList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.value.keyword,
      status: searchForm.value.status,
      riskType: searchForm.value.riskType,
      riskLevel: searchForm.value.riskLevel,
      startDate: searchForm.value.startDate,
      endDate: searchForm.value.endDate
    }
    
    const response = await getTransactionRiskList(params as any)
    riskList.value = response.data || []
    pagination.value.total = response.data?.length || 0
  } catch (error) {
    ElMessage.error('获取风险列表失败')
    console.error('Error fetching risk list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.page = 0
  fetchRiskList()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    riskType: '',
    status: '',
    riskLevel: '',
    startDate: '',
    endDate: ''
  }
  pagination.value.page = 0
  fetchRiskList()
}

const handlePageChange = (page: number) => {
  pagination.value.page = page - 1
  fetchRiskList()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.value.pageSize = pageSize
  pagination.value.page = 0
  fetchRiskList()
}

const handleViewDetail = (risk: TransactionRisk) => {
  currentRisk.value = risk
  dialogVisible.value = true
  handleForm.value = {
    handleResult: '',
    status: 'handled'
  }
}

const handleConfirmRisk = async (risk: TransactionRisk) => {
  try {
    await handleTransactionRisk(risk.id, {
      handleResult: '确认为风险交易',
      status: 'handled'
    })
    ElMessage.success('已确认为风险交易')
    fetchRiskList()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error confirming risk:', error)
  }
}

const handleExcludeRisk = async (risk: TransactionRisk) => {
  try {
    await handleTransactionRisk(risk.id, {
      handleResult: '排除嫌疑',
      status: 'ignored'
    })
    ElMessage.success('已排除嫌疑')
    fetchRiskList()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error excluding risk:', error)
  }
}

const handleSubmitHandle = async () => {
  if (!currentRisk.value) return
  
  if (!handleForm.value.handleResult.trim()) {
    ElMessage.warning('请填写处理结果')
    return
  }

  try {
    await handleTransactionRisk(currentRisk.value.id, handleForm.value)
    ElMessage.success('处理成功')
    dialogVisible.value = false
    fetchRiskList()
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('Error handling risk:', error)
  }
}

const handleDialogClose = () => {
  currentRisk.value = null
  handleForm.value = {
    handleResult: '',
    status: 'handled'
  }
}

onMounted(() => {
  fetchRiskList()
})
</script>

<template>
  <div class="false-trade-page">
    <el-card shadow="hover" class="search-card">
      <div class="search-form">
        <div class="search-row">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索交易 ID、用户、商家"
            prefix-icon="Search"
            clearable
            style="width: 300px"
            @keyup.enter="handleSearch"
          />
          <el-select
            v-model="searchForm.riskType"
            placeholder="风险类型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in riskTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-select
            v-model="searchForm.status"
            placeholder="处理状态"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-select
            v-model="searchForm.riskLevel"
            placeholder="风险级别"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in riskLevelOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </div>
        <div class="search-row">
          <el-input
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 180px"
          />
          <span class="date-separator">至</span>
          <el-input
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 180px"
          />
          <div class="search-actions">
            <el-button type="primary" :icon="Search" @click="handleSearch">
              搜索
            </el-button>
            <el-button :icon="Refresh" @click="handleReset">
              重置
            </el-button>
            <el-button type="success" :icon="Refresh" @click="fetchRiskList">
              刷新
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">可疑交易列表</h2>
          <div class="header-actions">
            <el-tag type="info">
              共 {{ pagination.total }} 条记录
            </el-tag>
          </div>
        </div>
      </template>

      <el-table
        :data="riskList"
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="交易编号" width="180" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column prop="merchantName" label="商家" width="150" />
        <el-table-column label="风险评分" width="120">
          <template #default="{ row }">
            <span
              class="risk-score"
              :style="{ color: getRiskScoreColor(row.riskScore) }"
            >
              {{ row.riskScore }}分
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="riskType" label="风险类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="warning">
              {{ riskTypeOptions.find(opt => opt.value === row.riskType)?.label || row.riskType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskLevel" label="风险级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelColor(row.riskLevel)" size="small">
              {{ getRiskLevelText(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发现时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              link
              size="small"
              :icon="Check"
              @click="handleConfirmRisk(row)"
            >
              确认风险
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="info"
              link
              size="small"
              :icon="Close"
              @click="handleExcludeRisk(row)"
            >
              排除嫌疑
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
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="交易风险详情"
      width="800px"
      @close="handleDialogClose"
    >
      <div v-if="currentRisk" class="risk-detail">
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="交易编号">
            {{ currentRisk.orderNo }}
          </el-descriptions-item>
          <el-descriptions-item label="风险 ID">
            {{ currentRisk.id }}
          </el-descriptions-item>
          <el-descriptions-item label="用户">
            {{ currentRisk.userName }}
          </el-descriptions-item>
          <el-descriptions-item label="商家">
            {{ currentRisk.merchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="风险类型">
            <el-tag size="small">
              {{ riskTypeOptions.find(opt => opt.value === currentRisk.riskType)?.label || currentRisk.riskType }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="风险级别">
            <el-tag :type="getRiskLevelColor(currentRisk.riskLevel)" size="small">
              {{ getRiskLevelText(currentRisk.riskLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="风险评分">
            <span :style="{ color: getRiskScoreColor(currentRisk.riskScore), fontWeight: 'bold' }">
              {{ currentRisk.riskScore }}分
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentRisk.status)" size="small">
              {{ getStatusText(currentRisk.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="发现时间" :span="2">
            {{ currentRisk.createTime }}
          </el-descriptions-item>
          <el-descriptions-item label="风险描述" :span="2">
            {{ currentRisk.riskDescription || '暂无描述' }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="handle-section" v-if="currentRisk.status === 'pending'">
          <h3>处理操作</h3>
          <el-form :model="handleForm" label-width="100px">
            <el-form-item label="处理结果" required>
              <el-input
                v-model="handleForm.handleResult"
                type="textarea"
                :rows="3"
                placeholder="请输入处理结果说明"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmitHandle">
                提交处理
              </el-button>
              <el-button @click="dialogVisible = false">
                取消
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.false-trade-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card {
  border-radius: 8px;
  overflow: hidden;
}

.search-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-row {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.date-separator {
  color: #999999;
  font-size: 14px;
}

.search-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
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

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.risk-score {
  font-size: 14px;
  font-weight: 600;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.risk-detail {
  padding: 16px 0;
}

.handle-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.handle-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
}
</style>
