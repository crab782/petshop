// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-webhook-subscriptions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElForm, ElFormItem, ElIcon, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RotateCcw, Plus } from '@/migration/compat/icons'
import { getWebhookSubscriptions, deleteWebhookSubscription, type WebhookSubscription } from '@/api/open-api/webhook'
import { getMyApplications, type Application } from '@/api/open-api/application'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const tableData = ref<WebhookSubscription[]>([])
const applications = ref<Application[]>([])

const searchForm = reactive({
  applicationId: undefined as number | undefined,
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchApplications = async () => {
  try {
    const data = await getMyApplications({})
    applications.value = data || []
  } catch (error) {
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getWebhookSubscriptions(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取订阅列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.applicationId = undefined
  searchForm.status = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  router.push('/developer/webhook-subscriptions/create')
}

const handleEdit = (row: WebhookSubscription) => {
  router.push(`/developer/webhook-subscriptions/create?id=${row.id}`)
}

const handleDelete = async (row: WebhookSubscription) => {
  try {
    await ElMessageBox.confirm('确定要删除该订阅吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteWebhookSubscription(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

onMounted(() => {
  fetchApplications()
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-rtr9wr app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >Webhook 订阅管理</span>
<ElButton type={"primary"} onClick={handleCreate}><ElIcon ><Plus  /></ElIcon>
 创建订阅 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"应用"}><ElSelect modelValue={searchForm.applicationId} onUpdate={(v) => { searchForm.applicationId = v }} placeholder={"选择应用"} clearable={true}>{(applications.value)?.map((app) => (<ElOption key={app.id} label={app.name} value={app.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"启用"} value={"active"} />
<ElOption label={"禁用"} value={"inactive"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={tableData.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"applicationName"} label={"所属应用"} min-width={"150"} />
<ElTableColumn prop={"eventTypes"} label={"订阅事件"} min-width={"250"} vSlotDefault={({ row }) => (<>{(row.eventTypes)?.map((type) => (<ElTag key={type} size={"small"} style={["margin-right: 5px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{type}</ElTag>))}</>)} />
<ElTableColumn prop={"callbackUrl"} label={"回调 URL"} min-width={"300"} show-overflow-tooltip={true} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'active' ? 'success' : 'info'}>{row.status === 'active' ? '启用' : '禁用'}</ElTag></>)} />
<ElTableColumn prop={"createdAt"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"180"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
