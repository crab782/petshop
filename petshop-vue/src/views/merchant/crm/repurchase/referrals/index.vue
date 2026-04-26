<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard, ElTable, ElTableColumn, ElButton, ElForm, ElFormItem, ElInput,
  ElMessage, ElPagination, ElSelect, ElOption, ElTag, ElDatePicker,
  ElRow, ElCol, ElSpace, ElEmpty, ElDialog, ElDescriptions, ElDescriptionsItem,
  ElAvatar, ElTabs, ElTabPane
} from 'element-plus'
import {
  Search, Refresh, Gift, Check, Download
} from '@element-plus/icons-vue'
import {
  getReferrals, sendReferralReward, type Referral, type ReferralListParams
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'

const referrals = ref<Referral[]>([])
const selectedRows = ref<Referral[]>([])
const dialogVisible = ref(false)
const selectedReferral = ref<Referral | null>(null)

const queryParams = ref<ReferralListParams>({
  page: 1,
  pageSize: 10,
  status: undefined,
  startDate: undefined,
  endDate: undefined
})

const { loading, error, execute } = useAsync(getReferrals)
const pagination = usePagination(1, 10)

const stats = ref({
  total: 0,
  pending: 0,
  completed: 0,
  invalid: 0,
  totalReward: 0
})

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  pending: { text: '待处理', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  invalid: { text: '无效', type: 'info' }
}

const rewardStatusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' }> = {
  pending: { text: '待发放', type: 'warning' },
  sent: { text: '已发放', type: 'success' },
  failed: { text: '发放失败', type: 'danger' }
}

const fetchReferrals = async () => {
  const params: any = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    status: queryParams.value.status,
    startDate: queryParams.value.startDate,
    endDate: queryParams.value.endDate
  }

  const result = await execute(params)
  if (result) {
    referrals.value = result.data || []
    pagination.setTotal(result.total || 0)
    calculateStats()
  }

  if (error.value) {
    ElMessage.error('获取推荐记录列表失败')
  }
}

const calculateStats = () => {
  const list = referrals.value
  stats.value = {
    total: list.length,
    pending: list.filter(r => r.status === 'pending').length,
    completed: list.filter(r => r.status === 'completed').length,
    invalid: list.filter(r => r.status === 'invalid').length,
    totalReward: list.filter(r => r.status === 'completed').reduce((sum, r) => sum + (r.rewardAmount || 0), 0)
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchReferrals()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    status: undefined,
    startDate: undefined,
    endDate: undefined
  }
  pagination.reset()
  fetchReferrals()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchReferrals()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchReferrals()
}

const handleSelectionChange = (rows: Referral[]) => {
  selectedRows.value = rows
}

const handleSendReward = (row: Referral) => {
  selectedReferral.value = row
  dialogVisible.value = true
}

const handleConfirmReward = async () => {
  if (!selectedReferral.value) return

  try {
    await sendReferralReward(selectedReferral.value.id)
    ElMessage.success('奖励发放成功')
    dialogVisible.value = false
    fetchReferrals()
  } catch (error) {
    ElMessage.error('奖励发放失败')
  }
}

const handleExport = () => {
  ElMessage.success('导出功能开发中')
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchReferrals()
})
</script>

<template>
  <div class="referrals-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">推荐管理</span>
          <el-button type="success" :icon="Download" @click="handleExport">
            导出 Excel
          </el-button>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-cards">
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">总推荐数</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">待处理</div>
            <div class="stat-value warning">{{ stats.pending }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已完成</div>
            <div class="stat-value success">{{ stats.completed }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">无效推荐</div>
            <div class="stat-value info">{{ stats.invalid }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已发奖励</div>
            <div class="stat-value primary">¥{{ stats.totalReward.toFixed(2) }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="queryParams" inline>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待处理" value="pending" />
            <el-option label="已完成" value="completed" />
            <el-option label="无效" value="invalid" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
          <span class="mx-2">至</span>
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-space>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-space>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <el-table :data="referrals" stripe border>
        <el-table-column prop="id" label="推荐 ID" width="80" />
        <el-table-column prop="referrerName" label="推荐人" width="120" />
        <el-table-column prop="referredName" label="被推荐人" width="120" />
        <el-table-column prop="referredPhone" label="联系方式" width="150" />
        <el-table-column prop="status" label="推荐状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rewardAmount" label="奖励金额" width="100" align="center">
          <template #default="{ row }">
            ¥{{ (row.rewardAmount || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="rewardStatus" label="奖励状态" width="100">
          <template #default="{ row }">
            <el-tag :type="rewardStatusMap[row.rewardStatus]?.type" size="small">
              {{ rewardStatusMap[row.rewardStatus]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rewardTime" label="发放时间" width="160" />
        <el-table-column prop="createTime" label="推荐时间" width="160" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'completed' && row.rewardStatus === 'pending'"
              type="primary"
              size="small"
              :icon="Gift"
              @click="handleSendReward(row)"
            >
              发奖励
            </el-button>
            <el-tag v-else size="small" type="info">已处理</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page.value"
        v-model:page-size="pagination.pageSize.value"
        :total="pagination.total.value"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="发放推荐奖励"
      width="500px"
    >
      <el-result
        v-if="selectedReferral"
        icon="success"
        title="确认发放奖励"
        :sub-title="`向 ${selectedReferral.referrerName} 发放奖励 ¥${(selectedReferral.rewardAmount || 0).toFixed(2)}`"
      >
        <template #extra>
          <el-space>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" :icon="Gift" @click="handleConfirmReward">确认发放</el-button>
          </el-space>
        </template>
      </el-result>
    </el-dialog>
  </div>
</template>

<style scoped>
.referrals-page {
  padding: 20px;
}

.title-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.stats-cards {
  margin-bottom: 16px;
}

.stat-card {
  text-align: center;
}

.stat-content {
  padding: 10px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
}

.stat-value.warning {
  color: #e6a23c;
}

.stat-value.primary {
  color: #409eff;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.info {
  color: #909399;
}

.filter-card {
  margin-bottom: 16px;
}

.table-card {
  min-height: 500px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>
