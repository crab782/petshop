// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-api-applications/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, RotateCcw } from '@/migration/compat/icons'
import { getApplications, type Application } from '@/api/open-api/application'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const tableData = ref<Application[]>([])

const searchForm = reactive({
  name: '',
  status: '',
  category: ''
})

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
    const data = await getApplications(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取应用列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.status = ''
  searchForm.category = ''
  pagination.page = 1
  fetchData()
}

const handleRefresh = () => {
  fetchData()
}

const handleView = (row: Application) => {
  router.push(`/admin/api-applications/audit?id=${row.id}`)
}

const handleAudit = (row: Application) => {
  router.push(`/admin/api-applications/audit?id=${row.id}&action=audit`)
}

const handleDelete = async (row: Application) => {
  try {
    await ElMessageBox.confirm('确定要删除该应用吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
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
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-1poul3 app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >应用管理</span>
<ElButton type={"primary"} onClick={handleRefresh}><ElIcon ><RefreshCw  /></ElIcon>
 刷新 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"应用名称"}><ElInput modelValue={searchForm.name} onUpdate={(v) => { searchForm.name = v }} placeholder={"请输入应用名称"} clearable={true} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"待审核"} value={"pending"} />
<ElOption label={"已通过"} value={"approved"} />
<ElOption label={"已拒绝"} value={"rejected"} /></ElSelect></ElFormItem>
<ElFormItem label={"分类"}><ElInput modelValue={searchForm.category} onUpdate={(v) => { searchForm.category = v }} placeholder={"请输入分类"} clearable={true} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={tableData.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"应用名称"} min-width={"180"} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"ownerName"} label={"所有者"} width={"120"} />
<ElTableColumn prop={"category"} label={"分类"} width={"120"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{getStatusText(row.status)}</ElTag></>)} />
<ElTableColumn prop={"callbackUrl"} label={"回调地址"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"createdAt"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleView(row) }}>详情</ElButton>
{row.status === 'pending' ? (<ElButton link={true} type={"primary"} onClick={(e) => { handleAudit(row) }}>审核</ElButton>) : null}
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
