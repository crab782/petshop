<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Document, Calendar, MeetingRoom, Check, FolderOpened, Plus } from '@element-plus/icons-vue'

const router = useRouter()

// 统计数据
const stats = ref({
  pendingApprovals: 0,
  pendingTasks: 0,
  upcomingMeetings: 0,
  totalDocuments: 0
})

// 快捷操作
const quickActions = [
  {
    title: '创建审批',
    icon: Check,
    color: '#409EFF',
    path: '/merchant/oa/approvals'
  },
  {
    title: '创建任务',
    icon: Document,
    color: '#67C23A',
    path: '/merchant/oa/tasks'
  },
  {
    title: '安排会议',
    icon: MeetingRoom,
    color: '#E6A23C',
    path: '/merchant/oa/meetings'
  },
  {
    title: '上传资料',
    icon: FolderOpened,
    color: '#F56C6C',
    path: '/merchant/oa/materials'
  }
]

// 最近待办事项
const recentTasks = ref([
  { id: 1, title: '审批流程待处理', type: 'approval', count: 0, path: '/merchant/oa/approvals' },
  { id: 2, title: '待办任务', type: 'task', count: 0, path: '/merchant/oa/tasks' },
  { id: 3, title: '即将开始的会议', type: 'meeting', count: 0, path: '/merchant/oa/meetings' }
])

// 加载统计数据
const loadStats = async () => {
  // TODO: 调用 API 获取统计数据
  // 目前使用模拟数据
  stats.value = {
    pendingApprovals: 3,
    pendingTasks: 5,
    upcomingMeetings: 2,
    totalDocuments: 12
  }
  
  recentTasks.value[0].count = stats.value.pendingApprovals
  recentTasks.value[1].count = stats.value.pendingTasks
  recentTasks.value[2].count = stats.value.upcomingMeetings
}

onMounted(() => {
  loadStats()
})
</script>

<template>
  <div class="oa-home">
    <div class="oa-header">
      <h2>OA 办公系统</h2>
      <p class="subtitle">高效办公，从这里开始</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <el-icon :size="32"><Check /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingApprovals }}</div>
              <div class="stat-label">待审批</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A">
              <el-icon :size="32"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingTasks }}</div>
              <div class="stat-label">待办任务</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C">
              <el-icon :size="32"><MeetingRoom /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.upcomingMeetings }}</div>
              <div class="stat-label">即将会议</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon :size="32"><FolderOpened /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalDocuments }}</div>
              <div class="stat-label">文档总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card shadow="never" class="quick-actions-card">
      <template #header>
        <div class="card-header">
          <span>快捷操作</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col
          v-for="action in quickActions"
          :key="action.title"
          :xs="24"
          :sm="12"
          :md="6"
        >
          <div class="quick-action" @click="router.push(action.path)">
            <div class="action-icon" :style="{ background: action.color }">
              <el-icon :size="28"><component :is="action.icon" /></el-icon>
            </div>
            <div class="action-title">{{ action.title }}</div>
            <el-button type="primary" link>
              <el-icon><Plus /></el-icon>
            </el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 最近待办 -->
    <el-card shadow="never" class="recent-tasks-card">
      <template #header>
        <div class="card-header">
          <span>最近待办</span>
        </div>
      </template>
      <el-table :data="recentTasks" style="width: 100%" :show-header="false">
        <el-table-column prop="title" label="事项" />
        <el-table-column prop="count" label="数量" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.count > 0" type="danger" size="small">
              {{ row.count }}
            </el-tag>
            <el-tag v-else type="info" size="small">0</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="router.push(row.path)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.oa-home {
  max-width: 1200px;
  margin: 0 auto;
}

.oa-header {
  margin-bottom: 24px;
}

.oa-header h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.subtitle {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.stats-row {
  margin-bottom: 24px;
}

.stat-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.quick-actions-card,
.recent-tasks-card {
  margin-bottom: 24px;
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  font-size: 16px;
}

.quick-action {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e4e7ed;
}

.quick-action:hover {
  background-color: #f5f7fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.action-title {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

:deep(.el-table) {
  --el-table-tr-bg-color: transparent;
}

:deep(.el-table .cell) {
  padding: 12px 0;
}

:deep(.el-tag) {
  font-weight: 500;
}
</style>
