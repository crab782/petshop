<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElCard,
  ElTag,
  ElEmpty,
  ElDatePicker,
  ElSelect,
  ElOption,
  ElInput,
  ElDialog,
  ElForm,
  ElFormItem
} from 'element-plus'
import { Plus, Search, Refresh, Check, Close } from '@element-plus/icons-vue'
import {
  getMerchantReferrals,
  updateReferralStatus,
  deleteMerchantReferral,
  createMerchantReferral,
  type Referral,
  type ReferralQuery,
  type ReferralCreate
} from '@/api/medical'
import { usePagination } from '@/composables/usePagination'

const router = useRouter()

const referralList = ref<Referral[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)

const searchForm = ref<ReferralQuery>({
  keyword: '',
  recordId: undefined,
  status: '',
  startDate: '',
  endDate: ''
})

const referralForm = ref<ReferralCreate>({
  recordId: undefined,
  targetMerchantId: 0,
  referralReason: '',
  referralDate: new Date().toISOString().split('T')[0],
  notes: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

// 模拟商家列表（实际应该从 API 获取）
const merchantList = ref([
  { id: 1, name: '仁爱动物医院' },
  { id: 2, name: '宠物健康中心' },
  { id: 3, name: '萌萌宠物诊所' },
  { id: 4, name: '爱心动物诊所' }
])

const fetchReferrals = async () => {
  loading.value = true
  try {
    const params = {
      page: page.value - 1,
      pageSize: pageSize.value,
      ...searchForm.value
    }
    const res = await getMerchantReferrals(params)
    // request.ts拦截器已解包，res直接是数据
    referralList.value = res || []
    setTotal(referralList.value.length)
  } catch (error) {
    console.error('获取转诊列表失败:', error)
    ElMessage.error('获取转诊列表失败，请稍后重试')
    referralList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchReferrals()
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
  fetchReferrals()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  referralForm.value = {
    recordId: undefined,
    targetMerchantId: 0,
    referralReason: '',
    referralDate: new Date().toISOString().split('T')[0],
    notes: ''
  }
  dialogVisible.value = true
}

const handleStatusChange = async (row: Referral, status: string) => {
  try {
    await updateReferralStatus(row.id, status)
    ElMessage.success('状态更新成功')
    fetchReferrals()
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error('状态更新失败，请稍后重试')
  }
}

const handleDelete = async (row: Referral) => {
  try {
    await ElMessageBox.confirm(`确定要删除转诊 #${row.id} 吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteMerchantReferral(row.id)
    ElMessage.success('删除成功')
    fetchReferrals()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const handleSubmitReferral = async () => {
  submitting.value = true
  try {
    await createMerchantReferral(referralForm.value)
    ElMessage.success('创建转诊成功')
    dialogVisible.value = false
    fetchReferrals()
  } catch (error) {
    console.error('创建转诊失败:', error)
    ElMessage.error('创建转诊失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const getStatusTagType = (status: string) => {
  const statusMap: Record<string, any> = {
    pending: 'warning',
    accepted: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return statusMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待接受',
    accepted: '已接受',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

onMounted(() => {
  fetchReferrals()
})
</script>

<template>
  <div class="referral-management">
    <div class="page-header">
      <h2 class="page-title">转诊管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新建转诊
      </el-button>
    </div>

    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入宠物名称或商家名称"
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
            <el-option label="待接受" value="pending" />
            <el-option label="已接受" value="accepted" />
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
      :data="referralList"
      v-loading="loading"
      style="width: 100%"
    >
      <el-table-column prop="id" label="转诊 ID" width="80" />
      <el-table-column prop="recordId" label="病历号" width="100" />
      <el-table-column prop="petName" label="宠物名称" width="120" />
      <el-table-column prop="sourceMerchantName" label="转出机构" width="150" />
      <el-table-column prop="targetMerchantName" label="转入机构" width="150" />
      <el-table-column prop="referralReason" label="转诊原因" min-width="200" show-overflow-tooltip />
      <el-table-column prop="referralDate" label="转诊日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.referralDate) }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 'pending'"
            type="success"
            link
            @click="handleStatusChange(row, 'accepted')"
          >
            <el-icon><Check /></el-icon>
            接受
          </el-button>
          <el-button
            v-if="row.status === 'accepted'"
            type="primary"
            link
            @click="handleStatusChange(row, 'completed')"
          >
            <el-icon><Check /></el-icon>
            完成
          </el-button>
          <el-button
            v-if="row.status === 'pending'"
            type="warning"
            link
            @click="handleStatusChange(row, 'cancelled')"
          >
            <el-icon><Close /></el-icon>
            拒绝
          </el-button>
          <el-button
            v-if="row.status !== 'completed'"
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
        <el-empty description="暂无转诊数据" />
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

    <!-- 新建转诊对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="新建转诊"
      width="600px"
    >
      <el-form
        :model="referralForm"
        label-width="120px"
      >
        <el-form-item label="选择病历">
          <el-input-number
            v-model="referralForm.recordId"
            :min="1"
            controls-position="right"
            style="width: 100%"
            placeholder="请输入病历号"
          />
        </el-form-item>
        <el-form-item label="转入机构" required>
          <el-select
            v-model="referralForm.targetMerchantId"
            placeholder="请选择转入机构"
            style="width: 100%"
          >
            <el-option
              v-for="merchant in merchantList"
              :key="merchant.id"
              :label="merchant.name"
              :value="merchant.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="转诊原因" required>
          <el-input
            v-model="referralForm.referralReason"
            type="textarea"
            :rows="4"
            placeholder="请输入转诊原因"
          />
        </el-form-item>
        <el-form-item label="转诊日期" required>
          <el-date-picker
            v-model="referralForm.referralDate"
            type="date"
            placeholder="请选择转诊日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注说明">
          <el-input
            v-model="referralForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明（选填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmitReferral">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.referral-management {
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
