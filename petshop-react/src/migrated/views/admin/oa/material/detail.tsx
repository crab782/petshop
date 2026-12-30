// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/material/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDescriptions, ElDescriptionsItem, ElDialog, ElEmpty, ElIcon, ElRow, ElScrollbar, ElStatistic, ElTabPane, ElTabs, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Download,
  Star,
  Edit,
  Trash2,
  Clock,
  User,
  Folder,
  Eye,
  FileText,
  Image,
  Video,
  Headphones
} from '@/migration/compat/icons'
import {
  getMaterialDetail,
  getDownloadRecords,
  getMaterialVersions,
  type Material,
  type MaterialDownloadRecord,
  type MaterialVersion
} from '@/api/admin/oa/material'
import './detail.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Delete, View } from '@/migration/compat/icons'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const material = ref<Material | null>(null)
const downloadRecords = ref<MaterialDownloadRecord[]>([])
const versions = ref<MaterialVersion[]>([])

const activeTab = ref('detail')
const dialogVisible = ref(false)
const previewUrl = ref('')

const permissionTagType = (permission: string) => {
  const map: Record<string, string> = {
    public: 'success',
    internal: 'warning',
    private: 'danger',
    department: 'info'
  }
  return map[permission] || 'info'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    active: 'success',
    archived: 'info',
    disabled: 'danger'
  }
  return map[status] || 'info'
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (date: string) => {
  return date?.replace('T', ' ').substring(0, 19)
}

const loadMaterialDetail = async () => {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error('素材 ID 无效')
    return
  }

  loading.value = true
  try {
    const res = await getMaterialDetail(id)
    material.value = res.data || null
  } catch (error) {
    console.error('加载素材详情失败:', error)
    ElMessage.error('加载素材详情失败')
  } finally {
    loading.value = false
  }
}

const loadDownloadRecords = async () => {
  const id = Number(route.params.id)
  if (!id) return

  try {
    const res = await getDownloadRecords(id, { page: 1, pageSize: 10 })
    downloadRecords.value = res.data?.data || []
  } catch (error) {
    console.error('加载下载记录失败:', error)
  }
}

const loadVersions = async () => {
  const id = Number(route.params.id)
  if (!id) return

  try {
    const res = await getMaterialVersions(id)
    versions.value = res.data || []
  } catch (error) {
    console.error('加载版本历史失败:', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/oa/material/edit/${material.value?.id}`)
}

const handleDownload = async () => {
  if (!material.value) return

  try {
    const res = await fetch(material.value.fileUrl, { mode: 'cors' })
    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = material.value.fileName
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  }
}

const handleFavorite = () => {
  ElMessage.success('收藏成功')
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除该素材吗？', '提示', {
      type: 'warning'
    })
    ElMessage.success('删除成功')
    router.back()
  } catch {
    // 用户取消
  }
}

const handlePreview = () => {
  if (!material.value) return

  if (material.value.type === 'image') {
    previewUrl.value = material.value.fileUrl
    dialogVisible.value = true
  } else if (material.value.type === 'video') {
    previewUrl.value = material.value.fileUrl
    dialogVisible.value = true
  } else {
    window.open(material.value.fileUrl, '_blank')
  }
}

const handleVersionRestore = async (version: MaterialVersion) => {
  try {
    await ElMessageBox.confirm(`确定要恢复到版本 ${version.version} 吗？`, '提示', {
      type: 'warning'
    })
    ElMessage.success('版本恢复成功')
    loadMaterialDetail()
    loadVersions()
  } catch {
    // 用户取消
  }
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  if (tab === 'downloads') {
    loadDownloadRecords()
  } else if (tab === 'versions') {
    loadVersions()
  }
}

onMounted(() => {
  loadMaterialDetail()
})

    return { __jsx: () => (
<div className={"vs-5j3x5o material-detail-container"}><ElCard className={"header-card"}><div className={"header-content"}><ElButton icon={ArrowLeft} text={true} onClick={handleBack}> 返回 </ElButton>
<div className={"header-actions"}><ElButton icon={Edit} onClick={handleEdit}>编辑</ElButton>
<ElButton icon={Delete} type={"danger"} onClick={handleDelete}>删除</ElButton></div></div></ElCard>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={16}><ElCard className={"main-card"} vSlotHeader={() => (<><div className={"card-header"}><span >素材信息</span>
<div ><ElButton icon={Download} onClick={handleDownload}>下载</ElButton>
<ElButton icon={Star} onClick={handleFavorite}>收藏</ElButton>
<ElButton icon={View} onClick={handlePreview}>预览</ElButton></div></div></>)}><div className={"material-content"} loading={loading.value}>{material.value ? (<div className={"material-preview"}><div className={"preview-icon"}>{material.value?.type === 'image' ? (<ElIcon size={64}><ElCompat __tag="Picture"></ElCompat></ElIcon>) : ((material.value?.type === 'video' ? (<ElIcon size={64}><ElCompat __tag="VideoCamera"></ElCompat></ElIcon>) : ((material.value?.type === 'audio' ? (<ElIcon size={64}><ElCompat __tag="Headset"></ElCompat></ElIcon>) : ((material.value?.type === 'document' ? (<ElIcon size={64}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={64}><Folder  /></ElIcon>)))))))}
{material.value?.type === 'video' ? (<ElIcon size={64}><ElCompat __tag="VideoCamera"></ElCompat></ElIcon>) : ((material.value?.type === 'audio' ? (<ElIcon size={64}><ElCompat __tag="Headset"></ElCompat></ElIcon>) : ((material.value?.type === 'document' ? (<ElIcon size={64}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={64}><Folder  /></ElIcon>)))))}
{material.value?.type === 'audio' ? (<ElIcon size={64}><ElCompat __tag="Headset"></ElCompat></ElIcon>) : ((material.value?.type === 'document' ? (<ElIcon size={64}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={64}><Folder  /></ElIcon>)))}
{material.value?.type === 'document' ? (<ElIcon size={64}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={64}><Folder  /></ElIcon>)}
null</div>
<div className={"preview-info"}><h2 className={"material-title"}>{material.value?.title}</h2>
<div className={"material-tags"}><ElTag type={statusTagType(material.value?.status)}>{material.value?.status === 'active' ? '启用' : material.value?.status === 'archived' ? '已归档' : '已禁用'}</ElTag>
<ElTag type={permissionTagType(material.value?.permission)} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{material.value?.permissionName}</ElTag>
<ElTag type={"info"} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{material.value?.typeName}</ElTag></div></div></div>) : null}
{material.value ? (<ElDescriptions column={2} border={true}><ElDescriptionsItem label={"素材 ID"}>{material.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"文件名称"}>{material.value?.fileName}</ElDescriptionsItem>
<ElDescriptionsItem label={"文件大小"}>{formatFileSize(material.value?.fileSize)}</ElDescriptionsItem>
<ElDescriptionsItem label={"文件类型"}>{material.value?.fileType}</ElDescriptionsItem>
<ElDescriptionsItem label={"所属分类"}>{material.value?.categoryName}</ElDescriptionsItem>
<ElDescriptionsItem label={"素材类型"}>{material.value?.typeName}</ElDescriptionsItem>
<ElDescriptionsItem label={"上传人"}>{material.value?.uploaderName}</ElDescriptionsItem>
<ElDescriptionsItem label={"上传部门"}>{material.value?.uploaderDepartment || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"下载次数"}>{material.value?.downloadCount}</ElDescriptionsItem>
<ElDescriptionsItem label={"预览次数"}>{material.value?.viewCount}</ElDescriptionsItem>
<ElDescriptionsItem label={"收藏次数"}>{material.value?.favoriteCount}</ElDescriptionsItem>
<ElDescriptionsItem label={"版本号"}>{material.value?.version}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{formatDate(material.value?.createdAt)}</ElDescriptionsItem>
<ElDescriptionsItem label={"更新时间"}>{formatDate(material.value?.updatedAt)}</ElDescriptionsItem>
{material.value?.expiryDate ? (<ElDescriptionsItem label={"过期时间"} span={2}>{formatDate(material.value?.expiryDate)}</ElDescriptionsItem>) : null}
{material.value?.tags && material.value?.tags.length ? (<ElDescriptionsItem label={"标签"} span={2}>{(material.value?.tags)?.map((tag, index) => (<ElTag key={index} size={"small"} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag}</ElTag>))}</ElDescriptionsItem>) : null}
{material.value?.description ? (<ElDescriptionsItem label={"描述"} span={2}>{material.value?.description}</ElDescriptionsItem>) : null}
{material.value?.visibleDepartmentNames && material.value?.visibleDepartmentNames.length ? (<ElDescriptionsItem label={"可见部门"} span={2}>{material.value?.visibleDepartmentNames.join('、')}</ElDescriptionsItem>) : null}</ElDescriptions>) : null}</div></ElCard>
<ElCard style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><span >素材描述</span></>)}>{material.value?.description ? (<div className={"description-content"}>{material.value?.description}</div>) : (<ElEmpty description={"暂无描述"} />)}
null</ElCard></ElCol>
<ElCol span={8}><ElTabs modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }} type={"border-card"} onTabChange={handleTabChange}><ElTabPane label={"基本信息"} name={"detail"}><div className={"stats-panel"}><ElStatistic title={"下载次数"} value={material.value?.downloadCount || 0} />
<ElStatistic title={"预览次数"} value={material.value?.viewCount || 0} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElStatistic title={"收藏次数"} value={material.value?.favoriteCount || 0} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></ElTabPane>
<ElTabPane label={"下载记录"} name={"downloads"}><ElScrollbar height={"400px"}>{downloadRecords.value?.length > 0 ? (<div className={"record-list"}>{(downloadRecords.value)?.map((record) => (<div className={"record-item"} key={record.id}><div className={"record-info"}><ElIcon className={"record-icon"}><User  /></ElIcon>
<div className={"record-detail"}><div className={"record-name"}>{record.downloaderName}</div>
<div className={"record-meta"}><span >{record.downloaderDepartment || '未知部门'}</span>
<span className={"divider"}>|</span>
<span >{record.downloadType === 'download' ? '下载' : record.downloadType === 'preview' ? '预览' : '打印'}</span></div></div></div>
<div className={"record-time"}><ElIcon ><Clock  /></ElIcon>
<span >{formatDate(record.downloadAt)}</span></div></div>))}</div>) : (<ElEmpty description={"暂无下载记录"} />)}
null</ElScrollbar></ElTabPane>
<ElTabPane label={"版本历史"} name={"versions"}><ElScrollbar height={"400px"}>{versions.value?.length > 0 ? (<div className={"version-list"}>{(versions.value)?.map((version) => (<div key={version.id} className={cn("version-item", { active: version.version === material.value?.version })}><div className={"version-info"}><div className={"version-number"}><ElTag type={version.version === material.value?.version ? 'success' : 'info'} size={"small"}> v
{version.version}</ElTag>
{version.version === material.value?.version ? (<ElTag type={"success"} size={"small"} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 当前版本 </ElTag>) : null}</div>
<div className={"version-meta"}><span >{formatFileSize(version.fileSize)}</span>
<span className={"divider"}>|</span>
<span >{formatDate(version.uploadedAt)}</span></div></div>
<div className={"version-uploader"}>{version.uploaderName}</div>
{version.changeLog ? (<div className={"version-changelog"}>{version.changeLog}</div>) : null}
<div className={"version-actions"}>{version.version !== material.value?.version ? (<ElButton type={"primary"} size={"small"} text={true} onClick={(e) => { handleVersionRestore(version) }}> 恢复此版本 </ElButton>) : null}
<ElButton type={"primary"} size={"small"} text={true} onClick={(e) => { window.open(version.fileUrl, '_blank') }}> 下载 </ElButton></div></div>))}</div>) : (<ElEmpty description={"暂无版本历史"} />)}
null</ElScrollbar></ElTabPane></ElTabs></ElCol></ElRow>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={"素材预览"} width={"80%"} closeOnClickModal={false}><div className={"preview-dialog-content"}>{material.value?.type === 'image' ? (<img src={previewUrl.value} alt={"预览"} style={["max-width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : ((material.value?.type === 'video' ? (<video src={previewUrl.value} controls={true} style={["max-width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null))}
{material.value?.type === 'video' ? (<video src={previewUrl.value} controls={true} style={["max-width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null}</div></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
