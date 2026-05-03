<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Calendar, Clock, User } from '@element-plus/icons-vue'

interface Appointment {
  id: number
  appointmentNo: string
  userName: string
  petName: string
  serviceName: string
  appointmentTime: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  totalPrice: number
  notes?: string
}

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const searchForm = ref({
  keyword: '',
  status: '',
  dateRange: []
})

const appointments = ref<Appointment[]>([
  {
    id: 1,
    appointmentNo: 'APT202401001',
    userName: '张三',
    petName: '小白',
    serviceName: '宠物洗澡',
    appointmentTime: '2024-01-15 10:00',
    status: 'pending',
    totalPrice: 198,
    notes: '第一次来'
  },
  {
    id: 2,
    appointmentNo: 'APT202401002',
    userName: '李四',
    petName: '小黑',
    serviceName: '宠物美容',
    appointmentTime: '2024-01-15 14:00',
    status: 'confirmed',
    totalPrice: 398
  }
])

const statusMap: Record<string, { label: string, type: string }> = {
  pending: { label: '待处理', type: 'warning' },
  confirmed: { label: '已确认', type: 'primary' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'info' }
}

const handleSearch = () => {
  console.log('搜索:', searchForm.value)
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: '',
    dateRange: []
  }
}

const handleViewDetail = (row: Appointment) => {
  console.log('查看详情:', row)
}

const handleConfirm = (row: Appointment) => {
  console.log('确认预约:', row)
}

const handleCancel = (row: Appointment) => {
  console.log('取消预约:', row)
}

onMounted(() => {
  // 加载预约列表数据
})
</script>

<template>
  <div class="pms-appointments-list">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">预约列表</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="预约编号/用户名称/宠物名称"
            clearable
            style="width: 240px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待处理" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 预约表格 -->
      <el-table
        :data="appointments"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="appointmentNo" label="预约编号" width="150" />
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div class="user-info">
              <el-icon><User /></el-icon>
              <span>{{ row.userName }}</span>
            </div>
            <div class="pet-info text-gray-500 text-xs">
              <el-icon><User /></el-icon>
              <span>{{ row.petName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务项目" width="150" />
        <el-table-column label="预约时间" width="160">
          <template #default="{ row }">
            <div class="flex items-center gap-1">
              <el-icon><Calendar /></el-icon>
              <span>{{ row.appointmentTime }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="totalPrice" label="金额" width="100">
          <template #default="{ row }">
            <span class="text-primary font-semibold">¥{{ row.totalPrice.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" min-width="150" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="success"
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="['pending', 'confirmed'].includes(row.status)"
              link
              type="danger"
              @click="handleCancel(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container mt-4 flex justify-end">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="100"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.pms-appointments-list {
  padding: 0;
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

.search-form {
  margin-bottom: 16px;
}

.user-info,
.pet-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination-container {
  margin-top: 16px;
}
</style>
