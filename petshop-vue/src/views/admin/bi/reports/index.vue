<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Plus,
  Edit,
  Delete,
  View,
  Download,
  Star,
  StarFilled,
  Calendar,
  Filter,
  Refresh,
  Document,
  Share,
} from '@element-plus/icons-vue'
import type { Report } from '@/api/bi/reports'

interface ReportWithFavorite extends Report {
  isFavorite?: boolean
}
import {
  getReports,
  deleteReport,
  toggleReportStatus,
  generateReport,
} from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'

const router = useRouter()
const reportsStore = useBiReportsStore()

const reportList = ref<ReportWithFavorite[]>([])
const loading = ref(false)
const total = ref(0)
const searchForm = reactive({
  keyword: '',
  category: '',
  status: '',
  type: '',
  dateRange: [] as string[],
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
})

const categoryOptions = [
  { label: '营收报表', value: 'revenue' },
  { label: '订单报表', value: 'order' },
  { label: '用户报表', value: 'user' },
  { label: '商家报表', value: 'merchant' },
  { label: '商品报表', value: 'product' },
  { label: '服务报表', value: 'service' },
  { label: '综合报表', value: 'comprehensive' },
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' },
]

const typeOptions = [
  { label: '日报', value: 'daily' },
  { label: '周报', value: 'weekly' },
  { label: '月报', value: 'monthly' },
  { label: '季报', value: 'quarterly' },
  { label: '年报', value: 'yearly' },
  { label: '自定义', value: 'custom' },
]

const fetchReports = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.dateRange?.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const res = await getReports(params)
    reportList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    ElMessage.error('获取报表列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchReports()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  searchForm.type = ''
  searchForm.dateRange = []
  pagination.page = 1
  fetchReports()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchReports()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchReports()
}

const handleView = (row: Report) => {
  router.push(`/admin/bi/reports/view?id=${row.id}`)
}

const handleEdit = (row: Report) => {
  router.push(`/admin/bi/reports/create?id=${row.id}`)
}

const handleCreate = () => {
  router.push('/admin/bi/reports/create')
}

const handleDelete = async (row: Report) => {
  try {
    await ElMessageBox.confirm('确定要删除该报表吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteReport(row.id)
    ElMessage.success('删除成功')
    fetchReports()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: Report) => {
  const newStatus = row.status === 'published' ? 'draft' : 'published'
  const statusText = newStatus === 'published' ? '发布' : '下架'
  
  try {
    await ElMessageBox.confirm(`确定要${statusText}该报表吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await toggleReportStatus(row.id, newStatus)
    ElMessage.success(`${statusText}成功`)
    fetchReports()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(`${statusText}失败`)
    }
  }
}

const handleGenerate = async (row: Report) => {
  try {
    const res = await generateReport(row.id, {
      format: 'pdf',
      includeCharts: true,
      includeRawData: true,
    })
    ElMessage.success('报表生成任务已提交')
    fetchReports()
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '生成失败')
  }
}

const handleFavorite = async (row: ReportWithFavorite) => {
  try {
    const wasFavorite = row.isFavorite
    await reportsStore.toggleFavorite(row.id)
    row.isFavorite = !wasFavorite
    ElMessage.success(row.isFavorite ? '已收藏' : '已取消收藏')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleScheduled = (row: Report) => {
  router.push(`/admin/bi/reports/scheduled?reportId=${row.id}`)
}

const formatPeriod = (type: string) => {
  const map: Record<string, string> = {
    daily: '日报',
    weekly: '周报',
    monthly: '月报',
    quarterly: '季报',
    yearly: '年报',
    custom: '自定义',
  }
  return map[type] || type
}

const formatCategory = (category: string) => {
  const map: Record<string, string> = {
    revenue: '营收',
    order: '订单',
    user: '用户',
    merchant: '商家',
    product: '商品',
    service: '服务',
    comprehensive: '综合',
  }
  return map[category] || category
}

const getStatusTagType = (status: string) => {
  const map: Record<string, string> = {
    draft: 'info',
    published: 'success',
    archived: 'warning',
  }
  return map[status] || 'info'
}

const getStatusTagText = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档',
  }
  return map[status] || status
}

onMounted(() => {
  fetchReports()
})
</script>

<template>
  <div class="bi-reports">
    <div class="page-header">
      <h2 class="page-title">报表中心</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        创建报表
      </el-button>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="报表名称/描述"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="报表类别">
          <el-select v-model="searchForm.category" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in categoryOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="报表类型">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 100px">
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 100px">
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span>报表列表</span>
          <span class="total-text">共 {{ total }} 条</span>
        </div>
      </template>

      <el-table :data="reportList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="报表名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="category" label="类别" width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ formatCategory(row.category) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="周期" width="80" align="center">
          <template #default="{ row }">
            <span>{{ formatPeriod(row.type) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusTagText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="lastGeneratedAt" label="最后生成时间" width="160" />
        <el-table-column prop="createdAt" label="创建时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              link
              :type="row.status === 'published' ? 'warning' : 'success'"
              size="small"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'published' ? '下架' : '发布' }}
            </el-button>
            <el-button link type="info" size="small" @click="handleGenerate(row)">
              <el-icon><Document /></el-icon>
              生成
            </el-button>
            <el-button link type="success" size="small" @click="handleScheduled(row)">
              <el-icon><Calendar /></el-icon>
              定时
            </el-button>
            <el-button link type="warning" size="small" @click="handleFavorite(row)">
              <el-icon :color="row.isFavorite ? '#E6A23C' : ''">
                <component :is="row.isFavorite ? StarFilled : Star" />
              </el-icon>
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.bi-reports {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.search-card {
  margin-bottom: 16px;
}

.table-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-text {
  font-size: 14px;
  color: #999;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
  margin-right: 16px;
}
</style>
