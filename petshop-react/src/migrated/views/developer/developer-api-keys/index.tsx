// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-api-keys/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElForm, ElFormItem, ElIcon, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RotateCcw, Plus } from '@/migration/compat/icons'
import { getApiKeys, deleteApiKey, type ApiKey } from '@/api/open-api/api-key'
import { getMyApplications, type Application } from '@/api/open-api/application'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const tableData = ref<ApiKey[]>([])
const applications = ref<Application[]>([])

const searchForm = reactive({
  applicationId: undefined as number | undefined,
  status: '',
  type: ''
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
    const data = await getApiKeys(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取密钥列表失败')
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
  searchForm.type = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  router.push('/developer/api-keys/create')
}

const handleRotate = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('轮换密钥后，旧密钥将立即失效，确定继续？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥轮换成功，请妥善保管新密钥')
    fetchData()
  } catch {
  }
}

const handleRevoke = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('确定要撤销该密钥吗？撤销后无法恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥已撤销')
    fetchData()
  } catch {
  }
}

const handleDelete = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('确定要删除该密钥吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteApiKey(row.id)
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
<div className={"vs-zhu3ym app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >密钥管理</span>
<ElButton type={"primary"} onClick={handleCreate}><ElIcon ><Plus  /></ElIcon>
 创建密钥 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"应用"}><ElSelect modelValue={searchForm.applicationId} onUpdate={(v) => { searchForm.applicationId = v }} placeholder={"选择应用"} clearable={true}>{(applications.value)?.map((app) => (<ElOption key={app.id} label={app.name} value={app.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"启用"} value={"active"} />
<ElOption label={"禁用"} value={"inactive"} />
<ElOption label={"已撤销"} value={"revoked"} /></ElSelect></ElFormItem>
<ElFormItem label={"类型"}><ElSelect modelValue={searchForm.type} onUpdate={(v) => { searchForm.type = v }} placeholder={"请选择类型"} clearable={true}><ElOption label={"测试"} value={"test"} />
<ElOption label={"生产"} value={"production"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={tableData.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"keyName"} label={"密钥名称"} min-width={"150"} />
<ElTableColumn prop={"applicationName"} label={"所属应用"} min-width={"150"} />
<ElTableColumn prop={"apiKey"} label={"API Key"} min-width={"250"} show-overflow-tooltip={true} />
<ElTableColumn prop={"type"} label={"类型"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.type === 'production' ? 'danger' : 'warning'}>{row.type === 'production' ? '生产' : '测试'}</ElTag></>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'active' ? 'success' : row.status === 'revoked' ? 'danger' : 'info'}>{row.status === 'active' ? '启用' : row.status === 'revoked' ? '已撤销' : '禁用'}</ElTag></>)} />
<ElTableColumn prop={"permissions"} label={"权限"} min-width={"200"} vSlotDefault={({ row }) => (<>{(row.permissions.slice(0, 3))?.map((perm) => (<ElTag key={perm} size={"small"} style={["margin-right: 5px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{perm}</ElTag>))}
{row.permissions.length > 3 ? (<span >...</span>) : null}</>)} />
<ElTableColumn prop={"expiresAt"} label={"过期时间"} width={"180"} />
<ElTableColumn prop={"lastUsedAt"} label={"最后使用"} width={"180"} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"warning"} onClick={(e) => { handleRotate(row) }}>轮换</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleRevoke(row) }}>撤销</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
