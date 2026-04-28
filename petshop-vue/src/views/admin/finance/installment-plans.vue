<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getInstallmentPlans,
  createInstallmentPlan,
  updateInstallmentPlan,
  updateInstallmentPlanStatus,
  type InstallmentPlan
} from '@/api/finance'

const loading = ref(false)
const tableData = ref<InstallmentPlan[]>([])

const searchForm = reactive({
  provider: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增分期方案')
const formLoading = ref(false)

const planForm = reactive<Partial<InstallmentPlan>>({
  name: '',
  provider: '内部分期',
  minAmount: 1000,
  maxAmount: 100000,
  periods: '3,6,12,24',
  interestRates: '0.03,0.05,0.08,0.12',
  status: 'active'
})

const providerOptions = [
  { label: '内部分期', value: '内部分期' },
  { label: '第三方分期', value: '第三方分期' },
  { label: '银行分期', value: '银行分期' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInstallmentPlans()
    let data = res
    
    if (searchForm.provider) {
      data = data.filter(item => item.provider === searchForm.provider)
    }
    if (searchForm.status) {
      data = data.filter(item => item.status === searchForm.status)
    }
    
    tableData.value = data
  } catch (error) {
    ElMessage.error('获取分期方案列表失败')
    console.error('Error fetching installment plans:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchData()
}

const handleReset = () => {
  searchForm.provider = ''
  searchForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增分期方案'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: InstallmentPlan) => {
  dialogTitle.value = '编辑分期方案'
  Object.assign(planForm, row)
  dialogVisible.value = true
}

const handleStatusChange = async (row: InstallmentPlan) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await updateInstallmentPlanStatus(row.id, newStatus)
    ElMessage.success('状态更新成功')
    fetchData()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleDelete = async (row: InstallmentPlan) => {
  try {
    await ElMessageBox.confirm('确定要删除该分期方案吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // 用户取消
  }
}

const resetForm = () => {
  planForm.id = undefined
  planForm.name = ''
  planForm.provider = '内部分期'
  planForm.minAmount = 1000
  planForm.maxAmount = 100000
  planForm.periods = '3,6,12,24'
  planForm.interestRates = '0.03,0.05,0.08,0.12'
  planForm.status = 'active'
}

const handleSubmit = async () => {
  if (!planForm.name) {
    ElMessage.warning('请输入方案名称')
    return
  }
  if (!planForm.provider) {
    ElMessage.warning('请选择分期提供商')
    return
  }
  
  formLoading.value = true
  try {
    if (planForm.id) {
      await updateInstallmentPlan(planForm.id, planForm)
      ElMessage.success('更新成功')
    } else {
      await createInstallmentPlan(planForm)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error submitting form:', error)
  } finally {
    formLoading.value = false
  }
}

const getStatusTag = (status: string) => {
  return status === 'active' ? 'success' : 'danger'
}

const getStatusLabel = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatPeriods = (periods: string) => {
  return periods.split(',').map(p => `${p}期`).join(' / ')
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="installment-plans">
    <div class="page-header">
      <h1 class="page-title">分期方案管理</h1>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="分期提供商">
          <el-select v-model="searchForm.provider" placeholder="请选择" clearable>
            <el-option
              v-for="item in providerOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span>方案列表</span>
          <el-button type="primary" @click="handleAdd">
            <i class="fa fa-plus"></i> 新增方案
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="方案名称" min-width="150" />
        <el-table-column prop="provider" label="分期提供商" width="120">
          <template #default="{ row }">
            <el-tag>{{ row.provider }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额范围" width="180">
          <template #default="{ row }">
            {{ formatAmount(row.minAmount) }} - {{ formatAmount(row.maxAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="periods" label="分期期数" width="200">
          <template #default="{ row }">
            {{ formatPeriods(row.periods) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 'active'"
              @change="handleStatusChange(row)"
              active-text="启用"
              inactive-text="禁用"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="planForm" label-width="100px">
        <el-form-item label="方案名称" required>
          <el-input v-model="planForm.name" placeholder="请输入方案名称" />
        </el-form-item>
        <el-form-item label="分期提供商" required>
          <el-select v-model="planForm.provider" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="item in providerOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小金额">
              <el-input-number v-model="planForm.minAmount" :min="0" :step="1000" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大金额">
              <el-input-number v-model="planForm.maxAmount" :min="0" :step="1000" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="分期期数">
          <el-input v-model="planForm.periods" placeholder="如: 3,6,12,24" />
          <div class="form-tip">多个期数用逗号分隔</div>
        </el-form-item>
        <el-form-item label="对应费率">
          <el-input v-model="planForm.interestRates" placeholder="如: 0.03,0.05,0.08,0.12" />
          <div class="form-tip">与分期期数一一对应，用逗号分隔</div>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="planForm.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="formLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.installment-plans {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.search-card {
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

.card-header .el-button i {
  margin-right: 8px;
}

.form-tip {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
}
</style>
