<template>
  <div class="leave-container">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总申请数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #E6A23C">{{ stats.pending }}</div>
              <div class="stat-label">待审批</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #67C23A">{{ stats.approved }}</div>
              <div class="stat-label">已通过</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-value" style="color: #F56C6C">{{ stats.rejected }}</div>
              <div class="stat-label">已拒绝</div>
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
        <el-form-item label="状态">
          <el-select
            v-model="filterForm.approveStatus"
            placeholder="选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待审批" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="请假类型">
          <el-select
            v-model="filterForm.leaveType"
            placeholder="选择类型"
            clearable
            style="width: 120px"
          >
            <el-option label="事假" value="personal" />
            <el-option label="病假" value="sick" />
            <el-option label="年假" value="annual" />
            <el-option label="调休" value="compensatory" />
            <el-option label="婚假" value="marriage" />
            <el-option label="产假" value="maternity" />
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
          <el-button type="success" @click="handleAddLeave">
            <el-icon><Plus /></el-icon>
            添加请假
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
        <el-table-column prop="leaveType" label="请假类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getLeaveTypeTag(row.leaveType)">
              {{ getLeaveTypeLabel(row.leaveType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始时间" width="120" />
        <el-table-column prop="endDate" label="结束时间" width="120" />
        <el-table-column prop="days" label="天数" width="80" />
        <el-table-column prop="reason" label="请假事由" width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.approveStatus)">
              {{ getStatusLabel(row.approveStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="220">
          <template #default="{ row }">
            <el-button
              v-if="row.approveStatus === 'pending'"
              link
              type="success"
              @click="handleApprove(row, 'approved')"
            >
              通过
            </el-button>
            <el-button
              v-if="row.approveStatus === 'pending'"
              link
              type="danger"
              @click="handleApprove(row, 'rejected')"
            >
              拒绝
            </el-button>
            <el-button link type="primary" @click="handleViewDetail(row)">
              详情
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
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="leaveDialogVisible"
      :title="isEdit ? '编辑请假' : '添加请假'"
      width="600px"
    >
      <el-form
        ref="leaveFormRef"
        :model="leaveForm"
        :rules="leaveRules"
        label-width="100px"
      >
        <el-form-item label="技师" prop="technicianId">
          <el-select
            v-model="leaveForm.technicianId"
            placeholder="选择技师"
            style="width: 100%"
            :disabled="isEdit"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="请假类型" prop="leaveType">
          <el-select v-model="leaveForm.leaveType" placeholder="选择请假类型" style="width: 100%">
            <el-option label="事假" value="personal" />
            <el-option label="病假" value="sick" />
            <el-option label="年假" value="annual" />
            <el-option label="调休" value="compensatory" />
            <el-option label="婚假" value="marriage" />
            <el-option label="产假" value="maternity" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker
            v-model="leaveForm.startDate"
            type="date"
            placeholder="选择开始日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker
            v-model="leaveForm.endDate"
            type="date"
            placeholder="选择结束日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="请假天数" prop="days">
          <el-input-number
            v-model="leaveForm.days"
            :min="1"
            :max="30"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="请假事由" prop="reason">
          <el-input
            v-model="leaveForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入请假事由"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="leaveForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="leaveDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleLeaveSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="请假详情" width="600px">
      <div v-if="currentLeave" class="leave-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="技师">{{ currentLeave.technicianName }}</el-descriptions-item>
          <el-descriptions-item label="请假类型">{{ getLeaveTypeLabel(currentLeave.leaveType) }}</el-descriptions-item>
          <el-descriptions-item label="开始日期">{{ currentLeave.startDate }}</el-descriptions-item>
          <el-descriptions-item label="结束日期">{{ currentLeave.endDate }}</el-descriptions-item>
          <el-descriptions-item label="天数">{{ currentLeave.days }}天</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentLeave.approveStatus)">
              {{ getStatusLabel(currentLeave.approveStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="请假事由" :span="2">{{ currentLeave.reason }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentLeave.remark || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import {
  getLeaves,
  createLeave,
  approveLeave,
  getTechnicianList
} from '@/api/pms/technician'

interface Technician {
  id: number
  name: string
}

interface Leave {
  id: number
  technicianId: number
  technicianName: string
  leaveType: string
  startDate: string
  endDate: string
  days: number
  reason: string
  remark: string
  approveStatus: string
  approveRemark: string
}

const loading = ref(false)
const tableData = ref<Leave[]>([])
const technicianList = ref<Technician[]>([])
const leaveDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const currentLeave = ref<Leave | null>(null)

const stats = reactive({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0
})

const filterForm = reactive({
  technicianId: null as number | null,
  approveStatus: '',
  leaveType: '',
  dateRange: [] as string[]
})

const leaveForm = reactive({
  technicianId: null as number | null,
  leaveType: 'personal',
  startDate: '',
  endDate: '',
  days: 1,
  reason: '',
  remark: ''
})

const leaveRules = reactive<FormRules>({
  technicianId: [{ required: true, message: '请选择技师', trigger: 'change' }],
  leaveType: [{ required: true, message: '请选择请假类型', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入请假事由', trigger: 'blur' }]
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
    const res = await getLeaves(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    // 计算统计
    calculateStats()
  } catch (error) {
    ElMessage.error('获取请假列表失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.total = tableData.value.length
  stats.pending = tableData.value.filter(l => l.approveStatus === 'pending').length
  stats.approved = tableData.value.filter(l => l.approveStatus === 'approved').length
  stats.rejected = tableData.value.filter(l => l.approveStatus === 'rejected').length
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
  filterForm.approveStatus = ''
  filterForm.leaveType = ''
  filterForm.dateRange = []
  pagination.page = 1
  fetchData()
}

const handleAddLeave = () => {
  isEdit.value = false
  Object.assign(leaveForm, {
    technicianId: null,
    leaveType: 'personal',
    startDate: '',
    endDate: '',
    days: 1,
    reason: '',
    remark: ''
  })
  leaveDialogVisible.value = true
}

const handleViewDetail = (row: Leave) => {
  currentLeave.value = row
  detailDialogVisible.value = true
}

const handleLeaveSubmit = async () => {
  try {
    submitting.value = true
    const data = {
      ...leaveForm,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      days: leaveForm.days
    }

    await createLeave(data)
    ElMessage.success('保存成功')
    leaveDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const handleApprove = async (row: Leave, status: string) => {
  const action = status === 'approved' ? '通过' : '拒绝'
  
  try {
    await ElMessageBox.confirm(`确定要${action}该请假申请吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await approveLeave(row.id, { approveStatus: status })
    ElMessage.success(`${action}成功`)
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleDelete = async (row: Leave) => {
  try {
    await ElMessageBox.confirm('确定要删除该请假记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    fetchData()
    ElMessage.success('删除成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const getLeaveTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    personal: '事假',
    sick: '病假',
    annual: '年假',
    compensatory: '调休',
    marriage: '婚假',
    maternity: '产假'
  }
  return map[type] || type
}

const getLeaveTypeTag = (type: string): string => {
  const map: Record<string, string> = {
    personal: '',
    sick: 'danger',
    annual: 'success',
    compensatory: 'warning',
    marriage: '',
    maternity: ''
  }
  return map[type] || ''
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

const getStatusTagType = (status: string): string => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || ''
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
})
</script>

<style scoped lang="scss">
.leave-container {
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
          font-size: 28px;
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

  .leave-detail {
    padding: 20px 0;
  }
}
</style>
