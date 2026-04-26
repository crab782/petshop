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
  ElDescriptions,
  ElDescriptionsItem,
  ElDrawer,
  ElStatistic,
  ElRow,
  ElCol,
  ElAlert
} from 'element-plus'
import { Refresh, Plus, View, HomeFilled, Money } from '@element-plus/icons-vue'
import {
  getMerchantHospitalizations,
  updateHospitalizationStatus,
  type Hospitalization
} from '@/api/medical'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'

const router = useRouter()
const hospitalizations = ref<Hospitalization[]>([])
const loading = ref(false)
const detailDialogVisible = ref(false)
const feesDialogVisible = ref(false)
const currentHospitalization = ref<Hospitalization | null>(null)
const filterStatus = ref('all')
const searchKeyword = ref('')
const searchRoomNumber = ref('')
const selectedDateRange = ref<[string, string] | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'admitted', label: '住院中' },
  { value: 'discharged', label: '已出院' },
  { value: 'cancelled', label: '已取消' }
]

const getStatusType = (status: string): 'primary' | 'danger' | 'success' | 'warning' | 'info' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'info'> = {
    admitted: 'primary',
    discharged: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    admitted: '住院中',
    discharged: '已出院',
    cancelled: '已取消'
  }
  return map[status] || status
}

const stats = computed(() => {
  const current = hospitalizations.value.filter(h => h.status === 'admitted')
  const totalDays = current.reduce((sum, h) => {
    const admissionDate = dayjs(h.admissionDate)
    const now = dayjs()
    return sum + now.diff(admissionDate, 'day')
  }, 0)
  const totalFees = current.reduce((sum, h) => {
    const admissionDate = dayjs(h.admissionDate)
    const now = dayjs()
    const days = now.diff(admissionDate, 'day') || 1
    return sum + (h.dailyFee * days)
  }, 0)

  return {
    current: current.length,
    totalDays,
    totalFees
  }
})

const filteredHospitalizations = computed(() => {
  let result = hospitalizations.value

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.petName.toLowerCase().includes(keyword) ||
      item.diagnosis.toLowerCase().includes(keyword)
    )
  }

  if (searchRoomNumber.value) {
    result = result.filter(item =>
      item.roomNumber.toLowerCase().includes(searchRoomNumber.value.toLowerCase())
    )
  }

  if (selectedDateRange.value && selectedDateRange.value.length === 2) {
    const startDate = dayjs(selectedDateRange.value[0])
    const endDate = dayjs(selectedDateRange.value[1]).endOf('day')
    result = result.filter(item => {
      const admissionDate = dayjs(item.admissionDate)
      return admissionDate.isAfter(startDate) && admissionDate.isBefore(endDate)
    })
  }

  return result
})

const paginatedHospitalizations = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredHospitalizations.value.slice(start, end)
})

const totalCount = computed(() => filteredHospitalizations.value.length)

const fetchHospitalizations = async () => {
  loading.value = true
  try {
    const res = await getMerchantHospitalizations()
    // request.ts拦截器已解包，res直接是数据数组
    hospitalizations.value = res || []
    setTotal(hospitalizations.value.length)
  } catch (error) {
    console.error('获取住院列表失败:', error)
    ElMessage.error('获取住院列表失败，请稍后重试')
    hospitalizations.value = []
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: Hospitalization) => {
  currentHospitalization.value = row
  detailDialogVisible.value = true
}

const handleDischarge = async (row: Hospitalization) => {
  try {
    await updateHospitalizationStatus(row.id, 'discharged')
    ElMessage.success('出院办理成功')
    fetchHospitalizations()
  } catch (error) {
    console.error('出院办理失败:', error)
    ElMessage.error('出院办理失败，请稍后重试')
  }
}

const handleCancel = async (row: Hospitalization) => {
  try {
    await updateHospitalizationStatus(row.id, 'cancelled')
    ElMessage.success('已取消住院')
    fetchHospitalizations()
  } catch (error) {
    console.error('取消住院失败:', error)
    ElMessage.error('取消住院失败，请稍后重试')
  }
}

const handleViewFees = (row: Hospitalization) => {
  currentHospitalization.value = row
  feesDialogVisible.value = true
}

const handleAdmit = () => {
  router.push('/merchant/hospitalization/admit')
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchRoomNumber.value = ''
  selectedDateRange.value = null
  filterStatus.value = 'all'
  setPage(1)
}

const closeDetailDialog = () => {
  detailDialogVisible.value = false
  currentHospitalization.value = null
}

const closeFeesDialog = () => {
  feesDialogVisible.value = false
  currentHospitalization.value = null
}

const calculateTotalFees = (h: Hospitalization) => {
  const admissionDate = dayjs(h.admissionDate)
  const dischargeDate = h.dischargeDate ? dayjs(h.dischargeDate) : dayjs()
  const days = dischargeDate.diff(admissionDate, 'day') || 1
  return h.dailyFee * days
}

const calculateDays = (h: Hospitalization) => {
  const admissionDate = dayjs(h.admissionDate)
  const dischargeDate = h.dischargeDate ? dayjs(h.dischargeDate) : dayjs()
  return dischargeDate.diff(admissionDate, 'day') || 1
}

onMounted(() => {
  fetchHospitalizations()
})
</script>

<template>
  <div class="hospitalization">
    <el-row :gutter="16" style="margin-bottom: 16px;">
      <el-col :span="8">
        <el-card shadow="hover" class="stats-card">
          <el-statistic title="当前住院" :value="stats.current">
            <template #prefix>
              <el-icon><HomeFilled /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stats-card">
          <el-statistic title="住院总天数" :value="stats.totalDays">
            <template #prefix>
              <el-icon><View /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stats-card">
          <el-statistic title="当前总费用" :value="stats.totalFees" :precision="2">
            <template #prefix>¥</template>
            <template #prefix>
              <el-icon><Money /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="hospitalization-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">住院管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdmit">
              办理住院
            </el-button>
            <el-button type="success" :icon="Refresh" @click="fetchHospitalizations">
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索宠物名称或诊断"
          style="width: 200px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-input
          v-model="searchRoomNumber"
          placeholder="搜索床位号"
          style="width: 150px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-date-picker
          v-model="selectedDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="入院开始日期"
          end-placeholder="入院结束日期"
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

      <el-table :data="paginatedHospitalizations" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="recordId" label="病历编号" width="100" />
        <el-table-column prop="petName" label="宠物名称" width="120" />
        <el-table-column prop="roomNumber" label="床位号" width="100" />
        <el-table-column label="入院日期" width="180">
          <template #default="{ row }">
            {{ dayjs(row.admissionDate).format('YYYY-MM-DD') }}
          </template>
        </el-table-column>
        <el-table-column label="出院日期" width="180">
          <template #default="{ row }">
            {{ row.dischargeDate ? dayjs(row.dischargeDate).format('YYYY-MM-DD') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="每日费用" width="100">
          <template #default="{ row }">
            ¥{{ row.dailyFee.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="总费用" width="100">
          <template #default="{ row }">
            ¥{{ calculateTotalFees(row).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="住院天数" width="80">
          <template #default="{ row }">
            {{ calculateDays(row) }}天
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="success"
              size="small"
              link
              @click="handleViewFees(row)"
            >
              费用
            </el-button>
            <el-button
              v-if="row.status === 'admitted'"
              type="warning"
              size="small"
              link
              @click="handleDischarge(row)"
            >
              出院
            </el-button>
            <el-button
              v-if="row.status === 'admitted'"
              type="danger"
              size="small"
              link
              @click="handleCancel(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无住院数据" />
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
      title="住院详情"
      width="700px"
      @close="closeDetailDialog"
    >
      <el-descriptions v-if="currentHospitalization" :column="2" border>
        <el-descriptions-item label="住院编号">{{ currentHospitalization.id }}</el-descriptions-item>
        <el-descriptions-item label="病历编号">{{ currentHospitalization.recordId }}</el-descriptions-item>
        <el-descriptions-item label="宠物名称">{{ currentHospitalization.petName }}</el-descriptions-item>
        <el-descriptions-item label="床位号">{{ currentHospitalization.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="医生">{{ currentHospitalization.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="诊断">{{ currentHospitalization.diagnosis }}</el-descriptions-item>
        <el-descriptions-item label="入院日期">
          {{ dayjs(currentHospitalization.admissionDate).format('YYYY-MM-DD') }}
        </el-descriptions-item>
        <el-descriptions-item label="出院日期">
          {{ currentHospitalization.dischargeDate ? dayjs(currentHospitalization.dischargeDate).format('YYYY-MM-DD') : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="每日费用">¥{{ currentHospitalization.dailyFee.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="总费用">
          ¥{{ calculateTotalFees(currentHospitalization).toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentHospitalization.status)" size="small">
            {{ getStatusText(currentHospitalization.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentHospitalization.notes" label="备注" :span="2">
          {{ currentHospitalization.notes }}
        </el-descriptions-item>
        <el-descriptions-item v-if="currentHospitalization.treatmentPlan" label="治疗方案" :span="2">
          {{ currentHospitalization.treatmentPlan }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="closeDetailDialog">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="feesDialogVisible"
      title="费用明细"
      width="600px"
      @close="closeFeesDialog"
    >
      <div v-if="currentHospitalization">
        <el-alert
          :title="`床位号：${currentHospitalization.roomNumber}`"
          type="info"
          :closable="false"
          style="margin-bottom: 16px;"
        />
        <el-descriptions :column="1" border>
          <el-descriptions-item label="入院日期">
            {{ dayjs(currentHospitalization.admissionDate).format('YYYY-MM-DD') }}
          </el-descriptions-item>
          <el-descriptions-item label="出院日期">
            {{ currentHospitalization.dischargeDate ? dayjs(currentHospitalization.dischargeDate).format('YYYY-MM-DD') : '尚未出院' }}
          </el-descriptions-item>
          <el-descriptions-item label="住院天数">
            {{ calculateDays(currentHospitalization) }}天
          </el-descriptions-item>
          <el-descriptions-item label="每日费用">
            ¥{{ currentHospitalization.dailyFee.toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="总费用" style="font-weight: bold; font-size: 18px;">
            ¥{{ calculateTotalFees(currentHospitalization).toFixed(2) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="closeFeesDialog">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.hospitalization {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.hospitalization-card {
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

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
}
</style>
