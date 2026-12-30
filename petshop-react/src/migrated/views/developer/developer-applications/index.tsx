// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-applications/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElEmpty, ElIcon, ElImage, ElPagination, ElRow, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus } from '@/migration/compat/icons'
import { getMyApplications, deleteApplication, type Application } from '@/api/open-api/application'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const applications = ref<Application[]>([])

const pagination = reactive({
  page: 1,
  size: 6,
  total: 0
})

const fetchData = async () => {
  try {
    const params = {
      page: pagination.page,
      size: pagination.size
    }
    const data = await getMyApplications(params)
    applications.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取应用列表失败')
  }
}

const handleCreate = () => {
  router.push('/developer/applications/create')
}

const handleView = (row: Application) => {
  router.push(`/developer/applications/detail?id=${row.id}`)
}

const handleEdit = (row: Application) => {
  router.push(`/developer/applications/create?id=${row.id}`)
}

const handleDelete = async (row: Application) => {
  try {
    await ElMessageBox.confirm('确定要删除该应用吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteApplication(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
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

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-6cftpu app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >我的应用</span>
<ElButton type={"primary"} onClick={handleCreate}><ElIcon ><Plus  /></ElIcon>
 创建应用 </ElButton></div></>)}><ElRow gutter={20}>{(applications.value)?.map((app) => (<ElCol xs={24} sm={12} lg={8} key={app.id} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCard className={"app-card"} shadow={"hover"}><div className={"app-header"}>{app.icon ? (<ElImage className={"app-icon"} src={app.icon} />) : null}
<div className={"app-info"}><h3 >{app.name}</h3>
<ElTag type={getStatusType(app.status)} size={"small"}>{getStatusText(app.status)}</ElTag></div></div>
<p className={"app-description"}>{app.description}</p>
<div className={"app-stats"}><div className={"stat-item"}><span className={"label"}>分类</span>
<span className={"value"}>{app.category}</span></div>
<div className={"stat-item"}><span className={"label"}>创建时间</span>
<span className={"value"}>{formatDate(app.createdAt)}</span></div></div>
<div className={"app-actions"}><ElButton link={true} type={"primary"} onClick={(e) => { handleView(app) }}>详情</ElButton>
<ElButton link={true} type={"primary"} onClick={(e) => { handleEdit(app) }}>编辑</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(app) }}>删除</ElButton></div></ElCard></ElCol>))}</ElRow>
{applications.value?.length === 0 ? (<ElEmpty description={"暂无应用，请点击右上角创建应用"} />) : null}
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[6, 12, 24]} layout={"total, sizes, prev, pager, next"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: center"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
