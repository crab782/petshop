<template>
  <div class="commission-container">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #E6A23C">¥{{ stats.totalRevenue }}</div>
              <div class="stat-label">总收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #67C23A">¥{{ stats.totalCommission }}</div>
              <div class="stat-label">总佣金</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #409EFF">¥{{ stats.pendingCommission }}</div>
              <div class="stat-label">待结算</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalServices }}</div>
              <div class="stat-label">服务次数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="技师">
          <el-select
            v-model="filterForm.technicianId"
            placeholder="选择技师"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="结算周期">
          <el-select
            v-model="filterForm.settlementCycle"
            placeholder="选择周期"
            clearable
            style="width: 150px"
          >
            <el-option label="周结" value="weekly" />
            <el-option label="月结" value="monthly" />
            <el-option label="季结" value="quarterly" />
            <el-option label="年结" value="yearly" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="filterForm.status"
            placeholder="选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待结算" value="pending" />
            <el-option label="已结算" value="settled" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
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
          <el-button type="primary" @click="handleAddCommission">
            <el-icon><Plus /></el-icon>
            创建结算
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出报表
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="technicianName" label="技师" width="120" />
        <el-table-column prop="settlementCycle" label="结算周期" width="100">
          <template #default="{ row }">
            <el-tag size="small">
              {{ getCycleLabel(row.settlementCycle) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="周期开始" width="120" />
        <el-table-column prop="endDate" label="周期结束" width="120" />
        <el-table-column prop="serviceCount" label="服务次数" width="90" />
        <el-table-column prop="totalRevenue" label="总收入" width="100">
          <template #default="{ row }">
            ¥{{ row.totalRevenue }}
          </template>
        </el-table-column>
        <el-table-column prop="commissionRate" label="佣金比例" width="90">
          <template #default="{ row }">
            {{ row.commissionRate }}%
          </template>
        </el-table-column>
        <el-table-column prop="actualCommission" label="应发佣金" width="100">
          <template #default="{ row }">
            <span style="color: #67C23A; font-weight: bold">¥{{ row.actualCommission }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="settlementDate" label="结算日期" width="120" />
        <el-table-column label="操作" fixed="right" width="180">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="success"
              @click="handleSettle(row)"
            >
              结算
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="commissionDialogVisible"
      title="创建佣金结算"
      width="600px"
    >
      <el-form
        ref="commissionFormRef"
        :model="commissionForm"
        :rules="commissionRules"
        label-width="120px"
      >
        <el-form-item label="技师" prop="technicianId">
          <el-select
            v-model="commissionForm.technicianId"
            placeholder="选择技师"
            style="width: 100%"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="结算周期" prop="settlementCycle">
          <el-select v-model="commissionForm.settlementCycle" placeholder="选择结算周期" style="width: 100%">
            <el-option label="周结" value="weekly" />
            <el-option label="月结" value="monthly" />
            <el-option label="季结" value="quarterly" />
            <el-option label="年结" value="yearly" />
          </el-select>
        </el-form-item>
        <el-form-item label="周期开始" prop="startDate">
          <el-date-picker
            v-model="commissionForm.startDate"
            type="date"
            placeholder="选择开始日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="周期结束" prop="endDate">
          <el-date-picker
            v-model="commissionForm.endDate"
            type="date"
            placeholder="选择结束日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="服务次数" prop="serviceCount">
          <el-input-number
            v-model="commissionForm.serviceCount"
            :min="0"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="总收入" prop="totalRevenue">
          <el-input-number
            v-model="commissionForm.totalRevenue"
            :min="0"
            :precision="2"
            :step="100"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="佣金比例 (%)" prop="commissionRate">
          <el-input-number
            v-model="commissionForm.commissionRate"
            :min="0"
            :max="100"
            :precision="2"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="commissionForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="commissionDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleCommissionSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="佣金结算详情" width="700px">
      <div v-if="currentCommission" class="commission-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="技师">{{ currentCommission.technicianName }}</el-descriptions-item>
          <el-descriptions-item label="结算周期">{{ getCycleLabel(currentCommission.settlementCycle) }}</el-descriptions-item>
          <el-descriptions-item label="周期开始">{{ currentCommission.startDate }}</el-descriptions-item>
          <el-descriptions-item label="周期结束">{{ currentCommission.endDate }}</el-descriptions-item>
          <el-descriptions-item label="服务次数">{{ currentCommission.serviceCount }}</el-descriptions-item>
          <el-descriptions-item label="总收入">¥{{ currentCommission.totalRevenue }}</el-descriptions-item>
          <el-descriptions-item label="佣金比例">{{ currentCommission.commissionRate }}%</el-descriptions-item>
          <el-descriptions-item label="应发佣金">
            <span style="color: #67C23A; font-weight: bold">¥{{ currentCommission.actualCommission }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentCommission.status)">
              {{ getStatusLabel(currentCommission.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="结算日期">{{ currentCommission.settlementDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentCommission.remark || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
import {
  getCommissions,
  createCommission,
  getTechnicianList
} from '@/api/pms/technician'

interface Technician {
  id: number
  name: string
}

interface Commission {
  id: number
  technicianId: number
  technicianName: string
  settlementCycle: string
  startDate: string
  endDate: string
  serviceCount: number
  totalRevenue: number
  commissionRate: number
  actualCommission: number
  status: string
  settlementDate: string
  remark: string
}

const loading = ref(false)
const tableData = ref<Commission[]>([])
const technicianList = ref<Technician[]>([])
const commissionDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const submitting = ref(false)
const currentCommission = ref<Commission | null>(null)

const stats = reactive({
  totalRevenue: 0,
  totalCommission: 0,
  pendingCommission: 0,
  totalServices: 0
})

const filterForm = reactive({
  technicianId: null as number | null,
  settlementCycle: '',
  status: '',
  dateRange: [] as string[]
})

const commissionForm = reactive({
  technicianId: null as number | null,
  settlementCycle: 'monthly',
  startDate: '',
  endDate: '',
  serviceCount: 0,
  totalRevenue: 0,
  commissionRate: 10,
  remark: ''
})

const commissionRules = reactive<FormRules>({
  technicianId: [{ required: true, message: '请选择技师', trigger: 'change' }],
  settlementCycle: [{ required: true, message: '请选择结算周期', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  totalRevenue: [{ required: true, message: '请输入总收入', trigger: 'blur' }]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getCommissions(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    calculateStats()
  } catch (error) {
    ElMessage.error('获取佣金记录失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.totalServices = tableData.value.reduce((sum, c) => sum + c.serviceCount, 0)
  stats.totalRevenue = tableData.value.reduce((sum, c) => sum + c.totalRevenue, 0)
  stats.totalCommission = tableData.value.reduce((sum, c) => sum + c.actualCommission, 0)
  stats.pendingCommission = tableData.value
    .filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + c.actualCommission, 0)
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    ElMessage.error('获取技师列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.technicianId = null
  filterForm.settlementCycle = ''
  filterForm.status = ''
  filterForm.dateRange = []
  pagination.page = 1
  fetchData()
}

const handleAddCommission = () => {
  Object.assign(commissionForm, {
    technicianId: null,
    settlementCycle: 'monthly',
    startDate: '',
    endDate: '',
    serviceCount: 0,
    totalRevenue: 0,
    commissionRate: 10,
    remark: ''
  })
  commissionDialogVisible.value = true
}

const handleViewDetail = (row: Commission) => {
  currentCommission.value = row
  detailDialogVisible.value = true
}

const handleCommissionSubmit = async () => {
  try {
    submitting.value = true
    
    const data = {
      ...commissionForm,
      startDate: commissionForm.startDate,
      endDate: commissionForm.endDate,
      totalRevenue: commissionForm.totalRevenue,
      commissionRate: commissionForm.commissionRate,
      actualCommission: (commissionForm.totalRevenue * commissionForm.commissionRate / 100).toFixed(2)
    }

    await createCommission(data)
    ElMessage.success('创建成功')
    commissionDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleSettle = async (row: Commission) => {
  try {
    await ElMessageBox.confirm('确定要结算该佣金吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    fetchData()
    ElMessage.success('结算成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('结算失败')
    }
  }
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const getCycleLabel = (type: string): string => {
  const map: Record<string, string> = {
    weekly: '周结',
    monthly: '月结',
    quarterly: '季结',
    yearly: '年结'
  }
  return map[type] || type
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待结算',
    settled: '已结算',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusTagType = (status: string): string => {
  const map: Record<string, string> = {
    pending: 'warning',
    settled: 'success',
    cancelled: 'info'
  }
  return map[status] || ''
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
})
</script>

<style scoped lang="scss">
.commission-container {
  padding: 20px;

  .stats-cards {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      justify-content: center;
      align-items: center;

      .stat-info {
        text-align: center;

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;
        }

        .stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }

  .filter-card {
    margin-bottom: 20px;

    .el-form {
      .el-form-item {
        margin-bottom: 0;
        margin-right: 20px;
      }
    }
  }

  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .commission-detail {
    padding: 20px 0;
  }
}
</style>
