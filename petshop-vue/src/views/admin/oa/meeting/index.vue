<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Plus, Edit, Delete, View, Calendar } from '@element-plus/icons-vue'

interface Meeting {
  id: number
  title: string
  roomName: string
  organizer: string
  department: string
  startTime: string
  endTime: string
  participants: number
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
}

const loading = ref(false)
const searchForm = ref({
  title: '',
  roomName: '',
  organizer: '',
  status: ''
})

const tableData = ref<Meeting[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const statusMap: Record<string, any> = {
  scheduled: { type: 'primary', text: '已安排' },
  ongoing: { type: 'success', text: '进行中' },
  completed: { type: 'info', text: '已结束' },
  cancelled: { type: 'danger', text: '已取消' }
}

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        title: '2024 年第一季度经营分析会',
        roomName: '第一会议室',
        organizer: '张三',
        department: '总经办',
        startTime: '2024-03-28 09:00',
        endTime: '2024-03-28 11:00',
        participants: 15,
        status: 'scheduled'
      },
      {
        id: 2,
        title: '技术部项目评审会',
        roomName: '第二会议室',
        organizer: '李四',
        department: '技术部',
        startTime: '2024-03-27 14:00',
        endTime: '2024-03-27 16:00',
        participants: 8,
        status: 'ongoing'
      },
      {
        id: 3,
        title: '市场部周例会',
        roomName: '第三会议室',
        organizer: '王五',
        department: '市场部',
        startTime: '2024-03-26 10:00',
        endTime: '2024-03-26 11:30',
        participants: 12,
        status: 'completed'
      }
    ]
    pagination.value.total = tableData.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    title: '',
    roomName: '',
    organizer: '',
    status: ''
  }
  loadTableData()
}

const handleAdd = () => {
  console.log('创建会议')
}

const handleView = (row: Meeting) => {
  console.log('查看:', row)
}

const handleEdit = (row: Meeting) => {
  console.log('编辑:', row)
}

const handleDelete = (row: Meeting) => {
  console.log('删除:', row)
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="meeting-container">
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="会议标题">
          <el-input v-model="searchForm.title" placeholder="请输入标题" clearable />
        </el-form-item>
        <el-form-item label="会议室">
          <el-input v-model="searchForm.roomName" placeholder="请输入会议室" clearable />
        </el-form-item>
        <el-form-item label="组织者">
          <el-input v-model="searchForm.organizer" placeholder="请输入组织者" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="已安排" value="scheduled" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已结束" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Search" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>会议列表</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">创建会议</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="会议标题" min-width="250" />
        <el-table-column prop="roomName" label="会议室" width="120" />
        <el-table-column prop="organizer" label="组织者" width="100" />
        <el-table-column prop="department" label="部门" width="100" />
        <el-table-column label="会议时间" width="320">
          <template #default="{ row }">
            <el-icon><Calendar /></el-icon>
            {{ row.startTime }} - {{ row.endTime }}
          </template>
        </el-table-column>
        <el-table-column prop="participants" label="参会人数" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text @click="handleView(row)">查看</el-button>
            <el-button type="primary" :icon="Edit" size="small" text @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" :icon="Delete" size="small" text @click="handleDelete(row)">删除</el-button>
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
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-container {
  padding: 20px;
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

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
