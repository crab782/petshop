<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  Calendar,
  Clock,
  FileText,
  Download,
  Trash2,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Eye,
} from 'lucide-vue-next'
import type { Report, ReportInstance } from '@/api/bi/reports'
import {
  getReports,
  getReportInstances,
  generateReport,
  deleteReportInstance,
  updateReport,
} from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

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
  startDate: '',
  endDate: ''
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

const statusBadgeClass: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-700',
  generating: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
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
    toast.error('获取报表列表失败')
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
    toast.error('获取报表实例失败')
  }
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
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
    toast.success('报表生成任务已提交')
    fetchReports()
  } catch (error: any) {
    toast.error(error.message || '生成失败')
  }
}

const handleDownload = async (report: Report, instance: ReportInstance) => {
  try {
    await reportsStore.downloadReportFile(report.id, instance.id)
    toast.success('下载成功')
  } catch (error: any) {
    toast.error(error.message || '下载失败')
  }
}

const handleDeleteInstance = async (report: Report, instance: ReportInstance) => {
  if (!confirm('确定要删除该报表实例吗？')) return
  
  try {
    await deleteReportInstance(report.id, instance.id)
    toast.success('删除成功')
    fetchInstances(report.id)
  } catch (error) {
    toast.error('删除失败')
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
    toast.success('配置保存成功')
    configDialogVisible.value = false
    fetchReports()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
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
  <div class="p-6">
    <h2 class="text-2xl font-bold text-gray-900 mb-6">定期报表</h2>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex gap-4 border-b border-gray-200 -mb-4">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              class="pb-3 px-1 text-sm font-medium transition-colors"
              :class="activeTab === tab.value ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'"
              @click="handleTabChange(tab.value)"
            >
              {{ tab.label }}
            </button>
          </div>
          <Button variant="outline" @click="fetchReports">
            <RefreshCw class="w-4 h-4 mr-2" />
            刷新
          </Button>
        </div>
      </CardHeader>
      <CardContent class="pt-6">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-16">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">报表名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">类别</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-24">生成周期</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-36">定时设置</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">最后生成时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">下次生成时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-72">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in reportList" :key="index" class="border-b last:border-0 hover:bg-gray-50">
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-900 truncate max-w-[180px]">{{ row.name }}</td>
                <td class="py-3 px-4">
                  <Badge variant="outline">{{ row.category }}</Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ periodTypeMap[row.type] || row.type }}</td>
                <td class="py-3 px-4">
                  <div v-if="row.schedule?.enabled">
                    <Badge class="bg-green-100 text-green-700">已启用</Badge>
                    <div class="text-xs text-gray-500 mt-1">{{ formatCron(row.schedule.cron) }}</div>
                  </div>
                  <Badge v-else variant="secondary">未启用</Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ formatDate(row.lastGeneratedAt) }}</td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ formatDate(row.nextGenerateAt) }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1 flex-wrap">
                    <Button variant="ghost" size="sm" @click="handleViewReport(row)">
                      <Eye class="w-4 h-4 mr-1" />
                      查看
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleEditReport(row)">
                      <Pencil class="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="ghost" size="sm" class="text-green-600" @click="handleGenerateNow(row)">
                      <FileText class="w-4 h-4 mr-1" />
                      立即生成
                    </Button>
                    <Button variant="ghost" size="sm" class="text-yellow-600" @click="handleConfig(row)">
                      <Settings class="w-4 h-4 mr-1" />
                      配置
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleViewInstances(row)">
                      <Calendar class="w-4 h-4 mr-1" />
                      历史
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <div class="flex gap-2 items-center">
            <Select v-model="pagination.pageSize" @update:model-value="fetchReports">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-gray-500">条/页</span>
            <div class="flex gap-1">
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchReports()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page * pagination.pageSize >= total" @click="pagination.page++; fetchReports()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-4xl">
        <DialogHeader>
          <DialogTitle>报表历史</DialogTitle>
        </DialogHeader>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">实例 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-44">统计周期</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-24">文件大小</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">生成时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">下载次数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-5 w-36">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in instanceList" :key="index" class="border-b last:border-0">
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ formatPeriod(row) }}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium" :class="statusBadgeClass[row.status]">
                    {{ statusMap[row.status] }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.fileSize ? (row.fileSize / 1024).toFixed(2) + ' KB' : '-' }}</td>
                <td class="py-3 px-4 text-sm text-gray-500">{{ formatDate(row.generatedAt) }}</td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ row.downloadedCount }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" :disabled="row.status !== 'completed'" @click="handleDownload({ id: row.reportId } as Report, row)">
                      <Download class="w-4 h-4 mr-1" />
                      下载
                    </Button>
                    <Button variant="ghost" size="sm" class="text-red-600" @click="handleDeleteInstance({ id: row.reportId } as Report, row)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="configDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>定期报表配置</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="flex items-center space-x-2">
            <Checkbox id="enabled" v-model:checked="configForm.enabled" />
            <Label for="enabled" class="cursor-pointer">启用定时生成</Label>
          </div>
          
          <div v-if="configForm.enabled" class="space-y-4">
            <div class="space-y-2">
              <Label for="cron">生成时间</Label>
              <Input id="cron" v-model="configForm.cron" placeholder="Cron 表达式，如：0 9 * * * (每天 9 点)" />
              <div class="text-xs text-gray-500">
                常用表达式：<br />
                每天 9 点：0 9 * * *<br />
                每周一 9 点：0 9 * * 1<br />
                每月 1 日 9 点：0 9 1 * *
              </div>
            </div>
            
            <div class="flex items-center space-x-2">
              <Checkbox id="emailEnabled" v-model:checked="configForm.emailEnabled" />
              <Label for="emailEnabled" class="cursor-pointer">邮件通知</Label>
            </div>
            
            <div v-if="configForm.emailEnabled" class="space-y-2">
              <Label for="emails">接收邮箱</Label>
              <Input id="emails" v-model="configForm.recipientEmails" placeholder="多个邮箱用逗号分隔" />
            </div>
            
            <div class="flex items-center space-x-2">
              <Checkbox id="smsEnabled" v-model:checked="configForm.smsEnabled" />
              <Label for="smsEnabled" class="cursor-pointer">短信通知</Label>
            </div>
            
            <div v-if="configForm.smsEnabled" class="space-y-2">
              <Label for="phones">接收手机</Label>
              <Input id="phones" v-model="configForm.recipientPhones" placeholder="多个手机号用逗号分隔" />
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-3 mt-6">
          <Button variant="outline" @click="configDialogVisible = false">取消</Button>
          <Button @click="handleSaveConfig">保存</Button>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
