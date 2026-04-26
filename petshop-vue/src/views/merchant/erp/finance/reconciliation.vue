<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { 
  ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElTag, ElEmpty,
  ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker,
  ElRadioGroup, ElRadio, ElDescriptions, ElDescriptionsItem, ElMessageBox
} from 'element-plus'
import { 
  Search, Download, View, Edit, Check, CircleClose, FileChecked, 
  Money, Wallet, CreditCard, Notebook
} from '@element-plus/icons-vue'
import type { Component } from 'vue'
import dayjs from 'dayjs'

interface ReconciliationItem {
  id: number
  date: string
  channel: 'wechat' | 'alipay' | 'bank' | 'cash'
  orderAmount: number
  actualAmount: number
  difference: number
  status: 'matched' | 'mismatch' | 'pending' | 'adjusted'
  orderCount: number
  notes?: string
}

interface OrderDetail {
  id: number
  orderNo: string
  amount: number
  payTime: string
  status: string
}

const loading = ref(false)
const searchLoading = ref(false)
const dialogVisible = ref(false)
const currentRecord = ref<ReconciliationItem | null>(null)
const detailDialogVisible = ref(false)
const orderDetails = ref<OrderDetail[]>([])

const searchForm = ref({
  channel: '' as string,
  startDate: '' as string,
  endDate: '' as string,
  status: '' as string
})

const reconciliationData = ref<ReconciliationItem[]>([])

const channelOptions = [
  { value: 'wechat', label: '微信支付', icon: Wallet as Component },
  { value: 'alipay', label: '支付宝', icon: Money as Component },
  { value: 'bank', label: '银行卡', icon: CreditCard as Component },
  { value: 'cash', label: '现金', icon: Notebook as Component }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'matched', label: '已匹配' },
  { value: 'mismatch', label: '有差异' },
  { value: 'pending', label: '待处理' },
  { value: 'adjusted', label: '已调整' }
]

const channelTagType = (channel: string) => {
  const map: Record<string, any> = {
    wechat: '',
    alipay: 'success',
    bank: 'warning',
    cash: 'info'
  }
  return map[channel] || 'info'
}

const channelText = (channel: string) => {
  const map: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡',
    cash: '现金'
  }
  return map[channel] || channel
}

const statusTagType = (status: string) => {
  const map: Record<string, any> = {
    matched: 'success',
    mismatch: 'danger',
    pending: 'warning',
    adjusted: 'info'
  }
  return map[status] || 'info'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    matched: '已匹配',
    mismatch: '有差异',
    pending: '待处理',
    adjusted: '已调整'
  }
  return map[status] || status
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    reconciliationData.value = [
      { id: 1, date: '2026-04-25', channel: 'wechat', orderAmount: 15680.50, actualAmount: 15680.50, difference: 0, status: 'matched', orderCount: 45 },
      { id: 2, date: '2026-04-25', channel: 'alipay', orderAmount: 12350.00, actualAmount: 12350.00, difference: 0, status: 'matched', orderCount: 32 },
      { id: 3, date: '2026-04-25', channel: 'bank', orderAmount: 8900.00, actualAmount: 8900.00, difference: 0, status: 'matched', orderCount: 12 },
      { id: 4, date: '2026-04-24', channel: 'wechat', orderAmount: 18500.00, actualAmount: 18243.50, difference: -256.50, status: 'mismatch', orderCount: 52, notes: '手续费扣除' },
      { id: 5, date: '2026-04-24', channel: 'alipay', orderAmount: 9800.00, actualAmount: 9800.00, difference: 0, status: 'matched', orderCount: 28 },
      { id: 6, date: '2026-04-24', channel: 'cash', orderAmount: 2500.00, actualAmount: 2500.00, difference: 0, status: 'matched', orderCount: 8 },
      { id: 7, date: '2026-04-23', channel: 'wechat', orderAmount: 0, actualAmount: 0, difference: 0, status: 'pending', orderCount: 0 },
      { id: 8, date: '2026-04-23', channel: 'bank', orderAmount: 15600.00, actualAmount: 15600.00, difference: 0, status: 'adjusted', orderCount: 18, notes: '已确认无误' }
    ]
  } catch (error) {
    ElMessage.error('获取对账数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  searchLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    ElMessage.success('搜索完成')
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    searchLoading.value = false
  }
}

const handleReset = () => {
  searchForm.value = {
    channel: '',
    startDate: '',
    endDate: '',
    status: ''
  }
  fetchData()
}

const handleViewDetail = async (row: ReconciliationItem) => {
  currentRecord.value = row
  detailDialogVisible.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    orderDetails.value = [
      { id: 1, orderNo: 'SO202604250001', amount: 358.00, payTime: '2026-04-25 10:23:15', status: 'paid' },
      { id: 2, orderNo: 'SO202604250002', amount: 520.00, payTime: '2026-04-25 11:45:30', status: 'paid' },
      { id: 3, orderNo: 'SO202604250003', amount: 1280.00, payTime: '2026-04-25 14:20:45', status: 'paid' },
      { id: 4, orderNo: 'SO202604250004', amount: 890.00, payTime: '2026-04-25 16:10:20', status: 'paid' }
    ]
  } catch (error) {
    ElMessage.error('加载订单详情失败')
  }
}

const handleAdjust = async (row: ReconciliationItem) => {
  currentRecord.value = row
  dialogVisible.value = true
}

const submitAdjustment = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('账目调整成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('调整失败')
  }
}

const handleConfirm = async (row: ReconciliationItem) => {
  try {
    await ElMessageBox.confirm('确认该差异原因为手续费扣除，是否继续？', '确认差异', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('差异已确认')
    fetchData()
  } catch {
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    ElMessage.success('对账报告已导出')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = reconciliationData.value
  if (searchForm.value.channel) {
    data = data.filter(item => item.channel === searchForm.value.channel)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.date >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.date <= searchForm.value.endDate)
  }
  return data
})

const totalStats = computed(() => {
  const data = filteredData.value
  return {
    orderAmount: data.reduce((sum, item) => sum + item.orderAmount, 0),
    actualAmount: data.reduce((sum, item) => sum + item.actualAmount, 0),
    difference: data.reduce((sum, item) => sum + item.difference, 0),
    orderCount: data.reduce((sum, item) => sum + item.orderCount, 0)
  }
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="reconciliation">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">营收对账</span>
          <el-button type="success" :icon="Download" @click="handleExport">
            导出报告
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="支付渠道">
          <el-select v-model="searchForm.channel" placeholder="全部渠道" clearable style="width: 150px">
            <el-option
              v-for="opt in channelOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            >
              <el-icon style="margin-right: 8px"><component :is="opt.icon" /></el-icon>
              {{ opt.label }}
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="至">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" :loading="searchLoading" @click="handleSearch">
            搜索
          </el-button>
          <el-button :icon="CircleClose" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">订单总金额</div>
          <div class="stat-value">¥{{ totalStats.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">实际到账</div>
          <div class="stat-value">¥{{ totalStats.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">差异金额</div>
          <div class="stat-value" :class="totalStats.difference !== 0 ? 'warning' : 'success'">
            {{ totalStats.difference >= 0 ? '+' : '' }}¥{{ totalStats.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">订单总数</div>
          <div class="stat-value">{{ totalStats.orderCount }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <span class="card-title">对账列表</span>
      </template>
      <el-table
        :data="filteredData"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="date" label="对账日期" width="120" />
        <el-table-column label="支付渠道" width="120">
          <template #default="{ row }">
            <el-tag :type="channelTagType(row.channel)">
              {{ channelText(row.channel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="100" align="right" />
        <el-table-column label="订单金额" width="140" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ row.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="实际到账" width="140" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ row.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="差异金额" width="140" align="right">
          <template #default="{ row }">
            <span :class="['amount', row.difference !== 0 ? 'warning' : 'success']">
              {{ row.difference >= 0 ? '+' : '' }}¥{{ row.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button 
              v-if="row.status === 'mismatch'" 
              type="warning" 
              link 
              :icon="Edit"
              @click="handleAdjust(row)"
            >
              调整
            </el-button>
            <el-button 
              v-if="row.status === 'mismatch'" 
              type="success" 
              link 
              :icon="Check"
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!filteredData.length" description="暂无对账记录" />
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="对账详情"
      width="800px"
    >
      <el-descriptions :column="2" border v-if="currentRecord">
        <el-descriptions-item label="对账日期">{{ currentRecord.date }}</el-descriptions-item>
        <el-descriptions-item label="支付渠道">{{ channelText(currentRecord.channel) }}</el-descriptions-item>
        <el-descriptions-item label="订单总数">{{ currentRecord.orderCount }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ currentRecord.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</el-descriptions-item>
        <el-descriptions-item label="实际到账">¥{{ currentRecord.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</el-descriptions-item>
        <el-descriptions-item label="差异金额">
          <span :class="currentRecord.difference !== 0 ? 'warning' : 'success'">
            {{ currentRecord.difference >= 0 ? '+' : '' }}¥{{ currentRecord.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTagType(currentRecord.status)">
            {{ statusText(currentRecord.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentRecord.notes || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">订单明细</el-divider>
      <el-table :data="orderDetails" style="width: 100%" max-height="300">
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column label="金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
        <el-table-column prop="payTime" label="支付时间" width="180" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag type="success" size="small">{{ row.status === 'paid' ? '已支付' : row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog
      v-model="dialogVisible"
      title="账目调整"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="对账日期">
          <span>{{ currentRecord?.date }}</span>
        </el-form-item>
        <el-form-item label="支付渠道">
          <span>{{ currentRecord ? channelText(currentRecord.channel) : '' }}</span>
        </el-form-item>
        <el-form-item label="差异金额">
          <span :class="currentRecord?.difference !== 0 ? 'warning' : 'success'">
            {{ currentRecord?.difference >= 0 ? '+' : '' }}¥{{ (currentRecord?.difference || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </span>
        </el-form-item>
        <el-form-item label="调整类型" required>
          <el-radio-group>
            <el-radio label="fee">手续费</el-radio>
            <el-radio label="refund">退款</el-radio>
            <el-radio label="error">差错</el-radio>
            <el-radio label="other">其他</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整说明" required>
          <el-input
            v-model="currentRecord!.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入调整说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjustment">确认调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.reconciliation {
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

.filter-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  text-align: center;
  padding: 20px 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.warning {
  color: #f56c6c;
}

.table-card {
  border-radius: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.amount {
  font-weight: 600;
}

.amount.success {
  color: #67c23a;
}

.amount.warning {
  color: #f56c6c;
}

.warning {
  color: #f56c6c;
}

.success {
  color: #67c23a;
}
</style>
