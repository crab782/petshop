<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getReputationReviews,
  getReputationReviewDetail,
  approveReputationReview,
  rejectReputationReview,
  markReviewAsNegative,
  replyToReview,
  deleteReputationReview,
  type ReputationReview
} from '@/api/admin/crm/reputation'
import { Search, Refresh, View, Check, Close, Delete, Star, ChatLineRound } from '@element-plus/icons-vue'

const loading = ref(false)
const reviewList = ref<ReputationReview[]>([])
const searchQuery = ref('')
const filterType = ref('')
const filterRating = ref<number>()
const filterStatus = ref('')
const filterNegative = ref<boolean>()

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const detailDialogVisible = ref(false)
const replyDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const currentReview = ref<ReputationReview | null>(null)
const replyContent = ref('')
const rejectReason = ref('')

const stats = ref({
  totalReviews: 0,
  avgRating: 0,
  goodRatingRate: 0,
  pendingCount: 0,
  negativeCount: 0
})

const filteredList = computed(() => {
  let result = reviewList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.serviceName?.toLowerCase().includes(query) ||
      item.merchantName.toLowerCase().includes(query) ||
      item.userName.toLowerCase().includes(query) ||
      item.comment.toLowerCase().includes(query)
    )
  }
  
  if (filterType.value) {
    result = result.filter(item => 
      (filterType.value === 'service' && item.serviceId) ||
      (filterType.value === 'product' && !item.serviceId)
    )
  }
  
  if (filterRating.value) {
    result = result.filter(item => item.rating === filterRating.value)
  }
  
  if (filterStatus.value) {
    result = result.filter(item => item.status === filterStatus.value)
  }
  
  if (filterNegative.value !== undefined) {
    result = result.filter(item => item.isNegative === filterNegative.value)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const loadReviews = async () => {
  loading.value = true
  try {
    const data = await getReputationReviews({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchQuery.value,
      status: filterStatus.value || undefined,
      rating: filterRating.value,
      isNegative: filterNegative.value
    })
    reviewList.value = data
    total.value = data.length
    calculateStats()
  } catch (error) {
    ElMessage.error('加载评价列表失败')
    console.error('Error loading reviews:', error)
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  const total = reviewList.value.length
  const sum = reviewList.value.reduce((acc, item) => acc + item.rating, 0)
  const goodCount = reviewList.value.filter(item => item.rating >= 4).length
  const pendingCount = reviewList.value.filter(item => item.status === 'pending').length
  const negativeCount = reviewList.value.filter(item => item.isNegative).length
  
  stats.value = {
    totalReviews: total,
    avgRating: total > 0 ? Number((sum / total).toFixed(1)) : 0,
    goodRatingRate: total > 0 ? Number(((goodCount / total) * 100).toFixed(1)) : 0,
    pendingCount,
    negativeCount
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadReviews()
}

const handleReset = () => {
  searchQuery.value = ''
  filterType.value = ''
  filterRating.value = undefined
  filterStatus.value = ''
  filterNegative.value = undefined
  currentPage.value = 1
  loadReviews()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadReviews()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadReviews()
}

const handleView = async (row: ReputationReview) => {
  currentReview.value = row
  try {
    const detail = await getReputationReviewDetail(row.id)
    currentReview.value = detail
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载评价详情失败')
    console.error('Error loading review detail:', error)
  }
}

const handleApprove = async (row: ReputationReview) => {
  try {
    await ElMessageBox.confirm(
      `确定要通过该评价审核吗？`,
      '审核确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await approveReputationReview(row.id)
    ElMessage.success('审核通过成功')
    loadReviews()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('审核通过失败')
      console.error('Error approving review:', error)
    }
  }
}

const handleReject = (row: ReputationReview) => {
  currentReview.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!currentReview.value) return
  
  try {
    await rejectReputationReview(currentReview.value.id, rejectReason.value)
    ElMessage.success('已拒绝该评价')
    rejectDialogVisible.value = false
    loadReviews()
  } catch (error) {
    ElMessage.error('拒绝评价失败')
    console.error('Error rejecting review:', error)
  }
}

const handleMarkNegative = async (row: ReputationReview) => {
  const action = row.isNegative ? '取消差评标记' : '标记为差评'
  try {
    await ElMessageBox.confirm(
      `确定要${action}吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await markReviewAsNegative(row.id, !row.isNegative)
    ElMessage.success(`${action}成功`)
    loadReviews()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error('Error marking review:', error)
    }
  }
}

const handleReply = (row: ReputationReview) => {
  currentReview.value = row
  replyContent.value = row.reply || ''
  replyDialogVisible.value = true
}

const confirmReply = async () => {
  if (!currentReview.value) return
  
  try {
    await replyToReview(currentReview.value.id, replyContent.value)
    ElMessage.success('回复成功')
    replyDialogVisible.value = false
    loadReviews()
  } catch (error) {
    ElMessage.error('回复失败')
    console.error('Error replying to review:', error)
  }
}

const handleDelete = async (row: ReputationReview) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除该评价吗？删除后将无法恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteReputationReview(row.id)
    ElMessage.success('删除成功')
    loadReviews()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败，请重试')
      console.error('Error deleting review:', error)
    }
  }
}

const getRatingType = (rating: number) => {
  if (rating >= 4) return 'success'
  if (rating >= 3) return 'warning'
  return 'danger'
}

const getStatusType = (status: string) => {
  switch (status) {
    case 'approved': return 'success'
    case 'pending': return 'warning'
    case 'rejected': return 'info'
    case 'violation': return 'danger'
    default: return ''
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'approved': return '已通过'
    case 'pending': return '待审核'
    case 'rejected': return '已拒绝'
    case 'violation': return '违规'
    default: return status
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadReviews()
})
</script>

<template>
  <div class="reputation-reviews-container">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>口碑管理</el-breadcrumb-item>
      <el-breadcrumb-item>评价管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value">{{ stats.totalReviews }}</div>
            <div class="stat-label">总评价数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value">{{ stats.avgRating }}</div>
            <div class="stat-label">平均评分</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value">{{ stats.goodRatingRate }}%</div>
            <div class="stat-label">好评率</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ stats.pendingCount }}</div>
            <div class="stat-label">待审核评价</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value" style="color: #f56c6c">{{ stats.negativeCount }}</div>
            <div class="stat-label">差评数量</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="服务/商家/用户/评价内容"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="评价类型">
          <el-select v-model="filterType" placeholder="全部" clearable style="width: 120px">
            <el-option label="服务评价" value="service" />
            <el-option label="商品评价" value="product" />
          </el-select>
        </el-form-item>
        <el-form-item label="评分">
          <el-select v-model="filterRating" placeholder="全部" clearable style="width: 100px">
            <el-option :label="5 + ' 星'" :value="5" />
            <el-option :label="4 + ' 星'" :value="4" />
            <el-option :label="3 + ' 星'" :value="3" />
            <el-option :label="2 + ' 星'" :value="2" />
            <el-option :label="1 + ' 星'" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="违规" value="violation" />
          </el-select>
        </el-form-item>
        <el-form-item label="差评标记">
          <el-select v-model="filterNegative" placeholder="全部" clearable style="width: 120px">
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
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
        <el-table-column prop="id" label="评价 ID" width="80" />
        <el-table-column prop="serviceName" label="服务名称" min-width="150">
          <template #default="{ row }">
            {{ row.serviceName || '商品评价' }}
          </template>
        </el-table-column>
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="userName" label="用户名称" min-width="120" />
        <el-table-column label="评分" width="150">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="评价内容" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="差评标记" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isNegative ? 'danger' : 'info'" size="small">
              {{ row.isNegative ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="评价时间" width="180" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">
              <el-icon><View /></el-icon> 详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              @click="handleApprove(row)"
            >
              <el-icon><Check /></el-icon> 通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              @click="handleReject(row)"
            >
              <el-icon><Close /></el-icon> 拒绝
            </el-button>
            <el-button
              type="warning"
              size="small"
              @click="handleMarkNegative(row)"
            >
              <el-icon><Star /></el-icon> {{ row.isNegative ? '取消差评' : '标记差评' }}
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="handleReply(row)"
            >
              <el-icon><ChatLineRound /></el-icon> 回复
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
      v-model="detailDialogVisible"
      title="评价详情"
      width="700px"
    >
      <div v-if="currentReview" class="review-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="评价 ID">{{ currentReview.id }}</el-descriptions-item>
          <el-descriptions-item label="评分">
            <el-rate v-model="currentReview.rating" disabled text-color="#ff9900" />
          </el-descriptions-item>
          <el-descriptions-item label="服务名称" :span="2">{{ currentReview.serviceName || '商品评价' }}</el-descriptions-item>
          <el-descriptions-item label="商家名称" :span="2">{{ currentReview.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="用户名称" :span="2">
            <div class="user-info">
              <el-avatar v-if="currentReview.userAvatar" :size="30" :src="currentReview.userAvatar" />
              <span>{{ currentReview.userName }}</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="评价状态" :span="2">
            <el-tag :type="getStatusType(currentReview.status)">
              {{ getStatusText(currentReview.status) }}
            </el-tag>
            <el-tag v-if="currentReview.isNegative" type="danger" style="margin-left: 8px">差评</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="评价时间" :span="2">{{ formatDate(currentReview.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="订单编号" :span="2">
            {{ currentReview.orderNo || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="评价内容" :span="2">
            <div class="comment-content">{{ currentReview.comment || '暂无评价内容' }}</div>
            <div v-if="currentReview.images && currentReview.images.length > 0" class="review-images">
              <el-image
                v-for="(img, index) in currentReview.images"
                :key="index"
                :src="img"
                :preview-src-list="currentReview.images"
                :initial-index="index"
                fit="cover"
                style="width: 100px; height: 100px; margin-right: 8px"
              />
            </div>
          </el-descriptions-item>
          <el-descriptions-item v-if="currentReview.reply" label="商家回复" :span="2">
            <div class="reply-content">{{ currentReview.reply }}</div>
            <div v-if="currentReview.replyAt" class="reply-time">回复时间：{{ formatDate(currentReview.replyAt) }}</div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="replyDialogVisible"
      title="回复评价"
      width="600px"
    >
      <el-form>
        <el-form-item label="回复内容">
          <el-input
            v-model="replyContent"
            type="textarea"
            :rows="5"
            placeholder="请输入回复内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmReply">提交回复</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="rejectDialogVisible"
      title="拒绝评价"
      width="500px"
    >
      <el-form>
        <el-form-item label="拒绝原因">
          <el-input
            v-model="rejectReason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认拒绝</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.reputation-reviews-container {
  padding: 0;
}

.stats-card {
  margin-top: 20px;
}

.stat-item {
  text-align: center;
  padding: 10px 0;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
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

.review-detail {
  padding: 10px 0;
}

.comment-content {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
}

.review-images {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reply-content {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.reply-time {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
</style>
