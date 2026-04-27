<template>
  <div class="audit-dashboard">
    <el-card shadow="hover" class="mb-4">
      <div class="flex justify-between items-center">
        <h2 class="text-xl font-bold">安全审计概览</h2>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadOverview"
          class="w-64"
        />
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb-6">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">操作日志总数</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">
                {{ overview.operationLog?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                成功率：{{ overview.operationLog?.successRate || 0 }}%
              </p>
            </div>
            <el-icon class="text-5xl text-blue-500">
              <Document />
            </el-icon>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">登录日志总数</p>
              <p class="text-3xl font-bold text-green-600 mt-2">
                {{ overview.loginLog?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                异常登录：{{ overview.loginLog?.abnormalCount || 0 }}
              </p>
            </div>
            <el-icon class="text-5xl text-green-500">
              <User />
            </el-icon>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">API 调用总数</p>
              <p class="text-3xl font-bold text-purple-600 mt-2">
                {{ overview.apiLog?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                平均耗时：{{ overview.apiLog?.avgExecutionTime || 0 }}ms
              </p>
            </div>
            <el-icon class="text-5xl text-purple-500">
              <Connection />
            </el-icon>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm">安全告警</p>
              <p class="text-3xl font-bold text-red-600 mt-2">
                {{ overview.securityAlert?.totalCount || 0 }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                待处理：{{ overview.securityAlert?.pendingCount || 0 }}
              </p>
            </div>
            <el-icon class="text-5xl text-red-500">
              <WarningFilled />
            </el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="mb-6">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="flex justify-between items-center">
              <span class="font-bold">操作日志趋势</span>
              <el-radio-group v-model="chartType" size="small" @change="loadCharts">
                <el-radio-button label="operation">操作</el-radio-button>
                <el-radio-button label="login">登录</el-radio-button>
                <el-radio-button label="api">API</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="h-80"></div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span class="font-bold">安全告警分布</span>
          </template>
          <div ref="alertChartRef" class="h-80"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近告警 -->
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="font-bold">最近安全告警</span>
          <el-button type="primary" size="small" @click="$router.push('/admin/audit/alert')">
            查看全部
          </el-button>
        </div>
      </template>
      <el-table :data="recentAlerts" style="width: 100%">
        <el-table-column prop="alertType" label="告警类型" width="120" />
        <el-table-column prop="alertLevel" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="getAlertLevelType(row.alertLevel)" size="small">
              {{ row.alertLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alertTitle" label="标题" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getAlertStatusType(row.status)" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="时间" width="180" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleAlert(row)">
              处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue';
import { Document, User, Connection, WarningFilled } from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import { getAuditOverview, getAuditStats, getSecurityAlertPage, handleSecurityAlert } from '@/api/audit';
import { ElMessage, ElMessageBox } from 'element-plus';

const dateRange = ref<[Date, Date] | null>(null);
const chartType = ref('operation');
const trendChartRef = ref<HTMLElement>();
const alertChartRef = ref<HTMLElement>();
let trendChart: ECharts | null = null;
let alertChart: ECharts | null = null;

const overview = reactive({
  operationLog: null as any,
  loginLog: null as any,
  apiLog: null as any,
  securityAlert: null as any,
});

const recentAlerts = ref<any[]>([]);

// 加载概览数据
const loadOverview = async () => {
  try {
    const res = await getAuditOverview();
    if (res.code === 200) {
      Object.assign(overview, res.data);
    }
  } catch (error) {
    console.error('加载概览数据失败:', error);
  }
};

// 加载图表
const loadCharts = async () => {
  try {
    const res = await getAuditStats(chartType.value);
    if (res.code === 200) {
      initTrendChart(res.data);
      initAlertChart(res.data);
    }
  } catch (error) {
    console.error('加载图表数据失败:', error);
  }
};

// 初始化趋势图表
const initTrendChart = (data: any) => {
  if (!trendChartRef.value) return;
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value);
  }

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: 'line',
        smooth: true,
        areaStyle: {},
      },
    ],
  };

  trendChart.setOption(option);
};

// 初始化告警分布图
const initAlertChart = (data: any) => {
  if (!alertChartRef.value) return;
  
  if (!alertChart) {
    alertChart = echarts.init(alertChartRef.value);
  }

  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '告警类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 10, name: '异地登录' },
          { value: 5, name: '频繁请求' },
          { value: 3, name: '异常操作' },
          { value: 2, name: '其他' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  alertChart.setOption(option);
};

// 加载最近告警
const loadRecentAlerts = async () => {
  try {
    const res = await getSecurityAlertPage({ pageNum: 1, pageSize: 10 });
    if (res.code === 200) {
      recentAlerts.value = res.data.records || [];
    }
  } catch (error) {
    console.error('加载最近告警失败:', error);
  }
};

// 处理告警
const handleAlert = async (row: any) => {
  try {
    await ElMessageBox.prompt('请输入处理结果', '处理安全告警', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    });
    
    await handleSecurityAlert(row.id, '已处理');
    ElMessage.success('处理成功');
    loadRecentAlerts();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('处理告警失败:', error);
    }
  }
};

// 获取告警级别类型
const getAlertLevelType = (level: string) => {
  const typeMap: Record<string, any> = {
    LOW: 'info',
    MEDIUM: 'warning',
    HIGH: 'danger',
    CRITICAL: 'danger',
  };
  return typeMap[level] || 'info';
};

// 获取告警状态类型
const getAlertStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    PENDING: 'warning',
    PROCESSING: 'primary',
    RESOLVED: 'success',
    IGNORED: 'info',
  };
  return typeMap[status] || 'info';
};

// 窗口大小变化时重新渲染图表
window.addEventListener('resize', () => {
  trendChart?.resize();
  alertChart?.resize();
});

onMounted(() => {
  loadOverview();
  loadCharts();
  loadRecentAlerts();
});
</script>

<style scoped>
.audit-dashboard {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.h-80 {
  height: 20rem;
}
</style>
