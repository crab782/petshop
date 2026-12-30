// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-sdk-versions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElForm, ElFormItem, ElIcon, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RotateCcw, Plus } from '@/migration/compat/icons'
import { getSdkVersions, markSdkAsLatest, type SdkVersion } from '@/api/open-api/sdk'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const tableData = ref<SdkVersion[]>([])

const searchForm = reactive({
  language: '',
  status: ''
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
    const data = await getSdkVersions(params)
    tableData.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取 SDK 版本列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.language = ''
  searchForm.status = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  router.push('/admin/sdk-versions/edit?action=create')
}

const handleEdit = (row: SdkVersion) => {
  router.push(`/admin/sdk-versions/edit?action=edit&id=${row.id}`)
}

const handleMarkLatest = async (row: SdkVersion) => {
  try {
    await ElMessageBox.confirm('确定要将此版本设为最新版本吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await markSdkAsLatest(row.id)
    ElMessage.success('设置成功')
    fetchData()
  } catch {
  }
}

const handleDelete = async (row: SdkVersion) => {
  try {
    await ElMessageBox.confirm('确定要删除该 SDK 版本吗？', '提示', {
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
    published: 'success',
    deprecated: 'warning',
    latest: 'primary'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    published: '已发布',
    deprecated: '已废弃',
    latest: '最新版本'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-jk6enj app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >SDK 版本管理</span>
<ElButton type={"primary"} onClick={handleCreate}><ElIcon ><Plus  /></ElIcon>
 发布新版本 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"语言"}><ElSelect modelValue={searchForm.language} onUpdate={(v) => { searchForm.language = v }} placeholder={"请选择语言"} clearable={true}><ElOption label={"JavaScript/TypeScript"} value={"javascript"} />
<ElOption label={"Python"} value={"python"} />
<ElOption label={"Java"} value={"java"} />
<ElOption label={"Go"} value={"go"} />
<ElOption label={"PHP"} value={"php"} />
<ElOption label={"C#"} value={"csharp"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"已发布"} value={"published"} />
<ElOption label={"已废弃"} value={"deprecated"} />
<ElOption label={"最新版本"} value={"latest"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={tableData.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"language"} label={"语言"} width={"150"} />
<ElTableColumn prop={"version"} label={"版本号"} width={"120"} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"250"} show-overflow-tooltip={true} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{getStatusText(row.status)}</ElTag></>)} />
<ElTableColumn prop={"isLatest"} label={"最新"} width={"80"} vSlotDefault={({ row }) => (<>{row.isLatest ? (<ElTag type={"success"}>是</ElTag>) : (<span >-</span>)}
null</>)} />
<ElTableColumn prop={"publishedAt"} label={"发布时间"} width={"180"} />
<ElTableColumn prop={"createdAt"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
{!row.isLatest ? (<ElButton link={true} type={"success"} onClick={(e) => { handleMarkLatest(row) }}>设为最新</ElButton>) : null}
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
