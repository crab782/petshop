<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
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
  ElInputNumber
} from 'element-plus'
import { Plus, Edit, Delete, Search, Refresh, Check, Close, View } from '@element-plus/icons-vue'
import {
  getMerchantPrescriptions,
  updatePrescriptionStatus,
  deleteMerchantPrescription,
  type Prescription,
  type PrescriptionQuery
} from '@/api/medical'
import { usePagination } from '@/composables/usePagination'

const router = useRouter()

const prescriptionList = ref<Prescription[]>([])
const loading = ref(false)
const selectedPrescriptions = ref<Prescription[]>([])

const searchForm = ref<PrescriptionQuery>({
  keyword: '',
  recordId: undefined,
  status: '',
  startDate: '',
  endDate: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchPrescriptions = async () => {
  loading.value = true
  try {
    const params = {
      page: page.value - 1,
      pageSize: pageSize.value,
      ...searchForm.value
    }
    const res = await getMerchantPrescriptions(params)
    // request.ts拦截器已解包，res直接是数据
    prescriptionList.value = res || []
    setTotal(prescriptionList.value.length)
  } catch (error) {
    console.error('获取处方列表失败:', error)
    ElMessage.error('获取处方列表失败，请稍后重试')
    prescriptionList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchPrescriptions()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    recordId: undefined,
    status: '',
    startDate: '',
    endDate: ''
  }
  resetPagination()
  fetchPrescriptions()
}

const handleSelectionChange = (selection: Prescription[]) => {
  selectedPrescriptions.value = selection
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleViewDetail = (row: Prescription) => {
  router.push({ path: '/merchant/prescription/edit', query: { id: row.id, view: 'true' } })
}

const handleEdit = (row: Prescription) => {
  router.push({ path: '/merchant/prescription/edit', query: { id: row.id } })
}

const handleAdd = () => {
  router.push('/merchant/prescription/edit')
}

const handleStatusChange = async (row: Prescription, status: string) => {
  try {
    await updatePrescriptionStatus(row.id, status)
    ElMessage.success('状态更新成功')
    fetchPrescriptions()
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error('状态更新失败，请稍后重试')
  }
}

const handleDelete = async (row: Prescription) => {
  try {
    await ElMessageBox.confirm(`确定要删除处方 #${row.id} 吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteMerchantPrescription(row.id)
    ElMessage.success('删除成功')
    fetchPrescriptions()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const getStatusTagType = (status: string) => {
  const statusMap: Record<string, any> = {
    pending: 'warning',
    dispensed: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return statusMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    dispensed: '已发药',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0] + ' ' + (date.split('T')[1] || '').substring(0, 5)
}

onMounted(() => {
  fetchPrescriptions()
})
</script>

<template>
  <div class="prescription-management">
    <div class="page-header">
      <h2 class="page-title">处方管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新建处方
      </el-button>
    </div>

    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入宠物名称或医生名称"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="病历号">
          <el-input-number
            v-model="searchForm.recordId"
            placeholder="请输入病历号"
            controls-position="right"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="待处理" value="pending" />
            <el-option label="已发药" value="dispensed" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
          <span style="margin: 0 8px">-</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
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

    <el-table
      :data="prescriptionList"
      v-loading="loading"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" />
      <el-table-column prop="id" label="处方 ID" width="80" />
      <el-table-column prop="recordId" label="病历号" width="100" />
      <el-table-column prop="petName" label="宠物名称" width="120" />
      <el-table-column prop="doctorName" label="医生" width="120" />
      <el-table-column prop="diagnosis" label="诊断结果" min-width="180" show-overflow-tooltip />
      <el-table-column prop="totalAmount" label="总金额" width="100">
        <template #default="{ row }">
          ¥{{ row.totalAmount?.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column prop="itemCount" label="药品数" width="80">
        <template #default="{ row }">
          {{ row.items?.length || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="160">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleViewDetail(row)">
            <el-icon><View /></el-icon>
            查看
          </el-button>
          <el-button
            v-if="row.status === 'pending'"
            type="success"
            link
            @click="handleStatusChange(row, 'dispensed')"
          >
            <el-icon><Check /></el-icon>
            发药
          </el-button>
          <el-button
            v-if="row.status === 'dispensed'"
            type="primary"
            link
            @click="handleStatusChange(row, 'completed')"
          >
            <el-icon><Check /></el-icon>
            完成
          </el-button>
          <el-button
            v-if="row.status !== 'cancelled'"
            type="danger"
            link
            @click="handleDelete(row)"
          >
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无处方数据" />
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
  </div>
</template>

<style scoped>
.prescription-management {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.search-card {
  margin-bottom: 16px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
