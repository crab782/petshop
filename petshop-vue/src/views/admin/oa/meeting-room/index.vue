<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Plus, Edit, Delete, View } from '@element-plus/icons-vue'

interface MeetingRoom {
  id: number
  name: string
  location: string
  capacity: number
  facilities: string[]
  status: 'available' | 'occupied' | 'maintenance'
  description: string
}

const loading = ref(false)
const searchForm = ref({
  name: '',
  status: ''
})

const tableData = ref<MeetingRoom[]>([])

const statusMap: Record<string, any> = {
  available: { type: 'success', text: '可用' },
  occupied: { type: 'warning', text: '使用中' },
  maintenance: { type: 'danger', text: '维护中' }
}

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        name: '第一会议室',
        location: 'A 栋 3 楼',
        capacity: 20,
        facilities: ['投影仪', '音响', '视频会议'],
        status: 'available',
        description: '大型会议室，适合部门会议'
      },
      {
        id: 2,
        name: '第二会议室',
        location: 'A 栋 3 楼',
        capacity: 10,
        facilities: ['投影仪', '白板'],
        status: 'occupied',
        description: '中型会议室，适合小组讨论'
      },
      {
        id: 3,
        name: '第三会议室',
        location: 'B 栋 2 楼',
        capacity: 6,
        facilities: ['电视', '白板'],
        status: 'available',
        description: '小型会议室，适合面试或私密会谈'
      }
    ]
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    status: ''
  }
  loadTableData()
}

const handleAdd = () => {
  console.log('添加会议室')
}

const handleView = (row: MeetingRoom) => {
  console.log('查看:', row)
}

const handleEdit = (row: MeetingRoom) => {
  console.log('编辑:', row)
}

const handleDelete = (row: MeetingRoom) => {
  console.log('删除:', row)
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="meeting-room-container">
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="会议室名称">
          <el-input v-model="searchForm.name" placeholder="请输入会议室名称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="可用" value="available" />
            <el-option label="使用中" value="occupied" />
            <el-option label="维护中" value="maintenance" />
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
          <span>会议室列表</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">添加会议室</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="会议室名称" min-width="150" />
        <el-table-column prop="location" label="位置" width="120" />
        <el-table-column prop="capacity" label="容纳人数" width="100" />
        <el-table-column label="设施" min-width="200">
          <template #default="{ row }">
            <el-tag
              v-for="facility in row.facilities"
              :key="facility"
              size="small"
              class="mr-1"
            >
              {{ facility }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text @click="handleView(row)">查看</el-button>
            <el-button type="primary" :icon="Edit" size="small" text @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" :icon="Delete" size="small" text @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-room-container {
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
</style>
