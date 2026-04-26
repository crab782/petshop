<template>
  <div class="staff-detail-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>员工详情</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="8">
          <div class="staff-avatar">
            <el-avatar :size="120" :src="staffInfo.avatar || ''">
              {{ staffInfo.name?.charAt(0) }}
            </el-avatar>
            <div class="staff-name">{{ staffInfo.name }}</div>
            <div class="staff-role">{{ staffInfo.roleName }}</div>
            <el-tag :type="staffInfo.status === 'enabled' ? 'success' : 'danger'" size="large">
              {{ staffInfo.status === 'enabled' ? '在职' : '离职' }}
            </el-tag>
          </div>
        </el-col>

        <el-col :span="16">
          <el-descriptions title="基本信息" :column="2" border>
            <el-descriptions-item label="员工编号">{{ staffInfo.employeeNo }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ staffInfo.name }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ staffInfo.phone }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ staffInfo.email }}</el-descriptions-item>
            <el-descriptions-item label="角色">{{ staffInfo.roleName }}</el-descriptions-item>
            <el-descriptions-item label="职位">{{ staffInfo.position || '-' }}</el-descriptions-item>
            <el-descriptions-item label="部门">{{ staffInfo.department || '-' }}</el-descriptions-item>
            <el-descriptions-item label="入职日期">{{ staffInfo.hireDate }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="staffInfo.status === 'enabled' ? 'success' : 'danger'">
                {{ staffInfo.status === 'enabled' ? '启用' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ staffInfo.createdAt }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>

      <el-divider />

      <el-descriptions title="详细信息" :column="2" border>
        <el-descriptions-item label="身份证号" :span="2">{{ staffInfo.idCard || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系地址" :span="2">{{ staffInfo.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人">{{ staffInfo.emergencyContact || '-' }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系电话">{{ staffInfo.emergencyPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="银行卡号" :span="2">{{ staffInfo.bankCard || '-' }}</el-descriptions-item>
        <el-descriptions-item label="开户行">{{ staffInfo.bankName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ staffInfo.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <div class="stats-section">
        <h3>工作统计</h3>
        <el-row :gutter="20" class="stats-cards">
          <el-col :span="6">
            <el-card shadow="hover">
              <div class="stat-card">
                <div class="stat-icon" style="background-color: #409EFF">
                  <el-icon><Service /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.totalServices }}</div>
                  <div class="stat-label">服务次数</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <div class="stat-card">
                <div class="stat-icon" style="background-color: #67C23A">
                  <el-icon><Goods /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">¥{{ stats.totalRevenue }}</div>
                  <div class="stat-label">总收入</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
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
          <el-col :span="6">
            <el-card shadow="hover">
              <div class="stat-card">
                <div class="stat-icon" style="background-color: #F56C6C">
                  <el-icon><DocumentChecked /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.completedOrders }}</div>
                  <div class="stat-label">完成订单</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div class="action-buttons">
        <el-button type="primary" @click="handleEdit">编辑员工</el-button>
        <el-button type="warning" @click="handleResetPassword">重置密码</el-button>
        <el-button type="danger" @click="handleDelete">删除员工</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Service, Goods, Star, DocumentChecked } from '@element-plus/icons-vue'
import { getStaffDetail, deleteStaff, resetStaffPassword, getStaffStats } from '@/api/merchantStaff'
import type { StaffDetail } from '@/api/merchantStaff'

const router = useRouter()
const route = useRoute()

const staffInfo = ref<StaffDetail>({} as StaffDetail)
const stats = reactive({
  totalServices: 0,
  totalRevenue: 0,
  avgRating: 0,
  totalOrders: 0,
  completedOrders: 0
})

const fetchStaffDetail = async (id: number) => {
  try {
    const res = await getStaffDetail(id)
    staffInfo.value = res.data
  } catch (error) {
    ElMessage.error('获取员工详情失败')
  }
}

const fetchStaffStats = async (id: number) => {
  try {
    const res = await getStaffStats(id)
    stats.totalServices = res.data.totalServices || 0
    stats.totalRevenue = res.data.totalRevenue || 0
    stats.avgRating = res.data.avgRating || 0
    stats.totalOrders = res.data.totalOrders || 0
    stats.completedOrders = res.data.completedOrders || 0
  } catch (error) {
    ElMessage.error('获取员工统计失败')
  }
}

const handleBack = () => {
  router.push('/merchant/staff')
}

const handleEdit = () => {
  router.push(`/merchant/staff/edit?id=${staffInfo.value.id}`)
}

const handleResetPassword = async () => {
  try {
    await ElMessageBox.confirm('确定要重置该员工的密码吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await resetStaffPassword(staffInfo.value.id, { newPassword: '123456' })
    ElMessage.success('密码已重置为 123456')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('重置密码失败')
    }
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除该员工吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteStaff(staffInfo.value.id)
    ElMessage.success('删除成功')
    handleBack()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  const staffId = route.query.id as string
  if (staffId) {
    fetchStaffDetail(Number(staffId))
    fetchStaffStats(Number(staffId))
  } else {
    ElMessage.error('员工 ID 不能为空')
    handleBack()
  }
})
</script>

<style scoped lang="scss">
.staff-detail-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .staff-avatar {
    text-align: center;
    padding: 20px;

    .staff-name {
      font-size: 20px;
      font-weight: bold;
      margin: 15px 0 10px;
      color: #303133;
    }

    .staff-role {
      font-size: 14px;
      color: #909399;
      margin-bottom: 15px;
    }
  }

  .stats-section {
    margin: 20px 0;

    h3 {
      margin-bottom: 20px;
      color: #303133;
    }

    .stats-cards {
      .stat-card {
        display: flex;
        align-items: center;
        gap: 15px;

        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 24px;
        }

        .stat-info {
          flex: 1;

          .stat-value {
            font-size: 20px;
            font-weight: bold;
            color: #303133;
            margin-bottom: 5px;
          }

          .stat-label {
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }
  }

  .action-buttons {
    margin-top: 30px;
    text-align: center;
  }
}
</style>
