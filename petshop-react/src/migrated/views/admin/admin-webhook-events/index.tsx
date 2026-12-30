// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-webhook-events/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElDatePicker, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, RotateCcw } from '@/migration/compat/icons'
import { getWebhookEvents, retryWebhookEvent, type WebhookEvent } from '@/api/open-api/webhook'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const tableData = ref<WebhookEvent[]>([])

const searchForm = reactive({
  eventType: '',
  status: '',
  startTime: '',
  endTime: ''
})

const dateRange = ref<[Date, Date] | null>(null)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getWebhookEvents(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取事件列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.eventType = ''
  searchForm.status = ''
  searchForm.startTime = ''
  searchForm.endTime = ''
  dateRange.value = null
  pagination.page = 1
  fetchData()
}

const handleRefresh = () => {
  fetchData()
}

const handleDateChange = (value: [Date, Date] | null) => {
  if (value) {
    searchForm.startTime = value[0].toISOString()
    searchForm.endTime = value[1].toISOString()
  } else {
    searchForm.startTime = ''
    searchForm.endTime = ''
  }
}

const handleView = (row: WebhookEvent) => {
  router.push(`/admin/webhook-events/detail?id=${row.id}`)
}

const handleRetry = async (row: WebhookEvent) => {
  try {
    await retryWebhookEvent(row.id)
    ElMessage.success('重试请求已发送')
    fetchData()
  } catch (error) {
    ElMessage.error('重试失败')
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    sent: 'success',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待发送',
    sent: '已发送',
    failed: '发送失败'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-e2apu8 app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >Webhook 事件监控</span>
<ElButton type={"primary"} onClick={handleRefresh}><ElIcon ><RefreshCw  /></ElIcon>
 刷新 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"事件类型"}><ElInput modelValue={searchForm.eventType} onUpdate={(v) => { searchForm.eventType = v }} placeholder={"请输入事件类型"} clearable={true} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"待发送"} value={"pending"} />
<ElOption label={"已发送"} value={"sent"} />
<ElOption label={"发送失败"} value={"failed"} /></ElSelect></ElFormItem>
<ElFormItem label={"时间范围"}><ElDatePicker modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v }} type={"datetimerange"} range-separator={"至"} start-placeholder={"开始时间"} end-placeholder={"结束时间"} onChange={handleDateChange} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={tableData.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"事件 ID"} width={"100"} />
<ElTableColumn prop={"eventType"} label={"事件类型"} min-width={"180"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{getStatusText(row.status)}</ElTag></>)} />
<ElTableColumn prop={"attempts"} label={"重试次数"} width={"80"} />
<ElTableColumn prop={"lastAttemptAt"} label={"最后尝试时间"} width={"180"} />
<ElTableColumn prop={"nextRetryAt"} label={"下次重试时间"} width={"180"} />
<ElTableColumn prop={"createdAt"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"180"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleView(row) }}>详情</ElButton>
{row.status === 'failed' ? (<ElButton link={true} type={"warning"} onClick={(e) => { handleRetry(row) }}>重试</ElButton>) : null}</>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
