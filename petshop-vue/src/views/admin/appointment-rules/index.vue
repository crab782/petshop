<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Edit, Delete, Search, Clock, Setting } from '@element-plus/icons-vue'
import {
  getAppointmentRules,
  createAppointmentRule,
  updateAppointmentRule,
  deleteAppointmentRule,
  toggleAppointmentRule,
  type AppointmentRule,
  type CancelPolicy,
  type AppointmentLimits
} from '@/api/admin/platformSetting'

defineOptions({
  name: 'AppointmentRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加预约规则')
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  status: ''
})

const tableData = ref<AppointmentRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<AppointmentRule[]>([])

const formData = reactive<AppointmentRule>({
  id: 0,
  name: '',
  description: '',
  timeGranularity: 30,
  cancelPolicy: {
    freeCancelHours: 24,
    partialRefundHours: 12,
    partialRefundRate: 50
  },
  appointmentLimits: {
    maxPerDay: 20,
    maxPerUser: 3,
    minIntervalMinutes: 30
  },
  status: 'enabled'
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { max: 100, message: '规则名称不能超过 100 个字符', trigger: 'blur' }
  ],
  timeGranularity: [
    { required: true, message: '请选择时间粒度', trigger: 'change' }
  ],
  'cancelPolicy.freeCancelHours': [
    { required: true, message: '请输入免费取消提前时间', trigger: 'blur' },
    { type: 'number', message: '必须是数字', trigger: 'blur' }
  ],
  'appointmentLimits.maxPerDay': [
    { required: true, message: '请输入每日最大预约数', trigger: 'blur' },
    { type: 'number', message: '必须是数字', trigger: 'blur' }
  ]
}

const timeGranularityOptions = [
  { value: 15, label: '15 分钟' },
  { value: 30, label: '30 分钟' },
  { value: 60, label: '1 小时' }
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
    const data = await getAppointmentRules(params)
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
  dialogTitle.value = '添加预约规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: AppointmentRule) => {
  dialogTitle.value = '编辑预约规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: AppointmentRule) => {
  try {
    await ElMessageBox.confirm('确定要删除该预约规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteAppointmentRule(row.id)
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
        await updateAppointmentRule(formData.id, formData)
        ElMessage.success('更新成功')
      } else {
        await createAppointmentRule(formData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadTableData()
    } catch {
      ElMessage.error('操作失败')
    }
  })
}

const handleToggleStatus = async (row: AppointmentRule) => {
  try {
    await toggleAppointmentRule(row.id)
    ElMessage.success('状态更新成功')
    loadTableData()
  } catch {
    ElMessage.error('状态更新失败')
  }
}

const handleSelectionChange = (selection: AppointmentRule[]) => {
  selectedRows.value = selection
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updateAppointmentRule(row.id, { status: 'enabled' })))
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
    await Promise.all(selectedRows.value.map(row => updateAppointmentRule(row.id, { status: 'disabled' })))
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
    await ElMessageBox.confirm('确定要删除选中的预约规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await Promise.all(selectedRows.value.map(row => deleteAppointmentRule(row.id)))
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
    timeGranularity: 30,
    cancelPolicy: {
      freeCancelHours: 24,
      partialRefundHours: 12,
      partialRefundRate: 50
    },
    appointmentLimits: {
      maxPerDay: 20,
      maxPerUser: 3,
      minIntervalMinutes: 30
    },
    status: 'enabled'
  })
  formRef.value?.clearValidate()
}

const getTimeGranularityLabel = (value: number) => {
  const option = timeGranularityOptions.find(opt => opt.value === value)
  return option?.label || `${value}分钟`
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="appointment-rules">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>预约规则</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">预约规则管理</span>
          <el-button type="primary" @click="handleAdd" :icon="Plus">
            添加预约规则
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
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="时间粒度" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">
              {{ getTimeGranularityLabel(row.timeGranularity) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="取消政策" min-width="180">
          <template #default="{ row }">
            <div class="policy-text">
              <div>提前{{ row.cancelPolicy.freeCancelHours }}小时免费取消</div>
              <div>提前{{ row.cancelPolicy.partialRefundHours }}小时退{{ row.cancelPolicy.partialRefundRate }}%</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="预约限制" min-width="150">
          <template #default="{ row }">
            <div class="limit-text">
              <div>每日最多{{ row.appointmentLimits.maxPerDay }}单</div>
              <div>每用户最多{{ row.appointmentLimits.maxPerUser }}单</div>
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
      width="700px"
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
          <el-icon><Clock /></el-icon>
          时间设置
        </el-divider>

        <el-form-item label="预约时间粒度" prop="timeGranularity">
          <el-select
            v-model="formData.timeGranularity"
            placeholder="请选择时间粒度"
            style="width: 100%"
          >
            <el-option
              v-for="item in timeGranularityOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <div class="form-tip">用户可选择的预约时间间隔</div>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Setting /></el-icon>
          取消政策
        </el-divider>

        <el-form-item label="免费取消提前时间" prop="cancelPolicy.freeCancelHours">
          <el-input-number
            v-model="formData.cancelPolicy.freeCancelHours"
            placeholder="请输入小时数"
            :min="0"
            :max="720"
            style="width: 100%"
          >
            <template #suffix>小时</template>
          </el-input-number>
          <div class="form-tip">预约前此时间内取消可免费退款</div>
        </el-form-item>

        <el-form-item label="部分退款提前时间" prop="cancelPolicy.partialRefundHours">
          <el-input-number
            v-model="formData.cancelPolicy.partialRefundHours"
            placeholder="请输入小时数"
            :min="0"
            :max="720"
            style="width: 100%"
          >
            <template #suffix>小时</template>
          </el-input-number>
          <div class="form-tip">预约前此时间内取消可部分退款</div>
        </el-form-item>

        <el-form-item label="部分退款比例" prop="cancelPolicy.partialRefundRate">
          <el-input-number
            v-model="formData.cancelPolicy.partialRefundRate"
            placeholder="请输入退款比例"
            :min="0"
            :max="100"
            style="width: 100%"
          >
            <template #suffix>%</template>
          </el-input-number>
          <div class="form-tip">部分退款时的退款比例</div>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Setting /></el-icon>
          预约限制
        </el-divider>

        <el-form-item label="每日最大预约数" prop="appointmentLimits.maxPerDay">
          <el-input-number
            v-model="formData.appointmentLimits.maxPerDay"
            placeholder="每日最大预约数量"
            :min="1"
            :max="1000"
            style="width: 100%"
          />
          <div class="form-tip">单个商家每日可接受的最大预约数</div>
        </el-form-item>

        <el-form-item label="每用户最大预约数" prop="appointmentLimits.maxPerUser">
          <el-input-number
            v-model="formData.appointmentLimits.maxPerUser"
            placeholder="每用户最大预约数量"
            :min="1"
            :max="100"
            style="width: 100%"
          />
          <div class="form-tip">单个用户每日最大预约数</div>
        </el-form-item>

        <el-form-item label="最小间隔时间" prop="appointmentLimits.minIntervalMinutes">
          <el-input-number
            v-model="formData.appointmentLimits.minIntervalMinutes"
            placeholder="预约之间的最小间隔"
            :min="0"
            :max="1440"
            style="width: 100%"
          >
            <template #suffix>分钟</template>
          </el-input-number>
          <div class="form-tip">同一商家两个预约之间的最小时间间隔</div>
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
.appointment-rules {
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

.policy-text,
.limit-text {
  font-size: 12px;
  color: #606266;
  line-height: 1.5;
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
