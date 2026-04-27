<template>
  <div class="record-detail">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>催收记录详情</span>
          <el-button @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
        </div>
      </template>

      <div v-if="record" class="detail-content">
        <div class="status-section">
          <div class="status-item">
            <div class="status-label">催收状态</div>
            <el-tag :color="getStatusColor(record.collectionStatus)" effect="dark" size="large">
              {{ getStatusLabel(record.collectionStatus) }}
            </el-tag>
          </div>
          <div class="status-item">
            <div class="status-label">逾期金额</div>
            <div class="amount-display">¥{{ formatAmount(record.overdueAmount) }}</div>
          </div>
          <div class="status-item">
            <div class="status-label">逾期天数</div>
            <el-tag :type="getOverdueDaysType(record.overdueDays)" size="large">
              {{ record.overdueDays }} 天
            </el-tag>
          </div>
        </div>

        <el-divider />

        <div class="info-section">
          <h3>基本信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="记录ID">{{ record.id }}</el-descriptions-item>
            <el-descriptions-item label="贷款类型">{{ getLoanTypeLabel(record.loanType) }}</el-descriptions-item>
            <el-descriptions-item label="贷款ID">{{ record.loanId }}</el-descriptions-item>
            <el-descriptions-item label="用户ID">{{ record.userId }}</el-descriptions-item>
            <el-descriptions-item label="商家ID">{{ record.merchantId }}</el-descriptions-item>
            <el-descriptions-item label="催收员ID">{{ record.collectorId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="催收方式">{{ getMethodLabel(record.collectionMethod) }}</el-descriptions-item>
            <el-descriptions-item label="承诺还款日">{{ formatDate(record.promisedPaymentDate) }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(record.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(record.updatedAt) }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <el-divider />

        <div class="note-section">
          <h3>催收备注</h3>
          <div class="note-content">
            {{ record.collectionNote || '暂无备注' }}
          </div>
        </div>

        <el-divider />

        <div class="actions-section">
          <h3>操作</h3>
          <el-space wrap>
            <el-button type="primary" @click="handleUpdateStatus">
              <el-icon><Edit /></el-icon>
              更新状态
            </el-button>
            <el-button type="warning" @click="handleSetPromisedDate">
              <el-icon><Calendar /></el-icon>
              设置承诺还款日
            </el-button>
            <el-button type="info" @click="handleAssignCollector">
              <el-icon><User /></el-icon>
              分配催收员
            </el-button>
            <el-button type="success" @click="handleSendReminder">
              <el-icon><Bell /></el-icon>
              发送提醒
            </el-button>
          </el-space>
        </div>
      </div>

      <el-empty v-else description="催收记录不存在" />
    </el-card>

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

    <el-dialog v-model="promisedDateDialogVisible" title="设置承诺还款日" width="500px">
      <el-form :model="promisedDateForm" label-width="120px">
        <el-form-item label="承诺还款日期">
          <el-date-picker
            v-model="promisedDateForm.promisedDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="promisedDateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitPromisedDate" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="collectorDialogVisible" title="分配催收员" width="500px">
      <el-form :model="collectorForm" label-width="100px">
        <el-form-item label="催收员ID">
          <el-input v-model="collectorForm.collectorId" placeholder="请输入催收员ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="collectorDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCollector" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Edit, Calendar, User, Bell } from '@element-plus/icons-vue'
import {
  getRecordById,
  updateStatus,
  setPromisedPaymentDate,
  assignCollector,
  sendReminder,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  type CollectionRecord
} from '@/api/finance/collection'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const submitting = ref(false)
const record = ref<CollectionRecord | null>(null)

const statusDialogVisible = ref(false)
const promisedDateDialogVisible = ref(false)
const collectorDialogVisible = ref(false)

const statusForm = reactive({
  status: '',
  note: ''
})

const promisedDateForm = reactive({
  promisedDate: ''
})

const collectorForm = reactive({
  collectorId: 0
})

const loadRecord = async () => {
  const id = route.params.id as string
  if (!id) {
    router.back()
    return
  }

  loading.value = true
  try {
    record.value = await getRecordById(parseInt(id))
  } catch (error) {
    console.error('加载催收记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleUpdateStatus = () => {
  if (!record.value) return
  statusForm.status = record.value.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await updateStatus(record.value.id, statusForm.status, statusForm.note)
    ElMessage.success('状态更新成功')
    statusDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSetPromisedDate = () => {
  if (!record.value) return
  promisedDateForm.promisedDate = record.value.promisedPaymentDate || ''
  promisedDateDialogVisible.value = true
}

const handleSubmitPromisedDate = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await setPromisedPaymentDate(record.value.id, promisedDateForm.promisedDate)
    ElMessage.success('承诺还款日设置成功')
    promisedDateDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('设置承诺还款日失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleAssignCollector = () => {
  if (!record.value) return
  collectorForm.collectorId = record.value.collectorId || 0
  collectorDialogVisible.value = true
}

const handleSubmitCollector = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await assignCollector(record.value.id, collectorForm.collectorId)
    ElMessage.success('催收员分配成功')
    collectorDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('分配催收员失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSendReminder = async () => {
  if (!record.value) return
  
  try {
    const success = await sendReminder(record.value.id)
    if (success) {
      ElMessage.success('提醒发送成功')
    } else {
      ElMessage.error('提醒发送失败')
    }
  } catch (error) {
    console.error('发送提醒失败:', error)
    ElMessage.error('发送提醒失败')
  }
}

const goBack = () => {
  router.back()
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
  loadRecord()
})
</script>

<style scoped>
.record-detail {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-content {
  padding: 20px 0;
}

.status-section {
  display: flex;
  justify-content: space-around;
  padding: 30px 0;
}

.status-item {
  text-align: center;
}

.status-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.amount-display {
  font-size: 32px;
  font-weight: bold;
  color: #F56C6C;
}

.info-section h3,
.note-section h3,
.actions-section h3 {
  margin-bottom: 15px;
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.note-content {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  min-height: 60px;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
