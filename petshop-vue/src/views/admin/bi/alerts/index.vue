<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Bell,
  Warning,
  Edit,
  Delete,
  CopyDocument,
  VideoPlay,
  Switch,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import type { Alert, AlertRule } from '@/api/bi/alerts'
import {
  getAlerts,
  getAlertRules,
  deleteAlertRule,
  toggleAlertRule,
  testAlertRule,
  exportAlerts,
  acknowledgeAlert,
  resolveAlert
} from '@/api/bi/alerts'

const router = useRouter()
const loading = ref(false)
const alertList = ref<Alert[]>([])
const ruleList = ref<AlertRule[]>([])
const activeTab = ref('alerts')

const searchForm = reactive({
  keyword: '',
  type: '',
  level: '',
  status: '',
  category: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const loadAlerts = async () => {
  loading.value = true
  try {
    const res = await getAlerts({
      type: searchForm.type as any || undefined,
      level: searchForm.level as any || undefined,
      status: searchForm.status as any || undefined,
      category: searchForm.category as any || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    alertList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载告警列表失败')
  } finally {
    loading.value = false
  }
}

const loadRules = async () => {
  loading.value = true
  try {
    const res = await getAlertRules({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    ruleList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载告警规则失败')
  } finally {
    loading.value = false
  }
}

const handleAcknowledge = async (row: Alert) => {
  try {
    await acknowledgeAlert(row.id)
    ElMessage.success('确认成功')
    loadAlerts()
  } catch (error) {
    ElMessage.error('确认失败')
  }
}

const handleResolve = async (row: Alert) => {
  try {
    await resolveAlert(row.id)
    ElMessage.success('解决成功')
    loadAlerts()
  } catch (error) {
    ElMessage.error('解决失败')
  }
}

const handleDeleteRule = async (row: AlertRule) => {
  try {
    await ElMessageBox.confirm('确定要删除该告警规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteAlertRule(row.id)
    ElMessage.success('删除成功')
    loadRules()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleToggleRule = async (row: AlertRule) => {
  try {
    await toggleAlertRule(row.id, !row.enabled)
    ElMessage.success('状态更新成功')
    loadRules()
  } catch (error) {
    ElMessage.error('状态更新失败')
  }
}

const handleTestRule = async (row: AlertRule) => {
  try {
    const res = await testAlertRule(row.id)
    if (res.success) {
      ElMessage.success(res.message || '测试成功')
    } else {
      ElMessage.warning(res.message || '测试未触发告警')
    }
  } catch (error) {
    ElMessage.error('测试失败')
  }
}

const handleCopyRule = (row: AlertRule) => {
  router.push({
    name: 'bi-alerts-create',
    query: { copyFrom: row.id }
  })
}

const handleEditRule = (row: AlertRule) => {
  router.push({
    name: 'bi-alerts-create',
    query: { edit: row.id }
  })
}

const handleCreateRule = () => {
  router.push({ name: 'bi-alerts-create' })
}

const handleExport = async () => {
  try {
    const res = await exportAlerts({
      type: searchForm.type || undefined,
      level: searchForm.level || undefined,
      status: searchForm.status || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      format: 'excel'
    })
    
    if (res.downloadUrl) {
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      link.click()
      ElMessage.success('导出成功')
    }
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const getLevelTagType = (level: string) => {
  const types: Record<string, any> = {
    critical: 'danger',
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[level] || 'info'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    critical: '严重',
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[level] || level
}

const getStatusTagType = (status: string) => {
  const types: Record<string, any> = {
    active: 'danger',
    acknowledged: 'warning',
    resolved: 'success',
    suppressed: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '活跃',
    acknowledged: '已确认',
    resolved: '已解决',
    suppressed: '已抑制'
  }
  return texts[status] || status
}

const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    type: '',
    level: '',
    status: '',
    category: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  if (activeTab.value === 'alerts') {
    loadAlerts()
  } else {
    loadRules()
  }
}

onMounted(() => {
  loadAlerts()
  loadRules()
})
</script>

<template>
  <div class="bi-alerts">
    <h2 class="page-title">预警中心</h2>

    <el-tabs v-model="activeTab" class="mb-4">
      <el-tab-pane label="告警列表" name="alerts" />
      <el-tab-pane label="告警规则" name="rules" />
    </el-tabs>

    <el-card shadow="hover" v-if="activeTab === 'alerts'">
      <div class="toolbar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="关键字">
            <el-input v-model="searchForm.keyword" placeholder="告警标题/内容" clearable />
          </el-form-item>
          <el-form-item label="级别">
            <el-select v-model="searchForm.level" placeholder="请选择" clearable>
              <el-option label="严重" value="critical" />
              <el-option label="高" value="high" />
              <el-option label="中" value="medium" />
              <el-option label="低" value="low" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择" clearable>
              <el-option label="活跃" value="active" />
              <el-option label="已确认" value="acknowledged" />
              <el-option label="已解决" value="resolved" />
              <el-option label="已抑制" value="suppressed" />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="searchForm.type" placeholder="请选择" clearable>
              <el-option label="营收" value="revenue" />
              <el-option label="订单" value="order" />
              <el-option label="库存" value="inventory" />
              <el-option label="质量" value="quality" />
              <el-option label="合规" value="compliance" />
              <el-option label="系统" value="system" />
              <el-option label="安全" value="security" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.startDate"
              type="date"
              placeholder="开始日期"
              value-format="YYYY-MM-DD"
              style="width: 180px"
            />
            <span class="mx-2">至</span>
            <el-date-picker
              v-model="searchForm.endDate"
              type="date"
              placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadAlerts">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="actions">
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
          <el-button @click="loadAlerts">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="alertList" v-loading="loading" style="width: 100%; margin-top: 16px">
        <el-table-column prop="level" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" effect="dark">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="告警标题" />
        <el-table-column prop="message" label="告警内容" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="100">
          <template #default="{ row }">
            <el-tag size="small">
              {{ row.category === 'business' ? '业务' : row.category === 'technical' ? '技术' : row.category === 'security' ? '安全' : '合规' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="告警时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'active'"
              link
              type="warning"
              @click="handleAcknowledge(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.status !== 'resolved'"
              link
              type="success"
              @click="handleResolve(row)"
            >
              解决
            </el-button>
            <el-button link type="danger">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadAlerts"
        @current-change="loadAlerts"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-card shadow="hover" v-if="activeTab === 'rules'">
      <div class="toolbar">
        <div class="actions">
          <el-button type="primary" @click="handleCreateRule">
            <el-icon><Bell /></el-icon>
            新建规则
          </el-button>
          <el-button @click="loadRules">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="ruleList" v-loading="loading" style="width: 100%; margin-top: 16px">
        <el-table-column prop="name" label="规则名称" />
        <el-table-column prop="type" label="规则类型" />
        <el-table-column prop="category" label="分类" />
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'">
              {{ row.enabled ? '已启用' : '已禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="条件" width="200">
          <template #default="{ row }">
            <el-tag
              v-for="(condition, index) in row.conditions"
              :key="index"
              size="small"
              style="margin-right: 4px; margin-bottom: 4px"
            >
              {{ condition.metric }} {{ condition.operator }} {{ condition.threshold }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleToggleRule(row)">
              <el-icon><Switch /></el-icon>
              {{ row.enabled ? '禁用' : '启用' }}
            </el-button>
            <el-button link type="warning" @click="handleTestRule(row)">
              <el-icon><VideoPlay /></el-icon>
              测试
            </el-button>
            <el-button link type="primary" @click="handleEditRule(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button link type="success" @click="handleCopyRule(row)">
              <el-icon><CopyDocument /></el-icon>
              复制
            </el-button>
            <el-button link type="danger" @click="handleDeleteRule(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadRules"
        @current-change="loadRules"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<style scoped>
.bi-alerts {
  padding: 0;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #333;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 16px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.actions {
  display: flex;
  gap: 12px;
}

.mb-4 {
  margin-bottom: 16px;
}

.mx-2 {
  margin: 0 8px;
}
</style>
