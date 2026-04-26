<template>
  <div class="payment-security-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.abnormalPayments }}</div>
              <div class="stat-label">支付异常</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><DocumentCopy /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.fraudSuspicion }}</div>
              <div class="stat-label">盗刷嫌疑</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Shield /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.safeRate }}%</div>
              <div class="stat-label">安全支付率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><CircleCheckFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.interceptionRate }}%</div>
              <div class="stat-label">风险拦截率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 支付安全趋势图 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span class="card-title">支付安全趋势</span>
              <el-radio-group v-model="trendPeriod" size="small" @change="loadTrendData">
                <el-radio-button label="day">今日</el-radio-button>
                <el-radio-button label="week">近 7 天</el-radio-button>
                <el-radio-button label="month">近 30 天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">支付渠道风险分布</span>
          </template>
          <div ref="channelChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 支付异常列表 -->
    <el-card class="abnormal-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">支付异常监控</span>
          <div class="card-actions">
            <el-select v-model="filter.abnormalType" placeholder="异常类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="盗刷嫌疑" value="fraud" />
              <el-option label="异常金额" value="abnormal_amount" />
              <el-option label="频繁退款" value="frequent_refund" />
              <el-option label="异地支付" value="different_location" />
            </el-select>
            <el-select v-model="filter.channel" placeholder="支付渠道" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="微信支付" value="wechat" />
              <el-option label="支付宝" value="alipay" />
              <el-option label="银行卡" value="bank" />
            </el-select>
            <el-select v-model="filter.riskLevel" placeholder="风险等级" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="低" value="low" />
              <el-option label="中" value="medium" />
              <el-option label="高" value="high" />
            </el-select>
            <el-button type="primary" @click="loadAbnormalPayments">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="danger" @click="batchProtect">
              <el-icon><Lock /></el-icon>
              批量保护
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="abnormalPayments"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="payment-detail">
              <h4>盗刷风险检测</h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="订单号">{{ row.orderId }}</el-descriptions-item>
                <el-descriptions-item label="用户 ID">{{ row.userId }}</el-descriptions-item>
                <el-descriptions-item label="支付金额">¥{{ row.amount }}</el-descriptions-item>
                <el-descriptions-item label="支付渠道">{{ row.channel }}</el-descriptions-item>
                <el-descriptions-item label="设备指纹">{{ row.deviceFingerprint }}</el-descriptions-item>
                <el-descriptions-item label="IP 地址">{{ row.ip }}</el-descriptions-item>
                <el-descriptions-item label="IP 归属地">{{ row.ipLocation }}</el-descriptions-item>
                <el-descriptions-item label="常用登录地">{{ row.usualLocation }}</el-descriptions-item>
                <el-descriptions-item label="设备变更" :span="2">
                  <el-tag :type="row.deviceChanged ? 'danger' : 'success'">
                    {{ row.deviceChanged ? '是' : '否' }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="IP 变更" :span="2">
                  <el-tag :type="row.ipChanged ? 'danger' : 'success'">
                    {{ row.ipChanged ? '是' : '否' }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>
              
              <h4 style="margin-top: 20px;">用户支付保护</h4>
              <el-alert
                v-for="(measure, index) in row.protectionMeasures"
                :key="index"
                :title="measure"
                type="info"
                show-icon
                :closable="false"
                style="margin-top: 10px;"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="orderId" label="订单号" width="160" />
        <el-table-column prop="userId" label="用户" width="120" />
        <el-table-column prop="abnormalType" label="异常类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getAbnormalTypeTag(row.abnormalType)">
              {{ getAbnormalTypeText(row.abnormalType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="{ row }">
            <span class="amount-text'">¥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="channel" label="支付渠道" width="100">
          <template #default="{ row }">
            <el-tag :type="getChannelTag(row.channel)">
              {{ getChannelText(row.channel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskLevel" label="风险等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelTag(row.riskLevel)">
              {{ getRiskLevelText(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP 地址" width="140" />
        <el-table-column prop="location" label="支付地点" width="120" />
        <el-table-column prop="time" label="支付时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button type="warning" link size="small" @click="freezeAccount(row)">
              冻结账号
            </el-button>
            <el-button type="success" link size="small" @click="protectUser(row)">
              用户保护
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadAbnormalPayments"
          @current-change="loadAbnormalPayments"
        />
      </div>
    </el-card>

    <!-- 支付渠道风险监控 -->
    <el-card class="channel-card" shadow="always">
      <template #header>
        <span class="card-title">支付渠道风险监控</span>
      </template>

      <el-table :data="channelRisks" border stripe>
        <el-table-column prop="channel" label="支付渠道" width="150">
          <template #default="{ row }">
            <el-tag :type="getChannelTag(row.channel)">
              {{ getChannelText(row.channel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalTransactions" label="总交易笔数" width="120" />
        <el-table-column prop="abnormalCount" label="异常笔数" width="100" />
        <el-table-column prop="abnormalRate" label="异常率" width="100">
          <template #default="{ row }">
            <el-tag :type="getAbnormalRateTag(row.abnormalRate)">
              {{ row.abnormalRate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskScore" label="风险评分" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskScoreTag(row.riskScore)">
              {{ row.riskScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'normal' ? 'success' : 'warning'">
              {{ row.status === 'normal' ? '正常' : '监控中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewChannelDetail(row)">
              详情
            </el-button>
            <el-button type="warning" link size="small" @click="adjustRiskControl(row)">
              调整风控
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import {
  WarningFilled,
  DocumentCopy,
  Shield,
  CircleCheckFilled,
  Search,
  Lock
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'

// 统计信息
const stats = ref({
  abnormalPayments: 38,
  fraudSuspicion: 12,
  safeRate: 99.2,
  interceptionRate: 95.8
})

// 趋势周期
const trendPeriod = ref('week')

// 图表引用
const trendChartRef = ref<HTMLElement | null>(null)
const channelChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let channelChart: echarts.ECharts | null = null

// 筛选条件
const filter = reactive({
  abnormalType: '',
  channel: '',
  riskLevel: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 数据
const abnormalPayments = ref([])
const channelRisks = ref([])
const loading = ref(false)

// 获取异常类型标签颜色
const getAbnormalTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    fraud: 'danger',
    abnormal_amount: 'warning',
    frequent_refund: 'warning',
    different_location: 'danger'
  }
  return typeMap[type] || 'info'
}

// 获取异常类型文本
const getAbnormalTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    fraud: '盗刷嫌疑',
    abnormal_amount: '异常金额',
    frequent_refund: '频繁退款',
    different_location: '异地支付'
  }
  return typeMap[type] || type
}

// 获取渠道标签颜色
const getChannelTag = (channel: string) => {
  const channelMap: Record<string, string> = {
    wechat: 'success',
    alipay: 'primary',
    bank: 'warning'
  }
  return channelMap[channel] || 'info'
}

// 获取渠道文本
const getChannelText = (channel: string) => {
  const channelMap: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡'
  }
  return channelMap[channel] || channel
}

// 获取风险等级标签颜色
const getRiskLevelTag = (level: string) => {
  const levelMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger'
  }
  return levelMap[level] || 'info'
}

// 获取风险等级文本
const getRiskLevelText = (level: string) => {
  const levelMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高'
  }
  return levelMap[level] || level
}

// 获取异常率标签颜色
const getAbnormalRateTag = (rate: number) => {
  if (rate < 1) return 'success'
  if (rate < 3) return 'warning'
  return 'danger'
}

// 获取风险评分标签颜色
const getRiskScoreTag = (score: number) => {
  if (score < 40) return 'success'
  if (score < 70) return 'warning'
  return 'danger'
}

// 初始化趋势图表
const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['正常支付', '异常支付', '风险拦截']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '正常支付',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '异常支付',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '风险拦截',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }
  
  trendChart.setOption(option)
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
  })
}

// 初始化渠道图表
const initChannelChart = () => {
  if (!channelChartRef.value) return
  
  channelChart = echarts.init(channelChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '支付渠道',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 450, name: '微信支付', itemStyle: { color: '#67C23A' } },
          { value: 380, name: '支付宝', itemStyle: { color: '#409EFF' } },
          { value: 120, name: '银行卡', itemStyle: { color: '#E6A23C' } }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  channelChart.setOption(option)
  
  window.addEventListener('resize', () => {
    channelChart?.resize()
  })
}

// 加载趋势数据
const loadTrendData = async () => {
  try {
    // TODO: 调用 API
    const mockData = {
      day: {
        categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
        normal: [50, 30, 180, 320, 280, 220],
        abnormal: [2, 1, 8, 15, 12, 10],
        intercepted: [1, 0, 3, 6, 5, 4]
      },
      week: {
        categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        normal: [1800, 1950, 1880, 2100, 1950, 1600, 1750],
        abnormal: [65, 72, 58, 85, 75, 48, 55],
        intercepted: [28, 32, 25, 38, 33, 20, 24]
      },
      month: {
        categories: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
        normal: Array.from({ length: 30 }, () => Math.floor(Math.random() * 1000) + 1500),
        abnormal: Array.from({ length: 30 }, () => Math.floor(Math.random() * 50) + 30),
        intercepted: Array.from({ length: 30 }, () => Math.floor(Math.random() * 20) + 15)
      }
    }
    
    const data = mockData[trendPeriod.value as keyof typeof mockData]
    
    trendChart?.setOption({
      xAxis: { data: data.categories },
      series: [
        { data: data.normal },
        { data: data.abnormal },
        { data: data.intercepted }
      ]
    })
  } catch (error) {
    ElMessage.error('加载趋势数据失败')
  }
}

// 加载支付异常
const loadAbnormalPayments = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    abnormalPayments.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      orderId: `PAY${Date.now()}${i}`,
      userId: `user${Math.floor(Math.random() * 1000)}`,
      abnormalType: ['fraud', 'abnormal_amount', 'frequent_refund', 'different_location'][Math.floor(Math.random() * 4)],
      amount: (Math.random() * 10000).toFixed(2),
      channel: ['wechat', 'alipay', 'bank'][Math.floor(Math.random() * 3)],
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      location: ['北京', '上海', '广州', '深圳'][Math.floor(Math.random() * 4)],
      time: new Date().toLocaleString(),
      deviceFingerprint: `device_${Math.random().toString(36).substring(7)}`,
      ipLocation: '广东深圳',
      usualLocation: '北京',
      deviceChanged: Math.random() < 0.3,
      ipChanged: Math.random() < 0.3,
      protectionMeasures: [
        '已发送短信验证',
        '已限制交易金额',
        '已通知用户核实'
      ]
    }))
    pagination.total = 38
  } catch (error) {
    ElMessage.error('加载支付异常列表失败')
  } finally {
    loading.value = false
  }
}

// 加载渠道风险
const loadChannelRisks = async () => {
  channelRisks.value = [
    { channel: 'wechat', totalTransactions: 15680, abnormalCount: 45, abnormalRate: 0.29, riskScore: 25, status: 'normal' },
    { channel: 'alipay', totalTransactions: 12350, abnormalCount: 38, abnormalRate: 0.31, riskScore: 28, status: 'normal' },
    { channel: 'bank', totalTransactions: 5680, abnormalCount: 32, abnormalRate: 0.56, riskScore: 45, status: 'monitoring' }
  ]
}

// 查看详情
const viewDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>订单号：</strong>${row.orderId}</p>
      <p><strong>用户：</strong>${row.userId}</p>
      <p><strong>异常类型：</strong>${getAbnormalTypeText(row.abnormalType)}</p>
      <p><strong>支付金额：</strong>¥${row.amount}</p>
      <p><strong>支付渠道：</strong>${getChannelText(row.channel)}</p>
      <p><strong>风险等级：</strong>${getRiskLevelText(row.riskLevel)}</p>
      <p><strong>IP 地址：</strong>${row.ip}</p>
      <p><strong>支付地点：</strong>${row.location}</p>
      <p><strong>支付时间：</strong>${row.time}</p>
    </div>
  `, '支付异常详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 冻结账号
const freezeAccount = (row: any) => {
  ElMessageBox.confirm(`确定要冻结用户 "${row.userId}" 的账号吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('账号已冻结')
  }).catch(() => {})
}

// 用户保护
const protectUser = (row: any) => {
  ElMessageBox.confirm('启用用户支付保护？将发送验证短信并限制大额交易。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('已启用用户保护')
  }).catch(() => {})
}

// 批量保护
const batchProtect = () => {
  ElMessageBox.confirm('确定要对所有高风险支付启用用户保护吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('批量保护已启用')
  }).catch(() => {})
}

// 查看渠道详情
const viewChannelDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>支付渠道：</strong>${getChannelText(row.channel)}</p>
      <p><strong>总交易笔数：</strong>${row.totalTransactions}</p>
      <p><strong>异常笔数：</strong>${row.abnormalCount}</p>
      <p><strong>异常率：</strong>${row.abnormalRate}%</p>
      <p><strong>风险评分：</strong>${row.riskScore}</p>
      <p><strong>状态：</strong>${row.status === 'normal' ? '正常' : '监控中'}</p>
    </div>
  `, '渠道详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 调整风控
const adjustRiskControl = (row: any) => {
  ElMessageBox.prompt('请输入风控调整方案', '调整风控策略', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入调整方案'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('风控策略已调整')
  }).catch(() => {})
}

onMounted(() => {
  loadAbnormalPayments()
  loadChannelRisks()
  nextTick(() => {
    initTrendChart()
    initChannelChart()
    loadTrendData()
  })
})
</script>

<style scoped lang="scss">
.payment-security-container {
  padding: 20px;
  
  .stats-cards {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      
      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 15px;
        
        .el-icon {
          font-size: 30px;
          color: white;
        }
      }
      
      .stat-content {
        flex: 1;
        
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #303133;
        }
        
        .stat-label {
          font-size: 14px;
          color: #909399;
          margin-top: 5px;
        }
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart {
      height: 350px;
      width: 100%;
    }
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .card-title {
        font-size: 16px;
        font-weight: bold;
      }
    }
  }
  
  .abnormal-card,
  .channel-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .card-title {
        font-size: 16px;
        font-weight: bold;
      }
      
      .card-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
    }
    
    .payment-detail {
      padding: 20px;
      
      h4 {
        margin-bottom: 15px;
        color: #303133;
      }
    }
    
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .amount {
    font-weight: bold;
    color: #F56C6C;
  }
}
</style>
