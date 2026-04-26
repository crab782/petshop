<template>
  <div class="account-security-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.abnormalLogin }}</div>
              <div class="stat-label">异常登录</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><VideoPause /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.loginFailures }}</div>
              <div class="stat-label">登录失败</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><MapLocation /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.differentLocation }}</div>
              <div class="stat-label">异地登录</div>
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
              <div class="stat-value">{{ stats.avgRiskScore }}</div>
              <div class="stat-label">平均风险评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 异常登录列表 -->
    <el-card class="abnormal-login-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">异常登录监控</span>
          <div class="card-actions">
            <el-select v-model="filter.abnormalType" placeholder="异常类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="异地登录" value="different_location" />
              <el-option label="频繁登录失败" value="frequent_failure" />
              <el-option label="异常设备" value="abnormal_device" />
              <el-option label="异常 IP" value="abnormal_ip" />
            </el-select>
            <el-select v-model="filter.riskLevel" placeholder="风险等级" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="低" value="low" />
              <el-option label="中" value="medium" />
              <el-option label="高" value="high" />
            </el-select>
            <el-button type="primary" @click="loadAbnormalLogins">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="danger" @click="batchForceOffline">
              <el-icon><SwitchButton /></el-icon>
              批量强制下线
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="abnormalLogins"
        v-loading="loading"
        border
        stripe
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="abnormalType" label="异常类型" width="140">
          <template #default="{ row }">
            <el-tag :type="getAbnormalTypeTag(row.abnormalType)">
              {{ getAbnormalTypeText(row.abnormalType) }}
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
        <el-table-column prop="location" label="登录地点" width="120" />
        <el-table-column prop="device" label="设备信息" min-width="180" show-overflow-tooltip />
        <el-table-column prop="browser" label="浏览器" width="150" />
        <el-table-column prop="loginTime" label="登录时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewLoginLog(row)">
              登录日志
            </el-button>
            <el-button type="warning" link size="small" @click="viewRiskAssessment(row)">
              风险评估
            </el-button>
            <el-button type="danger" link size="small" @click="forceOffline(row)">
              强制下线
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
          @size-change="loadAbnormalLogins"
          @current-change="loadAbnormalLogins"
        />
      </div>
    </el-card>

    <!-- 登录日志和账号保护建议 -->
    <el-row :gutter="20" class="info-row">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">最近登录日志</span>
          </template>
          <el-table :data="loginLogs" border stripe>
            <el-table-column prop="username" label="用户名" width="120" />
            <el-table-column prop="loginTime" label="登录时间" width="180" />
            <el-table-column prop="ip" label="IP 地址" width="140" />
            <el-table-column prop="location" label="地点" width="120" />
            <el-table-column prop="device" label="设备" min-width="180" show-overflow-tooltip />
            <el-table-column prop="browser" label="浏览器" width="150" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
                  {{ row.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">账号保护建议</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(suggestion, index) in securitySuggestions"
              :key="index"
              :type="suggestion.type"
              :icon="suggestion.icon"
            >
              <div class="suggestion-item">
                <h4>{{ suggestion.title }}</h4>
                <p>{{ suggestion.description }}</p>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <!-- 账号风险评估 -->
    <el-card class="risk-assessment-card" shadow="always">
      <template #header>
        <span class="card-title">账号风险评估</span>
      </template>

      <el-table :data="riskAssessments" border stripe>
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="riskScore" label="风险评分" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskScoreTag(row.riskScore)">
              {{ row.riskScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskFactors" label="风险因素" min-width="300">
          <template #default="{ row }">
            <div class="risk-factors">
              <el-tag
                v-for="(factor, index) in row.riskFactors"
                :key="index"
                type="danger"
                size="small"
                style="margin-right: 5px; margin-bottom: 5px;"
              >
                {{ factor }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="suggestion" label="保护建议" min-width="250" show-overflow-tooltip />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewRiskDetail(row)">
              详情
            </el-button>
            <el-button type="warning" link size="small" @click="sendSuggestion(row)">
              发送建议
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  WarningFilled,
  VideoPause,
  MapLocation,
  CircleCheckFilled,
  Search,
  SwitchButton
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 统计信息
const stats = ref({
  abnormalLogin: 45,
  loginFailures: 128,
  differentLocation: 23,
  avgRiskScore: 75
})

// 筛选条件
const filter = reactive({
  abnormalType: '',
  riskLevel: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 数据
const abnormalLogins = ref([])
const loginLogs = ref([])
const riskAssessments = ref([])
const selectedAccounts = ref([])
const loading = ref(false)

// 安全建议
const securitySuggestions = ref([
  {
    type: 'primary',
    icon: 'Lock',
    title: '启用双重验证',
    description: '建议所有账号启用短信或邮箱双重验证'
  },
  {
    type: 'warning',
    icon: 'Key',
    title: '强密码策略',
    description: '密码长度至少 8 位，包含大小写字母和数字'
  },
  {
    type: 'danger',
    icon: 'Bell',
    title: '异常登录提醒',
    description: '开启异地登录和异常设备登录实时通知'
  },
  {
    type: 'info',
    icon: 'Timer',
    title: '定期修改密码',
    description: '建议每 90 天更换一次密码'
  }
])

// 获取异常类型标签颜色
const getAbnormalTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    different_location: 'warning',
    frequent_failure: 'danger',
    abnormal_device: 'danger',
    abnormal_ip: 'warning'
  }
  return typeMap[type] || 'info'
}

// 获取异常类型文本
const getAbnormalTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    different_location: '异地登录',
    frequent_failure: '频繁登录失败',
    abnormal_device: '异常设备',
    abnormal_ip: '异常 IP'
  }
  return typeMap[type] || type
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

// 获取风险评分标签颜色
const getRiskScoreTag = (score: number) => {
  if (score < 40) return 'success'
  if (score < 70) return 'warning'
  return 'danger'
}

// 加载异常登录
const loadAbnormalLogins = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    abnormalLogins.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      username: `user${Math.floor(Math.random() * 1000)}`,
      abnormalType: ['different_location', 'frequent_failure', 'abnormal_device', 'abnormal_ip'][Math.floor(Math.random() * 4)],
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      location: ['北京', '上海', '广州', '深圳', '未知地点'][Math.floor(Math.random() * 5)],
      device: ['Windows Chrome', 'Mac Safari', 'iPhone', 'Android'][Math.floor(Math.random() * 4)],
      browser: ['Chrome 120', 'Safari 17', 'Firefox 121'][Math.floor(Math.random() * 3)],
      loginTime: new Date().toLocaleString()
    }))
    pagination.total = 45
  } catch (error) {
    ElMessage.error('加载异常登录列表失败')
  } finally {
    loading.value = false
  }
}

// 加载登录日志
const loadLoginLogs = async () => {
  loginLogs.value = [
    { username: 'user123', loginTime: '2024-01-15 10:30:00', ip: '192.168.1.100', location: '北京', device: 'Windows Chrome', browser: 'Chrome 120', status: 'success' },
    { username: 'user456', loginTime: '2024-01-15 10:25:00', ip: '192.168.1.101', location: '上海', device: 'Mac Safari', browser: 'Safari 17', status: 'success' },
    { username: 'user789', loginTime: '2024-01-15 10:20:00', ip: '192.168.1.102', location: '广州', device: 'iPhone', browser: 'Safari 17', status: 'failed' },
    { username: 'user123', loginTime: '2024-01-15 10:15:00', ip: '192.168.1.100', location: '北京', device: 'Windows Chrome', browser: 'Chrome 120', status: 'failed' }
  ]
}

// 加载风险评估
const loadRiskAssessments = async () => {
  riskAssessments.value = [
    {
      username: 'user123',
      riskScore: 85,
      riskFactors: ['异地登录', '频繁更换设备', '密码强度低'],
      suggestion: '建议启用双重验证并修改强密码'
    },
    {
      username: 'user456',
      riskScore: 45,
      riskFactors: ['密码超过 90 天未更换'],
      suggestion: '建议定期更换密码'
    },
    {
      username: 'user789',
      riskScore: 92,
      riskFactors: ['多次登录失败', '异常 IP 访问', '可疑设备'],
      suggestion: '建议立即强制下线并联系用户核实'
    }
  ]
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedAccounts.value = selection
}

// 批量强制下线
const batchForceOffline = () => {
  if (selectedAccounts.value.length === 0) {
    ElMessage.warning('请选择要下线的账号')
    return
  }
  
  ElMessageBox.confirm(`确定要强制下线选中的 ${selectedAccounts.value.length} 个账号吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('批量强制下线成功')
  }).catch(() => {})
}

// 查看登录日志
const viewLoginLog = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>用户名：</strong>${row.username}</p>
      <p><strong>最近登录时间：</strong>${row.loginTime}</p>
      <p><strong>登录 IP：</strong>${row.ip}</p>
      <p><strong>登录地点：</strong>${row.location}</p>
      <p><strong>设备信息：</strong>${row.device}</p>
      <p><strong>浏览器：</strong>${row.browser}</p>
      <p><strong>异常类型：</strong>${getAbnormalTypeText(row.abnormalType)}</p>
    </div>
  `, '登录日志详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 查看风险评估
const viewRiskAssessment = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>用户名：</strong>${row.username}</p>
      <p><strong>风险等级：</strong>${getRiskLevelText(row.riskLevel)}</p>
      <p><strong>风险因素：</strong>异地登录、频繁更换设备、密码强度低</p>
      <p><strong>建议措施：</strong>启用双重验证、修改强密码、定期更换密码</p>
    </div>
  `, '账号风险评估', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 强制下线
const forceOffline = (row: any) => {
  ElMessageBox.confirm(`确定要强制下线用户 "${row.username}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('强制下线成功')
  }).catch(() => {})
}

// 查看风险详情
const viewRiskDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>用户名：</strong>${row.username}</p>
      <p><strong>风险评分：</strong>${row.riskScore}</p>
      <p><strong>风险因素：</strong></p>
      <ul>
        ${row.riskFactors.map((factor: string) => `<li>${factor}</li>`).join('')}
      </ul>
      <p><strong>保护建议：</strong>${row.suggestion}</p>
    </div>
  `, '风险详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 发送建议
const sendSuggestion = (row: any) => {
  ElMessageBox.confirm(`向用户 "${row.username}" 发送安全建议？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('建议已发送')
  }).catch(() => {})
}

onMounted(() => {
  loadAbnormalLogins()
  loadLoginLogs()
  loadRiskAssessments()
})
</script>

<style scoped lang="scss">
.account-security-container {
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
  
  .abnormal-login-card,
  .risk-assessment-card {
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
    
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .info-row {
    margin-bottom: 20px;
    
    .card-title {
      font-size: 16px;
      font-weight: bold;
    }
    
    .suggestion-item {
      h4 {
        margin: 0 0 8px 0;
        font-size: 14px;
        color: #303133;
      }
      
      p {
        margin: 0;
        font-size: 13px;
        color: #909399;
      }
    }
  }
  
  .risk-factors {
    display: flex;
    flex-wrap: wrap;
  }
}
</style>
