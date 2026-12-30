// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/document/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDatePicker, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { useRouter } from '@/migration/compat/router'
import { Search, Plus, Edit, Trash2, Eye, Download, RefreshCw, Clock, Check } from '@/migration/compat/icons'
import { getDocuments, deleteDocument, publishDocument, archiveDocument, withdrawDocument } from '@/api/admin/oa/document'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Refresh, View, Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Document {
  id: number
  title: string
  docNumber: string
  type: 'notice' | 'announcement' | 'regulation' | 'plan'
  department: string
  author: string
  status: 'draft' | 'published' | 'archived'
  publishDate: string
  readCount: number
  unreadCount: number
  createdAt: string
  updatedAt: string
}

const router = useRouter()

const loading = ref(false)
const searchForm = ref({
  title: '',
  type: '',
  status: '',
  dateRange: [] as string[]
})

const tableData = ref<Document[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<Document[]>([])

const docTypes = [
  { label: '通知', value: 'notice' },
  { label: '公告', value: 'announcement' },
  { label: '制度', value: 'regulation' },
  { label: '计划', value: 'plan' }
]

const statusMap: Record<string, { type: string; text: string }> = {
  draft: { type: 'info', text: '草稿' },
  published: { type: 'success', text: '已发布' },
  archived: { type: 'gray', text: '已归档' }
}

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      title: searchForm.value.title,
      type: searchForm.value.type,
      status: searchForm.value.status,
      startDate: searchForm.value.dateRange?.[0] || '',
      endDate: searchForm.value.dateRange?.[1] || ''
    }
    const res = await getDocuments(params)
    tableData.value = res.data?.list || []
    pagination.value.total = res.data?.total || 0
  } catch (error) {
    ElMessage.error('加载公文列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    title: '',
    type: '',
    status: '',
    dateRange: []
  }
  pagination.value.current = 1
  loadTableData()
}

const handleAdd = () => {
  router.push('/admin/oa/document/edit')
}

const handleEdit = (row: Document) => {
  router.push(`/admin/oa/document/edit/${row.id}`)
}

const handleView = (row: Document) => {
  router.push(`/admin/oa/document/detail/${row.id}`)
}

const handleDelete = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除公文 "${row.title}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteDocument(row.id)
    ElMessage.success('删除成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handlePublish = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布公文 "${row.title}" 吗？发布后将通知相关人员阅读。`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    await publishDocument(row.id)
    ElMessage.success('发布成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
    }
  }
}

const handleArchive = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要归档公文 "${row.title}" 吗？归档后将不在列表中显示。`,
      '归档确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await archiveDocument(row.id)
    ElMessage.success('归档成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('归档失败')
    }
  }
}

const handleWithdraw = async (row: Document) => {
  try {
    await ElMessageBox.confirm(
      `确定要撤回公文 "${row.title}" 吗？撤回后将变为草稿状态。`,
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await withdrawDocument(row.id)
    ElMessage.success('撤回成功')
    loadTableData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
    }
  }
}

const handleSelectionChange = (selection: Document[]) => {
  selectedRows.value = selection
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTableData()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTableData()
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-k6vutn document-container"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa' }}>OA 管理</ElBreadcrumbItem>
<ElBreadcrumbItem >公文管理</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"标题"}><ElInput modelValue={searchForm.value?.title} onUpdate={(v) => { searchForm.value.title = v }} placeholder={"请输入标题"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"类型"}><ElSelect modelValue={searchForm.value?.type} onUpdate={(v) => { searchForm.value.type = v }} placeholder={"请选择类型"} clearable={true} style={["width: 140px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(docTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"请选择状态"} clearable={true} style={["width: 120px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"草稿"} value={"draft"} />
<ElOption label={"已发布"} value={"published"} />
<ElOption label={"已归档"} value={"archived"} /></ElSelect></ElFormItem>
<ElFormItem label={"发布日期"}><ElDatePicker modelValue={searchForm.value?.dateRange} onUpdate={(v) => { searchForm.value.dateRange = v }} type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} value-format={"YYYY-MM-DD"} style={["width: 240px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Refresh} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><div className={"header-left"}><span className={"title"}>公文列表</span>
<ElButton type={"primary"} icon={Plus} onClick={handleAdd}>新建公文</ElButton></div>
{selectedRows.value?.length > 0 ? (<div className={"header-right"}><span className={"selected-count"}>已选择 
{selectedRows.value?.length}
 项</span></div>) : null}</div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true} onSelectionChange={handleSelectionChange}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"title"} label={"标题"} min-width={"250"} show-overflow-tooltip={true} />
<ElTableColumn prop={"docNumber"} label={"文号"} width={"150"} />
<ElTableColumn prop={"type"} label={"类型"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.type === 'notice' ? 'primary' : row.type === 'announcement' ? 'success' : row.type === 'regulation' ? 'warning' : 'info'}>{docTypes.find(t => t.value === row.type)?.label || row.type}</ElTag></>)} />
<ElTableColumn prop={"department"} label={"部门"} width={"120"} />
<ElTableColumn prop={"author"} label={"作者"} width={"100"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusMap[row.status]?.type}>{statusMap[row.status]?.text}</ElTag></>)} />
<ElTableColumn label={"阅读统计"} width={"120"} vSlotDefault={({ row }) => (<><div className={"read-stat"}><span className={"read-count"} title={"已读"}><ElIcon ><Check  /></ElIcon>
 
{row.readCount}</span>
<span className={"unread-count"} title={"未读"}><ElIcon ><Clock  /></ElIcon>
 
{row.unreadCount}</span></div></>)} />
<ElTableColumn prop={"publishDate"} label={"发布日期"} width={"120"} vSlotDefault={({ row }) => (<>{formatDate(row.publishDate)}</>)} />
<ElTableColumn label={"操作"} width={"280"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
<ElButton type={"primary"} icon={Edit} size={"small"} text={true} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
{row.status === 'draft' ? (<ElButton type={"success"} size={"small"} text={true} onClick={(e) => { handlePublish(row) }}>发布</ElButton>) : ((row.status === 'published' ? (<ElButton type={"warning"} size={"small"} text={true} onClick={(e) => { handleWithdraw(row) }}>撤回</ElButton>) : null))}
{row.status === 'published' ? (<ElButton type={"warning"} size={"small"} text={true} onClick={(e) => { handleWithdraw(row) }}>撤回</ElButton>) : null}
{row.status === 'published' ? (<ElButton type={"info"} size={"small"} text={true} onClick={(e) => { handleArchive(row) }}>归档</ElButton>) : null}
<ElButton type={"danger"} icon={Delete} size={"small"} text={true} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handlePageSizeChange} /></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
