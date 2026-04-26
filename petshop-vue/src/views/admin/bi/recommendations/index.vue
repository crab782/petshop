<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  LightRain,
  ChatDotRound,
  Search,
  Refresh,
  Download,
  Check,
  Close,
  Star,
  TrendCharts,
  Timer,
  User
} from '@element-plus/icons-vue'
import type { Recommendation } from '@/api/bi/recommendations'
import { getRecommendations, updateRecommendationStatus, exportRecommendations } from '@/api/bi/recommendations'

const router = useRouter()

interface RecommendationFormData {
  type?: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
  category?: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
  priority?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
  keyword?: string
  page: number
  pageSize: number
}

const recommendations = ref<Recommendation[]>([])
const loading = ref(false)
const total = ref(0)
const searchForm = reactive<RecommendationFormData>({
  page: 1,
  pageSize: 10
})

const categoryOptions = [
  { value: 'pricing', label: '定价优化' },
  { value: 'inventory', label: '库存管理' },
  { value: 'marketing', label: '营销策略' },
  { value: 'service', label: '服务质量' },
  { value: 'product', label: '产品优化' },
  { value: 'customer', label: '客户管理' }
]

const typeOptions = [
  { value: 'revenue', label: '营收增长' },
  { value: 'cost', label: '成本优化' },
  { value: 'efficiency', label: '效率提升' },
  { value: 'quality', label: '质量改进' },
  { value: 'growth', label: '业务增长' },
  { value: 'retention', label: '客户留存' }
]

const priorityOptions = [
  { value: 'critical', label: '紧急', type: 'danger' },
  { value: 'high', label: '高', type: 'warning' },
  { value: 'medium', label: '中', type: 'info' },
  { value: 'low', label: '低', type: 'success' }
]

const statusOptions = [
  { value: 'new', label: '未读', type: 'primary' },
  { value: 'reviewing', label: '审阅中', type: 'warning' },
  { value: 'accepted', label: '已采纳', type: 'success' },
  { value: 'rejected', label: '已拒绝', type: 'info' },
  { value: 'implemented', label: '已执行', type: 'success' }
]

const loadingChart = ref(false)

const getPriorityType = (priority: string) => {
  const option = priorityOptions.find(opt => opt.value === priority)
  return option?.type || 'info'
}

const getStatusType = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.type || 'info'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getCategoryLabel = (category: string) => {
  const option = categoryOptions.find(opt => opt.value === category)
  return option?.label || category
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const loadRecommendations = async () => {
  loading.value = true
  try {
    const params: any = {
      page: searchForm.page,
      pageSize: searchForm.pageSize
    }
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.priority) params.priority = searchForm.priority
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getRecommendations(params)
    recommendations.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    ElMessage.error('加载推荐列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  loadRecommendations()
}

const handleReset = () => {
  searchForm.type = undefined
  searchForm.category = undefined
  searchForm.priority = undefined
  searchForm.status = undefined
  searchForm.keyword = undefined
  searchForm.page = 1
  loadRecommendations()
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  loadRecommendations()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  loadRecommendations()
}

const handleViewDetail = (id: number) => {
  router.push(`/admin/bi/recommendations/${id}`)
}

const handleApply = async (recommendation: Recommendation) => {
  try {
    await ElMessageBox.confirm(
      `确定要采纳该建议吗？采纳后将状态标记为"已采纳"。`,
      '采纳建议',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateRecommendationStatus(recommendation.id, 'accepted')
    ElMessage.success('建议已采纳')
    loadRecommendations()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleReject = async (recommendation: Recommendation) => {
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入拒绝原因（可选）',
      '拒绝建议',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.{0,500}/,
        inputErrorMessage: '原因不能超过 500 字'
      }
    )
    
    await updateRecommendationStatus(recommendation.id, 'rejected', value)
    ElMessage.success('建议已拒绝')
    loadRecommendations()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleExport = async () => {
  try {
    loadingChart.value = true
    const params: any = {
      format: 'excel'
    }
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.category) params.category = searchForm.category

    const res = await exportRecommendations(params)
    ElMessage.success(`导出成功，文件将在 ${res.fileName} 中下载`)
    window.open(res.downloadUrl)
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    loadingChart.value = false
  }
}

const handleCategoryFilter = (category: string) => {
  if (searchForm.category === category) {
    searchForm.category = undefined
  } else {
    searchForm.category = category as any
  }
  searchForm.page = 1
  loadRecommendations()
}

onMounted(() => {
  loadRecommendations()
})
</script>

<template>
  <div class="bi-recommendations">
    <div class="page-header">
      <h2 class="page-title">
        <el-icon class="mr-2"><LightRain /></el-icon>
        决策支持 - 智能建议
      </h2>
      <el-button type="primary" :icon="Download" @click="handleExport" :loading="loadingChart">
        导出列表
      </el-button>
    </div>

    <el-card shadow="never" class="mb-6">
      <el-form :model="searchForm" inline>
        <el-form-item label="类型筛选">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 150px">
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="分类筛选">
          <el-select v-model="searchForm.category" placeholder="全部分类" clearable style="width: 150px">
            <el-option
              v-for="opt in categoryOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="全部优先级" clearable style="width: 120px">
            <el-option
              v-for="opt in priorityOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索建议标题或描述"
            style="width: 200px"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16" class="mb-6">
      <el-col :span="24">
        <div class="category-filter">
          <span class="filter-label">快速分类筛选：</span>
          <el-tag
            v-for="cat in categoryOptions"
            :key="cat.value"
            :type="searchForm.category === cat.value ? 'primary' : 'info'"
            :effect="searchForm.category === cat.value ? 'dark' : 'plain'"
            class="mr-2 mb-2 cursor-pointer"
            @click="handleCategoryFilter(cat.value)"
          >
            {{ cat.label }}
          </el-tag>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>智能建议列表</span>
              <el-tag type="primary" effect="plain">共 {{ total }} 条建议</el-tag>
            </div>
          </template>

          <div v-loading="loading" class="recommendation-list">
            <div
              v-for="item in recommendations"
              :key="item.id"
              class="recommendation-card"
              @click="handleViewDetail(item.id)"
            >
              <div class="rec-header">
                <div class="rec-title">
                  <el-icon v-if="item.priority === 'critical' || item.priority === 'high'" class="priority-icon" :class="`priority-${item.priority}`">
                    <Star />
                  </el-icon>
                  <span class="title-text">{{ item.title }}</span>
                </div>
                <div class="rec-badges">
                  <el-tag :type="getPriorityType(item.priority)" size="small" class="mr-2">
                    {{ priorityOptions.find(p => p.value === item.priority)?.label }}
                  </el-tag>
                  <el-tag :type="getStatusType(item.status)" size="small" class="mr-2">
                    {{ getStatusLabel(item.status) }}
                  </el-tag>
                  <el-tag size="small" effect="plain">
                    {{ getCategoryLabel(item.category) }}
                  </el-tag>
                </div>
              </div>

              <p class="rec-description">{{ item.description }}</p>

              <div class="rec-meta">
                <div class="rec-info">
                  <el-icon><Timer /></el-icon>
                  <span>创建时间：{{ new Date(item.createdAt).toLocaleDateString() }}</span>
                </div>
                <div class="rec-info" v-if="item.confidence">
                  <el-icon><TrendCharts /></el-icon>
                  <span>置信度：{{ (item.confidence * 100).toFixed(1) }}%</span>
                </div>
                <div class="rec-info" v-if="item.assignedToName">
                  <el-icon><User /></el-icon>
                  <span>负责人：{{ item.assignedToName }}</span>
                </div>
              </div>

              <div class="rec-expected-impact" v-if="item.expectedImpact && item.expectedImpact.length > 0">
                <span class="impact-label">预期影响：</span>
                <el-tag
                  v-for="(impact, index) in item.expectedImpact.slice(0, 3)"
                  :key="index"
                  size="small"
                  type="success"
                  effect="plain"
                  class="mr-2 mb-2"
                >
                  {{ impact.metric }}: {{ impact.value }}{{ impact.unit }}
                </el-tag>
              </div>

              <div class="rec-actions" @click.stop>
                <el-button type="primary" size="small" @click="handleViewDetail(item.id)">
                  查看详情
                </el-button>
                <el-button
                  v-if="item.status === 'new' || item.status === 'reviewing'"
                  type="success"
                  size="small"
                  :icon="Check"
                  @click="handleApply(item)"
                >
                  采纳
                </el-button>
                <el-button
                  v-if="item.status === 'new' || item.status === 'reviewing'"
                  type="danger"
                  size="small"
                  :icon="Close"
                  @click="handleReject(item)"
                >
                  拒绝
                </el-button>
              </div>
            </div>

            <el-empty v-if="!loading && recommendations.length === 0" description="暂无智能建议" />
          </div>

          <div v-if="recommendations.length > 0" class="pagination-container">
            <el-pagination
              v-model:current-page="searchForm.page"
              v-model:page-size="searchForm.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handlePageSizeChange"
              @current-change="handlePageChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.bi-recommendations {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  display: flex;
  align-items: center;
  margin: 0;
}

.mb-6 {
  margin-bottom: 24px;
}

.mr-2 {
  margin-right: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-filter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.filter-label {
  font-weight: bold;
  margin-right: 12px;
  color: #606266;
}

.cursor-pointer {
  cursor: pointer;
  transition: all 0.3s;
}

.cursor-pointer:hover {
  transform: translateY(-2px);
}

.recommendation-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommendation-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  background: white;
  transition: all 0.3s ease;
  cursor: pointer;
}

.recommendation-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
  border-color: #4CAF50;
}

.rec-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.rec-title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.priority-icon {
  font-size: 18px;
}

.priority-critical {
  color: #f56c6c;
}

.priority-high {
  color: #e6a23c;
}

.title-text {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.rec-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.rec-description {
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 16px;
}

.rec-meta {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  color: #909399;
  font-size: 13px;
}

.rec-info {
  display: flex;
  align-items: center;
  gap: 6px;
}

.rec-expected-impact {
  margin-bottom: 16px;
}

.impact-label {
  font-weight: bold;
  color: #606266;
  margin-right: 8px;
}

.rec-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  border-top: 1px solid #ebeef5;
  padding-top: 12px;
}

.pagination-container {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .rec-header {
    flex-direction: column;
    gap: 12px;
  }

  .rec-meta {
    flex-direction: column;
    gap: 8px;
  }

  .rec-actions {
    justify-content: flex-start;
  }
}
</style>
