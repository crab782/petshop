// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/meeting/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCheckbox, ElCheckboxGroup, ElCompat, ElDescriptions, ElDescriptionsItem, ElEmpty, ElIcon, ElInput, ElTabPane, ElTable, ElTableColumn, ElTabs, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  getMeetingDetail,
  getCheckInRecords,
  updateMeetingSummary,
  batchCheckIn,
  type Meeting,
  type MeetingCheckIn
} from '@/api/admin/oa/meeting'
import {
  ArrowLeft,
  User,
  FileText,
  Edit,
  Save,
  Check,
  Download,
  Plus
} from '@/migration/compat/icons'
import './detail.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const saving = ref(false)
const meeting = ref<Meeting | null>(null)
const checkInRecords = ref<MeetingCheckIn[]>([])
const summaryEditing = ref(false)
const summaryText = ref('')
const selectedParticipants = ref<number[]>([])

const activeTab = ref('info')

const checkInStats = computed(() => {
  if (!meeting.value) return { total: 0, present: 0, late: 0, absent: 0 }
  const total = meeting.value.attendeeCount
  const present = meeting.value.checkInCount
  const late = checkInRecords.value.filter(r => r.status === 'late').length
  const absent = total - present
  return { total, present, late, absent }
})

const loadMeetingDetail = async () => {
  const id = route.params.id as string
  if (!id) {
    ElMessage.error('会议 ID 不能为空')
    return
  }
  
  loading.value = true
  try {
    const data = await getMeetingDetail(parseInt(id))
    meeting.value = data
    summaryText.value = data.summary || ''
  } catch (error) {
    ElMessage.error('加载会议详情失败')
    console.error('Error loading meeting detail:', error)
  } finally {
    loading.value = false
  }
}

const loadCheckInRecords = async () => {
  const id = route.params.id as string
  if (!id) return
  
  try {
    const response = await getCheckInRecords(parseInt(id), { page: 1, pageSize: 100 })
    checkInRecords.value = response.data || []
  } catch (error) {
    console.error('Error loading check-in records:', error)
  }
}

const handleBack = () => {
  router.push('/admin/oa/meeting')
}

const handleEditSummary = () => {
  summaryEditing.value = true
  summaryText.value = meeting.value?.summary || ''
}

const handleSaveSummary = async () => {
  if (!meeting.value) return
  
  saving.value = true
  try {
    await updateMeetingSummary(meeting.value.id, summaryText.value)
    if (meeting.value) {
      meeting.value.summary = summaryText.value
    }
    ElMessage.success('保存成功')
    summaryEditing.value = false
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving summary:', error)
  } finally {
    saving.value = false
  }
}

const handleCancelEdit = () => {
  summaryEditing.value = false
  summaryText.value = meeting.value?.summary || ''
}

const handleBatchCheckIn = async () => {
  if (!meeting.value || selectedParticipants.value.length === 0) {
    ElMessage.warning('请选择要签到的参会人员')
    return
  }
  
  try {
    await batchCheckIn(meeting.value.id, selectedParticipants.value)
    ElMessage.success('批量签到成功')
    selectedParticipants.value = []
    await loadCheckInRecords()
    await loadMeetingDetail()
  } catch (error) {
    ElMessage.error('签到失败')
    console.error('Error batch check-in:', error)
  }
}

const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    present: '已到',
    late: '迟到',
    absent: '缺席',
    leave_early: '早退'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    present: 'status-present',
    late: 'status-late',
    absent: 'status-absent',
    leave_early: 'status-leave'
  }
  return map[status] || ''
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    internal: '内部会议',
    external: '外部会议',
    training: '培训会议',
    interview: '面试',
    video: '视频会议',
    other: '其他'
  }
  return map[type] || type
}

const participantCheckInStatus = computed(() => {
  if (!meeting.value) return []
  const participantIds = meeting.value.participantIds || []
  const participantNames = meeting.value.participantNames || []
  
  return participantIds.map((id, index) => {
    const record = checkInRecords.value.find(r => r.participantId === id)
    return {
      id,
      name: participantNames[index],
      department: meeting.value?.participantDepartments?.[index] || '',
      status: record?.status || 'absent',
      checkInTime: record?.checkInTime || '-'
    }
  })
})

onMounted(() => {
  loadMeetingDetail()
  loadCheckInRecords()
})

    return { __jsx: () => (
<div className={"vs-4qhrma meeting-detail"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa' }}>OA 管理</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/meeting' }}>会议管理</ElBreadcrumbItem>
<ElBreadcrumbItem >会议详情</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"header-card"} shadow={"hover"}><div className={"header-content"}><ElButton icon={ArrowLeft} onClick={handleBack}> 返回列表 </ElButton>
<div className={"meeting-title"}><h1 >{meeting.value?.theme || '会议详情'}</h1>
<ElTag type={meeting.value?.status === 'completed' ? 'success' : meeting.value?.status === 'cancelled' ? 'danger' : 'primary'}>{meeting.value?.statusName || ''}</ElTag></div></div></ElCard>
<ElCard className={"content-card"} shadow={"hover"} loading={loading.value}><ElTabs modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }} tab-position={"left"}><ElTabPane label={"会议信息"} name={"info"}><div className={"info-section"}><ElDescriptions title={"基本信息"} column={2} border={true}><ElDescriptionsItem label={"会议 ID"}>{meeting.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"会议类型"}><ElTag size={"small"} type={"info"}>{getTypeLabel(meeting.value?.type || '')}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"会议室"}>{meeting.value?.roomName}</ElDescriptionsItem>
<ElDescriptionsItem label={"组织者"}>{meeting.value?.organizerName}</ElDescriptionsItem>
<ElDescriptionsItem label={"开始时间"}>{formatDate(meeting.value?.startTime || '')}</ElDescriptionsItem>
<ElDescriptionsItem label={"结束时间"}>{formatDate(meeting.value?.endTime || '')}</ElDescriptionsItem>
<ElDescriptionsItem label={"参会人数"}>{meeting.value?.attendeeCount}
 人</ElDescriptionsItem>
<ElDescriptionsItem label={"签到人数"}>{meeting.value?.checkInCount}
 人</ElDescriptionsItem></ElDescriptions>
<div className={"content-section"}><h3 >会议内容</h3>
{!meeting.value?.content ? (<ElEmpty description={"暂无会议内容"} imageSize={80} />) : (<div className={"content-text"}>{meeting.value?.content}</div>)}
null</div>
{meeting.value?.attachments && meeting.value?.attachments.length > 0 ? (<div className={"content-section"}><h3 >会议附件</h3>
<div className={"attachments-list"}>{(meeting.value?.attachments)?.map((attachment, index) => (<ElTag className={"attachment-tag"} key={index} closable={true}><ElIcon style={["margin-right: 4px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCompat __tag="Document"></ElCompat></ElIcon>
 
{attachment.name}</ElTag>))}</div></div>) : null}</div></ElTabPane>
<ElTabPane label={"参会人员"} name={"participants"}><div className={"participants-section"}><div className={"stats-cards"}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-item"}><div className={"stat-label"}>应到人数</div>
<div className={"stat-value"}>{checkInStats.value?.total}</div></div></ElCard>
<ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-item"}><div className={"stat-label"}>实到人数</div>
<div className={"stat-value success"}>{checkInStats.value?.present}</div></div></ElCard>
<ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-item"}><div className={"stat-label"}>迟到人数</div>
<div className={"stat-value warning"}>{checkInStats.value?.late}</div></div></ElCard>
<ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-item"}><div className={"stat-label"}>缺席人数</div>
<div className={"stat-value danger"}>{checkInStats.value?.absent}</div></div></ElCard></div>
<div className={"toolbar"}><ElCheckboxGroup modelValue={selectedParticipants.value} onUpdate={(v) => { selectedParticipants.value = v }}>{(participantCheckInStatus.value)?.map((p) => (<>{p.status === 'absent' ? (<ElCheckbox label={p.id} disabled={meeting.value?.status === 'completed' || meeting.value?.status === 'cancelled'}>{p.name}</ElCheckbox>) : null}</>))}</ElCheckboxGroup>
<ElButton type={"primary"} icon={Check} onClick={handleBatchCheckIn} disabled={selectedParticipants.value?.length === 0}> 批量签到 </ElButton></div>
<ElTable data={participantCheckInStatus.value} stripe={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"姓名"} width={"120"} />
<ElTableColumn prop={"department"} label={"部门"} width={"150"} />
<ElTableColumn label={"签到状态"} width={"120"} vSlotDefault={({ row }) => (<><span className={cn("", ['status-badge', getStatusClass(row.status)])}>{getStatusLabel(row.status)}</span></>)} />
<ElTableColumn prop={"checkInTime"} label={"签到时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"120"} vSlotDefault={({ row }) => (<>{row.status === 'absent' ? (<ElButton type={"primary"} size={"small"} icon={Check} onClick={handleBatchCheckIn} disabled={meeting.value?.status === 'completed' || meeting.value?.status === 'cancelled'}> 签到 </ElButton>) : (<span >-</span>)}
null</>)} /></ElTable></div></ElTabPane>
<ElTabPane label={"会议纪要"} name={"summary"}><div className={"summary-section"}><div className={"summary-header"}><h3 >会议纪要</h3>
<div className={"summary-actions"}>{!summaryEditing.value ? (<ElButton type={"primary"} icon={Edit} onClick={handleEditSummary}> 编辑纪要 </ElButton>) : (<><ElButton type={"success"} icon={Save} onClick={handleSaveSummary} loading={saving.value}> 保存 </ElButton>
<ElButton icon={ArrowLeft} onClick={handleCancelEdit}> 取消 </ElButton></>)}
<><ElButton type={"success"} icon={Save} onClick={handleSaveSummary} loading={saving.value}> 保存 </ElButton>
<ElButton icon={ArrowLeft} onClick={handleCancelEdit}> 取消 </ElButton></></div></div>
<div className={"summary-content"}>{summaryEditing.value ? (<ElInput modelValue={summaryText.value} onUpdate={(v) => { summaryText.value = v }} type={"textarea"} rows={15} placeholder={"请输入会议纪要内容..."} />) : ((!meeting.value?.summary ? (<ElEmpty description={"暂无会议纪要"} imageSize={100}><ElButton type={"primary"} onClick={handleEditSummary}> 添加纪要 </ElButton></ElEmpty>) : (<div className={"summary-text"}>{meeting.value?.summary}</div>)))}
{!meeting.value?.summary ? (<ElEmpty description={"暂无会议纪要"} imageSize={100}><ElButton type={"primary"} onClick={handleEditSummary}> 添加纪要 </ElButton></ElEmpty>) : (<div className={"summary-text"}>{meeting.value?.summary}</div>)}
null</div></div></ElTabPane>
<ElTabPane label={"签到记录"} name={"checkin"}><div className={"checkin-section"}><div className={"toolbar"}><ElButton type={"success"} icon={Download} onClick={handleExport}> 导出记录 </ElButton></div>
<ElTable data={checkInRecords.value} stripe={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"participantName"} label={"姓名"} width={"120"} />
<ElTableColumn prop={"participantDepartment"} label={"部门"} width={"150"} />
<ElTableColumn label={"签到类型"} width={"120"} vSlotDefault={({ row }) => (<><ElTag size={"small"} type={row.checkInType === 'qr_code' ? 'success' : 'info'}>{row.checkInType === 'qr_code' ? '二维码' : row.checkInType === 'face_recognition' ? '人脸识别' : '手动'}</ElTag></>)} />
<ElTableColumn label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><span className={cn("", ['status-badge', getStatusClass(row.status)])}>{getStatusLabel(row.status)}</span></>)} />
<ElTableColumn prop={"checkInTime"} label={"签到时间"} width={"180"} />
<ElTableColumn prop={"notes"} label={"备注"} min-width={"150"} show-overflow-tooltip={true} /></ElTable></div></ElTabPane></ElTabs></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
