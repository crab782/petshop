<template>
  <div class="system-security-container">
    <!-- 系统安全状态 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><Monitor /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.securityScore }}</div>
              <div class="stat-label">安全评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Cpu /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.cpuUsage }}%</div>
              <div class="stat-label">CPU 使用率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Coin /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.memoryUsage }}%</div>
              <div class="stat-label">内存使用率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><FolderOpened /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.diskUsage }}%</div>
              <div class="stat-label">磁盘使用率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 系统资源监控图表 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">CPU 使用率趋势</span>
          </template>
          <div ref="cpuChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">内存使用率趋势</span>
          </template>
          <div ref="memoryChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">磁盘使用率</span>
          </template>
          <div ref="diskChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 漏洞扫描结果 -->
    <el-card class="vulnerability-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">漏洞扫描结果</span>
          <div class="card-actions">
            <el-select v-model="filter.severity" placeholder="严重程度" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="严重" value="critical" />
              <el-option label="高危" value="high" />
              <el-option label="中危" value="medium" />
              <el-option label="低危" value="low" />
            </el-select>
            <el-select v-model="filter.status" placeholder="修复状态" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="未修复" value="unfixed" />
              <el-option label="修复中" value="fixing" />
              <el-option label="已修复" value="fixed" />
            </el-select>
            <el-button type="primary" @click="loadVulnerabilities">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="success" @click="scanVulnerabilities">
              <el-icon><Scanner /></el-icon>
              扫描漏洞
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="vulnerabilities" v-loading="loading" border stripe style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="vulnerability-detail">
              <h4>漏洞详情</h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="漏洞 ID">{{ row.id }}</el-descriptions-item>
                <el-descriptions-item label="漏洞名称">{{ row.name }}</el-descriptions-item>
                <el-descriptions-item label="CVE 编号">{{ row.cve }}</el-descriptions-item>
                <el-descriptions-item label="严重程度">
                  <el-tag :type="getSeverityTag(row.severity)">
                    {{ getSeverityText(row.severity) }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="影响组件" :span="2">{{ row.component }}</el-descriptions-item>
                <el-descriptions-item label="发现时间" :span="2">{{ row.discoverTime }}</el-descriptions-item>
                <el-descriptions-item label="漏洞描述" :span="2">{{ row.description }}</el-descriptions-item>
                <el-descriptions-item label="修复建议" :span="2">
                  <el-alert
                    :title="row.fixSuggestion"
                    type="success"
                    show-icon
                    :closable="false"
                  />
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="漏洞名称" min-width="200" />
        <el-table-column prop="severity" label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTag(row.severity)">
              {{ getSeverityText(row.severity) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="component" label="影响组件" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="discoverTime" label="发现时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewVulnerabilityDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'unfixed'"
              type="success"
              link
              size="small"
              @click="fixVulnerability(row)"
            >
              修复
            </el-button>
            <el-button type="warning" link size="small" @click="ignoreVulnerability(row)">
              忽略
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
          @size-change="loadVulnerabilities"
          @current-change="loadVulnerabilities"
        />
      </div>
    </el-card>

    <!-- 安全补丁管理和配置检查 -->
    <el-row :gutter="20" class="info-row">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">安全补丁管理</span>
          </template>
          <el-table :data="patches" border stripe>
            <el-table-column prop="name" label="补丁名称" min-width="200" />
            <el-table-column prop="version" label="版本" width="120" />
            <el-table-column prop="releaseDate" label="发布日期" width="120" />
            <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
            <el-table-column prop="installStatus" label="安装状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.installStatus === 'installed' ? 'success' : 'warning'">
                  {{ row.installStatus === 'installed' ? '已安装' : '未安装' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.installStatus === 'not_installed'"
                  type="primary"
                  size="small"
                  @click="installPatch(row)"
                >
                  安装
                </el-button>
                <el-button type="info" size="small" @click="viewPatchDetail(row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">安全配置检查</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(check, index) in securityChecks"
              :key="index"
              :type="check.type"
              :icon="check.icon"
            >
              <div class="check-item">
                <div class="check-header">
                  <h4>{{ check.title }}</h4>
                  <el-tag :type="check.passed ? 'success' : 'danger'" size="small">
                    {{ check.passed ? '通过' : '未通过' }}
                  </el-tag>
                </div>
                <p>{{ check.description }}</p>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import {
  Monitor,
  Cpu,
  Coin,
  FolderOpened,
  Search,
  Scanner
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'

// 统计信息
const stats = ref({
  securityScore: 85,
  cpuUsage: 45,
  memoryUsage: 62,
  diskUsage: 78
})

// 图表引用
const cpuChartRef = ref<HTMLElement | null>(null)
const memoryChartRef = ref<HTMLElement | null>(null)
const diskChartRef = ref<HTMLElement | null>(null)
let cpuChart: echarts.ECharts | null = null
let memoryChart: echarts.ECharts | null = null
let diskChart: echarts.ECharts | null = null

// 筛选条件
const filter = reactive({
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
const vulnerabilities = ref([])
const patches = ref([])
const loading = ref(false)

// 安全配置检查
const securityChecks = ref([
  { type: 'success', icon: 'CircleCheck', title: '防火墙已启用', description: '系统防火墙处于启用状态', passed: true },
  { type: 'success', icon: 'CircleCheck', title: '自动更新已开启', description: '系统自动更新功能已开启', passed: true },
  { type: 'warning', icon: 'CircleClose', title: 'SSH 端口修改', description: '建议使用非标准 SSH 端口', passed: false },
  { type: 'success', icon: 'CircleCheck', title: 'root 登录禁用', description: '已禁用 root 用户远程登录', passed: true },
  { type: 'warning', icon: 'CircleClose', title: '密码策略优化', description: '建议启用更严格的密码策略', passed: false }
])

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
    unfixed: 'danger',
    fixing: 'warning',
    fixed: 'success'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    unfixed: '未修复',
    fixing: '修复中',
    fixed: '已修复'
  }
  return statusMap[status] || status
}

// 初始化 CPU 图表
const initCpuChart = () => {
  if (!cpuChartRef.value) return
  
  cpuChart = echarts.init(cpuChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 24 }, (_, i) => `${i}:00`)
    },
    yAxis: {
      type: 'value',
      max: 100
    },
    series: [
      {
        name: 'CPU 使用率',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 24 }, () => Math.floor(Math.random() * 40) + 30),
        itemStyle: { color: '#409EFF' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.01)' }
          ])
        }
      }
    ]
  }
  
  cpuChart.setOption(option)
  
  window.addEventListener('resize', () => {
    cpuChart?.resize()
  })
}

// 初始化内存图表
const initMemoryChart = () => {
  if (!memoryChartRef.value) return
  
  memoryChart = echarts.init(memoryChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 24 }, (_, i) => `${i}:00`)
    },
    yAxis: {
      type: 'value',
      max: 100
    },
    series: [
      {
        name: '内存使用率',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 24 }, () => Math.floor(Math.random() * 30) + 50),
        itemStyle: { color: '#E6A23C' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.01)' }
          ])
        }
      }
    ]
  }
  
  memoryChart.setOption(option)
  
  window.addEventListener('resize', () => {
    memoryChart?.resize()
  })
}

// 初始化磁盘图表
const initDiskChart = () => {
  if (!diskChartRef.value) return
  
  diskChart = echarts.init(diskChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      formatter: '{a} <br/>{b}: {c}%'
    },
    series: [
      {
        name: '磁盘使用率',
        type: 'gauge',
        progress: {
          show: true
        },
        detail: {
          formatter: '{value}%'
        },
        data: [
          { value: 78, name: '已用' }
        ],
        axisLine: {
          lineStyle: {
            width: 15,
            color: [
              [0.3, '#67C23A'],
              [0.7, '#E6A23C'],
              [1, '#F56C6C']
            ]
          }
        }
      }
    ]
  }
  
  diskChart.setOption(option)
  
  window.addEventListener('resize', () => {
    diskChart?.resize()
  })
}

// 加载漏洞列表
const loadVulnerabilities = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    vulnerabilities.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      name: `漏洞${String.fromCharCode(65 + i)}`,
      cve: `CVE-2024-${1000 + i}`,
      severity: ['critical', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)],
      component: ['OpenSSL', 'Nginx', 'MySQL', 'PHP'][Math.floor(Math.random() * 4)],
      description: '这是一个安全漏洞，可能影响系统安全性，建议尽快修复。',
      discoverTime: new Date().toLocaleDateString(),
      status: ['unfixed', 'fixing', 'fixed'][Math.floor(Math.random() * 3)],
      fixSuggestion: '建议升级到最新版本并应用安全补丁'
    }))
    pagination.total = 25
  } catch (error) {
    ElMessage.error('加载漏洞列表失败')
  } finally {
    loading.value = false
  }
}

// 加载补丁列表
const loadPatches = async () => {
  patches.value = [
    { name: 'Security Patch 2024-01', version: '1.0.1', releaseDate: '2024-01-15', description: '修复多个安全漏洞', installStatus: 'installed' },
    { name: 'Security Patch 2024-02', version: '1.0.2', releaseDate: '2024-02-10', description: '更新 OpenSSL 组件', installStatus: 'not_installed' },
    { name: 'Kernel Update', version: '5.15.0', releaseDate: '2024-01-20', description: '内核安全更新', installStatus: 'not_installed' }
  ]
}

// 扫描漏洞
const scanVulnerabilities = async () => {
  ElMessageBox.confirm('确定要执行系统漏洞扫描吗？这可能需要几分钟时间。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    try {
      // TODO: 调用 API
      await new Promise(resolve => setTimeout(resolve, 3000))
      ElMessage.success('漏洞扫描完成，发现 3 个新漏洞')
      loadVulnerabilities()
    } catch (error) {
      ElMessage.error('扫描失败')
    } finally {
      loading.value = false
    }
  }).catch(() => {})
}

// 查看漏洞详情
const viewVulnerabilityDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>漏洞 ID：</strong>${row.id}</p>
      <p><strong>漏洞名称：</strong>${row.name}</p>
      <p><strong>CVE 编号：</strong>${row.cve}</p>
      <p><strong>严重程度：</strong>${getSeverityText(row.severity)}</p>
      <p><strong>影响组件：</strong>${row.component}</p>
      <p><strong>发现时间：</strong>${row.discoverTime}</p>
      <p><strong>状态：</strong>${getStatusText(row.status)}</p>
      <p><strong>描述：</strong>${row.description}</p>
      <p><strong>修复建议：</strong>${row.fixSuggestion}</p>
    </div>
  `, '漏洞详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 修复漏洞
const fixVulnerability = (row: any) => {
  ElMessageBox.confirm(`确定要修复漏洞 "${row.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('漏洞修复已启动')
    loadVulnerabilities()
  }).catch(() => {})
}

// 忽略漏洞
const ignoreVulnerability = (row: any) => {
  ElMessageBox.prompt('请输入忽略原因', '忽略漏洞', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入原因'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('已忽略该漏洞')
    loadVulnerabilities()
  }).catch(() => {})
}

// 安装补丁
const installPatch = (row: any) => {
  ElMessageBox.confirm(`确定要安装补丁 "${row.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('补丁安装成功')
    loadPatches()
  }).catch(() => {})
}

// 查看补丁详情
const viewPatchDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>补丁名称：</strong>${row.name}</p>
      <p><strong>版本：</strong>${row.version}</p>
      <p><strong>发布日期：</strong>${row.releaseDate}</p>
      <p><strong>描述：</strong>${row.description}</p>
      <p><strong>安装状态：</strong>${row.installStatus === 'installed' ? '已安装' : '未安装'}</p>
    </div>
  `, '补丁详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

onMounted(() => {
  loadVulnerabilities()
  loadPatches()
  nextTick(() => {
    initCpuChart()
    initMemoryChart()
    initDiskChart()
  })
})
</script>

<style scoped lang="scss">
.system-security-container {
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
      height: 250px;
      width: 100%;
    }
    
    .card-title {
      font-size: 16px;
      font-weight: bold;
    }
  }
  
  .vulnerability-card {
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
    
    .vulnerability-detail {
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
    .card-title {
      font-size: 16px;
      font-weight: bold;
    }
    
    .check-item {
      .check-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        
        h4 {
          margin: 0;
          font-size: 14px;
          color: #303133;
        }
      }
      
      p {
        margin: 0;
        font-size: 13px;
        color: #909399;
      }
    }
  }
}
</style>
