<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getIncentives,
  getIncentiveDetail,
  createIncentive,
  updateIncentive,
  deleteIncentive,
  toggleIncentiveStatus,
  getIncentiveRecords,
  getIncentiveStatistics,
  type Incentive,
  type IncentiveRecord,
  type IncentiveStats
} from '@/api/admin/crm/reputation'
import {
  Search,
  Refresh,
  View,
  Edit,
  Delete,
  Check,
  Close,
  Plus,
  Document,
  TrendCharts,
  Coin
} from '@element-plus/icons-vue'

const loading = ref(false)
const incentiveList = ref<Incentive[]>([])
const searchQuery = ref('')
const filterStatus = ref('')
const filterType = ref('')

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const editDialogVisible = ref(false)
const recordsDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentIncentive = ref<Incentive | null>(null)
const incentiveRecords = ref<IncentiveRecord[]>([])
const incentiveStats = ref<IncentiveStats | null>(null)

const formData = ref<Partial<Incentive>>({
  name: '',
  type: 'points',
  description: '',
  rule: {
    minRating: 5,
    minCommentLength: 0,
    requireImages: false,
    maxTimesPerUser: 1,
    validDays: 30
  },
  reward: {
    points: 0,
    cashAmount: 0,
    discountRate: 0,
    maxDiscount: 0
  },
  status: 'active',
  startTime: new Date().toISOString().split('T')[0],
  endTime: '',
  totalBudget: 0,
  totalCount: 0
})

const filteredList = computed(() => {
  let result = incentiveList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query)
    )
  }
  
  if (filterStatus.value) {
    result = result.filter(item => item.status === filterStatus.value)
  }
  
  if (filterType.value) {
    result = result.filter(item => item.type === filterType.value)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const loadIncentives = async () => {
  loading.value = true
  try {
    const data = await getIncentives({
      page: currentPage.value,
      pageSize: pageSize.value,
      status: filterStatus.value || undefined,
      type: filterType.value || undefined
    })
    incentiveList.value = data
    total.value = data.length
  } catch (error) {
    ElMessage.error('加载激励列表失败')
    console.error('Error loading incentives:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadIncentives()
}

const handleReset = () => {
  searchQuery.value = ''
  filterStatus.value = ''
  filterType.value = ''
  currentPage.value = 1
  loadIncentives()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadIncentives()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadIncentives()
}

const handleAdd = () => {
  currentIncentive.value = null
  formData.value = {
    name: '',
    type: 'points',
    description: '',
    rule: {
      minRating: 5,
      minCommentLength: 0,
      requireImages: false,
      maxTimesPerUser: 1,
      validDays: 30
    },
    reward: {
      points: 0,
      cashAmount: 0,
      discountRate: 0,
      maxDiscount: 0
    },
    status: 'active',
    startTime: new Date().toISOString().split('T')[0],
    endTime: '',
    totalBudget: 0,
    totalCount: 0
  }
  editDialogVisible.value = true
}

const handleEdit = async (row: Incentive) => {
  currentIncentive.value = row
  try {
    const detail = await getIncentiveDetail(row.id)
    formData.value = JSON.parse(JSON.stringify(detail))
    editDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载激励详情失败')
    console.error('Error loading incentive detail:', error)
  }
}

const handleSave = async () => {
  if (!formData.value.name) {
    ElMessage.warning('请输入激励名称')
    return
  }

  try {
    if (currentIncentive.value) {
      await updateIncentive(currentIncentive.value.id, formData.value)
      ElMessage.success('更新成功')
    } else {
      await createIncentive(formData.value)
      ElMessage.success('创建成功')
    }
    editDialogVisible.value = false
    loadIncentives()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving incentive:', error)
  }
}

const handleDelete = async (row: Incentive) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除激励 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteIncentive(row.id)
    ElMessage.success('删除成功')
    loadIncentives()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting incentive:', error)
    }
  }
}

const handleToggleStatus = async (row: Incentive) => {
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}该激励吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await toggleIncentiveStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadIncentives()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error('Error toggling status:', error)
    }
  }
}

const handleViewRecords = async (row: Incentive) => {
  currentIncentive.value = row
  try {
    const data = await getIncentiveRecords({ incentiveId: row.id })
    incentiveRecords.value = data
    recordsDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载发放记录失败')
    console.error('Error loading records:', error)
  }
}

const handleViewStats = async () => {
  try {
    const data = await getIncentiveStatistics()
    incentiveStats.value = data
    statsDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载统计数据失败')
    console.error('Error loading stats:', error)
  }
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    points: '积分',
    coupon: '优惠券',
    cash: '现金',
    discount: '折扣'
  }
  return typeMap[type] || type
}

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    points: '#409eff',
    coupon: '#67c23a',
    cash: '#e6a23c',
    discount: '#f56c6c'
  }
  return colorMap[type] || '#909399'
}

const getStatusType = (status: string) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusText = (status: string) => {
  return status === 'active' ? '启用中' : '已禁用'
}

const getRecordStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    delivered: 'success',
    used: 'info',
    expired: 'danger'
  }
  return statusMap[status] || ''
}

const getRecordStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待发放',
    delivered: '已发放',
    used: '已使用',
    expired: '已过期'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const getBudgetUsage = (row: Incentive) => {
  if (!row.totalBudget) return 0
  return Math.round(((row.usedBudget || 0) / row.totalBudget) * 100)
}

onMounted(() => {
  loadIncentives()
})
</script>

<template>
  <div class="incentives-container">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>口碑管理</el-breadcrumb-item>
      <el-breadcrumb-item>好评激励</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="header-card">
      <div class="header-content">
        <h2 class="page-title">好评激励管理</h2>
        <el-button type="primary" @click="handleViewStats">
          <el-icon><TrendCharts /></el-icon>
          激励效果分析
        </el-button>
      </div>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="激励名称/描述"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="激励类型">
          <el-select v-model="filterType" placeholder="全部" clearable style="width: 120px">
            <el-option label="积分" value="points" />
            <el-option label="优惠券" value="coupon" />
            <el-option label="现金" value="cash" />
            <el-option label="折扣" value="discount" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="启用中" value="active" />
            <el-option label="已禁用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon> 添加激励
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="激励 ID" width="80" />
        <el-table-column prop="name" label="激励名称" min-width="150" />
        <el-table-column prop="type" label="激励类型" width="100">
          <template #default="{ row }">
            <el-tag :color="getTypeColor(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="奖励内容" min-width="150">
          <template #default="{ row }">
            <span v-if="row.type === 'points'">{{ row.reward.points }} 积分</span>
            <span v-else-if="row.type === 'coupon'">{{ row.reward.couponName || '优惠券' }}</span>
            <span v-else-if="row.type === 'cash'">¥{{ row.reward.cashAmount }}</span>
            <span v-else-if="row.type === 'discount'">{{ row.reward.discountRate }}% 折扣</span>
          </template>
        </el-table-column>
        <el-table-column label="预算使用" width="150">
          <template #default="{ row }">
            <div v-if="row.totalBudget" class="budget-progress">
              <el-progress
                :percentage="getBudgetUsage(row)"
                :stroke-width="10"
                :show-text="true"
              />
              <div class="budget-text">
                ¥{{ row.usedBudget || 0 }} / ¥{{ row.totalBudget }}
              </div>
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="发放次数" width="100">
          <template #default="{ row }">
            {{ row.usedCount || 0 }} / {{ row.totalCount || '∞' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="180" />
        <el-table-column prop="endTime" label="结束时间" width="180" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button
              :type="row.status === 'active' ? 'warning' : 'success'"
              size="small"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button type="info" size="small" @click="handleViewRecords(row)">
              <el-icon><Document /></el-icon> 记录
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="editDialogVisible"
      :title="currentIncentive ? '编辑激励' : '添加激励'"
      width="800px"
    >
      <el-form :model="formData" label-width="120px">
        <el-form-item label="激励名称" required>
          <el-input v-model="formData.name" placeholder="请输入激励名称" />
        </el-form-item>
        <el-form-item label="激励类型" required>
          <el-radio-group v-model="formData.type">
            <el-radio label="points">积分</el-radio>
            <el-radio label="coupon">优惠券</el-radio>
            <el-radio label="cash">现金</el-radio>
            <el-radio label="discount">折扣</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="激励描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入激励描述"
          />
        </el-form-item>
        <el-form-item label="奖励规则">
          <el-form :model="formData.rule" label-width="140px">
            <el-form-item label="最低评分">
              <el-input-number v-model="formData.rule!.minRating" :min="1" :max="5" />
            </el-form-item>
            <el-form-item label="最小字数">
              <el-input-number v-model="formData.rule!.minCommentLength" :min="0" />
            </el-form-item>
            <el-form-item label="需要图片">
              <el-switch v-model="formData.rule!.requireImages" />
            </el-form-item>
            <el-form-item label="每人限次">
              <el-input-number v-model="formData.rule!.maxTimesPerUser" :min="1" />
            </el-form-item>
            <el-form-item label="有效天数">
              <el-input-number v-model="formData.rule!.validDays" :min="1" />
            </el-form-item>
          </el-form>
        </el-form-item>
        <el-form-item label="奖励内容" required>
          <el-form :model="formData.reward" label-width="140px">
            <el-form-item v-if="formData.type === 'points'" label="奖励积分">
              <el-input-number v-model="formData.reward!.points" :min="0" :step="10" />
            </el-form-item>
            <el-form-item v-else-if="formData.type === 'cash'" label="奖励金额">
              <el-input-number v-model="formData.reward!.cashAmount" :min="0" :precision="2" :step="0.1" />
            </el-form-item>
            <el-form-item v-else-if="formData.type === 'discount'" label="折扣率">
              <el-input-number v-model="formData.reward!.discountRate" :min="0" :max="100" />
              <span style="margin-left: 10px">%</span>
            </el-form-item>
            <el-form-item v-else-if="formData.type === 'discount'" label="最高抵扣">
              <el-input-number v-model="formData.reward!.maxDiscount" :min="0" :precision="2" />
            </el-form-item>
          </el-form>
        </el-form-item>
        <el-form-item label="预算设置">
          <el-form :model="formData" label-width="140px">
            <el-form-item label="总预算">
              <el-input-number v-model="formData.totalBudget" :min="0" :precision="2" />
              <span style="margin-left: 10px">元</span>
            </el-form-item>
            <el-form-item label="总次数">
              <el-input-number v-model="formData.totalCount" :min="0" />
              <span style="margin-left: 10px">次（0 为不限）</span>
            </el-form-item>
          </el-form>
        </el-form-item>
        <el-form-item label="有效期限">
          <el-form :model="formData" label-width="140px">
            <el-form-item label="开始时间">
              <el-date-picker
                v-model="formData.startTime"
                type="date"
                placeholder="选择开始时间"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="formData.endTime"
                type="date"
                placeholder="选择结束时间"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-form>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="recordsDialogVisible"
      :title="`发放记录 - ${currentIncentive?.name || ''}`"
      width="900px"
    >
      <el-table :data="incentiveRecords" style="width: 100%">
        <el-table-column prop="id" label="记录 ID" width="80" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column prop="reviewId" label="评价 ID" width="80" />
        <el-table-column prop="rewardType" label="奖励类型" width="100">
          <template #default="{ row }">
            <el-tag :color="getTypeColor(row.rewardType)" size="small">
              {{ getTypeText(row.rewardType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rewardValue" label="奖励值" width="100">
          <template #default="{ row }">
            <span v-if="row.rewardType === 'points'">{{ row.rewardValue }} 积分</span>
            <span v-else-if="row.rewardType === 'cash'">¥{{ row.rewardValue }}</span>
            <span v-else>{{ row.rewardValue }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getRecordStatusType(row.status)" size="small">
              {{ getRecordStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="deliveredAt" label="发放时间" width="180" />
        <el-table-column prop="usedAt" label="使用时间" width="180" />
        <el-table-column prop="expiresAt" label="过期时间" width="180" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
      </el-table>
    </el-dialog>

    <el-dialog
      v-model="statsDialogVisible"
      title="激励效果分析"
      width="900px"
    >
      <div v-if="incentiveStats" class="stats-content">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="激励总数">
            {{ incentiveStats.totalIncentives }}
          </el-descriptions-item>
          <el-descriptions-item label="启用中">
            {{ incentiveStats.activeIncentives }}
          </el-descriptions-item>
          <el-descriptions-item label="发放记录">
            {{ incentiveStats.totalRecords }}
          </el-descriptions-item>
          <el-descriptions-item label="总预算">
            ¥{{ incentiveStats.totalBudget.toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="已使用">
            ¥{{ incentiveStats.usedBudget.toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="预算使用率">
            {{ incentiveStats.budgetUsageRate.toFixed(1) }}%
          </el-descriptions-item>
        </el-descriptions>

        <h3 style="margin-top: 20px">激励效果排行</h3>
        <el-table :data="incentiveStats.incentiveEffectiveness" style="width: 100%; margin-top: 10px">
          <el-table-column prop="incentiveName" label="激励名称" min-width="150" />
          <el-table-column prop="reviewCount" label="评价数量" width="100" />
          <el-table-column prop="avgRating" label="平均评分" width="100" />
          <el-table-column prop="cost" label="总成本" width="100">
            <template #default="{ row }">
              ¥{{ row.cost.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="costPerReview" label="单次成本" width="100">
            <template #default="{ row }">
              ¥{{ row.costPerReview.toFixed(2) }}
            </template>
          </el-table-column>
        </el-table>

        <h3 style="margin-top: 20px">最近发放记录</h3>
        <el-table :data="incentiveStats.recentRecords" style="width: 100%; margin-top: 10px">
          <el-table-column prop="userName" label="用户" width="100" />
          <el-table-column prop="incentiveName" label="激励" min-width="120" />
          <el-table-column prop="rewardType" label="类型" width="80">
            <template #default="{ row }">
              {{ getTypeText(row.rewardType) }}
            </template>
          </el-table-column>
          <el-table-column prop="rewardValue" label="奖励值" width="100" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="getRecordStatusType(row.status)" size="small">
                {{ getRecordStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="时间" width="180" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="statsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.incentives-container {
  padding: 0;
}

.header-card {
  margin-top: 20px;
  border-radius: 12px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.filter-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.budget-progress {
  width: 100%;
}

.budget-text {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  text-align: right;
}

.stats-content {
  padding: 10px 0;
}

.stats-content h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}
</style>
