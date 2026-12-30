// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-applications/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDescriptions, ElDescriptionsItem, ElIcon, ElImage, ElRow, ElStatistic, ElTabPane, ElTable, ElTableColumn, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus } from '@/migration/compat/icons'
import { getApplicationById, type Application } from '@/api/open-api/application'
import { getApiKeys, type ApiKey } from '@/api/open-api/api-key'
import { getWebhookSubscriptions, type WebhookSubscription } from '@/api/open-api/webhook'
import { getApiStats, type ApiStats } from '@/api/open-api/stats'
import './detail.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const activeTab = ref('basic')
const loading = ref(false)
const statsLoading = ref(false)

const application = reactive<Application>({
  id: 0,
  name: '',
  description: '',
  icon: '',
  ownerId: 0,
  ownerName: '',
  category: '',
  status: 'pending',
  callbackUrl: '',
  ipWhitelist: [],
  createdAt: '',
  updatedAt: ''
})

const apiKeys = ref<ApiKey[]>([])
const webhooks = ref<WebhookSubscription[]>([])
const stats = ref<ApiStats>({
  applicationId: 0,
  applicationName: '',
  totalCalls: 0,
  successfulCalls: 0,
  failedCalls: 0,
  successRate: 0,
  avgResponseTime: 0,
  period: ''
})

const fetchApplication = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('应用 ID 无效')
    return
  }

  try {
    const data = await getApplicationById(id)
    Object.assign(application, data)
  } catch (error) {
    ElMessage.error('获取应用详情失败')
  }
}

const fetchApiKeys = async () => {
  const id = Number(route.query.id)
  if (!id) return

  loading.value = true
  try {
    const data = await getApiKeys({ applicationId: id })
    apiKeys.value = data || []
  } catch (error) {
  } finally {
    loading.value = false
  }
}

const fetchWebhooks = async () => {
  const id = Number(route.query.id)
  if (!id) return

  try {
    const data = await getWebhookSubscriptions({ applicationId: id })
    webhooks.value = data || []
  } catch (error) {
  }
}

const fetchStats = async () => {
  const id = Number(route.query.id)
  if (!id) return

  statsLoading.value = true
  try {
    const now = new Date()
    const monthAgo = new Date()
    monthAgo.setMonth(monthAgo.getMonth() - 1)

    const data = await getApiStats({
      applicationId: id,
      startTime: monthAgo.toISOString(),
      endTime: now.toISOString()
    })
    stats.value = data
  } catch (error) {
  } finally {
    statsLoading.value = false
  }
}

const handleEdit = () => {
  router.push(`/developer/applications/create?id=${application.id}`)
}

const handleCreateKey = () => {
  router.push(`/developer/api-keys/create?applicationId=${application.id}`)
}

const handleRotateKey = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('轮换密钥后，旧密钥将立即失效，确定继续？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥轮换成功')
    fetchApiKeys()
  } catch {
  }
}

const handleRevokeKey = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('确定要撤销该密钥吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥撤销成功')
    fetchApiKeys()
  } catch {
  }
}

const handleCreateWebhook = () => {
  router.push(`/developer/webhook-subscriptions/create?applicationId=${application.id}`)
}

const handleEditWebhook = (row: WebhookSubscription) => {
  router.push(`/developer/webhook-subscriptions/create?id=${row.id}`)
}

const handleDeleteWebhook = async (row: WebhookSubscription) => {
  try {
    await ElMessageBox.confirm('确定要删除该订阅吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchWebhooks()
  } catch {
  }
}

const handleBack = () => {
  router.back()
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '审核中',
    approved: '已上线',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchApplication()
  fetchApiKeys()
  fetchWebhooks()
  fetchStats()
})

    return { __jsx: () => (
<div className={"vs-cdviwr app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >应用详情</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElTabs modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }}><ElTabPane label={"基本信息"} name={"basic"}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"应用 ID"}>{application.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"应用名称"}>{application.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"图标"}>{application.icon ? (<ElImage src={application.icon} previewSrcList={[application.icon]} style={["width: 80px; height: 80px; border-radius: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null}</ElDescriptionsItem>
<ElDescriptionsItem label={"分类"}>{application.category}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}><ElTag type={getStatusType(application.status)}>{getStatusText(application.status)}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{application.createdAt}</ElDescriptionsItem>
<ElDescriptionsItem label={"描述"} span={2}>{application.description}</ElDescriptionsItem>
<ElDescriptionsItem label={"回调地址"} span={2}>{application.callbackUrl}</ElDescriptionsItem>
<ElDescriptionsItem label={"IP 白名单"} span={2}>{(application.ipWhitelist)?.map((ip) => (<ElTag key={ip} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{ip}</ElTag>))}</ElDescriptionsItem></ElDescriptions>
<div style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElButton type={"primary"} onClick={handleEdit}>编辑应用</ElButton></div></ElTabPane>
<ElTabPane label={"密钥管理"} name={"keys"}><ElButton type={"primary"} onClick={handleCreateKey} style={["margin-bottom: 15px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon ><Plus  /></ElIcon>
 创建密钥 </ElButton>
<ElTable data={apiKeys.value} loading={loading.value}><ElTableColumn prop={"keyName"} label={"密钥名称"} min-width={"150"} />
<ElTableColumn prop={"apiKey"} label={"API Key"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"type"} label={"类型"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.type === 'production' ? 'danger' : 'warning'} size={"small"}>{row.type === 'production' ? '生产' : '测试'}</ElTag></>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'active' ? 'success' : 'danger'} size={"small"}>{row.status === 'active' ? '启用' : '禁用'}</ElTag></>)} />
<ElTableColumn prop={"expiresAt"} label={"过期时间"} width={"180"} />
<ElTableColumn prop={"lastUsedAt"} label={"最后使用"} width={"180"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"warning"} onClick={(e) => { handleRotateKey(row) }}>轮换</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleRevokeKey(row) }}>撤销</ElButton></>)} /></ElTable></ElTabPane>
<ElTabPane label={"调用统计"} name={"stats"}><div loading={statsLoading.value}><ElRow gutter={20} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={6}><ElStatistic title={"总调用次数"} value={stats.value?.totalCalls} /></ElCol>
<ElCol span={6}><ElStatistic title={"成功调用"} value={stats.value?.successfulCalls} /></ElCol>
<ElCol span={6}><ElStatistic title={"失败调用"} value={stats.value?.failedCalls} /></ElCol>
<ElCol span={6}><ElStatistic title={"成功率"} value={stats.value?.successRate} suffix={"%"} /></ElCol></ElRow>
<ElRow gutter={20}><ElCol span={12}><ElStatistic title={"平均响应时间"} value={stats.value?.avgResponseTime} suffix={"ms"} /></ElCol></ElRow></div></ElTabPane>
<ElTabPane label={"Webhook 订阅"} name={"webhooks"}><ElButton type={"primary"} onClick={handleCreateWebhook} style={["margin-bottom: 15px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon ><Plus  /></ElIcon>
 创建订阅 </ElButton>
<ElTable data={webhooks.value} loading={loading.value}><ElTableColumn prop={"eventTypes"} label={"事件类型"} min-width={"200"} vSlotDefault={({ row }) => (<>{(row.eventTypes)?.map((type) => (<ElTag key={type} size={"small"} style={["margin-right: 5px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{type}</ElTag>))}</>)} />
<ElTableColumn prop={"callbackUrl"} label={"回调 URL"} min-width={"250"} show-overflow-tooltip={true} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'active' ? 'success' : 'info'} size={"small"}>{row.status === 'active' ? '启用' : '禁用'}</ElTag></>)} />
<ElTableColumn prop={"createdAt"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"150"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleEditWebhook(row) }}>编辑</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleDeleteWebhook(row) }}>删除</ElButton></>)} /></ElTable></ElTabPane></ElTabs></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
