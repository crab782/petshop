<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElCard,
  ElTag,
  ElEmpty,
  ElDatePicker,
  ElSwitch
} from 'element-plus'
import { Plus, Edit, Delete, Search, Refresh, View } from '@element-plus/icons-vue'
import {
  getCampaigns,
  updateCampaign,
  deleteCampaign,
  type MarketingCampaign
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { useRouter } from 'vue-router'

const router = useRouter()

const campaignList = ref<MarketingCampaign[]>([])
const loading = ref(false)
const selectedCampaigns = ref<MarketingCampaign[]>([])

const searchForm = ref({
  keyword: '',
  type: '',
  status: '',
  startDate: '',
  endDate: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchCampaigns = async () => {
  loading.value = true
  try {
    const res = await getCampaigns({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      type: searchForm.value.type || undefined,
      status: searchForm.value.status || undefined,
      startDate: searchForm.value.startDate || undefined,
      endDate: searchForm.value.endDate || undefined
    })
    campaignList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取活动列表失败:', error)
    ElMessage.error('获取活动列表失败，请稍后重试')
    campaignList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchCampaigns()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  resetPagination()
  fetchCampaigns()
}

const handleSelectionChange = (selection: MarketingCampaign[]) => {
  selectedCampaigns.value = selection
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchCampaigns()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  router.push('/merchant/crm/marketing/campaigns/edit')
}

const handleEdit = (row: MarketingCampaign) => {
  router.push(`/merchant/crm/marketing/campaigns/edit?id=${row.id}`)
}

const handleDelete = async (row: MarketingCampaign) => {
  try {
    await ElMessageBox.confirm(`确定要删除活动"${row.name}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteCampaign(row.id)
    ElMessage.success('删除成功')
    fetchCampaigns()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const handleStatusChange = async (row: MarketingCampaign, status: boolean) => {
  try {
    const newStatus = status ? 'active' : 'disabled'
    await updateCampaign(row.id, { status: newStatus })
    ElMessage.success(newStatus === 'active' ? '已启用' : '已停用')
    fetchCampaigns()
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error('状态更新失败，请稍后重试')
    fetchCampaigns()
  }
}

const handleViewStats = (row: MarketingCampaign) => {
  ElMessage.info('活动统计功能开发中')
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, any> = {
    draft: 'info',
    active: 'success',
    ended: 'warning',
    disabled: 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    draft: '草稿',
    active: '进行中',
    ended: '已结束',
    disabled: '已停用'
  }
  return textMap[status] || status
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: '折扣活动',
    coupon: '优惠券活动',
    points: '积分活动',
    gift: '赠品活动',
    groupbuy: '团购活动',
    seckill: '秒杀活动'
  }
  return typeMap[type] || type
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const formatCurrency = (value: number | undefined) => {
  if (value === undefined) return '-'
  return `¥${value.toFixed(2)}`
}

onMounted(() => {
  fetchCampaigns()
})
</script>

<template>
  <div class="campaigns-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">营销活动管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            创建活动
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="活动名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入活动名称"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="活动类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择活动类型"
            clearable
            style="width: 140px"
          >
            <el-option label="折扣活动" value="discount" />
            <el-option label="优惠券活动" value="coupon" />
            <el-option label="积分活动" value="points" />
            <el-option label="赠品活动" value="gift" />
            <el-option label="团购活动" value="groupbuy" />
            <el-option label="秒杀活动" value="seckill" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="草稿" value="draft" />
            <el-option label="进行中" value="active" />
            <el-option label="已结束" value="ended" />
            <el-option label="已停用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动时间">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
          <span style="margin: 0 8px">-</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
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
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="campaignList"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="name" label="活动名称" min-width="180" show-overflow-tooltip />
        <el-table-column label="活动类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="活动时间" width="220">
          <template #default="{ row }">
            <div>{{ formatDate(row.startTime) }}</div>
            <div class="text-secondary" style="font-size: 12px">至 {{ formatDate(row.endTime) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="预算" width="100">
          <template #default="{ row }">
            {{ formatCurrency(row.budget) }}
          </template>
        </el-table-column>
        <el-table-column label="参与人数" width="100">
          <template #default="{ row }">
            {{ row.participantCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="转化率" width="100">
          <template #default="{ row }">
            {{ row.conversionRate ? (row.conversionRate * 100).toFixed(2) + '%' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="success" link @click="handleViewStats(row)">
              <el-icon><View /></el-icon>
              统计
            </el-button>
            <el-button
              v-if="row.status === 'active' || row.status === 'disabled'"
              type="warning"
              link
              @click="handleStatusChange(row, row.status !== 'active')"
            >
              {{ row.status === 'active' ? '停用' : '启用' }}
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无活动数据" />
        </template>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.campaigns-page {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.search-card {
  margin-bottom: 16px;
}

.table-card {
  border-radius: 12px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.text-secondary {
  color: #909399;
}
</style>
