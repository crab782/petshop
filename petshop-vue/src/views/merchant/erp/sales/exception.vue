<template>
  <div class="sales-exception">
    <el-card class="mb-4">
      <div class="filter-container">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="异常类型">
            <el-select v-model="filterForm.type" placeholder="全部" clearable>
              <el-option label="退货" value="return" />
              <el-option label="换货" value="exchange" />
              <el-option label="投诉" value="complaint" />
              <el-option label="退款" value="refund" />
            </el-select>
          </el-form-item>
          <el-form-item label="处理状态">
            <el-select v-model="filterForm.status" placeholder="全部" clearable>
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="processing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已关闭" value="closed" />
            </el-select>
          </el-form-item>
          <el-form-item label="优先级">
            <el-select v-model="filterForm.priority" placeholder="全部" clearable>
              <el-option label="高" value="high" />
              <el-option label="中" value="medium" />
              <el-option label="低" value="low" />
            </el-select>
          </el-form-item>
          <el-form-item label="日期范围">
            <el-date-picker
              v-model="filterForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">待处理异常</div>
              <div class="stat-value">{{ stats.pendingCount }}</div>
              <div class="stat-trend">需优先处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon processing">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">处理中异常</div>
              <div class="stat-value">{{ stats.processingCount }}</div>
              <div class="stat-trend">平均处理时长：2.5 天</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon return">
              <el-icon><RefreshLeft /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">退货/换货</div>
              <div class="stat-value">{{ stats.returnCount }}/{{ stats.exchangeCount }}</div>
              <div class="stat-trend">退货率：2.3%</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon complaint">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">投诉/投诉率</div>
              <div class="stat-value">{{ stats.complaintCount }}</div>
              <div class="stat-trend">投诉率：0.8%</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header>
        <span>异常列表</span>
      </template>
      <el-table :data="exceptionList" style="width: 100%" border>
        <el-table-column prop="id" label="编号" width="100" />
        <el-table-column prop="type" label="异常类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="订单编号" width="150" />
        <el-table-column prop="customerName" label="客户名称" width="120" />
        <el-table-column prop="reason" label="异常原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="getPriorityTag(row.priority)" size="small">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column prop="progress" label="处理进度" width="120">
          <template #default="{ row }">
            <el-progress
              :percentage="row.progress"
              :status="row.status === 'completed' ? 'success' : undefined"
              :stroke-width="12"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              @click="handleProcess(row)"
            >
              处理
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              @click="handleView(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status !== 'completed' && row.status !== 'closed'"
              type="warning"
              link
              size="small"
              @click="handleClose(row)"
            >
              关闭
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="showProcessDialog"
      title="处理异常"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="processForm"
        :rules="processRules"
        label-width="100px"
      >
        <el-form-item label="异常编号">
          <el-input v-model="processForm.id" disabled />
        </el-form-item>
        <el-form-item label="异常类型">
          <el-input v-model="processForm.type" disabled />
        </el-form-item>
        <el-form-item label="订单编号">
          <el-input v-model="processForm.orderNo" disabled />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input v-model="processForm.customerName" disabled />
        </el-form-item>
        <el-form-item label="异常原因">
          <el-input v-model="processForm.reason" type="textarea" :rows="3" disabled />
        </el-form-item>
        <el-form-item label="处理方案" prop="solution">
          <el-input
            v-model="processForm.solution"
            type="textarea"
            :rows="4"
            placeholder="请输入处理方案"
          />
        </el-form-item>
        <el-form-item label="处理备注" prop="remark">
          <el-input
            v-model="processForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入处理备注（选填）"
          />
        </el-form-item>
        <el-form-item label="处理进度" prop="progress">
          <el-slider v-model="processForm.progress" :step="10" show-input />
        </el-form-item>
        <el-form-item label="处理状态" prop="status">
          <el-radio-group v-model="processForm.status">
            <el-radio label="processing">处理中</el-radio>
            <el-radio label="completed">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showProcessDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitProcess">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showViewDialog"
      title="异常详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentException">
        <el-descriptions-item label="异常编号">{{ currentException.id }}</el-descriptions-item>
        <el-descriptions-item label="异常类型">{{ getTypeText(currentException.type) }}</el-descriptions-item>
        <el-descriptions-item label="订单编号">{{ currentException.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="客户名称">{{ currentException.customerName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentException.phone }}</el-descriptions-item>
        <el-descriptions-item label="优先级">{{ getPriorityText(currentException.priority) }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentException.createTime }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">{{ getStatusText(currentException.status) }}</el-descriptions-item>
        <el-descriptions-item label="异常原因" :span="2">{{ currentException.reason }}</el-descriptions-item>
        <el-descriptions-item label="处理方案" :span="2">{{ currentException.solution || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="处理备注" :span="2">{{ currentException.remark || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="处理进度" :span="2">
          <el-progress :percentage="currentException.progress" :stroke-width="16" />
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="showViewDialog = false">关闭</el-button>
        <el-button type="primary" @click="handleProcess(currentException)">处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Search, Refresh, Bell, Clock, RefreshLeft, Warning } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface FilterForm {
  type: string
  status: string
  priority: string
  dateRange: string[]
}

interface Stats {
  pendingCount: number
  processingCount: number
  returnCount: number
  exchangeCount: number
  complaintCount: number
}

interface ExceptionItem {
  id: string
  type: string
  orderNo: string
  customerName: string
  phone: string
  reason: string
  priority: string
  status: string
  createTime: string
  progress: number
  solution?: string
  remark?: string
}

interface ProcessForm {
  id: string
  type: string
  orderNo: string
  customerName: string
  reason: string
  solution: string
  remark: string
  progress: number
  status: string
}

const filterForm = reactive<FilterForm>({
  type: '',
  status: '',
  priority: '',
  dateRange: ['2026-03-27', '2026-04-26']
})

const stats = ref<Stats>({
  pendingCount: 8,
  processingCount: 5,
  returnCount: 12,
  exchangeCount: 6,
  complaintCount: 3
})

const exceptionList = ref<ExceptionItem[]>([
  { id: 'E001', type: 'return', orderNo: 'ORD202604250001', customerName: '张三', phone: '138****1234', reason: '商品破损，要求退货', priority: 'high', status: 'pending', createTime: '2026-04-25 14:30:00', progress: 0 },
  { id: 'E002', type: 'exchange', orderNo: 'ORD202604250002', customerName: '李四', phone: '139****5678', reason: '商品尺寸不合适，要求换货', priority: 'medium', status: 'processing', createTime: '2026-04-25 13:20:00', progress: 50, solution: '已安排快递上门取件', remark: '客户同意换货' },
  { id: 'E003', type: 'complaint', orderNo: 'ORD202604240003', customerName: '王五', phone: '137****9012', reason: '服务态度差，投诉商家', priority: 'high', status: 'pending', createTime: '2026-04-24 16:45:00', progress: 0 },
  { id: 'E004', type: 'refund', orderNo: 'ORD202604240004', customerName: '赵六', phone: '136****3456', reason: '未按时发货，申请退款', priority: 'medium', status: 'processing', createTime: '2026-04-24 11:30:00', progress: 70, solution: '已同意退款申请', remark: '等待财务审核' },
  { id: 'E005', type: 'return', orderNo: 'ORD202604230005', customerName: '钱七', phone: '135****7890', reason: '商品与描述不符', priority: 'medium', status: 'completed', createTime: '2026-04-23 09:15:00', progress: 100, solution: '已办理退货退款', remark: '客户已寄回商品' },
  { id: 'E006', type: 'exchange', orderNo: 'ORD202604220006', customerName: '孙八', phone: '134****2345', reason: '商品颜色发错', priority: 'low', status: 'completed', createTime: '2026-04-22 15:20:00', progress: 100, solution: '已重新发货', remark: '新商品已送达' },
  { id: 'E007', type: 'complaint', orderNo: 'ORD202604210007', customerName: '周九', phone: '133****6789', reason: '物流配送太慢', priority: 'low', status: 'closed', createTime: '2026-04-21 10:30:00', progress: 100, solution: '已解释并补偿优惠券', remark: '客户表示理解' },
  { id: 'E008', type: 'refund', orderNo: 'ORD202604200008', customerName: '吴十', phone: '132****0123', reason: '重复下单，申请退款', priority: 'low', status: 'pending', createTime: '2026-04-20 14:50:00', progress: 0 }
])

const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 8
})

const showProcessDialog = ref(false)
const showViewDialog = ref(false)
const formRef = ref<FormInstance>()
const currentException = ref<ExceptionItem | null>(null)

const processForm = reactive<ProcessForm>({
  id: '',
  type: '',
  orderNo: '',
  customerName: '',
  reason: '',
  solution: '',
  remark: '',
  progress: 0,
  status: 'processing'
})

const processRules: FormRules = {
  solution: [
    { required: true, message: '请输入处理方案', trigger: 'blur' }
  ]
}

const getTypeTag = (type: string): string => {
  const tagMap: Record<string, string> = {
    'return': 'danger',
    'exchange': 'warning',
    'complaint': 'danger',
    'refund': 'info'
  }
  return tagMap[type] || 'info'
}

const getTypeText = (type: string): string => {
  const textMap: Record<string, string> = {
    'return': '退货',
    'exchange': '换货',
    'complaint': '投诉',
    'refund': '退款'
  }
  return textMap[type] || type
}

const getPriorityTag = (priority: string): string => {
  const tagMap: Record<string, string> = {
    'high': 'danger',
    'medium': 'warning',
    'low': 'info'
  }
  return tagMap[priority] || 'info'
}

const getPriorityText = (priority: string): string => {
  const textMap: Record<string, string> = {
    'high': '高',
    'medium': '中',
    'low': '低'
  }
  return textMap[priority] || priority
}

const getStatusTag = (status: string): string => {
  const tagMap: Record<string, string> = {
    'pending': 'warning',
    'processing': 'primary',
    'completed': 'success',
    'closed': 'info'
  }
  return tagMap[status] || 'info'
}

const getStatusText = (status: string): string => {
  const textMap: Record<string, string> = {
    'pending': '待处理',
    'processing': '处理中',
    'completed': '已完成',
    'closed': '已关闭'
  }
  return textMap[status] || status
}

const handleSearch = () => {
  ElMessage.success('查询成功')
}

const handleReset = () => {
  filterForm.type = ''
  filterForm.status = ''
  filterForm.priority = ''
  filterForm.dateRange = ['2026-03-27', '2026-04-26']
}

const handleProcess = (row: ExceptionItem) => {
  currentException.value = row
  processForm.id = row.id
  processForm.type = getTypeText(row.type)
  processForm.orderNo = row.orderNo
  processForm.customerName = row.customerName
  processForm.reason = row.reason
  processForm.solution = row.solution || ''
  processForm.remark = row.remark || ''
  processForm.progress = row.progress
  processForm.status = row.status
  showProcessDialog.value = true
}

const handleView = (row: ExceptionItem) => {
  currentException.value = row
  showViewDialog.value = true
}

const handleClose = (row: ExceptionItem) => {
  ElMessageBox.confirm(
    '确定要关闭该异常处理单吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    row.status = 'closed'
    row.progress = 100
    ElMessage.success('已关闭')
  }).catch(() => {})
}

const handleSubmitProcess = () => {
  if (!formRef.value) return
  
  formRef.value.validate((valid) => {
    if (valid) {
      if (currentException.value) {
        currentException.value.solution = processForm.solution
        currentException.value.remark = processForm.remark
        currentException.value.progress = processForm.progress
        currentException.value.status = processForm.status
        
        if (processForm.status === 'completed') {
          currentException.value.progress = 100
        }
        
        ElMessage.success('处理成功')
        showProcessDialog.value = false
      }
    }
  })
}

const handleSizeChange = () => {}

const handleCurrentChange = () => {}
</script>

<style scoped>
.sales-exception {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 20px;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.stat-card {
  border-radius: 8px;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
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
  font-size: 28px;
  color: white;
}

.stat-icon.pending {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.processing {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.return {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.complaint {
  background: linear-gradient(135deg, #f56c6c 0%, #f56c6c 100%);
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  color: #999;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
