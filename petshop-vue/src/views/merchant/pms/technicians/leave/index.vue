<template>
  <div class="technician-leave-page">
    <div class="page-header">
      <h2 class="page-title">技师请假管理</h2>
      <el-button type="primary" @click="handleCreateLeave">
        <el-icon><Plus /></el-icon>
        添加请假申请
      </el-button>
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pending }}</div>
              <div class="stat-label">待审批</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.approved }}</div>
              <div class="stat-label">已通过</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.rejected }}</div>
              <div class="stat-label">已拒绝</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalDays }}</div>
              <div class="stat-label">总天数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card" v-loading="loading">
      <div class="filter-section">
        <el-form :model="filterForm" :inline="true">
          <el-form-item label="技师">
            <el-select
              v-model="filterForm.technicianId"
              placeholder="选择技师"
              clearable
              style="width: 200px"
              @change="fetchLeaves"
            >
              <el-option
                v-for="tech in technicians"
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
              style="width: 150px"
              @change="fetchLeaves"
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
              style="width: 150px"
              @change="fetchLeaves"
            >
              <el-option label="事假" value="personal" />
              <el-option label="病假" value="sick" />
              <el-option label="年假" value="annual" />
              <el-option label="调休" value="compensatory" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="leaves" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="technicianName" label="技师姓名" width="120" />
        <el-table-column prop="leaveType" label="请假类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getLeaveTypeTag(row.leaveType)">
              {{ getLeaveTypeLabel(row.leaveType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <el-table-column prop="totalDays" label="天数" width="80" />
        <el-table-column prop="reason" label="请假原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="approveStatus" label="审批状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.approveStatus)">
              {{ getStatusLabel(row.approveStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="approveTime" label="审批时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.approveStatus === 'pending'"
              type="success"
              link
              @click="handleApprove(row, true)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.approveStatus === 'pending'"
              type="danger"
              link
              @click="handleApprove(row, false)"
            >
              拒绝
            </el-button>
            <el-button type="primary" link @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.approveStatus === 'pending'"
              type="danger"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="leaveDialogVisible"
      :title="isEditing ? '编辑请假申请' : '添加请假申请'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="leaveForm"
        :rules="leaveRules"
        label-width="100px"
      >
        <el-form-item label="技师" prop="technicianId">
          <el-select
            v-model="leaveForm.technicianId"
            placeholder="请选择技师"
            style="width: 100%"
            :disabled="isEditing"
          >
            <el-option
              v-for="tech in technicians"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="请假类型" prop="leaveType">
          <el-select v-model="leaveForm.leaveType" placeholder="请选择类型" style="width: 100%">
            <el-option label="事假" value="personal" />
            <el-option label="病假" value="sick" />
            <el-option label="年假" value="annual" />
            <el-option label="调休" value="compensatory" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="leaveForm.startDate"
                type="date"
                placeholder="选择日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                @change="calculateTotalDays"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker
                v-model="leaveForm.endDate"
                type="date"
                placeholder="选择日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                @change="calculateTotalDays"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="请假天数" prop="totalDays">
          <el-input-number
            v-model="leaveForm.totalDays"
            :min="1"
            :max="365"
            :precision="1"
            style="width: 100%"
            :disabled="true"
          />
          <span class="input-suffix">天</span>
        </el-form-item>
        <el-form-item label="请假原因" prop="reason">
          <el-input
            v-model="leaveForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入请假原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="leaveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitLeave" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="请假详情" width="600px">
      <el-descriptions :column="1" border v-if="currentLeave">
        <el-descriptions-item label="技师">{{ currentLeave.technicianName }}</el-descriptions-item>
        <el-descriptions-item label="请假类型">
          {{ getLeaveTypeLabel(currentLeave.leaveType) }}
        </el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ currentLeave.startDate }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ currentLeave.endDate }}</el-descriptions-item>
        <el-descriptions-item label="请假天数">{{ currentLeave.totalDays }}天</el-descriptions-item>
        <el-descriptions-item label="请假原因">{{ currentLeave.reason }}</el-descriptions-item>
        <el-descriptions-item label="审批状态">
          <el-tag :type="getStatusTagType(currentLeave.approveStatus)">
            {{ getStatusLabel(currentLeave.approveStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审批时间" v-if="currentLeave.approveTime">
          {{ currentLeave.approveTime }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" v-if="currentLeave.remarks">
          {{ currentLeave.remarks }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Document, CircleCheck, CircleClose, Calendar } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import {
  getTechnicianList,
  type PmsTechnician
} from '@/api/pms/technician'

interface TechnicianLeave {
  id: number
  technicianId: number
  technicianName: string
  leaveType: string
  startDate: string
  endDate: string
  totalDays: number
  reason: string
  approverId: number
  approveStatus: string
  approveTime: string
  remarks: string
  createdAt: string
}

const loading = ref(false)
const submitting = ref(false)
const technicians = ref<PmsTechnician[]>([])
const leaves = ref<TechnicianLeave[]>([])
const stats = reactive({
  pending: 0,
  approved: 0,
  rejected: 0,
  totalDays: 0
})

const leaveDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEditing = ref(false)
const currentLeave = ref<TechnicianLeave | null>(null)
const formRef = ref<FormInstance>()

const filterForm = reactive({
  technicianId: undefined as number | undefined,
  approveStatus: '',
  leaveType: ''
})

const leaveForm = reactive({
  id: undefined as number | undefined,
  technicianId: undefined as number | undefined,
  leaveType: 'personal',
  startDate: '',
  endDate: '',
  totalDays: 1,
  reason: ''
})

const leaveRules: FormRules = {
  technicianId: [{ required: true, message: '请选择技师', trigger: 'change' }],
  leaveType: [{ required: true, message: '请选择请假类型', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入请假原因', trigger: 'blur' }]
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({ page: 1, pageSize: 100 })
    technicians.value = res.data || []
  } catch (error) {
    console.error('获取技师列表失败:', error)
    ElMessage.error('获取技师列表失败')
  }
}

const fetchLeaves = async () => {
  loading.value = true
  try {
    // 这里调用 API，暂时使用模拟数据
    // const res = await getLeaveList(filterForm)
    // leaves.value = res || []
    
    // 模拟数据
    leaves.value = []
    calculateStats()
  } catch (error) {
    console.error('获取请假列表失败:', error)
    ElMessage.error('获取请假列表失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.pending = leaves.value.filter(l => l.approveStatus === 'pending').length
  stats.approved = leaves.value.filter(l => l.approveStatus === 'approved').length
  stats.rejected = leaves.value.filter(l => l.approveStatus === 'rejected').length
  stats.totalDays = leaves.value
    .filter(l => l.approveStatus === 'approved')
    .reduce((sum, l) => sum + (l.totalDays || 0), 0)
}

const getLeaveTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    personal: '事假',
    sick: '病假',
    annual: '年假',
    compensatory: '调休',
    other: '其他'
  }
  return labels[type] || type
}

const getLeaveTypeTag = (type: string) => {
  const types: Record<string, string> = {
    personal: '',
    sick: 'danger',
    annual: 'success',
    compensatory: 'warning',
    other: 'info'
  }
  return types[type] || ''
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return labels[status] || status
}

const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || ''
}

const handleCreateLeave = () => {
  isEditing.value = false
  Object.assign(leaveForm, {
    id: undefined,
    technicianId: undefined,
    leaveType: 'personal',
    startDate: '',
    endDate: '',
    totalDays: 1,
    reason: ''
  })
  leaveDialogVisible.value = true
}

const handleViewDetail = (leave: TechnicianLeave) => {
  currentLeave.value = leave
  detailDialogVisible.value = true
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}

const calculateTotalDays = () => {
  if (leaveForm.startDate && leaveForm.endDate) {
    const start = dayjs(leaveForm.startDate)
    const end = dayjs(leaveForm.endDate)
    const days = end.diff(start, 'day') + 1
    if (days > 0) {
      leaveForm.totalDays = days
    }
  }
}

const handleSubmitLeave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    // 这里调用 API
    // if (isEditing.value && leaveForm.id) {
    //   await updateLeave(leaveForm.id, leaveForm)
    // } else {
    //   await createLeave(leaveForm)
    // }
    
    ElMessage.success(isEditing.value ? '更新成功' : '提交成功')
    leaveDialogVisible.value = false
    fetchLeaves()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('提交请假申请失败:', error)
      ElMessage.error(error.message || '提交失败')
    }
  } finally {
    submitting.value = false
  }
}

const handleApprove = async (leave: TechnicianLeave, approved: boolean) => {
  try {
    const action = approved ? '通过' : '拒绝'
    await ElMessageBox.confirm(`确定要${action}该请假申请吗？`, '审批确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 调用 API
    // await approveLeave(leave.id, {
    //   approveStatus: approved ? 'approved' : 'rejected',
    //   remarks: approved ? '同意' : '拒绝'
    // })
    
    ElMessage.success('审批完成')
    fetchLeaves()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('审批失败:', error)
      ElMessage.error('审批失败')
    }
  }
}

const handleDelete = async (leave: TechnicianLeave) => {
  try {
    await ElMessageBox.confirm('确定要删除该请假申请吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // await deleteLeave(leave.id)
    
    ElMessage.success('删除成功')
    fetchLeaves()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchLeaves()
})
</script>

<style scoped lang="scss">
.technician-leave-page {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .page-title {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
  }
  
  .stats-cards {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      gap: 15px;
      
      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 28px;
      }
      
      .stat-info {
        flex: 1;
        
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
  
  .table-card {
    margin-bottom: 20px;
    
    .filter-section {
      margin-bottom: 20px;
      
      .el-form {
        .el-form-item {
          margin-bottom: 0;
          margin-right: 20px;
        }
      }
    }
  }
  
  .input-suffix {
    margin-left: 8px;
    color: #909399;
  }
}
</style>
