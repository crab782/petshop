// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-sdks/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDivider, ElEmpty, ElForm, ElFormItem, ElIcon, ElOption, ElPagination, ElRow, ElSelect, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RotateCcw, Download, FileText, Files } from '@/migration/compat/icons'
import { getSdkVersions, type SdkVersion } from '@/api/open-api/sdk'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const sdks = ref<SdkVersion[]>([])

const searchForm = reactive({
  language: ''
})

const pagination = reactive({
  page: 1,
  size: 6,
  total: 0
})

const fetchData = async () => {
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getSdkVersions(params)
    sdks.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取 SDK 列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.language = ''
  pagination.page = 1
  fetchData()
}

const handleDownload = (sdk: SdkVersion) => {
  window.open(sdk.downloadUrl, '_blank')
  ElMessage.success('开始下载')
}

const handleViewDocs = (sdk: SdkVersion) => {
  window.open(sdk.documentationUrl, '_blank')
}

const getLanguageName = (language: string) => {
  const names: Record<string, string> = {
    javascript: 'JavaScript/TypeScript',
    python: 'Python',
    java: 'Java',
    go: 'Go',
    php: 'PHP',
    csharp: 'C#'
  }
  return names[language] || language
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
    latest: '最新'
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
<div className={"vs-4mpmqk app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >SDK 下载</span></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"编程语言"}><ElSelect modelValue={searchForm.language} onUpdate={(v) => { searchForm.language = v }} placeholder={"选择语言"} clearable={true}><ElOption label={"JavaScript/TypeScript"} value={"javascript"} />
<ElOption label={"Python"} value={"python"} />
<ElOption label={"Java"} value={"java"} />
<ElOption label={"Go"} value={"go"} />
<ElOption label={"PHP"} value={"php"} />
<ElOption label={"C#"} value={"csharp"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElRow gutter={20}>{(sdks.value)?.map((sdk) => (<ElCol xs={24} sm={12} lg={8} key={sdk.id} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCard className={"sdk-card"} shadow={"hover"}><div className={"sdk-header"}><div className={"sdk-icon"}><ElIcon size={40}><Files  /></ElIcon></div>
<div className={"sdk-info"}><h3 >{getLanguageName(sdk.language)}</h3>
<ElTag type={sdk.isLatest ? 'success' : 'info'} size={"small"}> v
{sdk.version}</ElTag></div></div>
<p className={"sdk-description"}>{sdk.description}</p>
<div className={"sdk-meta"}><div className={"meta-item"}><span className={"label"}>状态</span>
<ElTag type={getStatusType(sdk.status)} size={"small"}>{getStatusText(sdk.status)}</ElTag></div>
<div className={"meta-item"}><span className={"label"}>发布时间</span>
<span className={"value"}>{formatDate(sdk.publishedAt || sdk.createdAt)}</span></div></div>
<div className={"sdk-actions"}><ElButton type={"primary"} onClick={(e) => { handleDownload(sdk) }} block={true}><ElIcon ><Download  /></ElIcon>
 下载 </ElButton>
<ElButton link={true} onClick={(e) => { handleViewDocs(sdk) }} style={["margin-top: 10px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 查看文档 </ElButton></div>
{sdk.changelog ? (<ElDivider  />) : null}
{sdk.changelog ? (<div className={"sdk-changelog"}><h4 >更新日志</h4>
<p >{sdk.changelog}</p></div>) : null}</ElCard></ElCol>))}</ElRow>
{sdks.value?.length === 0 ? (<ElEmpty description={"暂无 SDK 版本"} />) : null}
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.size} onUpdatePageSize={(v) => { pagination.size = v }} total={pagination.total} pageSizes={[6, 12, 24]} layout={"total, sizes, prev, pager, next"} onCurrentChange={fetchData} onSizeChange={fetchData} style={["margin-top: 20px; justify-content: center"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
