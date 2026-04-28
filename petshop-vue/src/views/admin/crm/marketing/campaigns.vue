<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import {
  getCampaigns,
  toggleCampaignStatus,
  deleteCampaign,
  type MarketingCampaign,
  type CampaignListParams
} from '@/api/admin/crm/marketing'

const router = useRouter()
const loading = ref(false)
const campaignList = ref<MarketingCampaign[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const searchForm = ref({
  keyword: '',
  type: '',
  status: '',
  dateRange: [] as string[]
})

const campaignTypes = [
  { label: '全部', value: '' },
  { label: '折扣活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '赠品活动', value: 'gift' },
  { label: '团购活动', value: 'groupbuy' },
  { label: '秒杀活动', value: 'seckill' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '草稿', value: 'draft' },
  { label: '进行中', value: 'active' },
  { label: '已结束', value: 'ended' },
  { label: '已禁用', value: 'disabled' }
]

const filteredList = computed(() => {
  let result = campaignList.value

  if (searchForm.value.keyword) {
    result = result.filter(item =>
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase())
    )
  }

  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }

  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }

  if (searchForm.value.dateRange && searchForm.value.dateRange.length === 2) {
    const [startDate, endDate] = searchForm.value.dateRange
    result = result.filter(item => {
      const itemDate = new Date(item.startTime).getTime()
      return itemDate >= new Date(startDate).getTime() && itemDate <= new Date(endDate).getTime()
    })
  }

  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  pagination.value.current = 1
  pagination.value.total = filteredList.value.length
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: '',
    dateRange: []
  }
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const loadCampaigns = async () => {
  loading.value = true
  try {
    const params: CampaignListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    
    if (searchForm.value.keyword) params.keyword = searchForm.value.keyword
    if (searchForm.value.type) params.type = searchForm.value.type
    if (searchForm.value.status) params.status = searchForm.value.status
    if (searchForm.value.dateRange && searchForm.value.dateRange.length === 2) {
      params.startDate = searchForm.value.dateRange[0]
      params.endDate = searchForm.value.dateRange[1]
    }

    const response = await getCampaigns(params)
    campaignList.value = response.data || []
    pagination.value.total = response.total || 0
  } catch (error) {
    ElMessage.error('加载活动列表失败')
    console.error('Error loading campaigns:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  router.push('/admin/crm/campaign-edit')
}

const handleEdit = (row: MarketingCampaign) => {
  router.push(`/admin/crm/campaign-edit?id=${row.id}`)
}

const handleDelete = async (row: MarketingCampaign) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除活动 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteCampaign(row.id)
    ElMessage.success('删除成功')
    loadCampaigns()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: MarketingCampaign) => {
  const action = row.status === 'active' ? '停用' : '激活'
  const newStatus = row.status === 'active' ? 'disabled' : 'active'

  try {
    await ElMessageBox.confirm(
      `确定要${action}活动 "${row.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await toggleCampaignStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadCampaigns()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleViewEffect = (row: MarketingCampaign) => {
  router.push(`/admin/crm/analytics?campaignId=${row.id}`)
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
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
    disabled: '已禁用'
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

const formatCurrency = (value?: number) => {
  if (value === undefined || value === null) return '-'
  return `¥ ${value.toFixed(2)}`
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadCampaigns()
})
</script>

<template>
  <div class="campaign-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>营销活动</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="活动名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入活动名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="活动类型">
          <el-select v-model="searchForm.type" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in campaignTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="活动状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 280px"
          />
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
      <template #header>
        <div class="card-header">
          <span>活动列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon> 创建活动
          </el-button>
        </div>
      </template>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="活动 ID" width="100" />
        <el-table-column prop="name" label="活动名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="type" label="活动类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="budget" label="预算" width="100">
          <template #default="{ row }">
            {{ formatCurrency(row.budget) }}
          </template>
        </el-table-column>
        <el-table-column prop="participantCount" label="参与人数" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" :icon="View" @click="handleViewEffect(row)">
              效果
            </el-button>
            <el-button type="warning" size="small" :icon="Edit" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="danger"
              size="small"
              @click="handleToggleStatus(row)"
            >
              停用
            </el-button>
            <el-button
              v-else-if="row.status !== 'ended' && row.status !== 'disabled'"
              type="success"
              size="small"
              @click="handleToggleStatus(row)"
            >
              激活
            </el-button>
            <el-button type="danger" size="small" :icon="Delete" @click="handleDelete(row)">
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
  </div>
</template>

<style scoped>
.campaign-management {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
