<template>
  <div class="attack-detection-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalAttacks }}</div>
              <div class="stat-label">攻击事件总数</div>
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
              <div class="stat-value">{{ stats.intercepted }}</div>
              <div class="stat-label">已拦截</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.pending }}</div>
              <div class="stat-label">待处理</div>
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
              <div class="stat-value">{{ stats.interceptionRate }}%</div>
              <div class="stat-label">拦截成功率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 攻击趋势和攻击来源地图 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span class="card-title">攻击趋势分析</span>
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
            <span class="card-title">攻击类型分布</span>
          </template>
          <div ref="typeChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 攻击事件列表 -->
    <el-card class="attack-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">攻击事件列表</span>
          <div class="card-actions">
            <el-select v-model="filter.attackType" placeholder="攻击类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="SQL 注入" value="sql_injection" />
              <el-option label="XSS 攻击" value="xss" />
              <el-option label="DDoS 攻击" value="ddos" />
              <el-option label="暴力破解" value="brute_force" />
              <el-option label="CSRF 攻击" value="csrf" />
            </el-select>
            <el-select v-model="filter.severity" placeholder="严重程度" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="严重" value="critical" />
              <el-option label="高危" value="high" />
              <el-option label="中危" value="medium" />
              <el-option label="低危" value="low" />
            </el-select>
            <el-select v-model="filter.status" placeholder="状态" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="已拦截" value="intercepted' />
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="handling" />
            </el-select>
            <el-button type="primary" @click="loadAttacks">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="danger" @click="batchAddToBlacklist">
              <el-icon><CircleCloseFilled /></el-icon>
              批量拉黑
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="attacks"
        v-loading="loading"
        border
        stripe
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="attack-detail">
              <h4>攻击详情</h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="攻击 ID">{{ row.id }}</el-descriptions-item>
                <el-descriptions-item label="攻击类型">{{ getAttackTypeText(row.attackType) }}</el-descriptions-item>
                <el-descriptions-item label="来源 IP">{{ row.sourceIp }}</el-descriptions-item>
                <el-descriptions-item label="IP 归属地">{{ row.sourceLocation }}</el-descriptions-item>
                <el-descriptions-item label="目标 URL" :span="2">{{ row.targetUrl }}</el-descriptions-item>
                <el-descriptions-item label="攻击时间" :span="2">{{ row.attackTime }}</el-descriptions-item>
                <el-descriptions-item label="请求方法">{{ row.method }}</el-descriptions-item>
                <el-descriptions-item label="User-Agent" :span="2">{{ row.userAgent }}</el-descriptions-item>
                <el-descriptions-item label="攻击载荷" :span="2">
                  <el-input
                    type="textarea"
                    :model-value="row.payload"
                    readonly
                    :rows="3"
                  />
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="attackType" label="攻击类型" width="140">
          <template #default="{ row }">
            <el-tag :type="getAttackTypeTag(row.attackType)">
              {{ getAttackTypeText(row.attackType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sourceIp" label="来源 IP" width="140" />
        <el-table-column prop="sourceLocation" label="来源地" width="120" />
        <el-table-column prop="targetUrl" label="目标 URL" min-width="200" show-overflow-tooltip />
        <el-table-column prop="severity" label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTag(row.severity)">
              {{ getSeverityText(row.severity) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attackTime" label="攻击时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button type="danger" link size="small" @click="addToBlacklist(row)">
              加入黑名单
            </el-button>
            <el-button type="warning" link size="small" @click="analyzeAttack(row)">
              分析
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
          @size-change="loadAttacks"
          @current-change="loadAttacks"
        />
      </div>
    </el-card>

    <!-- IP 黑名单管理 -->
    <el-row :gutter="20" class="info-row">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span class="card-title">IP 黑名单管理</span>
              <el-button type="primary" size="small" @click="showAddBlacklistDialog">
                <el-icon><Plus /></el-icon>
                添加黑名单
              </el-button>
            </div>
          </template>
          <el-table :data="blacklist" border stripe>
            <el-table-column prop="ip" label="IP 地址" width="140" />
            <el-table-column prop="reason" label="拉黑原因" min-width="200" show-overflow-tooltip />
            <el-table-column prop="operator" label="操作人" width="120" />
            <el-table-column prop="blockTime" label="拉黑时间" width="180" />
            <el-table-column prop="expireTime" label="过期时间" width="180" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'danger' : 'info'">
                  {{ row.status === 'active' ? '生效中' : '已过期' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="danger" link size="small" @click="removeFromBlacklist(row)">
                  移除
                </el-button>
                <el-button type="warning" link size="small" @click="editBlacklist(row)">
                  编辑
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">拦截记录统计</span>
          </template>
          <div ref="interceptChartRef" class="chart-small"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import {
  WarningFilled,
  CircleCheckFilled,
  Bell,
  Shield,
  Search,
  CircleCloseFilled,
  Plus
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ElMessage, ElMessageBox, ElDialog } from 'element-plus'

// 统计信息
const stats = ref({
  totalAttacks: 1256,
  intercepted: 1198,
  pending: 38,
  interceptionRate: 95.4
})

// 趋势周期
const trendPeriod = ref('week')

// 图表引用
const trendChartRef = ref<HTMLElement | null>(null)
const typeChartRef = ref<HTMLElement | null>(null)
const interceptChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let typeChart: echarts.ECharts | null = null
let interceptChart: echarts.ECharts | null = null

// 筛选条件
const filter = reactive({
  attackType: '',
  severity: '',
  status: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 数据
const attacks = ref([])
const blacklist = ref([])
const selectedAttacks = ref([])
const loading = ref(false)

// 获取攻击类型标签颜色
const getAttackTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    sql_injection: 'danger',
    xss: 'warning',
    ddos: 'danger',
    brute_force: 'warning',
    csrf: 'danger'
  }
  return typeMap[type] || 'info'
}

// 获取攻击类型文本
const getAttackTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    sql_injection: 'SQL 注入',
    xss: 'XSS 攻击',
    ddos: 'DDoS 攻击',
    brute_force: '暴力破解',
    csrf: 'CSRF 攻击'
  }
  return typeMap[type] || type
}

// 获取严重程度标签颜色
const getSeverityTag = (severity: string) => {
  const severityMap: Record<string, string> = {
    critical: 'danger',
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return severityMap[severity] || 'info'
}

// 获取严重程度文本
const getSeverityText = (severity: string) => {
  const severityMap: Record<string, string> = {
    critical: '严重',
    high: '高危',
    medium: '中危',
    low: '低危'
  }
  return severityMap[severity] || severity
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    intercepted: 'success',
    pending: 'warning',
    handling: 'primary'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    intercepted: '已拦截',
    pending: '待处理',
    handling: '处理中'
  }
  return statusMap[status] || status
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
      data: ['SQL 注入', 'XSS 攻击', 'DDoS 攻击', '暴力破解']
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
        name: 'SQL 注入',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#F56C6C' }
      },
      {
        name: 'XSS 攻击',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: 'DDoS 攻击',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '暴力破解',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: { color: '#909399' }
      }
    ]
  }
  
  trendChart.setOption(option)
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
  })
}

// 初始化类型图表
const initTypeChart = () => {
  if (!typeChartRef.value) return
  
  typeChart = echarts.init(typeChartRef.value)
  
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
        name: '攻击类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 450, name: 'SQL 注入', itemStyle: { color: '#F56C6C' } },
          { value: 320, name: 'XSS 攻击', itemStyle: { color: '#E6A23C' } },
          { value: 180, name: 'DDoS 攻击', itemStyle: { color: '#409EFF' } },
          { value: 256, name: '暴力破解', itemStyle: { color: '#909399' } },
          { value: 50, name: 'CSRF 攻击', itemStyle: { color: '#67C23A' } }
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
  
  typeChart.setOption(option)
  
  window.addEventListener('resize', () => {
    typeChart?.resize()
  })
}

// 初始化拦截图表
const initInterceptChart = () => {
  if (!interceptChartRef.value) return
  
  interceptChart = echarts.init(interceptChartRef.value)
  
  const option: EChartsOption = {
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
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '拦截次数',
        type: 'bar',
        data: [
          { value: 180, itemStyle: { color: '#67C23A' } },
          { value: 195, itemStyle: { color: '#67C23A' } },
          { value: 168, itemStyle: { color: '#67C23A' } },
          { value: 210, itemStyle: { color: '#67C23A' } },
          { value: 195, itemStyle: { color: '#67C23A' } },
          { value: 150, itemStyle: { color: '#E6A23C' } },
          { value: 165, itemStyle: { color: '#E6A23C' } }
        ],
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  }
  
  interceptChart.setOption(option)
  
  window.addEventListener('resize', () => {
    interceptChart?.resize()
  })
}

// 加载趋势数据
const loadTrendData = async () => {
  try {
    // TODO: 调用 API
    const mockData = {
      day: {
        categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
        sql: [20, 15, 45, 68, 52, 38],
        xss: [15, 10, 35, 52, 42, 28],
        ddos: [5, 3, 12, 25, 18, 12],
        brute: [25, 18, 55, 78, 62, 45]
      },
      week: {
        categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        sql: [180, 195, 168, 210, 195, 150, 165],
        xss: [150, 162, 141, 175, 165, 125, 138],
        ddos: [45, 52, 38, 62, 55, 35, 42],
        brute: [220, 235, 208, 255, 240, 195, 210]
      },
      month: {
        categories: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
        sql: Array.from({ length: 30 }, () => Math.floor(Math.random() * 100) + 150),
        xss: Array.from({ length: 30 }, () => Math.floor(Math.random() * 80) + 120),
        ddos: Array.from({ length: 30 }, () => Math.floor(Math.random() * 30) + 20),
        brute: Array.from({ length: 30 }, () => Math.floor(Math.random() * 120) + 180)
      }
    }
    
    const data = mockData[trendPeriod.value as keyof typeof mockData]
    
    trendChart?.setOption({
      xAxis: { data: data.categories },
      series: [
        { data: data.sql },
        { data: data.xss },
        { data: data.ddos },
        { data: data.brute }
      ]
    })
  } catch (error) {
    ElMessage.error('加载趋势数据失败')
  }
}

// 加载攻击事件
const loadAttacks = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    attacks.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      attackType: ['sql_injection', 'xss', 'ddos', 'brute_force', 'csrf'][Math.floor(Math.random() * 5)],
      sourceIp: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      sourceLocation: ['美国', '俄罗斯', '中国', '巴西', '印度'][Math.floor(Math.random() * 5)],
      targetUrl: `/api/${['user', 'order', 'payment', 'product'][Math.floor(Math.random() * 4)]}`,
      severity: ['critical', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)],
      status: ['intercepted', 'pending', 'handling'][Math.floor(Math.random() * 3)],
      attackTime: new Date().toLocaleString(),
      method: ['GET', 'POST', 'PUT'][Math.floor(Math.random() * 3)],
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      payload: 'SELECT * FROM users WHERE id=1 OR 1=1'
    }))
    pagination.total = 1256
  } catch (error) {
    ElMessage.error('加载攻击事件列表失败')
  } finally {
    loading.value = false
  }
}

// 加载黑名单
const loadBlacklist = async () => {
  blacklist.value = [
    { ip: '192.168.1.100', reason: '多次 SQL 注入攻击', operator: '管理员', blockTime: '2024-01-10 10:00:00', expireTime: '2024-02-10 10:00:00', status: 'active' },
    { ip: '192.168.1.101', reason: 'DDoS 攻击', operator: '系统', blockTime: '2024-01-12 15:30:00', expireTime: '2024-02-12 15:30:00', status: 'active' },
    { ip: '192.168.1.102', reason: '暴力破解密码', operator: '管理员', blockTime: '2024-01-05 08:00:00', expireTime: '2024-01-15 08:00:00', status: 'expired' }
  ]
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedAttacks.value = selection
}

// 批量拉黑
const batchAddToBlacklist = () => {
  if (selectedAttacks.value.length === 0) {
    ElMessage.warning('请选择要拉黑的 IP')
    return
  }
  
  ElMessageBox.confirm(`确定要将选中的 ${selectedAttacks.value.length} 个攻击来源 IP 加入黑名单吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('批量拉黑成功')
  }).catch(() => {})
}

// 查看详情
const viewDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>攻击 ID：</strong>${row.id}</p>
      <p><strong>攻击类型：</strong>${getAttackTypeText(row.attackType)}</p>
      <p><strong>来源 IP：</strong>${row.sourceIp}</p>
      <p><strong>来源地：</strong>${row.sourceLocation}</p>
      <p><strong>目标 URL：</strong>${row.targetUrl}</p>
      <p><strong>严重程度：</strong>${getSeverityText(row.severity)}</p>
      <p><strong>状态：</strong>${getStatusText(row.status)}</p>
      <p><strong>攻击时间：</strong>${row.attackTime}</p>
    </div>
  `, '攻击详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 加入黑名单
const addToBlacklist = (row: any) => {
  ElMessageBox.prompt('请输入拉黑原因和过期时间（天）', '加入黑名单', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入原因'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('已加入黑名单')
    loadBlacklist()
  }).catch(() => {})
}

// 分析攻击
const analyzeAttack = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <h4>攻击分析报告</h4>
      <p><strong>攻击类型：</strong>${getAttackTypeText(row.attackType)}</p>
      <p><strong>攻击来源：</strong>${row.sourceIp} (${row.sourceLocation})</p>
      <p><strong>攻击目标：</strong>${row.targetUrl}</p>
      <p><strong>攻击载荷：</strong></p>
      <pre style="background: #f5f7fa; padding: 10px; border-radius: 4px;">${row.payload}</pre>
      <p><strong>建议措施：</strong></p>
      <ul>
        <li>将该 IP 加入黑名单</li>
        <li>检查目标 URL 的安全漏洞</li>
        <li>加强输入验证和过滤</li>
      </ul>
    </div>
  `, '攻击分析', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭',
    customClass: 'attack-analysis-dialog'
  })
}

// 显示添加黑名单对话框
const showAddBlacklistDialog = () => {
  ElMessageBox.prompt('请输入 IP 地址、拉黑原因和过期时间（天）', '添加黑名单', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入完整信息'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('添加成功')
    loadBlacklist()
  }).catch(() => {})
}

// 移除黑名单
const removeFromBlacklist = (row: any) => {
  ElMessageBox.confirm(`确定要将 IP "${row.ip}" 从黑名单中移除吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('移除成功')
    loadBlacklist()
  }).catch(() => {})
}

// 编辑黑名单
const editBlacklist = (row: any) => {
  ElMessageBox.prompt('请输入新的过期时间（天）', '编辑黑名单', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: '30',
    inputPattern: /^\d+$/,
    inputErrorMessage: '请输入有效的天数'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('编辑成功')
    loadBlacklist()
  }).catch(() => {})
}

onMounted(() => {
  loadAttacks()
  loadBlacklist()
  nextTick(() => {
    initTrendChart()
    initTypeChart()
    initInterceptChart()
    loadTrendData()
  })
})
</script>

<style scoped lang="scss">
.attack-detection-container {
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
  
  .attack-card {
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
    
    .attack-detail {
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
  
  .info-row {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .card-title {
        font-size: 16px;
        font-weight: bold;
      }
    }
    
    .chart-small {
      height: 250px;
      width: 100%;
    }
  }
}
</style>
