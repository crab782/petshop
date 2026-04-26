<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElTag, ElEmpty,
  ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker,
  ElRadioGroup, ElRadio, ElDescriptions, ElDescriptionsItem, ElInputNumber,
  ElUpload, ElUploadFile, ElMessageBox
} from 'element-plus'
import {
  Search, Plus, View, Edit, Delete, Download, Upload, FileChecked, CircleClose
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'

interface InvoiceItem {
  id: number
  invoiceNo: string
  type: 'input' | 'output'
  category: 'special' | 'normal' | 'electronic'
  amount: number
  taxAmount: number
  totalAmount: number
  supplier?: string
  customer?: string
  issueDate: string
  status: 'unissued' | 'issued' | 'certified'
  notes?: string
}

interface InvoiceStats {
  totalInput: number
  totalOutput: number
  totalTax: number
  unissuedCount: number
  issuedCount: number
  certifiedCount: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentInvoice = ref<InvoiceItem | null>(null)

const searchForm = ref({
  type: '',
  status: '',
  category: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const invoiceData = ref<InvoiceItem[]>([])

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'input', label: '进项发票' },
  { value: 'output', label: '销项发票' }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'unissued', label: '未开具' },
  { value: 'issued', label: '已开具' },
  { value: 'certified', label: '已认证' }
]

const categoryOptions = [
  { value: 'all', label: '全部类别' },
  { value: 'special', label: '增值税专用发票' },
  { value: 'normal', label: '增值税普通发票' },
  { value: 'electronic', label: '电子发票' }
]

const typeMap: Record<string, string> = {
  input: '进项发票',
  output: '销项发票'
}

const statusMap: Record<string, string> = {
  unissued: '未开具',
  issued: '已开具',
  certified: '已认证'
}

const categoryMap: Record<string, string> = {
  special: '增值税专用发票',
  normal: '增值税普通发票',
  electronic: '电子发票'
}

const form = ref({
  invoiceNo: '',
  type: 'input' as string,
  category: 'normal' as string,
  amount: null as number | null,
  taxRate: 0.13,
  supplier: '',
  customer: '',
  issueDate: dayjs().format('YYYY-MM-DD'),
  notes: ''
})

const rules = {
  invoiceNo: [{ required: true, message: '请输入发票号码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择发票类型', trigger: 'change' }],
  category: [{ required: true, message: '请选择发票类别', trigger: 'change' }],
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0, message: '金额必须大于 0', trigger: 'blur' }
  ],
  issueDate: [{ required: true, message: '请选择开票日期', trigger: 'change' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    invoiceData.value = [
      { id: 1, invoiceNo: '3100174130', type: 'input', category: 'special', amount: 15000, taxAmount: 1950, totalAmount: 16950, supplier: '上海 XX 供应商', issueDate: '2026-04-20', status: 'certified' },
      { id: 2, invoiceNo: '3100174131', type: 'input', category: 'normal', amount: 5000, taxAmount: 150, totalAmount: 5150, supplier: '北京 XX 公司', issueDate: '2026-04-18', status: 'issued' },
      { id: 3, invoiceNo: '3100174132', type: 'output', category: 'special', amount: 28000, taxAmount: 3640, totalAmount: 31640, customer: '深圳 XX 客户', issueDate: '2026-04-25', status: 'issued' },
      { id: 4, invoiceNo: '3100174133', type: 'output', category: 'electronic', amount: 12000, taxAmount: 360, totalAmount: 12360, customer: '广州 XX 客户', issueDate: '2026-04-26', status: 'unissued' },
      { id: 5, invoiceNo: '3100174134', type: 'input', category: 'special', amount: 8500, taxAmount: 1105, totalAmount: 9605, supplier: '杭州 XX 供应商', issueDate: '2026-04-15', status: 'certified' },
      { id: 6, invoiceNo: '3100174135', type: 'output', category: 'normal', amount: 6800, taxAmount: 204, totalAmount: 7004, customer: '成都 XX 客户', issueDate: '2026-04-22', status: 'issued' }
    ]
  } catch (error) {
    ElMessage.error('获取发票数据失败')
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
    category: '',
    startDate: '',
    endDate: '',
    keyword: ''
  }
  fetchData()
}

const handleAdd = () => {
  editMode.value = false
  currentInvoice.value = null
  form.value = {
    invoiceNo: '',
    type: 'input',
    category: 'normal',
    amount: null,
    taxRate: 0.13,
    supplier: '',
    customer: '',
    issueDate: dayjs().format('YYYY-MM-DD'),
    notes: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: InvoiceItem) => {
  editMode.value = true
  currentInvoice.value = row
  form.value = {
    invoiceNo: row.invoiceNo,
    type: row.type,
    category: row.category,
    amount: row.amount,
    taxRate: row.amount > 0 ? row.taxAmount / row.amount : 0.13,
    supplier: row.supplier || '',
    customer: row.customer || '',
    issueDate: row.issueDate,
    notes: row.notes || ''
  }
  dialogVisible.value = true
}

const handleDelete = async (row: InvoiceItem) => {
  try {
    await ElMessageBox.confirm('确认删除该发票记录？', '提示', {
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

const handleSubmit = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success(editMode.value ? '更新成功' : '录入成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    ElMessage.success('发票数据已导出')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = invoiceData.value
  if (searchForm.value.type && searchForm.value.type !== 'all') {
    data = data.filter(item => item.type === searchForm.value.type)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.category && searchForm.value.category !== 'all') {
    data = data.filter(item => item.category === searchForm.value.category)
  }
  if (searchForm.value.keyword) {
    data = data.filter(item => 
      item.invoiceNo.includes(searchForm.value.keyword) ||
      (item.supplier && item.supplier.includes(searchForm.value.keyword)) ||
      (item.customer && item.customer.includes(searchForm.value.keyword))
    )
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.issueDate >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.issueDate <= searchForm.value.endDate)
  }
  return data
})

const invoiceStats = computed<InvoiceStats>(() => {
  const data = filteredData.value
  const inputInvoices = data.filter(item => item.type === 'input')
  const outputInvoices = data.filter(item => item.type === 'output')
  
  return {
    totalInput: inputInvoices.reduce((sum, item) => sum + item.totalAmount, 0),
    totalOutput: outputInvoices.reduce((sum, item) => sum + item.totalAmount, 0),
    totalTax: data.reduce((sum, item) => sum + item.taxAmount, 0),
    unissuedCount: data.filter(item => item.status === 'unissued').length,
    issuedCount: data.filter(item => item.status === 'issued').length,
    certifiedCount: data.filter(item => item.status === 'certified').length
  }
})

const typeTagType = (type: string) => {
  const map: Record<string, any> = {
    input: '',
    output: 'success'
  }
  return map[type] || 'info'
}

const statusTagType = (status: string) => {
  const map: Record<string, any> = {
    unissued: 'info',
    issued: 'warning',
    certified: 'success'
  }
  return map[status] || 'info'
}

const categoryTagType = (category: string) => {
  const map: Record<string, any> = {
    special: 'danger',
    normal: 'warning',
    electronic: ''
  }
  return map[category] || 'info'
}

const taxAmount = computed(() => {
  if (!form.value.amount) return 0
  return (form.value.amount * form.value.taxRate).toFixed(2)
})

const totalAmount = computed(() => {
  if (!form.value.amount) return 0
  return (form.value.amount + parseFloat(taxAmount.value)).toFixed(2)
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="invoice">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">发票管理</span>
          <div class="actions">
            <el-button type="success" :icon="Download" @click="handleExport">
              导出
            </el-button>
            <el-button type="primary" :icon="Plus" @click="handleAdd">
              录入发票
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
            placeholder="发票号/单位"
            style="width: 200px"
            clearable
          />
        </el-form-item>
        <el-form-item label="发票类型">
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
        <el-form-item label="类别">
          <el-select v-model="searchForm.category" placeholder="全部类别" style="width: 180px">
            <el-option
              v-for="opt in categoryOptions"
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
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card input-card">
          <div class="stat-label">进项发票总额</div>
          <div class="stat-value">¥{{ invoiceStats.totalInput.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card output-card">
          <div class="stat-label">销项发票总额</div>
          <div class="stat-value">¥{{ invoiceStats.totalOutput.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card tax-card">
          <div class="stat-label">税额合计</div>
          <div class="stat-value">¥{{ invoiceStats.totalTax.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card count-card">
          <div class="stat-label">发票数量</div>
          <div class="stat-counts">
            <el-tag type="info" size="small">未开具 {{ invoiceStats.unissuedCount }}</el-tag>
            <el-tag type="warning" size="small">已开具 {{ invoiceStats.issuedCount }}</el-tag>
            <el-tag type="success" size="small">已认证 {{ invoiceStats.certifiedCount }}</el-tag>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <span class="card-title">发票列表</span>
      </template>
      <el-table
        :data="filteredData"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="invoiceNo" label="发票号码" width="140" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeTagType(row.type)" size="small">
              {{ typeMap[row.type] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类别" width="150">
          <template #default="{ row }">
            <el-tag :type="categoryTagType(row.category)" size="small">
              {{ categoryMap[row.category] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="supplier" label="供应商" min-width="150" v-if="filteredData.some(i => i.type === 'input')" />
        <el-table-column prop="customer" label="客户" min-width="150" v-if="filteredData.some(i => i.type === 'output')" />
        <el-table-column label="金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="税额" width="120" align="right">
          <template #default="{ row }">
            <span class="tax-amount">¥{{ row.taxAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="价税合计" width="140" align="right">
          <template #default="{ row }">
            <span class="total-amount">¥{{ row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="issueDate" label="开票日期" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">
              {{ statusMap[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleEdit(row)">
              详情
            </el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!filteredData.length" description="暂无发票记录" />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑发票' : '录入发票'"
      width="700px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="发票类型" prop="type">
              <el-radio-group v-model="form.type">
                <el-radio label="input">进项发票</el-radio>
                <el-radio label="output">销项发票</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票类别" prop="category">
              <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
                <el-option label="增值税专用发票" value="special" />
                <el-option label="增值税普通发票" value="normal" />
                <el-option label="电子发票" value="electronic" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="发票号码" prop="invoiceNo">
          <el-input v-model="form.invoiceNo" placeholder="请输入发票号码" />
        </el-form-item>
        
        <el-row :gutter="16">
          <el-col :span="12">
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
          </el-col>
          <el-col :span="12">
            <el-form-item label="税率">
              <el-select v-model="form.taxRate" placeholder="请选择税率" style="width: 100%">
                <el-option label="13%" :value="0.13" />
                <el-option label="9%" :value="0.09" />
                <el-option label="6%" :value="0.06" />
                <el-option label="3%" :value="0.03" />
                <el-option label="1%" :value="0.01" />
                <el-option label="0%" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="税额">
              <el-input
                :model-value="taxAmount"
                disabled
                placeholder="自动计算"
              >
                <template #prefix>¥</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="价税合计">
              <el-input
                :model-value="totalAmount"
                disabled
                placeholder="自动计算"
              >
                <template #prefix>¥</template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item
          v-if="form.type === 'input'"
          label="供应商"
        >
          <el-input v-model="form.supplier" placeholder="请输入供应商名称" />
        </el-form-item>
        
        <el-form-item
          v-if="form.type === 'output'"
          label="客户"
        >
          <el-input v-model="form.customer" placeholder="请输入客户名称" />
        </el-form-item>
        
        <el-form-item label="开票日期" prop="issueDate">
          <el-date-picker
            v-model="form.issueDate"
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
              上传发票附件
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
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ editMode ? '更新' : '确认录入' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.invoice {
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

.input-card .stat-value {
  color: #409eff;
}

.output-card .stat-value {
  color: #67c23a;
}

.tax-card .stat-value {
  color: #e6a23c;
}

.stat-counts {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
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

.tax-amount {
  font-weight: 600;
  color: #e6a23c;
}

.total-amount {
  font-weight: 600;
  color: #67c23a;
}
</style>
