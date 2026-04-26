<template>
  <div class="compliance-container">
    <!-- 合规概览 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><CircleCheckFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.passRate }}%</div>
              <div class="stat-label">合规通过率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><DocumentChecked /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalChecks }}</div>
              <div class="stat-label">检查项总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><CircleCloseFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.failedChecks }}</div>
              <div class="stat-label">未通过项</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.violations }}</div>
              <div class="stat-label">违规记录</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 合规检查列表 -->
    <el-card class="check-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">合规检查列表</span>
          <div class="card-actions">
            <el-select v-model="filter.checkType" placeholder="检查类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="敏感数据加密" value="encryption" />
              <el-option label="数据导出审计" value="export" />
              <el-option label="GDPR 合规" value="gdpr" />
              <el-option label="隐私政策合规" value="privacy" />
            </el-select>
            <el-select v-model="filter.result" placeholder="检查结果" clearable style="width: 120px; margin-right: 10px;">
              <el-option label="通过" value="passed" />
              <el-option label="未通过" value="failed" />
              <el-option label="待整改" value="pending" />
            </el-select>
            <el-button type="primary" @click="loadChecks">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button type="success" @click="runComplianceCheck">
              <el-icon><RefreshRight /></el-icon>
              执行检查
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="checks" v-loading="loading" border stripe style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="check-detail">
              <h4>检查详情</h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="检查项 ID">{{ row.id }}</el-descriptions-item>
                <el-descriptions-item label="检查类型">{{ row.checkType }}</el-descriptions-item>
                <el-descriptions-item label="检查对象">{{ row.target }}</el-descriptions-item>
                <el-descriptions-item label="检查时间">{{ row.checkTime }}</el-descriptions-item>
                <el-descriptions-item label="合规标准" :span="2">{{ row.standard }}</el-descriptions-item>
                <el-descriptions-item label="问题描述" :span="2">
                  <el-alert
                    v-if="row.issues"
                    :title="row.issues"
                    type="error"
                    show-icon
                    :closable="false"
                  />
                  <span v-else>-</span>
                </el-descriptions-item>
                <el-descriptions-item label="整改建议" :span="2">
                  <el-alert
                    v-for="(suggestion, index) in row.suggestions"
                    :key="index"
                    :title="suggestion"
                    type="warning"
                    show-icon
                    :closable="false"
                    style="margin-top: 10px;"
                  />
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="checkItem" label="检查项" min-width="200" />
        <el-table-column prop="checkType" label="检查类型" width="140">
          <template #default="{ row }">
            <el-tag :type="getCheckTypeTag(row.checkType)">
              {{ getCheckTypeText(row.checkType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target" label="检查对象" width="150" />
        <el-table-column prop="result" label="结果" width="100">
          <template #default="{ row }">
            <el-tag :type="getResultTag(row.result)">
              {{ getResultText(row.result) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkTime" label="检查时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewCheckDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.result === 'failed'"
              type="warning"
              link
              size="small"
              @click="rectify(row)"
            >
              整改
            </el-button>
            <el-button type="danger" link size="small" @click="viewViolations(row)">
              违规记录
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
          @size-change="loadChecks"
          @current-change="loadChecks"
        />
      </div>
    </el-card>

    <!-- 敏感数据加密检查 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">敏感数据加密检查</span>
          </template>
          <el-table :data="encryptionChecks" border stripe>
            <el-table-column prop="dataType" label="数据类型" width="150">
              <template #default="{ row }">
                <el-tag :type="getDataTypeTag(row.dataType)">
                  {{ row.dataType }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="fieldName" label="字段名" width="150" />
            <el-table-column prop="encryptionMethod" label="加密方式" width="120" />
            <el-table-column prop="isEncrypted" label="加密状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isEncrypted ? 'success' : 'danger'">
                  {{ row.isEncrypted ? '已加密' : '未加密' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="checkTime" label="检查时间" width="180" />
          </el-table>
        </el-card>
      </el-col>

      <!-- 数据导出审计 -->
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <span class="card-title">数据导出审计</span>
            <el-button type="primary" size="small" style="float: right;">
              <el-icon><Download /></el-icon>
              导出记录
            </el-button>
          </template>
          <el-table :data="exportAudits" border stripe>
            <el-table-column prop="exporter" label="导出人" width="120" />
            <el-table-column prop="dataType" label="数据类型" width="120" />
            <el-table-column prop="dataVolume" label="数据量" width="100" />
            <el-table-column prop="purpose" label="用途" min-width="150" show-overflow-tooltip />
            <el-table-column prop="exportTime" label="导出时间" width="180" />
            <el-table-column prop="approved" label="审批状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.approved ? 'success' : 'warning'">
                  {{ row.approved ? '已审批' : '待审批' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- GDPR/隐私政策合规检查 -->
    <el-card class="gdpr-card" shadow="always">
      <template #header>
        <div class="card-header">
          <span class="card-title">GDPR/隐私政策合规检查</span>
          <el-button type="success" @click="exportComplianceReport">
            <el-icon><Document /></el-icon>
            导出合规报告
          </el-button>
        </div>
      </template>

      <el-table :data="gdprChecks" border stripe>
        <el-table-column prop="item" label="检查项" min-width="250" />
        <el-table-column prop="requirement" label="合规要求" min-width="300" show-overflow-tooltip />
        <el-table-column prop="status" label="合规状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getComplianceStatusTag(row.status)">
              {{ getComplianceStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastCheckTime" label="最后检查时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewGdprDetail(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'non_compliant'"
              type="warning"
              link
              size="small"
              @click="fixGdprIssue(row)"
            >
              修复
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 违规记录和处理 -->
    <el-card class="violation-card" shadow="always">
      <template #header>
        <span class="card-title">违规记录和处理</span>
      </template>

      <el-table :data="violations" border stripe>
        <el-table-column prop="violationType" label="违规类型" width="150" />
        <el-table-column prop="description" label="违规描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="severity" label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityTag(row.severity)">
              {{ row.severity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="120" />
        <el-table-column prop="handleMeasure" label="处理措施" min-width="180" show-overflow-tooltip />
        <el-table-column prop="handleTime" label="处理时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'closed' ? 'success' : 'warning'">
              {{ row.status === 'closed' ? '已结案' : '处理中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  CircleCheckFilled,
  DocumentChecked,
  CircleCloseFilled,
  WarningFilled,
  Search,
  RefreshRight,
  Download,
  Document
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 统计信息
const stats = ref({
  passRate: 92,
  totalChecks: 156,
  failedChecks: 12,
  violations: 8
})

// 筛选条件
const filter = reactive({
  checkType: '',
  result: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 检查列表
const checks = ref([])
const encryptionChecks = ref([])
const exportAudits = ref([])
const gdprChecks = ref([])
const violations = ref([])
const loading = ref(false)

// 获取检查类型标签颜色
const getCheckTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    encryption: 'primary',
    export: 'success',
    gdpr: 'warning',
    privacy: 'danger'
  }
  return typeMap[type] || 'info'
}

// 获取检查类型文本
const getCheckTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    encryption: '敏感数据加密',
    export: '数据导出审计',
    gdpr: 'GDPR 合规',
    privacy: '隐私政策合规'
  }
  return typeMap[type] || type
}

// 获取结果标签颜色
const getResultTag = (result: string) => {
  const resultMap: Record<string, string> = {
    passed: 'success',
    failed: 'danger',
    pending: 'warning'
  }
  return resultMap[result] || 'info'
}

// 获取结果文本
const getResultText = (result: string) => {
  const resultMap: Record<string, string> = {
    passed: '通过',
    failed: '未通过',
    pending: '待整改'
  }
  return resultMap[result] || result
}

// 获取数据类型标签颜色
const getDataTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    '手机号': 'success',
    '身份证': 'danger',
    '银行卡': 'warning',
    '邮箱': 'primary'
  }
  return typeMap[type] || 'info'
}

// 获取合规状态标签颜色
const getComplianceStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    compliant: 'success',
    non_compliant: 'danger',
    partial: 'warning'
  }
  return statusMap[status] || 'info'
}

// 获取合规状态文本
const getComplianceStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    compliant: '合规',
    non_compliant: '不合规',
    partial: '部分合规'
  }
  return statusMap[status] || status
}

// 获取严重程度标签颜色
const getSeverityTag = (severity: string) => {
  const severityMap: Record<string, string> = {
    '低': 'info',
    '中': 'warning',
    '高': 'danger'
  }
  return severityMap[severity] || 'info'
}

// 加载合规检查列表
const loadChecks = async () => {
  loading.value = true
  try {
    // TODO: 调用 API
    checks.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      checkItem: `检查项${i + 1}`,
      checkType: ['encryption', 'export', 'gdpr', 'privacy'][Math.floor(Math.random() * 4)],
      target: ['用户数据', '订单数据', '支付数据'][Math.floor(Math.random() * 3)],
      result: ['passed', 'passed', 'passed', 'failed'][Math.floor(Math.random() * 4)],
      checkTime: new Date().toLocaleString(),
      standard: '符合 GDPR 第 25 条 - 数据保护设计',
      issues: Math.random() > 0.7 ? '发现未加密的敏感数据字段' : null,
      suggestions: [
        '建议对敏感数据进行加密存储',
        '建议完善数据访问日志',
        '建议更新隐私政策文档'
      ]
    }))
    pagination.total = 156
  } catch (error) {
    ElMessage.error('加载检查列表失败')
  } finally {
    loading.value = false
  }
}

// 加载加密检查
const loadEncryptionChecks = async () => {
  encryptionChecks.value = [
    { dataType: '手机号', fieldName: 'user.phone', encryptionMethod: 'AES-256', isEncrypted: true, checkTime: '2024-01-15 10:30:00' },
    { dataType: '身份证', fieldName: 'user.id_card', encryptionMethod: 'AES-256', isEncrypted: true, checkTime: '2024-01-15 10:30:00' },
    { dataType: '银行卡', fieldName: 'payment.card_no', encryptionMethod: 'AES-256', isEncrypted: false, checkTime: '2024-01-15 10:30:00' },
    { dataType: '邮箱', fieldName: 'user.email', encryptionMethod: 'AES-128', isEncrypted: true, checkTime: '2024-01-15 10:30:00' }
  ]
}

// 加载导出审计
const loadExportAudits = async () => {
  exportAudits.value = [
    { exporter: '张三', dataType: '用户数据', dataVolume: '1000 条', purpose: '数据分析', exportTime: '2024-01-14 15:20:00', approved: true },
    { exporter: '李四', dataType: '订单数据', dataVolume: '500 条', purpose: '报表生成', exportTime: '2024-01-14 14:10:00', approved: true },
    { exporter: '王五', dataType: '财务数据', dataVolume: '200 条', purpose: '财务审计', exportTime: '2024-01-13 09:30:00', approved: false }
  ]
}

// 加载 GDPR 检查
const loadGdprChecks = async () => {
  gdprChecks.value = [
    { item: '用户同意管理', requirement: '必须获得用户明确同意才能收集和处理个人数据', status: 'compliant', lastCheckTime: '2024-01-15 09:00:00' },
    { item: '数据访问权', requirement: '用户有权访问其个人数据并获得副本', status: 'compliant', lastCheckTime: '2024-01-15 09:00:00' },
    { item: '被遗忘权', requirement: '用户有权要求删除其个人数据', status: 'partial', lastCheckTime: '2024-01-15 09:00:00' },
    { item: '数据可携带权', requirement: '用户有权获取并以结构化格式转移其数据', status: 'non_compliant', lastCheckTime: '2024-01-15 09:00:00' }
  ]
}

// 加载违规记录
const loadViolations = async () => {
  violations.value = [
    { violationType: '未授权访问', description: '发现未授权访问用户数据的行为', severity: '高', handler: '管理员', handleMeasure: '已封禁账号并加强权限验证', handleTime: '2024-01-10 16:00:00', status: 'closed' },
    { violationType: '数据泄露', description: '部分用户手机号未加密存储', severity: '中', handler: '安全团队', handleMeasure: '已加密所有敏感数据', handleTime: '2024-01-12 10:00:00', status: 'closed' },
    { violationType: '超范围收集', description: '收集了非必要的用户信息', severity: '低', handler: '产品团队', handleMeasure: '已优化数据收集策略', handleTime: '2024-01-14 14:00:00', status: 'handling' }
  ]
}

// 执行合规检查
const runComplianceCheck = async () => {
  ElMessageBox.confirm('确定要执行全面合规检查吗？这可能需要几分钟时间。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    try {
      // TODO: 调用 API
      await new Promise(resolve => setTimeout(resolve, 2000))
      ElMessage.success('合规检查完成，发现 3 个问题项')
      loadChecks()
    } catch (error) {
      ElMessage.error('检查失败')
    } finally {
      loading.value = false
    }
  }).catch(() => {})
}

// 查看详情
const viewCheckDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>检查项：</strong>${row.checkItem}</p>
      <p><strong>检查类型：</strong>${getCheckTypeText(row.checkType)}</p>
      <p><strong>检查对象：</strong>${row.target}</p>
      <p><strong>结果：</strong>${getResultText(row.result)}</p>
      <p><strong>检查时间：</strong>${row.checkTime}</p>
      <p><strong>合规标准：</strong>${row.standard}</p>
      <p><strong>问题描述：</strong>${row.issues || '无'}</p>
    </div>
  `, '检查详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 整改
const rectify = (row: any) => {
  ElMessageBox.prompt('请输入整改措施', '整改', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入整改措施'
  }).then(async ({ value }) => {
    // TODO: 调用 API
    ElMessage.success('整改成功')
    loadChecks()
  }).catch(() => {})
}

// 查看违规记录
const viewViolations = (row: any) => {
  ElMessageBox.alert('违规记录已在下方表格中显示', '违规记录', {
    confirmButtonText: '关闭'
  })
}

// 查看 GDPR 详情
const viewGdprDetail = (row: any) => {
  ElMessageBox.alert(`
    <div style="text-align: left;">
      <p><strong>检查项：</strong>${row.item}</p>
      <p><strong>合规要求：</strong>${row.requirement}</p>
      <p><strong>合规状态：</strong>${getComplianceStatusText(row.status)}</p>
      <p><strong>最后检查时间：</strong>${row.lastCheckTime}</p>
    </div>
  `, 'GDPR 合规详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '关闭'
  })
}

// 修复 GDPR 问题
const fixGdprIssue = (row: any) => {
  ElMessageBox.confirm('确定要修复该 GDPR 合规问题吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // TODO: 调用 API
    ElMessage.success('修复成功')
    loadGdprChecks()
  }).catch(() => {})
}

// 导出合规报告
const exportComplianceReport = async () => {
  try {
    // TODO: 调用 API
    ElMessage.success('合规报告已导出')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  loadChecks()
  loadEncryptionChecks()
  loadExportAudits()
  loadGdprChecks()
  loadViolations()
})
</script>

<style scoped lang="scss">
.compliance-container {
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
  
  .check-card,
  .gdpr-card,
  .violation-card {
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
    
    .check-detail {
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
  
  .chart-row {
    margin-bottom: 20px;
  }
}
</style>
