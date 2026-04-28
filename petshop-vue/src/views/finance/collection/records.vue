<template>
  <div class="collection-records">
    <el-card class="stats-card">
      <template #header>
        <span>催收统计</span>
      </template>
      <el-row :gutter="20" v-loading="statsLoading">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalRecords || 0 }}</div>
            <div class="stat-label">总记录数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value warning">¥{{ formatAmount(statistics.totalOverdueAmount || 0) }}</div>
            <div class="stat-label">总逾期金额</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value danger">{{ statistics.pendingCount || 0 }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value success">{{ statistics.completedCount || 0 }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="filter-card">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="催收状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in COLLECTION_STATUS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="催收方式">
          <el-select v-model="queryParams.method" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in COLLECTION_METHODS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="用户ID">
          <el-input v-model="queryParams.userId" placeholder="请输入用户ID" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="商家ID">
          <el-input v-model="queryParams.merchantId" placeholder="请输入商家ID" clearable style="width: 150px" />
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

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>催收记录列表</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              新增记录
            </el-button>
            <el-button type="danger" @click="handleBatchDelete" :disabled="selectedIds.length === 0">
              <el-icon><Delete /></el-icon>
              批量删除
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="recordList"
        border
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="loanType" label="贷款类型" width="120">
          <template #default="{ row }">
            {{ getLoanTypeLabel(row.loanType) }}
          </template>
        </el-table-column>
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column prop="merchantId" label="商家ID" width="100" />
        <el-table-column prop="overdueAmount" label="逾期金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ formatAmount(row.overdueAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="overdueDays" label="逾期天数" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getOverdueDaysType(row.overdueDays)">
              {{ row.overdueDays }}天
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="collectionMethod" label="催收方式" width="120">
          <template #default="{ row }">
            {{ getMethodLabel(row.collectionMethod) }}
          </template>
        </el-table-column>
        <el-table-column prop="collectionStatus" label="催收状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :color="getStatusColor(row.collectionStatus)" effect="dark">
              {{ getStatusLabel(row.collectionStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="promisedPaymentDate" label="承诺还款日" width="120">
          <template #default="{ row }">
            {{ formatDate(row.promisedPaymentDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">详情</el-button>
            <el-button type="warning" link @click="handleUpdateStatus(row)">更新状态</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="新增催收记录" width="600px">
      <el-form :model="createForm" label-width="100px" :rules="createRules" ref="createFormRef">
        <el-form-item label="贷款类型" prop="loanType">
          <el-select v-model="createForm.loanType" placeholder="请选择">
            <el-option
              v-for="item in LOAN_TYPES"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="贷款ID" prop="loanId">
          <el-input v-model="createForm.loanId" placeholder="请输入贷款ID" />
        </el-form-item>
        <el-form-item label="用户ID" prop="userId">
          <el-input v-model="createForm.userId" placeholder="请输入用户ID" />
        </el-form-item>
        <el-form-item label="商家ID" prop="merchantId">
          <el-input v-model="createForm.merchantId" placeholder="请输入商家ID" />
        </el-form-item>
        <el-form-item label="逾期金额" prop="overdueAmount">
          <el-input-number v-model="createForm.overdueAmount" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="逾期天数" prop="overdueDays">
          <el-input-number v-model="createForm.overdueDays" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="催收方式" prop="collectionMethod">
          <el-select v-model="createForm.collectionMethod" placeholder="请选择">
            <el-option
              v-for="item in COLLECTION_METHODS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="催收备注">
          <el-input v-model="createForm.collectionNote" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCreate" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statusDialogVisible" title="更新催收状态" width="500px">
      <el-form :model="statusForm" label-width="100px">
        <el-form-item label="催收状态">
          <el-select v-model="statusForm.status" placeholder="请选择">
            <el-option
              v-for="item in COLLECTION_STATUS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="statusForm.note" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitStatus" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete } from '@element-plus/icons-vue'
import {
  getRecords,
  getStatistics,
  createRecord,
  updateStatus,
  deleteRecord,
  batchDeleteRecords,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  COLLECTION_METHODS,
  LOAN_TYPES,
  type CollectionRecord,
  type CollectionStatistics,
  type CollectionQueryParams
} from '@/api/finance/collection'

const router = useRouter()

const loading = ref(false)
const statsLoading = ref(false)
const submitting = ref(false)
const recordList = ref<CollectionRecord[]>([])
const statistics = ref<CollectionStatistics>({} as CollectionStatistics)
const selectedIds = ref<number[]>([])

const queryParams = reactive<CollectionQueryParams>({
  status: '',
  method: '',
  userId: undefined,
  merchantId: undefined
})

const createDialogVisible = ref(false)
const statusDialogVisible = ref(false)
const createFormRef = ref()

const createForm = reactive({
  loanType: '',
  loanId: 0,
  userId: 0,
  merchantId: 0,
  overdueAmount: 0,
  overdueDays: 0,
  collectionMethod: '',
  collectionNote: ''
})

const statusForm = reactive({
  id: 0,
  status: '',
  note: ''
})

const createRules = {
  loanType: [{ required: true, message: '请选择贷款类型', trigger: 'change' }],
  loanId: [{ required: true, message: '请输入贷款ID', trigger: 'blur' }],
  userId: [{ required: true, message: '请输入用户ID', trigger: 'blur' }],
  overdueAmount: [{ required: true, message: '请输入逾期金额', trigger: 'blur' }],
  overdueDays: [{ required: true, message: '请输入逾期天数', trigger: 'blur' }],
  collectionMethod: [{ required: true, message: '请选择催收方式', trigger: 'change' }]
}

const loadStatistics = async () => {
  statsLoading.value = true
  try {
    statistics.value = await getStatistics()
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

const loadRecords = async () => {
  loading.value = true
  try {
    const params: CollectionQueryParams = {}
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.method) params.method = queryParams.method
    if (queryParams.userId) params.userId = queryParams.userId
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId
    
    recordList.value = await getRecords(params)
  } catch (error) {
    console.error('加载催收记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  loadRecords()
}

const handleReset = () => {
  queryParams.status = ''
  queryParams.method = ''
  queryParams.userId = undefined
  queryParams.merchantId = undefined
  loadRecords()
}

const handleSelectionChange = (selection: CollectionRecord[]) => {
  selectedIds.value = selection.map(item => item.id)
}

const handleCreate = () => {
  Object.assign(createForm, {
    loanType: '',
    loanId: 0,
    userId: 0,
    merchantId: 0,
    overdueAmount: 0,
    overdueDays: 0,
    collectionMethod: '',
    collectionNote: ''
  })
  createDialogVisible.value = true
}

const handleSubmitCreate = async () => {
  if (!createFormRef.value) return
  
  await createFormRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    submitting.value = true
    try {
      await createRecord(createForm as any)
      ElMessage.success('创建成功')
      createDialogVisible.value = false
      loadRecords()
      loadStatistics()
    } catch (error) {
      console.error('创建失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

const handleView = (row: CollectionRecord) => {
  router.push(`/admin/finance/collection/detail/${row.id}`)
}

const handleUpdateStatus = (row: CollectionRecord) => {
  statusForm.id = row.id
  statusForm.status = row.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  submitting.value = true
  try {
    await updateStatus(statusForm.id, statusForm.status, statusForm.note)
    ElMessage.success('状态更新成功')
    statusDialogVisible.value = false
    loadRecords()
    loadStatistics()
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row: CollectionRecord) => {
  try {
    await ElMessageBox.confirm('确定要删除该催收记录吗？', '提示', {
      type: 'warning'
    })
    await deleteRecord(row.id)
    ElMessage.success('删除成功')
    loadRecords()
    loadStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 条记录吗？`, '提示', {
      type: 'warning'
    })
    await batchDeleteRecords(selectedIds.value)
    ElMessage.success('批量删除成功')
    loadRecords()
    loadStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除失败:', error)
    }
  }
}

const formatAmount = (amount: number) => {
  return amount.toFixed(2)
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const getOverdueDaysType = (days: number) => {
  if (days <= 30) return 'success'
  if (days <= 60) return 'warning'
  return 'danger'
}

onMounted(() => {
  loadStatistics()
  loadRecords()
})
</script>

<style scoped>
.collection-records {
  padding: 20px;
}

.stats-card {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 10px 0;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5px;
}

.stat-value.warning {
  color: #E6A23C;
}

.stat-value.danger {
  color: #F56C6C;
}

.stat-value.success {
  color: #67C23A;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.filter-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.amount {
  color: #F56C6C;
  font-weight: bold;
}
</style>
