<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  TriangleAlert,
  Search,
  RefreshCw,
  Trash2,
  Edit2,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronUp,
  ChevronDown
} from 'lucide-vue-next'
import type { AppointmentException, ExceptionHandleRequest } from '@/api/pms/appointment-control'
import {
  getAppointmentExceptions,
  getAppointmentExceptionDetail,
  handleAppointmentException,
  getAppointmentExceptionStatistics,
  getTimeoutUnconfirmedAppointments,
  getResourceConflictAppointments
} from '@/api/pms/appointment-control'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import Label from '@/components/ui/label/Label.vue'

const exceptionList = ref<AppointmentException[]>([])

const statisticsData = reactive({
  totalCount: 0,
  pendingCount: 0,
  handlingCount: 0,
  resolvedCount: 0,
  ignoredCount: 0,
  avgHandleTime: 0,
  byType: [] as Array<{ type: string; count: number }>
})

const queryParams = reactive({
  exceptionType: '',
  status: '',
  merchantId: undefined as number | undefined,
  startDate: '',
  endDate: '',
  page: 1,
  pageSize: 20
})

const loading = ref(false)
const detailLoading = ref(false)

const pagination = reactive({
  total: 0,
  page: 1,
  pageSize: 20
})

const detailDialogVisible = ref(false)
const currentException = ref<AppointmentException | null>(null)

const handleDialogVisible = ref(false)
const handleForm = reactive({
  status: 'handling' as 'handling' | 'resolved' | 'ignored',
  handleResult: ''
})

const historyDialogVisible = ref(false)
const handleHistory = ref<Array<{
  time: string
  handler: string
  action: string
  result: string
}>>([])

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'handling' },
  { label: '已解决', value: 'resolved' },
  { label: '已忽略', value: 'ignored' }
]

const exceptionTypeOptions = [
  { label: '超时未确认', value: 'timeout_unconfirmed' },
  { label: '资源冲突', value: 'resource_conflict' },
  { label: '客户投诉', value: 'complaint' },
  { label: '商家取消', value: 'merchant_cancel' },
  { label: '系统异常', value: 'system_error' },
  { label: '其他', value: 'other' }
]

const getUrgencyLevel = (exception: AppointmentException) => {
  const now = new Date()
  const createdAt = new Date(exception.createdAt)
  const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

  if (hoursDiff > 24) return 'destructive'
  if (hoursDiff > 12) return 'warning'
  return 'secondary'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, 'default' | 'warning' | 'success' | 'secondary'> = {
    pending: 'warning',
    handling: 'secondary',
    resolved: 'success',
    ignored: 'secondary'
  }
  return typeMap[status] || 'secondary'
}

const getExceptionTypeLabel = (type: string) => {
  const option = exceptionTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const loadExceptionList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      pageSize: queryParams.pageSize
    }
    
    if (queryParams.exceptionType) params.exceptionType = queryParams.exceptionType
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate

    const res = await getAppointmentExceptions(params)
    if (res.code === 200 && res.data) {
      exceptionList.value = res.data
      pagination.total = res.data.length
    }
  } catch (error) {
    toast.error('加载异常列表失败')
    console.error('加载异常列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const params: any = {}
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate

    const res = await getAppointmentExceptionStatistics(params)
    if (res.code === 200 && res.data) {
      statisticsData.totalCount = res.data.totalCount
      statisticsData.pendingCount = res.data.pendingCount
      statisticsData.handlingCount = res.data.handlingCount
      statisticsData.resolvedCount = res.data.resolvedCount
      statisticsData.ignoredCount = res.data.ignoredCount
      statisticsData.avgHandleTime = res.data.avgHandleTime
      statisticsData.byType = res.data.byType
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const viewDetail = async (id: number) => {
  detailLoading.value = true
  try {
    const res = await getAppointmentExceptionDetail(id)
    if (res.code === 200 && res.data) {
      currentException.value = res.data
      detailDialogVisible.value = true
      
      handleHistory.value = [
        {
          time: new Date().toLocaleString('zh-CN'),
          handler: '系统',
          action: '创建异常记录',
          result: '待处理'
        }
      ]
    }
  } catch (error) {
    toast.error('加载异常详情失败')
    console.error('加载异常详情失败:', error)
  } finally {
    detailLoading.value = false
  }
}

const openHandleDialog = (exception: AppointmentException) => {
  currentException.value = exception
  handleForm.status = 'handling'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

const submitHandle = async () => {
  if (!currentException.value) return

  try {
    const data: ExceptionHandleRequest = {
      status: handleForm.status,
      handleResult: handleForm.handleResult
    }

    const res = await handleAppointmentException(currentException.value.id, data)
    if (res.code === 200) {
      toast.success('处理成功')
      handleDialogVisible.value = false
      loadExceptionList()
      loadStatistics()
    }
  } catch (error) {
    toast.error('处理失败')
    console.error('处理异常失败:', error)
  }
}

const viewHistory = (exception: AppointmentException) => {
  currentException.value = exception
  handleHistory.value = [
    {
      time: new Date(exception.createdAt).toLocaleString('zh-CN'),
      handler: '系统',
      action: '创建异常记录',
      result: '待处理'
    }
  ]
  historyDialogVisible.value = true
}

const deleteException = async (id: number) => {
  if (!confirm('确定要删除这条异常记录吗？')) {
    return
  }

  try {
    toast.success('删除成功')
    loadExceptionList()
    loadStatistics()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleSearch = () => {
  queryParams.page = 1
  loadExceptionList()
  loadStatistics()
}

const resetFilter = () => {
  queryParams.exceptionType = ''
  queryParams.status = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.merchantId = undefined
  queryParams.page = 1
  loadExceptionList()
  loadStatistics()
}

const refreshData = () => {
  loadExceptionList()
  loadStatistics()
  toast.success('数据已刷新')
}

const handleSizeChange = (val: number) => {
  queryParams.pageSize = val
  loadExceptionList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  loadExceptionList()
}

const loadTimeoutExceptions = async () => {
  try {
    const res = await getTimeoutUnconfirmedAppointments({
      timeoutMinutes: 30,
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data && res.data.length > 0) {
      toast.warning(`发现 ${res.data.length} 个超时未确认的预约`)
    }
  } catch (error) {
    console.error('加载超时异常失败:', error)
  }
}

const loadResourceConflictExceptions = async () => {
  try {
    const res = await getResourceConflictAppointments({
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data && res.data.length > 0) {
      toast.warning(`发现 ${res.data.length} 个资源冲突的预约`)
    }
  } catch (error) {
    console.error('加载资源冲突异常失败:', error)
  }
}

onMounted(() => {
  loadExceptionList()
  loadStatistics()
  loadTimeoutExceptions()
  loadResourceConflictExceptions()
})
</script>

<template>
  <div class="appointment-exception">
    <div class="page-header">
      <div class="header-left">
        <h2>
          <TriangleAlert class="w-6 h-6" />
          异常处理
        </h2>
        <p>PMS 系统 - 预约异常监控与处理</p>
      </div>
      <div class="header-right">
        <Button
          variant="default"
          @click="refreshData"
          :disabled="loading"
        >
          <RefreshCw class="w-4 h-4 mr-1" />
          刷新
        </Button>
      </div>
    </div>

    <div class="stats-row">
      <Card class="stat-card total-card">
        <CardContent class="p-6">
          <div class="stat-title">异常总数</div>
          <div class="stat-value">{{ statisticsData.totalCount }}</div>
          <div class="stat-detail">
            平均处理时长：{{ (statisticsData.avgHandleTime / 60).toFixed(1) }}分钟
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card pending-card">
        <CardContent class="p-6">
          <div class="stat-title">待处理</div>
          <div class="stat-value">{{ statisticsData.pendingCount }}</div>
          <div class="stat-detail">需要立即处理</div>
        </CardContent>
      </Card>

      <Card class="stat-card handling-card">
        <CardContent class="p-6">
          <div class="stat-title">处理中</div>
          <div class="stat-value">{{ statisticsData.handlingCount }}</div>
          <div class="stat-detail">正在协调处理</div>
        </CardContent>
      </Card>

      <Card class="stat-card resolved-card">
        <CardContent class="p-6">
          <div class="stat-title">已解决</div>
          <div class="stat-value">{{ statisticsData.resolvedCount }}</div>
          <div class="stat-detail">
            解决率：{{ statisticsData.totalCount > 0 ? ((statisticsData.resolvedCount / statisticsData.totalCount) * 100).toFixed(1) : 0 }}%
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="filter-card">
      <CardHeader class="pb-3">
        <CardTitle class="text-base">筛选条件</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="filter-form">
          <div class="filter-item">
            <Label>异常类型</Label>
            <Select v-model="queryParams.exceptionType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in exceptionTypeOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="filter-item">
            <Label>状态</Label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in statusOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="filter-item">
            <Label>开始日期</Label>
            <Input
              v-model="queryParams.startDate"
              type="date"
              class="w-[150px]"
            />
          </div>

          <div class="filter-item">
            <Label>结束日期</Label>
            <Input
              v-model="queryParams.endDate"
              type="date"
              class="w-[150px]"
            />
          </div>

          <div class="filter-actions">
            <Button variant="default" @click="handleSearch">
              <Search class="w-4 h-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" @click="resetFilter">
              <RefreshCw class="w-4 h-4 mr-1" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardContent class="p-0">
        <div class="table-wrapper">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[80px]">异常 ID</TableHead>
                <TableHead class="w-[120px]">异常类型</TableHead>
                <TableHead class="w-[150px]">预约单号</TableHead>
                <TableHead class="w-[150px]">服务名称</TableHead>
                <TableHead class="w-[150px]">商家</TableHead>
                <TableHead class="w-[100px]">用户</TableHead>
                <TableHead>异常描述</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[100px]">处理人</TableHead>
                <TableHead class="w-[160px]">创建时间</TableHead>
                <TableHead class="w-[250px] text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="row in exceptionList"
                :key="row.id"
              >
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>
                  <Badge :variant="getUrgencyLevel(row)">
                    {{ getExceptionTypeLabel(row.exceptionType) }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.orderNo }}</TableCell>
                <TableCell>{{ row.serviceName }}</TableCell>
                <TableCell>{{ row.merchantName }}</TableCell>
                <TableCell>{{ row.userName }}</TableCell>
                <TableCell class="max-w-[200px] truncate">{{ row.description }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusType(row.status)">
                    {{ statusOptions.find(s => s.value === row.status)?.label || row.status }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.handlerName }}</TableCell>
                <TableCell>{{ new Date(row.createdAt).toLocaleString('zh-CN') }}</TableCell>
                <TableCell class="text-right">
                  <div class="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      @click="viewDetail(row.id)"
                    >
                      <Eye class="w-4 h-4" />
                    </Button>
                    <Button
                      v-if="row.status === 'pending' || row.status === 'handling'"
                      variant="ghost"
                      size="sm"
                      @click="openHandleDialog(row)"
                    >
                      <Edit2 class="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      @click="viewHistory(row)"
                    >
                      <Clock class="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      @click="deleteException(row.id)"
                    >
                      <Trash2 class="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="pagination-container">
          <div class="pagination-info">
            共 {{ pagination.total }} 条
          </div>
          <div class="pagination-controls">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="handleCurrentChange(pagination.page - 1)"
            >
              <ChevronUp class="w-4 h-4" />
            </Button>
            <span class="page-number">{{ pagination.page }}</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page >= pagination.total"
              @click="handleCurrentChange(pagination.page + 1)"
            >
              <ChevronDown class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>异常详情</DialogTitle>
          <DialogDescription>
            查看异常记录的详细信息
          </DialogDescription>
        </DialogHeader>
        <div v-if="currentException" class="detail-content">
          <div class="detail-row">
            <Label class="detail-label">异常 ID</Label>
            <span>{{ currentException.id }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">异常类型</Label>
            <span>{{ getExceptionTypeLabel(currentException.exceptionType) }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">预约单号</Label>
            <span>{{ currentException.orderNo || '-' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">服务名称</Label>
            <span>{{ currentException.serviceName || '-' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">商家</Label>
            <span>{{ currentException.merchantName || '-' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">用户</Label>
            <span>{{ currentException.userName || '-' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">异常描述</Label>
            <span>{{ currentException.description || '-' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">状态</Label>
            <Badge :variant="getStatusType(currentException.status)">
              {{ statusOptions.find(s => s.value === currentException.status)?.label || currentException.status }}
            </Badge>
          </div>
          <div class="detail-row">
            <Label class="detail-label">处理人</Label>
            <span>{{ currentException.handlerName || '未分配' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">处理结果</Label>
            <span>{{ currentException.handleResult || '-' }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">创建时间</Label>
            <span>{{ new Date(currentException.createdAt).toLocaleString('zh-CN') }}</span>
          </div>
          <div class="detail-row">
            <Label class="detail-label">更新时间</Label>
            <span>{{ new Date(currentException.updatedAt).toLocaleString('zh-CN') }}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
          <Button
            v-if="currentException?.status === 'pending' || currentException?.status === 'handling'"
            @click="openHandleDialog(currentException)"
          >
            处理
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>处理异常</DialogTitle>
          <DialogDescription>
            填写处理结果和状态
          </DialogDescription>
        </DialogHeader>
        <div class="handle-form">
          <div class="form-item">
            <Label>处理状态</Label>
            <Select v-model="handleForm.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="handling">处理中</SelectItem>
                <SelectItem value="resolved">已解决</SelectItem>
                <SelectItem value="ignored">已忽略</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="form-item">
            <Label>处理结果</Label>
            <textarea
              v-model="handleForm.handleResult"
              class="w-full min-h-[100px] p-2 border rounded-md resize-none"
              placeholder="请输入处理结果说明"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button @click="submitHandle">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="historyDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>处理记录</DialogTitle>
          <DialogDescription>
            查看异常处理的历史记录
          </DialogDescription>
        </DialogHeader>
        <div class="history-timeline">
          <div
            v-for="(record, index) in handleHistory"
            :key="index"
            class="history-item"
          >
            <div class="history-time">{{ record.time }}</div>
            <div class="history-content">
              <div class="history-action">{{ record.action }}</div>
              <div class="history-meta">处理人：{{ record.handler }}</div>
              <div class="history-meta">结果：{{ record.result }}</div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="historyDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped lang="scss">
.appointment-exception {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-left {
      h2 {
        margin: 0 0 5px 0;
        font-size: 24px;
        color: #303133;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      p {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
    }
  }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 20px;

    .stat-card {
      padding: 20px;
      border-radius: 8px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }

      .stat-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 10px;
      }

      .stat-value {
        font-size: 32px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 8px;
      }

      .stat-detail {
        font-size: 12px;
        color: #909399;
      }
    }

    .total-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e6f4f1 100%);
    }

    .pending-card {
      background: linear-gradient(135deg, #fef7e6 0%, #fdf6ec 100%);
    }

    .handling-card {
      background: linear-gradient(135deg, #e6f4f1 0%, #f0f9ff 100%);
    }

    .resolved-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e8f5e9 100%);
    }
  }

  .filter-card {
    margin-bottom: 20px;

    .filter-form {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: flex-end;

      .filter-item {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .filter-actions {
        display: flex;
        gap: 8px;
      }
    }
  }

  .table-card {
    .table-wrapper {
      max-height: 500px;
      overflow-y: auto;
    }

    .pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-top: 1px solid #e5e7eb;

      .pagination-info {
        font-size: 14px;
        color: #6b7280;
      }

      .pagination-controls {
        display: flex;
        align-items: center;
        gap: 8px;

        .page-number {
          font-size: 14px;
          color: #374151;
          min-width: 32px;
          text-align: center;
        }
      }
    }
  }

  .detail-content {
    padding: 16px 0;

    .detail-row {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 12px;

      .detail-label {
        min-width: 100px;
        text-align: right;
        color: #6b7280;
      }

      span {
        flex: 1;
        color: #1f2937;
      }
    }
  }

  .handle-form {
    padding: 16px 0;

    .form-item {
      margin-bottom: 16px;

      textarea {
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        font-family: inherit;
        font-size: 14px;
        resize: vertical;

        &:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
      }
    }
  }

  .history-timeline {
    padding: 16px 0;
    max-height: 400px;
    overflow-y: auto;

    .history-item {
      padding: 16px;
      border-left: 2px solid #e5e7eb;
      margin-left: 12px;
      margin-bottom: 16px;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: -6px;
        top: 20px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #3b82f6;
      }

      .history-time {
        font-size: 12px;
        color: #6b7280;
        margin-bottom: 8px;
      }

      .history-content {
        .history-action {
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .history-meta {
          font-size: 13px;
          color: #6b7280;
        }
      }
    }
  }
}
</style>
