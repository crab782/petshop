<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getSalaries,
  getSalaryById,
  addSalary,
  updateSalary,
  deleteSalary,
  calculateSalary,
  getSalarySettings,
  updateSalarySetting,
  getOperationUsers,
  type Salary,
  type SalarySetting,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, Refresh, Plus, Delete, View, Calculator } from '@element-plus/icons-vue'

const loading = ref(false)
const salaryList = ref<Salary[]>([])
const salarySettings = ref<SalarySetting[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const monthFilter = ref('')
const statusFilter = ref('')
const selectedMonth = ref('')
const selectedUserId = ref('')
const settingsDialogVisible = ref(false)
const calculateDialogVisible = ref(false)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredSalary = computed(() => {
  let result = salaryList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }
  
  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }
  
  if (monthFilter.value) {
    result = result.filter(item => item.month === monthFilter.value)
  }
  
  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }
  
  return result
})

const paginatedSalary = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredSalary.value.length
  return filteredSalary.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.name,
    value: user.id.toString()
  }))
})

const statusMap: Record<string, { label: string; type: string }> = {
  pending: { label: '待发放', type: 'warning' },
  paid: { label: '已发放', type: 'success' },
  error: { label: '异常', type: 'danger' }
}

const currentSalary = ref<Salary | null>(null)
const currentSetting = ref<SalarySetting | null>(null)

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  monthFilter.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewDetail = async (row: Salary) => {
  currentSalary.value = row
  try {
    const data = await getSalaryById(row.id)
    currentSalary.value = data
    ElMessage.success('加载成功')
  } catch (error) {
    ElMessage.error('加载详情失败')
  }
}

const handleDelete = async (row: Salary) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 ${row.userName} 的 ${row.month} 薪资记录吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteSalary(row.id)
    ElMessage.success('删除成功')
    loadSalaries()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleCalculate = () => {
  calculateDialogVisible.value = true
  selectedMonth.value = ''
  selectedUserId.value = ''
}

const handleSubmitCalculate = async () => {
  if (!selectedUserId.value || !selectedMonth.value) {
    ElMessage.warning('请选择人员和月份')
    return
  }
  
  loading.value = true
  try {
    await calculateSalary(parseInt(selectedUserId.value), selectedMonth.value)
    ElMessage.success('计算成功')
    calculateDialogVisible.value = false
    loadSalaries()
  } catch (error) {
    ElMessage.error('计算失败')
  } finally {
    loading.value = false
  }
}

const handleSettings = async () => {
  settingsDialogVisible.value = true
  loading.value = true
  try {
    const data = await getSalarySettings()
    salarySettings.value = data
  } catch (error) {
    ElMessage.error('加载薪资设置失败')
  } finally {
    loading.value = false
  }
}

const handleUpdateSetting = async (setting: SalarySetting) => {
  try {
    await updateSalarySetting(setting.id, {
      baseSalary: setting.baseSalary,
      performanceCoefficient: setting.performanceCoefficient,
      commissionRate: setting.commissionRate
    })
    ElMessage.success('更新成功')
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

const loadSalaries = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (monthFilter.value) {
      params.month = monthFilter.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    const data = await getSalaries(params)
    salaryList.value = data
    pagination.value.total = data.length
  } catch (error) {
    ElMessage.error('加载薪资列表失败')
  } finally {
    loading.value = false
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data
  } catch (error) {
    ElMessage.error('加载用户列表失败')
  }
}

const generateMonthOptions = () => {
  const months: string[] = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    months.push(`${year}-${month}`)
  }
  return months
}

const monthOptions = generateMonthOptions()

onMounted(() => {
  loadUsers()
  loadSalaries()
})
</script>

<template>
  <div class="operation-salary-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>薪资管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入人员姓名"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="人员筛选">
          <el-select
            v-model="userFilter"
            placeholder="全部人员"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in userOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="月份筛选">
          <el-select
            v-model="monthFilter"
            placeholder="全部月份"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="month in monthOptions"
              :key="month"
              :label="month"
              :value="month"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态筛选">
          <el-select
            v-model="statusFilter"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待发放" value="pending" />
            <el-option label="已发放" value="paid" />
            <el-option label="异常" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" :icon="Calculator" @click="handleCalculate">
            计算薪资
          </el-button>
          <el-button type="info" @click="handleSettings">
            薪资设置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedSalary"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="人员" min-width="120" />
        <el-table-column prop="month" label="月份" width="120" />
        <el-table-column prop="baseSalary" label="基本工资" width="100">
          <template #default="{ row }">
            ¥{{ row.baseSalary.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="performance" label="绩效" width="100">
          <template #default="{ row }">
            ¥{{ row.performance.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="commission" label="提成" width="100">
          <template #default="{ row }">
            ¥{{ row.commission.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="bonus" label="奖金" width="100">
          <template #default="{ row }">
            <span v-if="row.bonus">¥{{ row.bonus.toFixed(2) }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="deduction" label="扣款" width="100">
          <template #default="{ row }">
            <span v-if="row.deduction" style="color: #f56c6c">
              -¥{{ row.deduction.toFixed(2) }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalSalary" label="应发总额" width="120">
          <template #default="{ row }">
            <span style="color: #67c23a; font-weight: bold">
              ¥{{ row.totalSalary.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="statusMap[row.status]?.type || 'info'"
              size="small"
            >
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payDate" label="发放日期" width="120">
          <template #default="{ row }">
            {{ row.payDate ? new Date(row.payDate).toLocaleDateString('zh-CN') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="info"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="calculateDialogVisible"
      title="计算薪资"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="选择人员">
          <el-select
            v-model="selectedUserId"
            placeholder="请选择人员"
            style="width: 100%"
          >
            <el-option
              v-for="option in userOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择月份">
          <el-select
            v-model="selectedMonth"
            placeholder="请选择月份"
            style="width: 100%"
          >
            <el-option
              v-for="month in monthOptions"
              :key="month"
              :label="month"
              :value="month"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="calculateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCalculate">计算</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="settingsDialogVisible"
      title="薪资设置"
      width="800px"
    >
      <el-table
        :data="salarySettings"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="roleName" label="角色" width="150" />
        <el-table-column prop="baseSalary" label="基本工资" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.baseSalary"
              :min="0"
              :precision="2"
              style="width: 130px"
            />
          </template>
        </el-table-column>
        <el-table-column prop="performanceCoefficient" label="绩效系数" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.performanceCoefficient"
              :min="0"
              :max="2"
              :precision="2"
              :step="0.1"
              style="width: 130px"
            />
          </template>
        </el-table-column>
        <el-table-column prop="commissionRate" label="提成比例" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.commissionRate"
              :min="0"
              :max="1"
              :precision="2"
              :step="0.01"
              style="width: 130px"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleUpdateSetting(row)"
            >
              保存
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.operation-salary-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
