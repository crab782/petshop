<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { 
  ElCard, 
  ElButton, 
  ElRate, 
  ElRow, 
  ElCol, 
  ElTable, 
  ElTableColumn, 
  ElMessage, 
  ElEmpty,
  ElTag,
  ElProgress
} from 'element-plus'
import { 
  Download, 
  Star, 
  Smile, 
  TrendCharts, 
  Calendar,
  Ranking
} from '@element-plus/icons-vue'
import { getSatisfactionAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'

const exportLoading = ref(false)

const { 
  data: satisfactionData, 
  loading, 
  error, 
  execute: fetchSatisfaction 
} = useAsync(getSatisfactionAnalysis)

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
      endDate: dayjs().format('YYYY-MM-DD'),
      exportType: 'satisfaction',
      includeServiceBreakdown: true,
      includeTechnicianBreakdown: true,
      includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `满意度分析_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

const ratingDistributionData = computed(() => {
  if (!satisfactionData.value?.ratingDistribution) return []
  const dist = satisfactionData.value.ratingDistribution
  return [5, 4, 3, 2, 1].map(star => ({
    star,
    count: dist[star] || 0,
    percentage: satisfactionData.value!.totalReviews > 0 
      ? ((dist[star] || 0) / satisfactionData.value!.totalReviews * 100).toFixed(1)
      : 0
  }))
})

const ratingDistributionChartOption = computed<EChartsOption>(() => {
  if (!satisfactionData.value?.ratingDistribution) {
    return {}
  }

  const data = ratingDistributionData.value
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(item => `${item.star}星`),
      axisLabel: {
        interval: 0
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '评价数',
        type: 'bar',
        barWidth: '50%',
        data: data.map(item => item.count),
        itemStyle: {
          color: (params: any) => {
            const colors = ['#f56c6c', '#e6a23c', '#e6a23c', '#67c23a', '#67c23a']
            return colors[params.dataIndex]
          },
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
})

const serviceSatisfactionChartOption = computed<EChartsOption>(() => {
  if (!satisfactionData.value?.serviceRatings?.length) {
    return {}
  }

  const data = satisfactionData.value.serviceRatings.slice(0, 10)
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      max: 5,
      axisLabel: {
        formatter: '{value}分'
      }
    },
    yAxis: {
      type: 'category',
      data: data.map(item => item.serviceName).reverse(),
      axisLabel: {
        interval: 0
      }
    },
    series: [
      {
        name: '满意度',
        type: 'bar',
        barWidth: '60%',
        data: data.map(item => item.averageRating).reverse(),
        itemStyle: {
          color: new (window as any).echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ]),
          borderRadius: [0, 4, 4, 0]
        }
      }
    ]
  }
})

onMounted(() => {
  fetchSatisfaction()
})
</script>

<template>
  <div class="satisfaction-analysis">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <div class="title-wrapper">
            <el-icon class="title-icon"><Smile /></el-icon>
            <span class="page-title">满意度分析</span>
          </div>
          <el-button 
            type="success" 
            :icon="Download" 
            :loading="exportLoading"
            @click="handleExport"
          >
            导出 Excel
          </el-button>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-cards" v-loading="loading">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">平均评分</div>
            <div class="rating-display">
              <el-rate
                v-model="satisfactionData?.averageRating || 0"
                :size="32"
                disabled
                show-score
                text-color="#303133"
              />
            </div>
            <div class="stat-sub">
              <span>总评价数 {{ satisfactionData?.totalReviews || 0 }} 条</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">好评率</div>
            <div class="rate-display">
              <el-progress
                type="dashboard"
                :percentage="((satisfactionData?.ratingDistribution?.[5] || 0) / (satisfactionData?.totalReviews || 1) * 100).toFixed(0)"
                :stroke-width="12"
                :color="'#67c23a'"
              />
            </div>
            <div class="stat-sub">
              <span>5 星评价 {{ satisfactionData?.ratingDistribution?.[5] || 0 }} 条</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">评分分布</div>
            <div class="distribution-display">
              <div v-for="item in ratingDistributionData" :key="item.star" class="dist-item">
                <span class="dist-star">{{ item.star }}星</span>
                <el-progress
                  :percentage="Number(item.percentage)"
                  :stroke-width="8"
                  :show-text="false"
                  :color="item.star >= 4 ? '#67c23a' : item.star >= 3 ? '#e6a23c' : '#f56c6c'"
                />
                <span class="dist-count">{{ item.count }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              <span>评分分布</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart
              v-if="satisfactionData?.ratingDistribution"
              :option="ratingDistributionChartOption"
              autoresize
              :style="{ height: '300px' }"
            />
            <el-empty v-else description="暂无评分数据" />
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Ranking /></el-icon>
              <span>服务项目满意度排行</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart
              v-if="satisfactionData?.serviceRatings?.length"
              :option="serviceSatisfactionChartOption"
              autoresize
              :style="{ height: '300px' }"
            />
            <el-empty v-else description="暂无服务评分数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="table-row">
      <el-col :span="12">
        <el-card shadow="hover" class="table-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Star /></el-icon>
              <span>服务项目满意度</span>
            </div>
          </template>
          <el-table
            :data="satisfactionData?.serviceRatings"
            v-loading="loading"
            style="width: 100%"
          >
            <el-table-column type="index" label="排名" width="80">
              <template #default="{ $index }">
                <el-tag :type="$index < 3 ? 'danger' : 'info'" size="small">
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="serviceName" label="服务名称" min-width="150" />
            <el-table-column label="评分" width="150">
              <template #default="{ row }">
                <el-rate v-model="row.averageRating" disabled size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="reviewCount" label="评价数" width="100" />
          </el-table>
          <el-empty v-if="!satisfactionData?.serviceRatings?.length" description="暂无数据" />
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="table-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Star /></el-icon>
              <span>技师满意度</span>
            </div>
          </template>
          <el-table
            :data="satisfactionData?.technicianRatings"
            v-loading="loading"
            style="width: 100%"
          >
            <el-table-column type="index" label="排名" width="80">
              <template #default="{ $index }">
                <el-tag :type="$index < 3 ? 'danger' : 'info'" size="small">
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="technicianName" label="技师" min-width="120" />
            <el-table-column label="评分" width="150">
              <template #default="{ row }">
                <el-rate v-model="row.averageRating" disabled size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="reviewCount" label="评价数" width="100" />
          </el-table>
          <el-empty v-if="!satisfactionData?.technicianRatings?.length" description="暂无数据" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="update-card">
      <div class="update-info">
        <el-icon class="update-icon"><Calendar /></el-icon>
        <span class="update-text">
          数据更新时间：{{ dayjs().format('YYYY-MM-DD HH:mm:ss') }}
        </span>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.satisfaction-analysis {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-icon {
  color: #67c23a;
  font-size: 24px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.stats-cards {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  padding: 20px;
}

.stat-content {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 16px;
}

.rating-display {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
}

.rate-display {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
}

.distribution-display {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dist-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dist-star {
  width: 30px;
  font-size: 12px;
  color: #606266;
}

.dist-count {
  width: 40px;
  text-align: right;
  font-size: 12px;
  color: #909399;
}

.stat-sub {
  font-size: 12px;
  color: #606266;
}

.content-row,
.table-row {
  margin-bottom: 16px;
}

.chart-card,
.table-card {
  border-radius: 12px;
  height: 100%;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.update-card {
  border-radius: 12px;
}

.update-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #606266;
}

.update-icon {
  color: #67c23a;
}
</style>
