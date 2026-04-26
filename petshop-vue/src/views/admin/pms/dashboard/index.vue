<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  DataBoard,
  Service,
  Calendar,
  Operation,
  QualityControl,
  TrendCharts,
  Star,
  Warning
} from '@element-plus/icons-vue'
import { getPmsDashboardData } from '@/api/pms/dashboard'

// 统计数据
const dashboardData = ref({
  serviceStats: {
    totalServices: 0,
    pendingAudits: 0,
    activeServices: 0
  },
  appointmentStats: {
    totalToday: 0,
    pendingConfirm: 0,
    exceptions: 0
  },
  projectStats: {
    totalProjects: 0,
    ongoingProjects: 0,
    completedThisMonth: 0
  },
  qualityStats: {
    avgRating: 0,
    totalReviews: 0,
    complaints: 0
  }
})

// 待处理事项
const todoItems = ref([
  { id: 1, title: '待审核服务', count: 5, type: 'service-audit', path: '/pms/service/audit' },
  { id: 2, title: '待处理异常', count: 3, type: 'appointment-exception', path: '/pms/appointment/exception' },
  { id: 3, title: '待处理违规', count: 2, type: 'violation', path: '/pms/service/violation' },
  { id: 4, title: '待处理建议', count: 8, type: 'suggestion', path: '/pms/service/suggestion' }
])

// 快捷操作
const quickActions = ref([
  { icon: Service, label: '服务审核', path: '/pms/service/audit', color: '#409EFF' },
  { icon: Calendar, label: '预约监控', path: '/pms/appointment/monitor', color: '#67C23A' },
  { icon: Operation, label: '项目管理', path: '/pms/project/list', color: '#E6A23C' },
  { icon: QualityControl, label: '质量评分', path: '/pms/quality/score', color: '#F56C6C' },
  { icon: TrendCharts, label: '效果统计', path: '/pms/project/statistics', color: '#909399' },
  { icon: Star, label: '评价汇总', path: '/pms/quality/review-summary', color: '#FF9900' }
])

// 加载数据
const loadDashboardData = async () => {
  try {
    const res = await getPmsDashboardData()
    if (res.code === 200 && res.data) {
      dashboardData.value = res.data
    }
  } catch (error) {
    console.error('加载 PMS 首页数据失败:', error)
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<template>
  <div class="pms-dashboard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>PMS 管理平台</h2>
      <p>平台管理系统 - 统一管控服务项目、预约、运营项目和服务质量</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <!-- 服务项目统计 -->
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card service-card">
          <div class="stat-icon">
            <el-icon :size="40"><Service /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">服务项目</div>
            <div class="stat-value">{{ dashboardData.serviceStats.totalServices }}</div>
            <div class="stat-detail">
              <span>待审核：{{ dashboardData.serviceStats.pendingAudits }}</span>
              <span>已上架：{{ dashboardData.serviceStats.activeServices }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 预约统计 -->
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card appointment-card">
          <div class="stat-icon">
            <el-icon :size="40"><Calendar /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">预约管理</div>
            <div class="stat-value">{{ dashboardData.appointmentStats.totalToday }}</div>
            <div class="stat-detail">
              <span>待确认：{{ dashboardData.appointmentStats.pendingConfirm }}</span>
              <span>异常：{{ dashboardData.appointmentStats.exceptions }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 运营项目统计 -->
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card project-card">
          <div class="stat-icon">
            <el-icon :size="40"><Operation /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">运营项目</div>
            <div class="stat-value">{{ dashboardData.projectStats.totalProjects }}</div>
            <div class="stat-detail">
              <span>进行中：{{ dashboardData.projectStats.ongoingProjects }}</span>
              <span>本月完成：{{ dashboardData.projectStats.completedThisMonth }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 服务质量统计 -->
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card quality-card">
          <div class="stat-icon">
            <el-icon :size="40"><QualityControl /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">服务质量</div>
            <div class="stat-value">{{ dashboardData.qualityStats.avgRating }}</div>
            <div class="stat-detail">
              <span>评价数：{{ dashboardData.qualityStats.totalReviews }}</span>
              <span>投诉：{{ dashboardData.qualityStats.complaints }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作和待处理事项 -->
    <el-row :gutter="20" class="content-row">
      <!-- 快捷操作 -->
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>快捷操作</span>
            </div>
          </template>
          <div class="quick-actions">
            <div
              v-for="action in quickActions"
              :key="action.path"
              class="quick-action-item"
              @click="$router.push(action.path)"
            >
              <el-icon :size="32" :color="action.color">
                <component :is="action.icon" />
              </el-icon>
              <span class="action-label">{{ action.label }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 待处理事项 -->
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><Warning /></el-icon>
              <span>待处理事项</span>
            </div>
          </template>
          <el-badge
            v-for="item in todoItems"
            :key="item.id"
            :value="item.count"
            class="todo-item"
            :type="item.count > 0 ? 'danger' : 'info'"
          >
            <div class="todo-content" @click="$router.push(item.path)">
              <span>{{ item.title }}</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </el-badge>
        </el-card>
      </el-col>
    </el-row>

    <!-- 模块导航 -->
    <el-row :gutter="20" class="module-row">
      <el-col :span="12">
        <el-card shadow="hover" class="module-card">
          <template #header>
            <div class="card-header">
              <el-icon><Service /></el-icon>
              <span>服务项目管控</span>
            </div>
          </template>
          <div class="module-links">
            <el-link
              v-for="link in [
                { label: '服务审核', path: '/pms/service/audit' },
                { label: '分类管理', path: '/pms/service/category' },
                { label: '服务标准', path: '/pms/service/standard' },
                { label: '定价指导', path: '/pms/service/price-guide' },
                { label: '质量监控', path: '/pms/service/quality-monitor' },
                { label: '违规处理', path: '/pms/service/violation' },
                { label: '优化建议', path: '/pms/service/suggestion' }
              ]"
              :key="link.path"
              :underline="false"
              @click="$router.push(link.path)"
            >
              {{ link.label }}
            </el-link>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="module-card">
          <template #header>
            <div class="card-header">
              <el-icon><Calendar /></el-icon>
              <span>预约全局管理</span>
            </div>
          </template>
          <div class="module-links">
            <el-link
              v-for="link in [
                { label: '预约概览', path: '/pms/appointment/overview' },
                { label: '预约监控', path: '/pms/appointment/monitor' },
                { label: '异常处理', path: '/pms/appointment/exception' },
                { label: '资源统筹', path: '/pms/appointment/resource' }
              ]"
              :key="link.path"
              :underline="false"
              @click="$router.push(link.path)"
            >
              {{ link.label }}
            </el-link>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="module-card">
          <template #header>
            <div class="card-header">
              <el-icon><Operation /></el-icon>
              <span>运营项目管理</span>
            </div>
          </template>
          <div class="module-links">
            <el-link
              v-for="link in [
                { label: '项目列表', path: '/pms/project/list' },
                { label: '项目创建', path: '/pms/project/edit' },
                { label: '项目监控', path: '/pms/project/monitor' },
                { label: '效果统计', path: '/pms/project/statistics' }
              ]"
              :key="link.path"
              :underline="false"
              @click="$router.push(link.path)"
            >
              {{ link.label }}
            </el-link>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="module-card">
          <template #header>
            <div class="card-header">
              <el-icon><QualityControl /></el-icon>
              <span>服务质量管控</span>
            </div>
          </template>
          <div class="module-links">
            <el-link
              v-for="link in [
                { label: '评价汇总', path: '/pms/quality/review-summary' },
                { label: '质量评分', path: '/pms/quality/score' },
                { label: '质量异常', path: '/pms/quality/exception' },
                { label: '标准优化', path: '/pms/quality/standard-optimize' },
                { label: '培训管理', path: '/pms/quality/training' }
              ]"
              :key="link.path"
              :underline="false"
              @click="$router.push(link.path)"
            >
              {{ link.label }}
            </el-link>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped lang="scss">
.pms-dashboard {
  padding: 20px;

  .page-header {
    margin-bottom: 20px;

    h2 {
      margin: 0 0 10px 0;
      font-size: 24px;
      color: #303133;
    }

    p {
      margin: 0;
      color: #909399;
      font-size: 14px;
    }
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      border-radius: 8px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
      }

      .stat-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        margin-right: 20px;
      }

      .stat-content {
        flex: 1;

        .stat-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 8px;
        }

        .stat-value {
          font-size: 32px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 8px;
        }

        .stat-detail {
          display: flex;
          gap: 15px;
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .service-card .stat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .appointment-card .stat-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .project-card .stat-icon {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .quality-card .stat-icon {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      color: white;
    }
  }

  .content-row {
    margin-bottom: 20px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: bold;
      font-size: 16px;
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;

      .quick-action-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20px;
        border-radius: 8px;
        background: #f5f7fa;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          background: #ecf5ff;
          transform: translateY(-3px);
        }

        .action-label {
          margin-top: 10px;
          font-size: 14px;
          color: #606266;
        }
      }
    }

    .todo-item {
      margin-bottom: 15px;
      cursor: pointer;

      .todo-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        border-radius: 4px;
        background: #f5f7fa;
        transition: all 0.3s;

        &:hover {
          background: #ecf5ff;
        }
      }
    }
  }

  .module-row {
    .module-card {
      .card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: bold;
        font-size: 16px;
      }

      .module-links {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        .el-link {
          padding: 5px 10px;
          background: #f5f7fa;
          border-radius: 4px;
          transition: all 0.3s;

          &:hover {
            background: #ecf5ff;
          }
        }
      }
    }
  }
}
</style>
