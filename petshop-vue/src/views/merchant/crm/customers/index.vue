<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElButton, ElTable, ElTableColumn, ElImage, ElForm, ElFormItem, ElInput,
  ElMessage, ElMessageBox, ElPagination, ElSelect, ElOption, ElTag,
  ElDialog, ElDrawer, ElDescriptions, ElDescriptionsItem, ElAvatar, ElSpace,
  ElInputNumber, ElDatePicker, ElRadio, ElRadioGroup, ElEmpty
} from 'element-plus'
import {
  Plus, Edit, Delete, Search, Refresh, View, Customer
} from '@element-plus/icons-vue'
import {
  getCustomers, deleteCustomer, type Customer, type CustomerListParams,
  getCustomerStats, type CustomerStats, addCustomerTag, removeCustomerTag
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'

const router = useRouter()

const customers = ref<Customer[]>([])
const selectedRows = ref<Customer[]>([])
const customerStats = ref<CustomerStats | null>(null)
const dialogVisible = ref(false)
const drawerVisible = ref(false)
const selectedCustomer = ref<Customer | null>(null)
const tagDialogVisible = ref(false)
const availableTags = ref([
  { id: 1, name: 'VIP 客户', color: '#E6A23C' },
  { id: 2, name: '普通客户', color: '#409EFF' },
  { id: 3, name: '新客户', color: '#67C23A' },
  { id: 4, name: '沉睡客户', color: '#909399' },
  { id: 5, name: '投诉客户', color: '#F56C6C' }
])

const { loading, error, execute } = useAsync(getCustomers)
const pagination = usePagination(1, 10)
const search = useSearch(300)

const queryParams = ref<CustomerListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  levelId: undefined,
  tagId: undefined,
  source: undefined,
  gender: undefined,
  minConsumption: undefined,
  maxConsumption: undefined,
  startDate: undefined,
  endDate: undefined,
  status: undefined
})

const loadCustomerStats = async () => {
  try {
    const stats = await getCustomerStats()
    customerStats.value = stats
  } catch (err: any) {
    console.error('获取客户统计失败:', err)
  }
}

const fetchCustomers = async () => {
  const params: CustomerListParams = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    keyword: queryParams.value.keyword || undefined,
    levelId: queryParams.value.levelId,
    tagId: queryParams.value.tagId,
    source: queryParams.value.source,
    gender: queryParams.value.gender,
    minConsumption: queryParams.value.minConsumption,
    maxConsumption: queryParams.value.maxConsumption,
    startDate: queryParams.value.startDate,
    endDate: queryParams.value.endDate,
    status: queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    customers.value = result.data || []
    pagination.setTotal(result.total || 0)
  }

  if (error.value) {
    ElMessage.error('获取客户列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchCustomers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    tagId: undefined,
    source: undefined,
    gender: undefined,
    minConsumption: undefined,
    maxConsumption: undefined,
    startDate: undefined,
    endDate: undefined,
    status: undefined
  }
  pagination.reset()
  fetchCustomers()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchCustomers()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchCustomers()
}

const handleSelectionChange = (rows: Customer[]) => {
  selectedRows.value = rows
}

const handleDelete = async (row: Customer) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除客户「${row.name}」吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteCustomer(row.id)
    ElMessage.success('删除成功')

    if (customers.value.length === 1 && pagination.page.value > 1) {
      pagination.prevPage()
    }
    fetchCustomers()
    loadCustomerStats()
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error(err.message || '删除失败')
    }
  }
}

const handleView = (row: Customer) => {
  router.push(`/merchant/crm/customers/detail?id=${row.id}`)
}

const handleEdit = (row: Customer) => {
  router.push(`/merchant/crm/customers/edit?id=${row.id}`)
}

const handleAdd = () => {
  router.push('/merchant/crm/customers/edit')
}

const handleAddTag = async (customerId: number, tagId: number) => {
  try {
    await addCustomerTag(customerId, tagId)
    ElMessage.success('添加标签成功')
    fetchCustomers()
  } catch (err: any) {
    ElMessage.error(err.message || '添加标签失败')
  }
}

const handleRemoveTag = async (customerId: number, tagId: number) => {
  try {
    await removeCustomerTag(customerId, tagId)
    ElMessage.success('删除标签成功')
    fetchCustomers()
  } catch (err: any) {
    ElMessage.error(err.message || '删除标签失败')
  }
}

const formatCurrency = (value: number) => {
  if (value === undefined || value === null) return '-'
  return `¥${value.toFixed(2)}`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getGenderLabel = (gender: string | undefined) => {
  if (!gender) return '未知'
  return gender === 'male' ? '男' : '女'
}

const getLevelTagType = (level: string | undefined): 'success' | 'warning' | 'danger' | 'info' => {
  if (!level) return 'info'
  const levelMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    'VIP': 'danger',
    '黄金': 'warning',
    '白银': 'success',
    '普通': 'info'
  }
  return levelMap[level] || 'info'
}

watch(
  () => search.debouncedKeyword.value,
  (newKeyword) => {
    queryParams.value.keyword = newKeyword
    pagination.firstPage()
    fetchCustomers()
  }
)

onMounted(async () => {
  await loadCustomerStats()
  fetchCustomers()
})
</script>

<template>
  <div class="crm-customers">
    <div class="stats-cards">
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon" style="background: #409EFF">
            <el-icon :size="24"><Customer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ customerStats?.totalCustomers || 0 }}</div>
            <div class="stat-label">总客户数</div>
          </div>
        </div>
      </el-card>

      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon" style="background: #67C23A">
            <el-icon :size="24"><Plus /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ customerStats?.newCustomersThisMonth || 0 }}</div>
            <div class="stat-label">本月新增</div>
          </div>
        </div>
      </el-card>

      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon" style="background: #E6A23C">
            <el-icon :size="24"><View /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ customerStats?.activeCustomers || 0 }}</div>
            <div class="stat-label">活跃客户</div>
          </div>
        </div>
      </el-card>

      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon" style="background: #F56C6C">
            <el-icon :size="24"><Customer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ customerStats?.highValueCustomers || 0 }}</div>
            <div class="stat-label">高价值客户</div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="page-header">
      <h2 class="page-title">客户管理</h2>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleAdd">添加客户</el-button>
      </div>
    </div>

    <div class="search-form">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="关键字">
          <el-input
            v-model="queryParams.keyword"
            placeholder="客户姓名/电话"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="客户等级">
          <el-select v-model="queryParams.levelId" style="width: 140px" clearable placeholder="全部">
            <el-option label="VIP" :value="1" />
            <el-option label="黄金" :value="2" />
            <el-option label="白银" :value="3" />
            <el-option label="普通" :value="4" />
          </el-select>
        </el-form-item>

        <el-form-item label="性别">
          <el-select v-model="queryParams.gender" style="width: 100px" clearable placeholder="全部">
            <el-option label="男" value="male" />
            <el-option label="女" value="female" />
          </el-select>
        </el-form-item>

        <el-form-item label="消费区间">
          <el-input-number
            v-model="queryParams.minConsumption"
            :min="0"
            :precision="2"
            placeholder="最低消费"
            style="width: 120px"
          />
          <span style="margin: 0 8px">-</span>
          <el-input-number
            v-model="queryParams.maxConsumption"
            :min="0"
            :precision="2"
            placeholder="最高消费"
            style="width: 120px"
          />
        </el-form-item>

        <el-form-item label="注册日期">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 140px"
            value-format="YYYY-MM-DD"
          />
          <span style="margin: 0 8px">-</span>
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 140px"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table
      :data="customers"
      v-loading="loading"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      :empty-text="error ? '加载失败，请重试' : '暂无数据'"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="客户信息" min-width="180">
        <template #default="{ row }">
          <div class="customer-info">
            <el-avatar :src="row.avatar" :size="40" :icon="!row.avatar ? Customer : undefined" />
            <div class="customer-details">
              <div class="customer-name">{{ row.name }}</div>
              <div class="customer-phone">{{ row.phone }}</div>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="等级" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.level" :type="getLevelTagType(row.level)" size="small">
            {{ row.level }}
          </el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>

      <el-table-column label="积分" width="80" prop="points" />

      <el-table-column label="消费统计" width="120">
        <template #default="{ row }">
          <div class="consumption-info">
            <div class="consumption-amount">{{ formatCurrency(row.totalConsumption) }}</div>
            <div class="consumption-count">{{ row.orderCount || 0 }}单</div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="标签" min-width="150">
        <template #default="{ row }">
          <div class="tags-container">
            <el-tag
              v-for="tag in row.tags"
              :key="tag.id"
              size="small"
              :style="{ backgroundColor: tag.color, borderColor: tag.color, color: '#fff' }"
              closable
              @close="handleRemoveTag(row.id, tag.id)"
            >
              {{ tag.name }}
            </el-tag>
            <el-button
              v-if="!row.tags || row.tags.length < 3"
              type="primary"
              link
              size="small"
              @click="selectedCustomer = row; tagDialogVisible = true"
            >
              + 添加
            </el-button>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="最后到店" width="110">
        <template #default="{ row }">
          {{ formatDate(row.lastVisitTime) }}
        </template>
      </el-table-column>

      <el-table-column label="注册时间" width="110">
        <template #default="{ row }">
          {{ formatDate(row.createTime) }}
        </template>
      </el-table-column>

      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-space wrap>
            <el-button type="primary" link :icon="View" @click="handleView(row)">
              详情
            </el-button>
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">
              删除
            </el-button>
          </el-space>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.page.value"
        v-model:page-size="pagination.pageSize.value"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total.value"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <el-dialog
      v-model="tagDialogVisible"
      title="选择标签"
      width="400px"
    >
      <div class="tag-selection">
        <el-tag
          v-for="tag in availableTags"
          :key="tag.id"
          size="default"
          :style="{ backgroundColor: tag.color, borderColor: tag.color, color: '#fff', margin: '4px', cursor: 'pointer' }"
          @click="handleAddTag(selectedCustomer!.id, tag.id)"
        >
          {{ tag.name }}
        </el-tag>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-customers {
  padding: 0;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.search-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.customer-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.customer-name {
  font-weight: 600;
  color: #303133;
}

.customer-phone {
  font-size: 12px;
  color: #909399;
}

.consumption-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.consumption-amount {
  color: #f56c6c;
  font-weight: 600;
}

.consumption-count {
  font-size: 12px;
  color: #909399;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.tag-selection {
  padding: 10px 0;
}
</style>
