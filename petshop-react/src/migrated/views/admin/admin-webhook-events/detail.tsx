// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-webhook-events/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDialog, ElDivider, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getWebhookEventById, getWebhookDeliveryLogs, type WebhookEvent, type WebhookDeliveryLog } from '@/api/open-api/webhook'
import './detail.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const event = reactive<WebhookEvent>({
  id: 0,
  eventType: '',
  payload: {},
  status: 'pending',
  attempts: 0,
  lastAttemptAt: null,
  nextRetryAt: null,
  createdAt: ''
})

const logs = ref<WebhookDeliveryLog[]>([])
const logDialogVisible = ref(false)
const currentLog = ref<WebhookDeliveryLog | null>(null)

const fetchEventData = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('事件 ID 无效')
    return
  }

  try {
    const data = await getWebhookEventById(id)
    Object.assign(event, data)
  } catch (error) {
    ElMessage.error('获取事件详情失败')
  }
}

const fetchLogs = async () => {
  const id = Number(route.query.id)
  if (!id) return

  loading.value = true
  try {
    const data = await getWebhookDeliveryLogs(id)
    logs.value = data || []
  } catch (error) {
    ElMessage.error('获取推送日志失败')
  } finally {
    loading.value = false
  }
}

const handleViewLog = (row: WebhookDeliveryLog) => {
  currentLog.value = row
  logDialogVisible.value = true
}

const handleBack = () => {
  router.back()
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
  fetchEventData()
  fetchLogs()
})

    return { __jsx: () => (
<div className={"vs-iz16f1 app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >Webhook 事件详情</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElDescriptions title={"事件信息"} column={2} border={true}><ElDescriptionsItem label={"事件 ID"}>{event.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"事件类型"}>{event.eventType}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}><ElTag type={getStatusType(event.status)}>{getStatusText(event.status)}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"重试次数"}>{event.attempts}</ElDescriptionsItem>
<ElDescriptionsItem label={"最后尝试时间"}>{event.lastAttemptAt || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"下次重试时间"}>{event.nextRetryAt || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{event.createdAt}</ElDescriptionsItem>
<ElDescriptionsItem label={"Payload"} span={2}><pre style={["background: #f5f7fa; padding: 10px; border-radius: 4px; max-height: 300px; overflow: auto"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{JSON.stringify(event.payload, null, 2)}</pre></ElDescriptionsItem></ElDescriptions>
<ElDivider  />
<h3 >推送日志</h3>
<ElTable data={logs.value} loading={loading.value} style={["width: 100%; margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"日志 ID"} width={"80"} />
<ElTableColumn prop={"url"} label={"推送 URL"} min-width={"250"} show-overflow-tooltip={true} />
<ElTableColumn prop={"responseStatus"} label={"响应状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.responseStatus && row.responseStatus >= 200 && row.responseStatus < 300 ? 'success' : 'danger'}>{row.responseStatus || '-'}</ElTag></>)} />
<ElTableColumn prop={"duration"} label={"耗时 (ms)"} width={"100"} />
<ElTableColumn prop={"errorMessage"} label={"错误信息"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"createdAt"} label={"推送时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"100"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleViewLog(row) }}>详情</ElButton></>)} /></ElTable></ElCard>
<ElDialog modelValue={logDialogVisible.value} onUpdate={(v) => { logDialogVisible.value = v }} title={"推送日志详情"} width={"800px"}>{currentLog.value ? (<ElDescriptions column={1} border={true}><ElDescriptionsItem label={"请求 URL"}>{currentLog.value?.url}</ElDescriptionsItem>
<ElDescriptionsItem label={"请求头"}><pre >{JSON.stringify(currentLog.value?.requestHeaders, null, 2)}</pre></ElDescriptionsItem>
<ElDescriptionsItem label={"请求体"}><pre >{JSON.stringify(currentLog.value?.requestBody, null, 2)}</pre></ElDescriptionsItem>
<ElDescriptionsItem label={"响应状态"}>{currentLog.value?.responseStatus || '-'}</ElDescriptionsItem>
{currentLog.value?.responseHeaders ? (<ElDescriptionsItem label={"响应头"}><pre >{JSON.stringify(currentLog.value?.responseHeaders, null, 2)}</pre></ElDescriptionsItem>) : null}
{currentLog.value?.responseBody ? (<ElDescriptionsItem label={"响应体"}><pre >{JSON.stringify(currentLog.value?.responseBody, null, 2)}</pre></ElDescriptionsItem>) : null}
<ElDescriptionsItem label={"错误信息"}>{currentLog.value?.errorMessage || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"耗时"}>{currentLog.value?.duration}
 ms</ElDescriptionsItem></ElDescriptions>) : null}</ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
