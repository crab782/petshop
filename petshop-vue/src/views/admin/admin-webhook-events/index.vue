﻿<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>Webhook 事件监控</span>
          <el-button type="primary" @click="handleRefresh">
            <el-icon><RefreshCw /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="事件类型">
          <el-input v-model="searchForm.eventType" placeholder="请输入事件类型" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待发送" value="pending" />
            <el-option label="已发送" value="sent" />
            <el-option label="发送失败" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="事件 ID" width="100" />
        <el-table-column prop="eventType" label="事件类型" min-width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attempts" label="重试次数" width="80" />
        <el-table-column prop="lastAttemptAt" label="最后尝试时间" width="180" />
        <el-table-column prop="nextRetryAt" label="下次重试时间" width="180" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">详情</el-button>
            <el-button link type="warning" @click="handleRetry(row)" v-if="row.status === 'failed'">重试</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="fetchData"
        @size-change="fetchData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, RefreshCw, RotateCcw } from 'lucide-vue-next'
import { getWebhookEvents, retryWebhookEvent, type WebhookEvent } from '@/api/open-api/webhook'

const router = useRouter()

const loading = ref(false)
const tableData = ref<WebhookEvent[]>([])

const searchForm = reactive({
  eventType: '',
  status: '',
  startTime: '',
  endTime: ''
})

const dateRange = ref<[Date, Date] | null>(null)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getWebhookEvents(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取事件列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.eventType = ''
  searchForm.status = ''
  searchForm.startTime = ''
  searchForm.endTime = ''
  dateRange.value = null
  pagination.page = 1
  fetchData()
}

const handleRefresh = () => {
  fetchData()
}

const handleDateChange = (value: [Date, Date] | null) => {
  if (value) {
    searchForm.startTime = value[0].toISOString()
    searchForm.endTime = value[1].toISOString()
  } else {
    searchForm.startTime = ''
    searchForm.endTime = ''
  }
}

const handleView = (row: WebhookEvent) => {
  router.push(`/admin/webhook-events/detail?id=${row.id}`)
}

const handleRetry = async (row: WebhookEvent) => {
  try {
    await retryWebhookEvent(row.id)
    ElMessage.success('重试请求已发送')
    fetchData()
  } catch (error) {
    ElMessage.error('重试失败')
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    sent: 'success',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待发送',
    sent: '已发送',
    failed: '发送失败'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>
