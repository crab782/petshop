<template>
  <div class="technicians-container">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.active }}</div>
              <div class="stat-label">在职人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C">
              <el-icon><Star /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.avgRating }}</div>
              <div class="stat-label">平均评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="姓名">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入姓名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="技师类型">
          <el-select v-model="searchForm.technicianType" placeholder="请选择类型" clearable>
            <el-option label="技师" value="technician" />
            <el-option label="兽医" value="veterinarian" />
            <el-option label="护士" value="nurse" />
          </el-select>
        </el-form-item>
        <el-form-item label="技能等级">
          <el-select v-model="searchForm.level" placeholder="请选择等级" clearable>
            <el-option label="初级" value="junior" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="senior" />
            <el-option label="专家" value="expert" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.workStatus" placeholder="请选择状态" clearable>
            <el-option label="在职" value="active" />
            <el-option label="休假" value="on_leave" />
            <el-option label="离职" value="resigned" />
          </el-select>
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
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon>
          添加技师
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="employeeNo" label="工号" width="120" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="technicianType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.technicianType)">
              {{ getTypeLabel(row.technicianType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="技能等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ getLevelLabel(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalServices" label="服务次数" width="100" />
        <el-table-column prop="avgRating" label="评分" width="80">
          <template #default="{ row }">
            <el-rate
              v-model="row.avgRating"
              disabled
              show-score
              text-color="#ff9900"
              size="small"
            />
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="电话" width="150" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.workStatus)">
              {{ getStatusLabel(row.workStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="280">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="primary" @click="handleViewStats(row)">
              统计
            </el-button>
            <el-button link type="primary" @click="handleStatusChange(row)">
              {{ row.workStatus === 'active' ? '禁用' : '启用' }}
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
      v-model="statsDialogVisible"
      title="技师统计"
      width="800px"
    >
      <div v-if="currentTechnician" class="stats-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="姓名">{{ currentTechnician.name }}</el-descriptions-item>
          <el-descriptions-item label="工号">{{ currentTechnician.employeeNo }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ getTypeLabel(currentTechnician.technicianType) }}</el-descriptions-item>
          <el-descriptions-item label="技能等级">{{ getLevelLabel(currentTechnician.level) }}</el-descriptions-item>
          <el-descriptions-item label="服务次数">{{ currentTechnician.totalServices }}</el-descriptions-item>
          <el-descriptions-item label="总收入">¥{{ currentTechnician.totalRevenue }}</el-descriptions-item>
          <el-descriptions-item label="平均评分">{{ currentTechnician.avgRating }}</el-descriptions-item>
          <el-descriptions-item label="佣金比例">{{ currentTechnician.commissionRate }}%</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, User, CircleCheck, Star } from '@element-plus/icons-vue'
import {
  getTechnicianList,
  deleteTechnician
} from '@/api/pms/technician'

interface Technician {
  id: number
  merchantId: number
  userId: number
  employeeNo: string
  name: string
  technicianType: string
  level: string
  phone: string
  email: string
  avatar: string
  bio: string
  specialization: string[]
  certificates: string[]
  workStatus: string
  hireDate: string
  resignationDate: string
  commissionRate: number
  baseSalary: number
  totalServices: number
  totalRevenue: number
  avgRating: number
}

const loading = ref(false)
const tableData = ref<Technician[]>([])
const statsDialogVisible = ref(false)
const currentTechnician = ref<Technician | null>(null)

const stats = reactive({
  total: 0,
  active: 0,
  avgRating: 0
})

const searchForm = reactive({
  name: '',
  technicianType: '',
  level: '',
  workStatus: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getTechnicianList(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    // 计算统计数据
    stats.total = tableData.value.length
    stats.active = tableData.value.filter(t => t.workStatus === 'active').length
    const avgRating = tableData.value.reduce((sum, t) => sum + (t.avgRating || 0), 0)
    stats.avgRating = stats.total > 0 ? Number((avgRating / stats.total).toFixed(1)) : 0
  } catch (error) {
    ElMessage.error('获取技师列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.technicianType = ''
  searchForm.level = ''
  searchForm.workStatus = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  window.location.href = '/merchant/pms/technicians/edit'
}

const handleEdit = (row: Technician) => {
  window.location.href = `/merchant/pms/technicians/edit?id=${row.id}`
}

const handleViewStats = (row: Technician) => {
  currentTechnician.value = row
  statsDialogVisible.value = true
}

const handleStatusChange = async (row: Technician) => {
  const newStatus = row.workStatus === 'active' ? 'resigned' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'

  try {
    await ElMessageBox.confirm(`确定要${action}该技师吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    ElMessage.success(`${action}成功`)
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleDelete = async (row: Technician) => {
  try {
    await ElMessageBox.confirm('确定要删除该技师吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteTechnician(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    technician: '技师',
    veterinarian: '兽医',
    nurse: '护士'
  }
  return map[type] || type
}

const getTypeTagType = (type: string): string => {
  const map: Record<string, string> = {
    technician: '',
    veterinarian: 'success',
    nurse: 'warning'
  }
  return map[type] || ''
}

const getLevelLabel = (level: string): string => {
  const map: Record<string, string> = {
    junior: '初级',
    intermediate: '中级',
    senior: '高级',
    expert: '专家'
  }
  return map[level] || level
}

const getLevelTagType = (level: string): string => {
  const map: Record<string, string> = {
    junior: '',
    intermediate: 'success',
    senior: 'warning',
    expert: 'danger'
  }
  return map[level] || ''
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    active: '在职',
    on_leave: '休假',
    resigned: '离职'
  }
  return map[status] || status
}

const getStatusTagType = (status: string): string => {
  const map: Record<string, string> = {
    active: 'success',
    on_leave: 'warning',
    resigned: 'info'
  }
  return map[status] || ''
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.technicians-container {
  padding: 20px;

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

  .search-card {
    margin-bottom: 20px;

    .el-form {
      .el-form-item {
        margin-bottom: 0;
        margin-right: 20px;
      }
    }
  }

  .table-card {
    .table-header {
      margin-bottom: 20px;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .stats-detail {
    padding: 20px 0;
  }
}
</style>
