<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Calendar,
  Clock,
  Bell,
  Document,
  Download,
  Delete,
  Edit,
  Plus,
  Refresh,
  Setting,
  View,
} from '@element-plus/icons-vue'
import type { Report, ReportInstance } from '@/api/bi/reports'
import {
  getReports,
  getReportInstances,
  generateReport,
  deleteReportInstance,
  updateReport,
} from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'

const route = useRoute()
const router = useRouter()
const reportsStore = useBiReportsStore()

const activeTab = ref('daily')
const loading = ref(false)
const dialogVisible = ref(false)
const configDialogVisible = ref(false)
const selectedReportId = ref<number | null>(null)

const reportList = ref<Report[]>([])
const instanceList = ref<ReportInstance[]>([])
const total = ref(0)

const searchForm = reactive({
  reportId: route.query.reportId ? Number(route.query.reportId) : undefined,
  status: '',
  dateRange: [] as string[],
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
})

const periodTypeMap: Record<string, string> = {
  daily: '日报',
  weekly: '周报',
  monthly: '月报',
  quarterly: '季报',
  yearly: '年报',
}

const statusMap: Record<string, string> = {
  pending: '待生成',
  generating: '生成中',
  completed: '已完成',
  failed: '失败',
}

const statusTagMap: Record<string, string> = {
  pending: 'info',
  generating: 'warning',
  completed: 'success',
  failed: 'danger',
}

const configForm = reactive({
  enabled: false,
  cron: '',
  recipients: [] as string[],
  emailEnabled: false,
  smsEnabled: false,
  recipientEmails: '',
  recipientPhones: '',
})

const tabs = [
  { label: '日报', value: 'daily' },
  { label: '周报', value: 'weekly' },
  { label: '月报', value: 'monthly' },
  { label: '年报', value: 'yearly' },
]

const fetchReports = async () => {
  loading.value = true
  try {
    const params: any = {
      type: activeTab.value,
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.reportId) params.reportId = searchForm.reportId
    if (searchForm.status) params.status = searchForm.status
    
    const res = await getReports(params)
    reportList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    ElMessage.error('获取报表列表失败')
  } finally {
    loading.value = false
  }
}

const fetchInstances = async (reportId: number) => {
  try {
    const res = await getReportInstances(reportId, {
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    instanceList.value = res.list || []
  } catch (error) {
    ElMessage.error('获取报表实例失败')
  }
}

const handleTabChange = () => {
  pagination.page = 1
  fetchReports()
}

const handleViewReport = (row: Report) => {
  router.push(`/admin/bi/reports/view?id=${row.id}`)
}

const handleEditReport = (row: Report) => {
  router.push(`/admin/bi/reports/create?id=${row.id}`)
}

const handleGenerateNow = async (row: Report) => {
  try {
    await generateReport(row.id, {
      format: 'pdf',
      includeCharts: true,
    })
    ElMessage.success('报表生成任务已提交')
    fetchReports()
  } catch (error: any) {
    ElMessage.error(error.message || '生成失败')
  }
}

const handleDownload = async (report: Report, instance: ReportInstance) => {
  try {
    await reportsStore.downloadReportFile(report.id, instance.id)
    ElMessage.success('下载成功')
  } catch (error: any) {
    ElMessage.error(error.message || '下载失败')
  }
}

const handleDeleteInstance = async (report: Report, instance: ReportInstance) => {
  try {
    await ElMessageBox.confirm('确定要删除该报表实例吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteReportInstance(report.id, instance.id)
    ElMessage.success('删除成功')
    fetchInstances(report.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleConfig = (row: Report) => {
  selectedReportId.value = row.id
  configForm.enabled = row.schedule?.enabled || false
  configForm.cron = row.schedule?.cron || ''
  configForm.recipients = row.schedule?.recipients || []
  configForm.recipientEmails = configForm.recipients.join(',')
  configForm.emailEnabled = configForm.enabled
  configForm.smsEnabled = false
  configDialogVisible.value = true
}

const handleSaveConfig = async () => {
  if (!selectedReportId.value) return
  
  try {
    const recipients = configForm.recipientEmails
      .split(',')
      .map((e) => e.trim())
      .filter((e) => e)
    
    await updateReport(selectedReportId.value, {
      schedule: {
        enabled: configForm.enabled,
        cron: configForm.cron,
        recipients,
      },
    })
    ElMessage.success('配置保存成功')
    configDialogVisible.value = false
    fetchReports()
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  }
}

const handleViewInstances = async (row: Report) => {
  selectedReportId.value = row.id
  await fetchInstances(row.id)
  dialogVisible.value = true
}

const formatCron = (cron: string) => {
  if (!cron) return '未配置'
  
  const parts = cron.split(' ')
  if (parts.length === 5) {
    const [minute, hour, day, month, week] = parts
    if (minute === '0' && hour === '9') {
      return '每天 09:00 生成'
    } else if (minute === '0' && hour === '0' && week === '1') {
      return '每周一 00:00 生成'
    } else if (minute === '0' && hour === '0' && day === '1') {
      return '每月 1 日 00:00 生成'
    }
  }
  return cron
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatPeriod = (instance: ReportInstance) => {
  if (!instance.startDate || !instance.endDate) return '-'
  const start = new Date(instance.startDate)
  const end = new Date(instance.endDate)
  return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`
}

onMounted(() => {
  fetchReports()
})
</script>

<template>
  <div class="scheduled-reports">
    <div class="page-header">
      <h2 class="page-title">定期报表</h2>
    </div>

    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <el-tabs v-model="activeTab" @tab-change="handleTabChange">
            <el-tab-pane
              v-for="tab in tabs"
              :key="tab.value"
              :label="tab.label"
              :name="tab.value"
            />
          </el-tabs>
          <div class="header-actions">
            <el-button @click="fetchReports">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="reportList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="报表名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="category" label="类别" width="80">
          <template #default="{ row }">
            <el-tag size="small">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="生成周期" width="100">
          <template #default="{ row }">
            {{ periodTypeMap[row.type] || row.type }}
          </template>
        </el-table-column>
        <el-table-column label="定时设置" width="150">
          <template #default="{ row }">
            <div v-if="row.schedule?.enabled">
              <el-tag type="success" size="small">已启用</el-tag>
              <div style="font-size: 12px; color: #999; margin-top: 4px">
                {{ formatCron(row.schedule.cron) }}
              </div>
            </div>
            <el-tag v-else type="info" size="small">未启用</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastGeneratedAt" label="最后生成时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.lastGeneratedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="nextGenerateAt" label="下次生成时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.nextGenerateAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewReport(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="handleEditReport(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button link type="success" size="small" @click="handleGenerateNow(row)">
              <el-icon><Document /></el-icon>
              立即生成
            </el-button>
            <el-button link type="warning" size="small" @click="handleConfig(row)">
              <el-icon><Setting /></el-icon>
              配置
            </el-button>
            <el-button link type="info" size="small" @click="handleViewInstances(row)">
              <el-icon><Calendar /></el-icon>
              历史
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="(size) => { pagination.pageSize = size; fetchReports() }"
          @current-change="fetchReports"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="报表历史"
      width="900px"
    >
      <el-table :data="instanceList" style="width: 100%">
        <el-table-column prop="id" label="实例 ID" width="80" />
        <el-table-column prop="period" label="统计周期" width="180">
          <template #default="{ row }">
            {{ formatPeriod(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagMap[row.status]" size="small">
              {{ statusMap[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fileSize" label="文件大小" width="100">
          <template #default="{ row }">
            {{ row.fileSize ? (row.fileSize / 1024).toFixed(2) + ' KB' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="generatedAt" label="生成时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.generatedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="downloadedCount" label="下载次数" width="80" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              size="small"
              @click="handleDownload({ id: row.reportId } as Report, row)"
              :disabled="row.status !== 'completed'"
            >
              <el-icon><Download /></el-icon>
              下载
            </el-button>
            <el-button
              link
              type="danger"
              size="small"
              @click="handleDeleteInstance({ id: row.reportId } as Report, row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog
      v-model="configDialogVisible"
      title="定期报表配置"
      width="600px"
    >
      <el-form :model="configForm" label-width="120px">
        <el-form-item label="启用定时生成">
          <el-switch v-model="configForm.enabled" />
        </el-form-item>
        <el-form-item label="生成时间" v-if="configForm.enabled">
          <el-input
            v-model="configForm.cron"
            placeholder="Cron 表达式，如：0 9 * * * (每天 9 点)"
          />
          <div class="form-tip">
            常用表达式：
            <br />
            每天 9 点：0 9 * * *
            <br />
            每周一 9 点：0 9 * * 1
            <br />
            每月 1 日 9 点：0 9 1 * *
          </div>
        </el-form-item>
        <el-form-item label="邮件通知" v-if="configForm.enabled">
          <el-switch v-model="configForm.emailEnabled" />
        </el-form-item>
        <el-form-item label="接收邮箱" v-if="configForm.enabled && configForm.emailEnabled">
          <el-input
            v-model="configForm.recipientEmails"
            placeholder="多个邮箱用逗号分隔"
          />
        </el-form-item>
        <el-form-item label="短信通知" v-if="configForm.enabled">
          <el-switch v-model="configForm.smsEnabled" />
        </el-form-item>
        <el-form-item label="接收手机" v-if="configForm.enabled && configForm.smsEnabled">
          <el-input
            v-model="configForm.recipientPhones"
            placeholder="多个手机号用逗号分隔"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="configDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveConfig">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.scheduled-reports {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
  line-height: 1.5;
}
</style>
