<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElTag, ElEmpty,
  ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker,
  ElRadioGroup, ElRadio, ElDescriptions, ElDescriptionsItem, ElRow, ElCol,
  ElUpload, ElUploadFile, ElMessageBox
} from 'element-plus'
import {
  Search, Plus, View, Check, CircleClose, Download, Upload, Document, Delete
} from '@element-plus/icons-vue'
import type { Component } from 'vue'
import dayjs from 'dayjs'

interface ExpenseItem {
  id: number
  type: 'rent' | 'utilities' | 'salary' | 'office' | 'marketing' | 'other'
  name: string
  amount: number
  applicant: string
  applyDate: string
  status: 'pending' | 'approved' | 'rejected' | 'paid'
  department?: string
  notes?: string
  attachments?: string[]
}

interface ExpenseStats {
  total: number
  pending: number
  approved: number
  rejected: number
  paid: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editMode = ref(false)
const currentExpense = ref<ExpenseItem | null>(null)

const searchForm = ref({
  type: '',
  status: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const expenseData = ref<ExpenseItem[]>([])

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'rent', label: '房租' },
  { value: 'utilities', label: '水电费' },
  { value: 'salary', label: '薪资' },
  { value: 'office', label: '办公费' },
  { value: 'marketing', label: '市场推广' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'paid', label: '已支付' }
]

const typeMap: Record<string, string> = {
  rent: '房租',
  utilities: '水电费',
  salary: '薪资',
  office: '办公费',
  marketing: '市场推广',
  other: '其他'
}

const statusMap: Record<string, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已拒绝',
  paid: '已支付'
}

const form = ref({
  type: 'office' as string,
  name: '',
  amount: null as number | null,
  applicant: '',
  department: '',
  applyDate: dayjs().format('YYYY-MM-DD'),
  notes: ''
})

const rules = {
  type: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
  name: [{ required: true, message: '请输入费用名称', trigger: 'blur' }],
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0, message: '金额必须大于 0', trigger: 'blur' }
  ],
  applicant: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
  applyDate: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    expenseData.value = [
      { id: 1, type: 'rent', name: '店铺租金 -4 月', amount: 5000, applicant: '张三', applyDate: '2026-04-01', status: 'paid', department: '运营部' },
      { id: 2, type: 'utilities', name: '水电费 -4 月', amount: 1200, applicant: '李四', applyDate: '2026-04-05', status: 'paid', department: '运营部' },
      { id: 3, type: 'salary', name: '员工工资 -4 月', amount: 12000, applicant: '王五', applyDate: '2026-04-25', status: 'approved', department: '人事部' },
      { id: 4, type: 'office', name: '办公用品采购', amount: 800, applicant: '赵六', applyDate: '2026-04-26', status: 'pending', department: '行政部' },
      { id: 5, type: 'marketing', name: '美团推广费用', amount: 2000, applicant: '孙七', applyDate: '2026-04-24', status: 'pending', department: '市场部' },
      { id: 6, type: 'other', name: '清洁用品', amount: 350, applicant: '周八', applyDate: '2026-04-23', status: 'rejected', department: '运营部', notes: '需提供详细清单' }
    ]
  } catch (error) {
    ElMessage.error('获取费用数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.success('搜索完成')
}

const handleReset = () => {
  searchForm.value = {
    type: '',
    status: '',
    startDate: '',
    endDate: '',
    keyword: ''
  }
  fetchData()
}

const handleAdd = () => {
  editMode.value = false
  currentExpense.value = null
  form.value = {
    type: 'office',
    name: '',
    amount: null,
    applicant: '',
    department: '',
    applyDate: dayjs().format('YYYY-MM-DD'),
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: ExpenseItem) => {
  editMode.value = true
  currentExpense.value = row
  form.value = {
    type: row.type,
    name: row.name,
    amount: row.amount,
    applicant: row.applicant,
    department: row.department || '',
    applyDate: row.applyDate,
    notes: row.notes || ''
  }
  dialogVisible.value = true
}

const handleViewDetail = (row: ExpenseItem) => {
  currentExpense.value = row
  detailDialogVisible.value = true
}

const handleDelete = async (row: ExpenseItem) => {
  try {
    await ElMessageBox.confirm('确认删除该费用记录？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await new Promise(resolve => setTimeout(resolve, 300))
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

const handleApprove = async (row: ExpenseItem) => {
  try {
    await ElMessageBox.confirm(`确认通过该费用申请？金额：¥${row.amount.toLocaleString()}`, '审批通过', {
      confirmButtonText: '通过',
      cancelButtonText: '取消',
      type: 'success'
    })
    await new Promise(resolve => setTimeout(resolve, 300))
    ElMessage.success('审批通过')
    fetchData()
  } catch {
  }
}

const handleReject = async (row: ExpenseItem) => {
  try {
    await ElMessageBox.prompt('请输入拒绝原因', '审批拒绝', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入拒绝原因'
    })
    await new Promise(resolve => setTimeout(resolve, 300))
    ElMessage.success('已拒绝申请')
    fetchData()
  } catch {
  }
}

const handleSubmit = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success(editMode.value ? '更新成功' : '申请成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    ElMessage.success('费用数据已导出')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = expenseData.value
  if (searchForm.value.type && searchForm.value.type !== 'all') {
    data = data.filter(item => item.type === searchForm.value.type)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.keyword) {
    data = data.filter(item => 
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      item.applicant.toLowerCase().includes(searchForm.value.keyword.toLowerCase())
    )
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.applyDate >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.applyDate <= searchForm.value.endDate)
  }
  return data
})

const expenseStats = computed<ExpenseStats>(() => {
  const data = filteredData.value
  return {
    total: data.reduce((sum, item) => sum + item.amount, 0),
    pending: data.filter(item => item.status === 'pending').reduce((sum, item) => sum + item.amount, 0),
    approved: data.filter(item => item.status === 'approved').reduce((sum, item) => sum + item.amount, 0),
    rejected: data.filter(item => item.status === 'rejected').reduce((sum, item) => sum + item.amount, 0),
    paid: data.filter(item => item.status === 'paid').reduce((sum, item) => sum + item.amount, 0)
  }
})

const typeTagType = (type: string) => {
  const map: Record<string, any> = {
    rent: '',
    utilities: 'success',
    salary: 'warning',
    office: 'info',
    marketing: 'danger',
    other: 'info'
  }
  return map[type] || 'info'
}

const statusTagType = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    paid: 'info'
  }
  return map[status] || 'info'
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="expense">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">费用管理</span>
          <div class="actions">
            <el-button type="success" :icon="Download" @click="handleExport">
              导出
            </el-button>
            <el-button type="primary" :icon="Plus" @click="handleAdd">
              费用申请
            </el-button>
          </div>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="费用名称/申请人"
            style="width: 200px"
            clearable
          />
        </el-form-item>
        <el-form-item label="费用类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" style="width: 150px">
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" style="width: 120px">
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
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
          <el-button :icon="CircleClose" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="16" class="stats-row">
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">费用总额</div>
          <div class="stat-value">¥{{ expenseStats.total.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card pending-card">
          <div class="stat-label">待审批</div>
          <div class="stat-value">¥{{ expenseStats.pending.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card approved-card">
          <div class="stat-label">已通过</div>
          <div class="stat-value">¥{{ expenseStats.approved.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card rejected-card">
          <div class="stat-label">已拒绝</div>
          <div class="stat-value">¥{{ expenseStats.rejected.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover" class="stat-card paid-card">
          <div class="stat-label">已支付</div>
          <div class="stat-value">¥{{ expenseStats.paid.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <span class="card-title">费用列表</span>
      </template>
      <el-table
        :data="filteredData"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="applyDate" label="申请日期" width="120" />
        <el-table-column label="费用类型" width="120">
          <template #default="{ row }">
            <el-tag :type="typeTagType(row.type)" size="small">
              {{ typeMap[row.type] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="费用名称" min-width="180" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="department" label="部门" width="100" />
        <el-table-column label="金额" width="140" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">
              {{ statusMap[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              type="success" 
              link 
              :icon="Check"
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              type="danger" 
              link 
              :icon="CircleClose"
              @click="handleReject(row)"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!filteredData.length" description="暂无费用记录" />
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="费用详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentExpense">
        <el-descriptions-item label="费用名称">{{ currentExpense.name }}</el-descriptions-item>
        <el-descriptions-item label="费用类型">
          <el-tag :type="typeTagType(currentExpense.type)" size="small">
            {{ typeMap[currentExpense.type] }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="金额">¥{{ currentExpense.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</el-descriptions-item>
        <el-descriptions-item label="申请人">{{ currentExpense.applicant }}</el-descriptions-item>
        <el-descriptions-item label="申请日期">{{ currentExpense.applyDate }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ currentExpense.department || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTagType(currentExpense.status)">
            {{ statusMap[currentExpense.status] }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentExpense.notes || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑费用' : '费用申请'"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="费用类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择费用类型" style="width: 100%">
            <el-option label="房租" value="rent" />
            <el-option label="水电费" value="utilities" />
            <el-option label="薪资" value="salary" />
            <el-option label="办公费" value="office" />
            <el-option label="市场推广" value="marketing" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="费用名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入费用名称" />
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input-number
            v-model="form.amount"
            :min="0"
            :precision="2"
            :step="100"
            placeholder="请输入金额"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="申请人" prop="applicant">
          <el-input v-model="form.applicant" placeholder="请输入申请人" />
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="form.department" placeholder="请输入所属部门" />
        </el-form-item>
        <el-form-item label="申请日期" prop="applyDate">
          <el-date-picker
            v-model="form.applyDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload
            action="#"
            :auto-upload="false"
            :limit="3"
            :file-list="[]"
          >
            <el-button type="primary" :icon="Upload">
              上传附件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg/png/pdf 文件，不超过 5MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ editMode ? '更新' : '提交申请' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.expense {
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

.actions {
  display: flex;
  gap: 10px;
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
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

.pending-card .stat-value {
  color: #e6a23c;
}

.approved-card .stat-value {
  color: #67c23a;
}

.rejected-card .stat-value {
  color: #f56c6c;
}

.paid-card .stat-value {
  color: #409eff;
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
  color: #303133;
}
</style>
