<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  Document,
  Calendar,
  Timer,
  FolderOpened,
  Checked,
  OfficeBuilding,
  TrendCharts
} from '@element-plus/icons-vue'

const router = useRouter()

const modules = ref([
  {
    title: '审批流程',
    description: '管理和配置各类审批流程',
    icon: Document,
    color: '#409EFF',
    path: '/admin/oa/approval-process',
    stats: { total: 12, active: 8 }
  },
  {
    title: '我的待办',
    description: '处理待我审批的事项',
    icon: Checked,
    color: '#67C23A',
    path: '/admin/oa/approval-todo',
    stats: { pending: 5, urgent: 2 }
  },
  {
    title: '已办审批',
    description: '查看我已处理的审批',
    icon: Checked,
    color: '#909399',
    path: '/admin/oa/approval-done',
    stats: { total: 156, thisMonth: 23 }
  },
  {
    title: '公文管理',
    description: '管理和发布公司公文',
    icon: Document,
    color: '#E6A23C',
    path: '/admin/oa/document',
    stats: { total: 89, pending: 3 }
  },
  {
    title: '会议室管理',
    description: '管理会议室资源',
    icon: OfficeBuilding,
    color: '#F56C6C',
    path: '/admin/oa/meeting-room',
    stats: { total: 6, available: 4 }
  },
  {
    title: '会议管理',
    description: '安排和管理会议',
    icon: Calendar,
    color: '#909399',
    path: '/admin/oa/meeting',
    stats: { today: 3, thisWeek: 12 }
  },
  {
    title: '任务管理',
    description: '分配和跟踪工作任务',
    icon: Timer,
    color: '#409EFF',
    path: '/admin/oa/task',
    stats: { total: 45, inProgress: 18 }
  },
  {
    title: '我的任务',
    description: '查看和处理我的任务',
    icon: Timer,
    color: '#67C23A',
    path: '/admin/oa/my-tasks',
    stats: { pending: 7, completed: 32 }
  },
  {
    title: '资料管理',
    description: '管理和共享文档资料',
    icon: FolderOpened,
    color: '#E6A23C',
    path: '/admin/oa/material',
    stats: { total: 234, categories: 8 }
  }
])

const handleModuleClick = (path: string) => {
  router.push(path)
}
</script>

<template>
  <div class="oa-home-container">
    <el-card class="welcome-card">
      <template #header>
        <div class="card-header">
          <div>
            <el-icon :size="24" color="#409EFF"><OfficeBuilding /></el-icon>
            <span class="title">OA 办公系统</span>
          </div>
          <el-tag type="primary">协同办公平台</el-tag>
        </div>
      </template>
      <div class="welcome-content">
        <p>欢迎使用 OA 办公系统，提供审批流程、公文管理、会议管理、任务管理等一站式办公服务。</p>
      </div>
    </el-card>

    <el-row :gutter="20" class="module-grid">
      <el-col
        v-for="module in modules"
        :key="module.path"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
      >
        <el-card
          class="module-card"
          shadow="hover"
          @click="handleModuleClick(module.path)"
        >
          <div class="module-content">
            <div class="module-icon" :style="{ backgroundColor: module.color }">
              <el-icon :size="32" color="white">
                <component :is="module.icon" />
              </el-icon>
            </div>
            <div class="module-info">
              <h3 class="module-title">{{ module.title }}</h3>
              <p class="module-description">{{ module.description }}</p>
              <div class="module-stats">
                <el-tag
                  v-for="(value, key) in module.stats"
                  :key="key"
                  size="small"
                  type="info"
                  class="stat-tag"
                >
                  {{ key }}: {{ value }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="quick-stats">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon :size="40" color="#409EFF"><Document /></el-icon>
            <div class="stat-info">
              <div class="stat-value">12</div>
              <div class="stat-label">待处理审批</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon :size="40" color="#67C23A"><Calendar /></el-icon>
            <div class="stat-info">
              <div class="stat-value">3</div>
              <div class="stat-label">今日会议</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon :size="40" color="#E6A23C"><Timer /></el-icon>
            <div class="stat-info">
              <div class="stat-value">7</div>
              <div class="stat-label">待办任务</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon :size="40" color="#F56C6C"><FolderOpened /></el-icon>
            <div class="stat-info">
              <div class="stat-value">234</div>
              <div class="stat-label">文档资料</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.oa-home-container {
  padding: 20px;
}

.welcome-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 20px;
  font-weight: bold;
  margin-left: 12px;
  vertical-align: middle;
}

.welcome-content {
  color: #666;
  line-height: 1.6;
}

.module-grid {
  margin-bottom: 20px;
}

.module-card {
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 20px;
}

.module-card:hover {
  transform: translateY(-4px);
}

.module-content {
  display: flex;
  gap: 16px;
}

.module-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.module-info {
  flex: 1;
}

.module-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #333;
}

.module-description {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: #666;
}

.module-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.stat-tag {
  font-size: 12px;
}

.quick-stats {
  margin-top: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}
</style>
