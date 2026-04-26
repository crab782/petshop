<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElCard,
  ElPagination,
  ElDatePicker,
  ElEmpty,
  ElInputNumber,
  ElDescriptions,
  ElDescriptionsItem
} from 'element-plus'
import { Refresh, Plus, View, Edit, Search } from '@element-plus/icons-vue'
import {
  getMerchantTreatmentOrders,
  updateTreatmentOrderStatus,
  type TreatmentOrder,
  type TreatmentOrderCreate
} from '@/api/medical'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'

const router = useRouter()
const treatmentOrders = ref<TreatmentOrder[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentOrder = ref<TreatmentOrder | null>(null)
const filterStatus = ref('all')
const searchKeyword = ref('')
const searchRecordId = ref('')
const selectedDateRange = ref<[string, string] | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusType = (status: string): 'primary' | 'danger' | 'success' | 'warning' | 'info' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'info'> = {
    pending: 'warning',
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const filteredOrders = computed(() => {
  let result = treatmentOrders.value

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.petName.toLowerCase().includes(keyword) ||
      item.treatmentName.toLowerCase().includes(keyword)
    )
  }

  if (searchRecordId.value) {
    result = result.filter(item => item.recordId.toString().includes(searchRecordId.value))
  }

  if (selectedDateRange.value && selectedDateRange.value.length === 2) {
    const startDate = dayjs(selectedDateRange.value[0])
    const endDate = dayjs(selectedDateRange.value[1]).endOf('day')
    result = result.filter(item => {
      const treatmentDate = dayjs(item.treatmentDate)
      return treatmentDate.isAfter(startDate) && treatmentDate.isBefore(endDate)
    })
  }

  return result
})

const paginatedOrders = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

const totalCount = computed(() => filteredOrders.value.length)

const fetchTreatmentOrders = async () => {
  loading.value = true
  try {
    const res = await getMerchantTreatmentOrders()
    // request.ts拦截器已解包，res直接是数据数组
    treatmentOrders.value = res || []
    setTotal(treatmentOrders.value.length)
  } catch (error) {
    console.error('获取治疗单列表失败:', error)
    ElMessage.error('获取治疗单列表失败，请稍后重试')
    treatmentOrders.value = []
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: TreatmentOrder) => {
  currentOrder.value = row
  detailDialogVisible.value = true
}

const handleUpdateStatus = async (row: TreatmentOrder, newStatus: string) => {
  try {
    await updateTreatmentOrderStatus(row.id, newStatus)
    ElMessage.success('状态更新成功')
    fetchTreatmentOrders()
  } catch (error) {
    console.error('更新状态失败:', error)
    ElMessage.error('更新状态失败，请稍后重试')
  }
}

const handleCreate = () => {
  router.push('/merchant/treatment-order/create')
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchRecordId.value = ''
  selectedDateRange.value = null
  filterStatus.value = 'all'
  setPage(1)
}

const closeDetailDialog = () => {
  detailDialogVisible.value = false
  currentOrder.value = null
}

onMounted(() => {
  fetchTreatmentOrders()
})
</script>

<template>
  <div class="treatment-order">
    <el-card shadow="hover" class="header-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">诊疗订单管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleCreate">
              新建治疗单
            </el-button>
            <el-button type="success" :icon="Refresh" @click="fetchTreatmentOrders">
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索宠物名称或治疗名称"
          style="width: 200px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-input
          v-model="searchRecordId"
          placeholder="搜索病历编号"
          style="width: 150px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-date-picker
          v-model="selectedDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 240px"
          @change="setPage(1)"
        />
        <el-select
          v-model="filterStatus"
          placeholder="状态筛选"
          style="width: 120px"
          @change="setPage(1)"
        >
          <el-option
            v-for="option in statusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedOrders" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="recordId" label="病历编号" width="100" />
        <el-table-column prop="petName" label="宠物名称" width="120" />
        <el-table-column prop="treatmentName" label="治疗名称" min-width="150" />
        <el-table-column prop="doctorName" label="医生" width="100" />
        <el-table-column label="治疗日期" width="180">
          <template #default="{ row }">
            {{ dayjs(row.treatmentDate).format('YYYY-MM-DD HH:mm') }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              link
              @click="handleUpdateStatus(row, 'in_progress')"
            >
              开始治疗
            </el-button>
            <el-button
              v-if="row.status === 'in_progress'"
              type="success"
              size="small"
              link
              @click="handleUpdateStatus(row, 'completed')"
            >
              完成治疗
            </el-button>
            <el-button
              v-if="row.status === 'pending' || row.status === 'in_progress'"
              type="danger"
              size="small"
              link
              @click="handleUpdateStatus(row, 'cancelled')"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无治疗单数据" />
        </template>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="治疗单详情"
      width="600px"
      @close="closeDetailDialog"
    >
      <el-descriptions v-if="currentOrder" :column="2" border>
        <el-descriptions-item label="治疗单编号">{{ currentOrder.id }}</el-descriptions-item>
        <el-descriptions-item label="病历编号">{{ currentOrder.recordId }}</el-descriptions-item>
        <el-descriptions-item label="宠物名称">{{ currentOrder.petName }}</el-descriptions-item>
        <el-descriptions-item label="治疗名称">{{ currentOrder.treatmentName }}</el-descriptions-item>
        <el-descriptions-item label="医生">{{ currentOrder.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="治疗日期">
          {{ dayjs(currentOrder.treatmentDate).format('YYYY-MM-DD HH:mm') }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentOrder.status)" size="small">
            {{ getStatusText(currentOrder.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentOrder.notes" label="备注" :span="2">
          {{ currentOrder.notes }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="closeDetailDialog">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.treatment-order {
  padding: 0;
}

.header-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
