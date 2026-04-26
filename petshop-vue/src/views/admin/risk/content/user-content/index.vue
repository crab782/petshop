<template>
  <div class="user-content-audit">
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="内容类型">
          <el-select v-model="filterForm.contentType" placeholder="全部" clearable style="width: 150px">
            <el-option label="评论" value="comment" />
            <el-option label="动态" value="post" />
            <el-option label="私信" value="message" />
            <el-option label="头像" value="avatar" />
            <el-option label="昵称" value="nickname" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="搜索用户昵称或内容" style="width: 250px" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="toolbar">
        <div class="batch-actions">
          <el-button 
            type="success" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchApprove"
          >
            批量通过
          </el-button>
          <el-button 
            type="danger" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchReject"
          >
            批量拒绝
          </el-button>
          <span class="selected-count">已选择 {{ selectedRows.length }} 项</span>
        </div>
        <div class="statistics">
          <el-tag type="warning">待审核：{{ statistics.pending }}</el-tag>
          <el-tag type="success" style="margin-left: 8px">已通过：{{ statistics.approved }}</el-tag>
          <el-tag type="danger" style="margin-left: 8px">已拒绝：{{ statistics.rejected }}</el-tag>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="用户" width="200">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :src="row.userAvatar" size="small" />
              <span class="username">{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="内容" min-width="300">
          <template #default="{ row }">
            <div class="content-preview">
              <span v-html="highlightSensitiveWords(row.content)"></span>
              <el-tag v-if="row.hasImage" size="small" type="info" style="margin-left: 8px">含图片</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.contentType)">{{ getTypeLabel(row.contentType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="风险等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskTag(row.riskLevel)" size="small">
              {{ getRiskLabel(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">查看详情</el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              link 
              type="success" 
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              link 
              type="danger" 
              @click="handleReject(row)"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="detailTitle"
      width="800px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户昵称">
            <div class="user-detail">
              <el-avatar :src="currentDetail.userAvatar" size="default" />
              <span style="margin-left: 12px">{{ currentDetail.username }}</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="内容类型">
            <el-tag :type="getTypeTag(currentDetail.contentType)">
              {{ getTypeLabel(currentDetail.contentType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="风险等级">
            <el-tag :type="getRiskTag(currentDetail.riskLevel)">
              {{ getRiskLabel(currentDetail.riskLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatTime(currentDetail.createdAt) }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>内容详情</el-divider>
        <div class="content-box">
          <p class="content-text">{{ currentDetail.content }}</p>
          <div v-if="currentDetail.images && currentDetail.images.length > 0" class="image-list">
            <el-image
              v-for="(img, index) in currentDetail.images"
              :key="index"
              :src="img"
              :preview-src-list="currentDetail.images"
              :initial-index="index"
              fit="cover"
              style="width: 100px; height: 100px; margin-right: 8px; cursor: pointer"
            />
          </div>
        </div>

        <el-divider>敏感词检测</el-divider>
        <div v-if="currentDetail.sensitiveWords && currentDetail.sensitiveWords.length > 0" class="sensitive-words">
          <el-tag
            v-for="(word, index) in currentDetail.sensitiveWords"
            :key="index"
            type="danger"
            style="margin-right: 8px; margin-bottom: 8px"
          >
            {{ word }}
          </el-tag>
        </div>
        <el-empty v-else description="未检测到敏感词" :image-size="80" />

        <el-divider>审核操作</el-divider>
        <el-form :model="auditForm" label-width="80px">
          <el-form-item label="审核结果" required>
            <el-radio-group v-model="auditForm.result">
              <el-radio value="approved">通过</el-radio>
              <el-radio value="rejected">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item 
            v-if="auditForm.result === 'rejected'" 
            label="拒绝原因" 
            required
          >
            <el-select v-model="auditForm.reason" placeholder="请选择原因" style="width: 100%">
              <el-option label="包含敏感词汇" value="sensitive_words" />
              <el-option label="涉及违法违规" value="illegal" />
              <el-option label="广告推广信息" value="advertisement" />
              <el-option label="不实信息" value="false_info" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注说明">
            <el-input
              v-model="auditForm.remark"
              type="textarea"
              :rows="3"
              placeholder="填写审核备注（选填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">提交审核</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { contentControlApi } from '@/api/risk/content-control'

interface ContentItem {
  id: number
  userId: number
  username: string
  userAvatar: string
  content: string
  contentType: string
  status: string
  riskLevel: string
  hasImage: boolean
  images?: string[]
  sensitiveWords?: string[]
  createdAt: string
}

interface Statistics {
  pending: number
  approved: number
  rejected: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('内容详情')
const selectedRows = ref<ContentItem[]>([])

const filterForm = reactive({
  contentType: '',
  status: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  approved: 0,
  rejected: 0
})

const tableData = ref<ContentItem[]>([])

const currentDetail = ref<ContentItem>({
  id: 0,
  userId: 0,
  username: '',
  userAvatar: '',
  content: '',
  contentType: '',
  status: '',
  riskLevel: '',
  hasImage: false,
  createdAt: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'rejected',
  reason: '',
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await contentControlApi.getUserContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getContentStatistics()
    statistics.value = stats
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.contentType = ''
  filterForm.status = ''
  filterForm.keyword = ''
  pagination.page = 1
  fetchData()
}

const handleSelectionChange = (selection: ContentItem[]) => {
  selectedRows.value = selection
}

const handleViewDetail = async (row: ContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '内容详情'
  
  try {
    const detail = await contentControlApi.getContentDetail(row.id)
    currentDetail.value = detail
    auditForm.result = 'approved'
    auditForm.reason = ''
    auditForm.remark = ''
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleApprove = async (row: ContentItem) => {
  try {
    await ElMessageBox.confirm('确认通过该内容审核？', '提示', {
      type: 'info'
    })
    await contentControlApi.auditContent(row.id, { result: 'approved' })
    ElMessage.success('审核通过')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleReject = async (row: ContentItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写拒绝原因', '拒绝审核', {
      inputPlaceholder: '拒绝原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'warning'
    })
    await contentControlApi.auditContent(row.id, { 
      result: 'rejected', 
      reason: value 
    })
    ElMessage.success('已拒绝')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleBatchApprove = async () => {
  try {
    await ElMessageBox.confirm(`确认通过选中的 ${selectedRows.value.length} 项内容？`, '提示', {
      type: 'info'
    })
    const ids = selectedRows.value.map(item => item.id)
    await contentControlApi.batchAudit({ ids, result: 'approved' })
    ElMessage.success('批量通过成功')
    selectedRows.value = []
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleBatchReject = async () => {
  try {
    const { value } = await ElMessageBox.prompt('请填写批量拒绝原因', '批量拒绝', {
      inputPlaceholder: '拒绝原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'warning'
    })
    const ids = selectedRows.value.map(item => item.id)
    await contentControlApi.batchAudit({ ids, result: 'rejected', reason: value })
    ElMessage.success('批量拒绝成功')
    selectedRows.value = []
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const submitAudit = async () => {
  try {
    await contentControlApi.auditContent(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.result === 'rejected' ? auditForm.reason : '',
      remark: auditForm.remark
    })
    ElMessage.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const highlightSensitiveWords = (content: string) => {
  let highlighted = content
  if (currentDetail.value.sensitiveWords) {
    currentDetail.value.sensitiveWords.forEach(word => {
      const regex = new RegExp(word, 'g')
      highlighted = highlighted.replace(
        regex, 
        `<span style="background-color: #fef0f0; color: #f56c6c; padding: 2px 4px; border-radius: 2px;">${word}</span>`
      )
    })
  }
  return highlighted
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    comment: '评论',
    post: '动态',
    message: '私信',
    avatar: '头像',
    nickname: '昵称'
  }
  return map[type] || type
}

const getTypeTag = (type: string) => {
  const map: Record<string, any> = {
    comment: '',
    post: 'success',
    message: 'warning',
    avatar: 'info',
    nickname: ''
  }
  return map[type] || ''
}

const getRiskLabel = (level: string) => {
  const map: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return map[level] || level
}

const getRiskTag = (level: string) => {
  const map: Record<string, any> = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  }
  return map[level] || ''
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || ''
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.user-content-audit {
  padding: 20px;

  .filter-card {
    margin-bottom: 16px;
  }

  .table-card {
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      .batch-actions {
        .selected-count {
          margin-left: 12px;
          color: #909399;
          font-size: 14px;
        }
      }

      .statistics {
        display: flex;
        align-items: center;
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;

      .username {
        font-weight: 500;
      }
    }

    .content-preview {
      color: #606266;
      font-size: 14px;
      line-height: 1.5;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .detail-content {
    .user-detail {
      display: flex;
      align-items: center;
    }

    .content-box {
      .content-text {
        background: #f5f7fa;
        padding: 16px;
        border-radius: 4px;
        margin-bottom: 16px;
        line-height: 1.6;
      }

      .image-list {
        display: flex;
        flex-wrap: wrap;
      }
    }

    .sensitive-words {
      min-height: 40px;
    }
  }
}
</style>
