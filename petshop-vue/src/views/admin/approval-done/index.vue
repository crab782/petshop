<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getDoneList,
  getInstanceRecords,
  type ApprovalDone,
  type ApprovalRecord,
  type DoneQuery
} from '@/api/admin/oa'
import { Search, Refresh, View } from '@element-plus/icons-vue'

const loading = ref(false)
const doneList = ref<ApprovalDone[]>([])
const searchQuery = ref('')
const actionFilter = ref('')
const dateRange = ref<[string, string] | null>(null)
const selectedRow = ref<ApprovalDone | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const currentDone = ref<ApprovalDone | null>(null)
const approvalRecords = ref<ApprovalRecord[]>([])

const actionMap: Record<string, { label: string; type: string }> = {
  approve: { label: '已同意', type: 'success' },
  reject: { label: '已拒绝', type: 'danger' }
}

const filteredDones = computed(() => {
  let result = doneList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.processName.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query)
    )
  }

  if (actionFilter.value) {
    result = result.filter(item => item.action === actionFilter.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0]).getTime()
    const endDate = new Date(dateRange.value[1]).getTime() + 24 * 60 * 60 * 1000
    result = result.filter(item => {
      const itemTime = new Date(item.operatedAt).getTime()
      return itemTime >= startDate && itemTime <= endDate
    })
  }

  return result
})

const paginatedDones = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredDones.value.slice(start, end)
})

const loadDones = async () => {
  loading.value = true
  try {
    const params: DoneQuery = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (actionFilter.value) params.action = actionFilter.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }

    const response = await getDoneList(params)
    doneList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载已办审批失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadDones()
}

const handleReset = () => {
  searchQuery.value = ''
  actionFilter.value = ''
  dateRange.value = null
  pagination.value.current = 1
  loadDones()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadDones()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadDones()
}

const handleViewDetail = async (row: ApprovalDone) => {
  currentDone.value = row
  try {
    const records = await getInstanceRecords(row.instanceId)
    approvalRecords.value = records
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载审批记录失败')
  }
}

onMounted(() => {
  loadDones()
})
</script>

<template>
  <div class="approval-done">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>我的已办审批</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入流程名称或申请人"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="审批操作">
          <el-select
            v-model="actionFilter"
            placeholder="全部操作"
            clearable
            style="width: 120px"
          >
            <el-option label="全部操作" value="" />
            <el-option label="已同意" value="approve" />
            <el-option label="已拒绝" value="reject" />
          </el-select>
        </el-form-item>
        <el-form-item label="审批时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
            @change="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedDones"
        v-loading="loading"
        stripe
        style="width: 100%"
        highlight-current-row
      >
        <el-table-column prop="id" label="记录 ID" width="80" />
        <el-table-column prop="processName" label="流程名称" min-width="150" />
        <el-table-column prop="applicantName" label="申请人" width="120" />
        <el-table-column prop="action" label="审批操作" width="100">
          <template #default="{ row }">
            <el-tag :type="actionMap[row.action]?.type || 'info'" size="small">
              {{ actionMap[row.action]?.label || row.action }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="opinion" label="审批意见" min-width="200" show-overflow-tooltip />
        <el-table-column prop="operatedAt" label="审批时间" width="180" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(row)"
            >
              <el-icon><View /></el-icon> 详情
            </el-button>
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
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="审批详情"
      width="800px"
    >
      <el-descriptions v-if="currentDone" :column="2" border>
        <el-descriptions-item label="流程名称">{{ currentDone.processName }}</el-descriptions-item>
        <el-descriptions-item label="申请人">{{ currentDone.applicantName }}</el-descriptions-item>
        <el-descriptions-item label="审批操作">
          <el-tag :type="actionMap[currentDone.action]?.type || 'info'" size="small">
            {{ actionMap[currentDone.action]?.label || currentDone.action }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审批时间">{{ currentDone.operatedAt }}</el-descriptions-item>
        <el-descriptions-item label="审批意见" :span="2">{{ currentDone.opinion || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>完整审批记录</el-divider>
      <el-timeline v-if="approvalRecords.length > 0">
        <el-timeline-item
          v-for="(record, index) in approvalRecords"
          :key="record.id"
          :timestamp="record.operatedAt"
          placement="top"
          :type="record.action === 'approve' ? 'success' : record.action === 'reject' ? 'danger' : 'info'"
        >
          <el-card>
            <p><strong>{{ record.nodeName }}</strong> - {{ record.operatorName }}</p>
            <p>{{ record.action === 'approve' ? '同意' : record.action === 'reject' ? '拒绝' : '转交' }}</p>
            <p v-if="record.opinion">意见：{{ record.opinion }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无审批记录" />
    </el-dialog>
  </div>
</template>

<style scoped>
.approval-done {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
