// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/document/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCompat, ElDivider, ElIcon, ElLink, ElPagination, ElTabPane, ElTable, ElTableColumn, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { useRoute, useRouter } from '@/migration/compat/router'
import {
  ArrowLeft,
  FileText,
  User,
  Building2,
  Clock,
  Eye,
  Download,
  Printer,
  Edit,
  RotateCcw
} from '@/migration/compat/icons'
import { getDocumentDetail, getReadRecords, withdrawDocument } from '@/api/admin/oa/document'
import './detail.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { RefreshLeft, Print } from '@/migration/compat/icons'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
interface DocumentDetail {
  id: number
  title: string
  docNumber: string
  type: 'notice' | 'announcement' | 'regulation' | 'plan'
  status: 'draft' | 'published' | 'archived'
  department: string
  author: string
  content: string
  publishDate: string
  readCount: number
  unreadCount: number
  attachments?: Array<{
    id: number
    name: string
    url: string
    size: number
    uploadTime: string
  }>
  createdAt: string
  updatedAt: string
}

interface ReadRecord {
  id: number
  userId: number
  userName: string
  department: string
  readTime: string
  readDuration: number
  status: 'read' | 'unread'
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const documentData = ref<DocumentDetail | null>(null)
const readRecords = ref<ReadRecord[]>([])
const activeTab = ref('detail')
const readRecordsLoading = ref(false)
const readRecordsPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const docTypes = [
  { label: '通知', value: 'notice' },
  { label: '公告', value: 'announcement' },
  { label: '制度', value: 'regulation' },
  { label: '计划', value: 'plan' }
]

const statusOptions = [
  { label: '草稿', value: 'draft', type: 'info' },
  { label: '已发布', value: 'published', type: 'success' },
  { label: '已归档', value: 'archived', type: 'gray' }
]

const departments = [
  { label: '总经办', value: 'general_manager' },
  { label: '人力资源部', value: 'hr' },
  { label: '财务部', value: 'finance' },
  { label: '行政部', value: 'admin' },
  { label: '市场部', value: 'marketing' },
  { label: '技术部', value: 'tech' },
  { label: '运营部', value: 'operation' }
]

const documentId = computed(() => {
  return Number(route.params.id)
})

const loadDocument = async () => {
  loading.value = true
  try {
    const res = await getDocumentDetail(documentId.value)
    documentData.value = res.data
  } catch (error) {
    ElMessage.error('加载公文详情失败')
    console.error('Error loading document:', error)
  } finally {
    loading.value = false
  }
}

const loadReadRecords = async () => {
  readRecordsLoading.value = true
  try {
    const res = await getReadRecords(documentId.value, {
      page: readRecordsPagination.value.current,
      pageSize: readRecordsPagination.value.pageSize
    })
    readRecords.value = res.data?.list || []
    readRecordsPagination.value.total = res.data?.total || readRecords.value.length
  } catch (error) {
    console.error('Error loading read records:', error)
  } finally {
    readRecordsLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/oa/document/edit/${documentId.value}`)
}

const handlePrint = () => {
  window.print()
}

const handleDownload = (attachment: any) => {
  window.open(attachment.url, '_blank')
}

const handleWithdraw = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要撤回此公文吗？撤回后将变为草稿状态，已通知的人员将收到撤回通知。',
      '撤回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await withdrawDocument(documentId.value)
    ElMessage.success('撤回成功')
    loadDocument()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
    }
  }
}

const getStatusTag = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.type || 'info'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getTypeLabel = (type: string) => {
  const option = docTypes.find(opt => opt.value === type)
  return option?.label || type
}

const getDepartmentLabel = (department: string) => {
  const option = departments.find(opt => opt.value === department)
  return option?.label || department
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (minutes > 0) {
    return `${minutes}分${remainingSeconds}秒`
  }
  return `${remainingSeconds}秒`
}

const handleReadRecordsPageChange = (page: number) => {
  readRecordsPagination.value.current = page
  loadReadRecords()
}

const handleReadRecordsPageSizeChange = (size: number) => {
  readRecordsPagination.value.pageSize = size
  readRecordsPagination.value.current = 1
  loadReadRecords()
}

onMounted(async () => {
  await loadDocument()
  if (documentData.value) {
    await loadReadRecords()
  }
})

    return { __jsx: () => (
<div className={"vs-swy04o document-detail"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa' }}>OA 管理</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/document' }}>公文管理</ElBreadcrumbItem>
<ElBreadcrumbItem >公文详情</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"detail-card"} shadow={"hover"} loading={loading.value} vSlotHeader={() => (<><div className={"card-header"}><ElButton icon={ArrowLeft} onClick={handleBack}>返回</ElButton>
<div className={"header-actions"}>{documentData.value?.status === 'draft' || documentData.value?.status === 'archived' ? (<ElButton type={"warning"} icon={Edit} onClick={handleEdit}> 编辑 </ElButton>) : null}
{documentData.value?.status === 'published' ? (<ElButton type={"warning"} icon={RefreshLeft} onClick={handleWithdraw}> 撤回 </ElButton>) : null}
<ElButton icon={Print} onClick={handlePrint}>打印</ElButton></div></div></>)}>{documentData.value ? (<ElTabs modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }}><ElTabPane label={"公文详情"} name={"detail"}><div className={"document-content"}><div className={"document-header"}><h1 className={"document-title"}>{documentData.value?.title}</h1>
<div className={"document-meta"}><div className={"meta-item"}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
<span >发文字号：
{documentData.value?.docNumber}</span></div>
<div className={"meta-item"}><ElIcon ><User  /></ElIcon>
<span >作者：
{documentData.value?.author}</span></div>
<div className={"meta-item"}><ElIcon ><ElCompat __tag="OfficeBuilding"></ElCompat></ElIcon>
<span >部门：
{getDepartmentLabel(documentData.value?.department)}</span></div>
<div className={"meta-item"}><ElIcon ><Clock  /></ElIcon>
<span >发布日期：
{formatDate(documentData.value?.publishDate)}</span></div>
<div className={"meta-item"}><ElIcon ><ElCompat __tag="View"></ElCompat></ElIcon>
<span >阅读统计：
{documentData.value?.readCount}
人已读 / 
{documentData.value?.unreadCount}
人未读</span></div></div>
<div className={"document-status"}><ElTag type={getStatusTag(documentData.value?.status)} size={"large"}>{getStatusText(documentData.value?.status)}</ElTag>
<ElTag type={"info"} size={"large"} style={["margin-left: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getTypeLabel(documentData.value?.type)}</ElTag></div></div>
<ElDivider  />
<div className={"document-body"}><div className={"content-text"} /></div>
{documentData.value?.attachments && documentData.value?.attachments.length > 0 ? (<ElDivider  />) : null}
{documentData.value?.attachments && documentData.value?.attachments.length > 0 ? (<div className={"attachments-section"}><h3 className={"section-title"}>附件列表</h3>
<ElTable data={documentData.value?.attachments} stripe={true}><ElTableColumn prop={"name"} label={"附件名称"} min-width={"200"} vSlotDefault={({ row }) => (<><ElLink type={"primary"} underline={false} onClick={(e) => { handleDownload(row) }}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 
{row.name}</ElLink></>)} />
<ElTableColumn prop={"size"} label={"文件大小"} width={"120"} vSlotDefault={({ row }) => (<>{formatFileSize(row.size)}</>)} />
<ElTableColumn prop={"uploadTime"} label={"上传时间"} width={"180"} vSlotDefault={({ row }) => (<>{formatDate(row.uploadTime)}</>)} />
<ElTableColumn label={"操作"} width={"120"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Download} onClick={(e) => { handleDownload(row) }}> 下载 </ElButton></>)} /></ElTable></div>) : null}
<div className={"document-footer"}><div className={"footer-item"}><span className={"label"}>创建时间：</span>
<span className={"value"}>{formatDate(documentData.value?.createdAt)}</span></div>
<div className={"footer-item"}><span className={"label"}>更新时间：</span>
<span className={"value"}>{formatDate(documentData.value?.updatedAt)}</span></div></div></div></ElTabPane>
<ElTabPane label={"阅读记录"} name={"records"}><div className={"read-records-section"}><ElTable loading={readRecordsLoading.value} data={readRecords.value} stripe={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"userId"} label={"用户 ID"} width={"100"} />
<ElTableColumn prop={"userName"} label={"用户姓名"} width={"120"} />
<ElTableColumn prop={"department"} label={"部门"} width={"140"} vSlotDefault={({ row }) => (<>{getDepartmentLabel(row.department)}</>)} />
<ElTableColumn prop={"readTime"} label={"阅读时间"} width={"180"} vSlotDefault={({ row }) => (<>{formatDate(row.readTime)}</>)} />
<ElTableColumn prop={"readDuration"} label={"阅读时长"} width={"120"} vSlotDefault={({ row }) => (<>{formatDuration(row.readDuration)}</>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'read' ? 'success' : 'warning'} size={"small"}>{row.status === 'read' ? '已读' : '未读'}</ElTag></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={readRecordsPagination.value?.current} onUpdateCurrentPage={(v) => { readRecordsPagination.value.current = v }} pageSize={readRecordsPagination.value?.pageSize} onUpdatePageSize={(v) => { readRecordsPagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={readRecordsPagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handleReadRecordsPageChange} onSizeChange={handleReadRecordsPageSizeChange} /></div></div></ElTabPane></ElTabs>) : null}</ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
