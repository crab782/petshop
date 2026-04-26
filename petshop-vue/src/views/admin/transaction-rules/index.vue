<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Edit, Delete, Search, Wallet, CreditCard } from '@element-plus/icons-vue'
import {
  getTransactionRules,
  createTransactionRule,
  updateTransactionRule,
  deleteTransactionRule,
  toggleTransactionRule,
  type TransactionRule,
  type PaymentMethod,
  type RefundPolicy,
  type TransactionLimits
} from '@/api/admin/platformSetting'

defineOptions({
  name: 'TransactionRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加交易规则')
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  status: ''
})

const tableData = ref<TransactionRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<TransactionRule[]>([])

const formData = reactive<TransactionRule>({
  id: 0,
  name: '',
  description: '',
  paymentMethods: [
    { type: 'wechat', enabled: true },
    { type: 'alipay', enabled: true },
    { type: 'bank_card', enabled: false },
    { type: 'balance', enabled: true }
  ],
  refundPolicy: {
    autoRefundDays: 7,
    manualRefundDays: 15,
    refundFeeRate: 0,
    allowPartialRefund: true
  },
  transactionLimits: {
    minAmount: 1,
    maxAmount: 10000,
    dailyLimit: 50000
  },
  status: 'enabled'
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { max: 100, message: '规则名称不能超过 100 个字符', trigger: 'blur' }
  ],
  'transactionLimits.minAmount': [
    { required: true, message: '请输入最小交易金额', trigger: 'blur' },
    { type: 'number', message: '必须是数字', trigger: 'blur' }
  ],
  'transactionLimits.maxAmount': [
    { required: true, message: '请输入最大交易金额', trigger: 'blur' },
    { type: 'number', message: '必须是数字', trigger: 'blur' }
  ],
  'transactionLimits.dailyLimit': [
    { required: true, message: '请输入日交易限额', trigger: 'blur' },
    { type: 'number', message: '必须是数字', trigger: 'blur' }
  ]
}

const paymentMethodOptions = [
  { value: 'wechat', label: '微信支付', icon: 'Wechat' },
  { value: 'alipay', label: '支付宝', icon: 'Alipay' },
  { value: 'bank_card', label: '银行卡', icon: 'Bank' },
  { value: 'balance', label: '余额支付', icon: 'Wallet' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    const data = await getTransactionRules(params)
    tableData.value = data
    pagination.total = data.length
  } catch {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加交易规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: TransactionRule) => {
  dialogTitle.value = '编辑交易规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: TransactionRule) => {
  try {
    await ElMessageBox.confirm('确定要删除该交易规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteTransactionRule(row.id)
    ElMessage.success('删除成功')
    loadTableData()
  } catch {
  }
}

const handleSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return

  await formEl.validate(async (valid) => {
    if (!valid) return

    try {
      if (formData.id) {
        await updateTransactionRule(formData.id, formData)
        ElMessage.success('更新成功')
      } else {
        await createTransactionRule(formData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadTableData()
    } catch {
      ElMessage.error('操作失败')
    }
  })
}

const handleToggleStatus = async (row: TransactionRule) => {
  try {
    await toggleTransactionRule(row.id)
    ElMessage.success('状态更新成功')
    loadTableData()
  } catch {
    ElMessage.error('状态更新失败')
  }
}

const handleSelectionChange = (selection: TransactionRule[]) => {
  selectedRows.value = selection
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updateTransactionRule(row.id, { status: 'enabled' })))
    ElMessage.success('批量启用成功')
    loadTableData()
  } catch {
    ElMessage.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updateTransactionRule(row.id, { status: 'disabled' })))
    ElMessage.success('批量禁用成功')
    loadTableData()
  } catch {
    ElMessage.error('批量操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await ElMessageBox.confirm('确定要删除选中的交易规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await Promise.all(selectedRows.value.map(row => deleteTransactionRule(row.id)))
    ElMessage.success('批量删除成功')
    loadTableData()
  } catch {
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    description: '',
    paymentMethods: [
      { type: 'wechat', enabled: true },
      { type: 'alipay', enabled: true },
      { type: 'bank_card', enabled: false },
      { type: 'balance', enabled: true }
    ],
    refundPolicy: {
      autoRefundDays: 7,
      manualRefundDays: 15,
      refundFeeRate: 0,
      allowPartialRefund: true
    },
    transactionLimits: {
      minAmount: 1,
      maxAmount: 10000,
      dailyLimit: 50000
    },
    status: 'enabled'
  })
  formRef.value?.clearValidate()
}

const getPaymentMethodsText = (methods: PaymentMethod[]) => {
  const enabledMethods = methods.filter(m => m.enabled)
  if (enabledMethods.length === 0) return '未启用任何支付方式'
  
  return enabledMethods.map(m => {
    const option = paymentMethodOptions.find(opt => opt.value === m.type)
    return option?.label || m.type
  }).join(', ')
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="transaction-rules">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>交易规则</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">交易规则管理</span>
          <el-button type="primary" @click="handleAdd" :icon="Plus">
            添加交易规则
          </el-button>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchForm.keyword"
          placeholder="请输入规则名称"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-select v-model="searchForm.status" placeholder="状态" clearable style="width: 120px">
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>

        <el-button type="primary" @click="handleSearch">
          搜索
        </el-button>
        <el-button @click="handleReset">
          重置
        </el-button>

        <div class="batch-actions">
          <el-button type="success" @click="handleBatchEnable" :disabled="selectedRows.length === 0">
            批量启用
          </el-button>
          <el-button type="warning" @click="handleBatchDisable" :disabled="selectedRows.length === 0">
            批量禁用
          </el-button>
          <el-button type="danger" @click="handleBatchDelete" :disabled="selectedRows.length === 0">
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="规则名称" min-width="150" />
        <el-table-column prop="description" label="描述" min-width="180" show-overflow-tooltip />
        <el-table-column label="支付方式" min-width="200">
          <template #default="{ row }">
            <div class="payment-methods">
              <el-tag
                v-for="method in row.paymentMethods.filter(m => m.enabled)"
                :key="method.type"
                size="small"
                style="margin-right: 5px; margin-bottom: 5px;"
              >
                {{ paymentMethodOptions.find(opt => opt.value === method.type)?.label }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="退款政策" min-width="150">
          <template #default="{ row }">
            <div class="refund-policy">
              <div>自动退款：{{ row.refundPolicy.autoRefundDays }}天</div>
              <div>手续费：{{ row.refundPolicy.refundFeeRate }}%</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="交易限额" min-width="150">
          <template #default="{ row }">
            <div class="transaction-limits">
              <div>¥{{ row.transactionLimits.minAmount }} - ¥{{ row.transactionLimits.maxAmount }}</div>
              <div>日限额：¥{{ row.transactionLimits.dailyLimit }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="primary" @click="handleToggleStatus(row)">
              {{ row.status === 'enabled' ? '禁用' : '启用' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadTableData"
          @current-change="loadTableData"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="750px"
      @close="resetForm"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="140px"
      >
        <el-form-item label="规则名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入规则名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入规则描述"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><CreditCard /></el-icon>
          支付方式配置
        </el-divider>

        <el-form-item label="支付方式">
          <div class="payment-method-list">
            <div
              v-for="method in paymentMethodOptions"
              :key="method.value"
              class="payment-method-item"
            >
              <el-checkbox
                v-model="formData.paymentMethods.find(m => m.type === method.value)!.enabled"
              >
                {{ method.label }}
              </el-checkbox>
              <el-button
                v-if="formData.paymentMethods.find(m => m.type === method.value)!.enabled"
                link
                type="primary"
                size="small"
              >
                配置
              </el-button>
            </div>
          </div>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Wallet /></el-icon>
          退款政策
        </el-divider>

        <el-form-item label="自动退款天数" prop="refundPolicy.autoRefundDays">
          <el-input-number
            v-model="formData.refundPolicy.autoRefundDays"
            placeholder="自动退款天数"
            :min="0"
            :max="365"
            style="width: 100%"
          >
            <template #suffix>天</template>
          </el-input-number>
          <div class="form-tip">确认收货后此天数内可申请自动退款</div>
        </el-form-item>

        <el-form-item label="手动退款天数" prop="refundPolicy.manualRefundDays">
          <el-input-number
            v-model="formData.refundPolicy.manualRefundDays"
            placeholder="手动退款天数"
            :min="0"
            :max="365"
            style="width: 100%"
          >
            <template #suffix>天</template>
          </el-input-number>
          <div class="form-tip">超过自动退款天数后，此天数内可申请人工审核退款</div>
        </el-form-item>

        <el-form-item label="退款手续费率" prop="refundPolicy.refundFeeRate">
          <el-input-number
            v-model="formData.refundPolicy.refundFeeRate"
            placeholder="退款手续费比例"
            :min="0"
            :max="100"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>%</template>
          </el-input-number>
          <div class="form-tip">退款时收取的手续费比例</div>
        </el-form-item>

        <el-form-item label="允许部分退款" prop="refundPolicy.allowPartialRefund">
          <el-switch v-model="formData.refundPolicy.allowPartialRefund" />
          <span class="form-tip">允许用户申请部分金额退款</span>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Wallet /></el-icon>
          交易限额
        </el-divider>

        <el-form-item label="最小交易金额" prop="transactionLimits.minAmount">
          <el-input-number
            v-model="formData.transactionLimits.minAmount"
            placeholder="最小交易金额"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
          <div class="form-tip">单笔订单的最小金额</div>
        </el-form-item>

        <el-form-item label="最大交易金额" prop="transactionLimits.maxAmount">
          <el-input-number
            v-model="formData.transactionLimits.maxAmount"
            placeholder="最大交易金额"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
          <div class="form-tip">单笔订单的最大金额</div>
        </el-form-item>

        <el-form-item label="日交易限额" prop="transactionLimits.dailyLimit">
          <el-input-number
            v-model="formData.transactionLimits.dailyLimit"
            placeholder="日交易限额"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
          <div class="form-tip">单个用户每日累计交易限额</div>
        </el-form-item>

        <el-divider content-position="left">其他设置</el-divider>

        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="handleSubmit(formRef)">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.transaction-rules {
  padding: 0;
}

.table-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.batch-actions {
  display: flex;
  gap: 10px;
  margin-left: auto;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.payment-methods {
  display: flex;
  flex-wrap: wrap;
}

.refund-policy,
.transaction-limits {
  font-size: 12px;
  color: #606266;
  line-height: 1.5;
}

.payment-method-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
}

.payment-method-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.form-tip {
  display: block;
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

:deep(.el-divider__text) {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}
</style>
