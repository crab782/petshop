// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/task/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCompat, ElDescriptions, ElDescriptionsItem, ElIcon, ElInput, ElProgress, ElSlider, ElTag, ElTimeline, ElTimelineItem } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getTaskDetail,
  updateTask,
  updateProgress,
  completeTask,
  cancelTask,
  pauseTask,
  resumeTask,
  getTaskLogs,
  getTaskComments,
  addComment,
  type Task,
  type TaskLog,
  type TaskComment
} from '@/api/admin/oa/task'
import {
  ArrowLeft,
  Edit,
  Check,
  X,
  Pause,
  Play,
  Clock,
  FileText,
  User,
  MessageCircle
} from '@/migration/compat/icons'
import { useRoute, useRouter } from '@/migration/compat/router'
import './detail.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { VideoPause, VideoPlay, Close } from '@/migration/compat/icons'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const task = ref<Task | null>(null)
const taskLogs = ref<TaskLog[]>([])
const taskComments = ref<TaskComment[]>([])

const showProgressSlider = ref(false)
const progressValue = ref(0)

const showCommentInput = ref(false)
const commentText = ref('')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const loadTaskDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('任务 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getTaskDetail(parseInt(id))
    task.value = data
    progressValue.value = data.progress
  } catch (error) {
    ElMessage.error('加载任务详情失败')
    console.error('Error loading task detail:', error)
  } finally {
    loading.value = false
  }
}

const loadTaskLogs = async () => {
  const id = route.query.id as string
  if (!id || !task.value) return

  try {
    const params = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    const response = await getTaskLogs(task.value.id, params)
    taskLogs.value = response.data || []
    pagination.value.total = response.total || taskLogs.value.length
  } catch (error) {
    console.error('Error loading task logs:', error)
  }
}

const loadTaskComments = async () => {
  const id = route.query.id as string
  if (!id || !task.value) return

  try {
    const params = {
      page: 1,
      pageSize: 50
    }
    const response = await getTaskComments(task.value.id, params)
    taskComments.value = response.data || []
  } catch (error) {
    console.error('Error loading task comments:', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleUpdateProgress = async () => {
  if (!task.value) return

  showProgressSlider.value = true
  progressValue.value = task.value.progress
}

const confirmProgressUpdate = async () => {
  if (!task.value) return

  submitLoading.value = true
  try {
    await updateProgress(task.value.id, progressValue.value)
    ElMessage.success('进度更新成功')
    showProgressSlider.value = false
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    ElMessage.error('进度更新失败')
    console.error('Error updating progress:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleCompleteTask = async () => {
  if (!task.value) return

  try {
    await ElMessageBox.confirm(
      '确定要将此任务标记为完成吗？',
      '完成任务',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    submitLoading.value = true
    await completeTask(task.value.id)
    ElMessage.success('任务已完成')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('完成任务失败')
      console.error('Error completing task:', error)
    }
  } finally {
    submitLoading.value = false
  }
}

const handlePauseTask = async () => {
  if (!task.value) return

  const { value: reason } = await ElMessageBox.prompt(
    '请输入暂停原因',
    '暂停任务',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入暂停原因',
      type: 'warning'
    }
  ).catch(() => ({ value: '' }))

  if (!reason) return

  try {
    submitLoading.value = true
    await pauseTask(task.value.id, reason)
    ElMessage.success('任务已暂停')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    ElMessage.error('暂停任务失败')
    console.error('Error pausing task:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleResumeTask = async () => {
  if (!task.value) return

  try {
    await ElMessageBox.confirm(
      '确定要恢复此任务吗？',
      '恢复任务',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    submitLoading.value = true
    await resumeTask(task.value.id)
    ElMessage.success('任务已恢复')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('恢复任务失败')
      console.error('Error resuming task:', error)
    }
  } finally {
    submitLoading.value = false
  }
}

const handleCancelTask = async () => {
  if (!task.value) return

  const { value: reason } = await ElMessageBox.prompt(
    '请输入取消原因',
    '取消任务',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入取消原因',
      type: 'warning'
    }
  ).catch(() => ({ value: '' }))

  if (!reason) return

  try {
    submitLoading.value = true
    await cancelTask(task.value.id, reason)
    ElMessage.success('任务已取消')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    ElMessage.error('取消任务失败')
    console.error('Error canceling task:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleAddComment = async () => {
  if (!task.value || !commentText.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  submitLoading.value = true
  try {
    await addComment(task.value.id, commentText.value.trim())
    ElMessage.success('评论添加成功')
    commentText.value = ''
    showCommentInput.value = false
    await loadTaskComments()
  } catch (error) {
    ElMessage.error('添加评论失败')
    console.error('Error adding comment:', error)
  } finally {
    submitLoading.value = false
  }
}

const formatDateTime = (date: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (date: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    todo: '待处理',
    in_progress: '进行中',
    pending_review: '待审核',
    completed: '已完成',
    cancelled: '已取消',
    paused: '已暂停'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    todo: 'status-todo',
    in_progress: 'status-in-progress',
    pending_review: 'status-pending',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
    paused: 'status-paused'
  }
  return map[status] || ''
}

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

const getPriorityClass = (priority: string) => {
  const map: Record<string, string> = {
    low: 'priority-low',
    medium: 'priority-medium',
    high: 'priority-high',
    urgent: 'priority-urgent'
  }
  return map[priority] || ''
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    daily: '日常工作',
    project: '项目任务',
    temporary: '临时任务',
    meeting: '会议任务',
    document: '文档任务',
    other: '其他'
  }
  return map[type] || type
}

const getActionLabel = (action: string) => {
  const map: Record<string, string> = {
    create: '创建',
    update: '更新',
    assign: '分配',
    progress: '更新进度',
    complete: '完成',
    cancel: '取消',
    pause: '暂停',
    resume: '恢复'
  }
  return map[action] || action
}

const getActionClass = (action: string) => {
  const map: Record<string, string> = {
    create: 'action-create',
    update: 'action-update',
    assign: 'action-assign',
    progress: 'action-progress',
    complete: 'action-complete',
    cancel: 'action-cancel',
    pause: 'action-pause',
    resume: 'action-resume'
  }
  return map[action] || ''
}

onMounted(() => {
  loadTaskDetail()
  loadTaskLogs()
  loadTaskComments()
})

    return { __jsx: () => (
<div className={"vs-ibr5ky task-detail"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem to={{ path: '/admin/oa/task' }}>任务管理</ElBreadcrumbItem>
<ElBreadcrumbItem >任务详情</ElBreadcrumbItem></ElBreadcrumb>
<div className={"detail-content"} loading={loading.value}><><ElCard className={"info-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >任务信息</span>
<ElButton onClick={handleBack}><ElIcon ><ArrowLeft  /></ElIcon>
 返回 </ElButton></div></>)}><div className={"task-header"}><h2 className={"task-title"}>{task.value?.title}</h2>
<div className={"task-meta"}><span className={cn("", ['status-tag', getStatusClass(task.value?.status)])}>{getStatusLabel(task.value?.status)}</span>
<span className={cn("", ['priority-tag', getPriorityClass(task.value?.priority)])}>{getPriorityLabel(task.value?.priority)}</span>
<span className={"type-tag"}>{getTypeLabel(task.value?.type)}</span></div></div>
<ElDescriptions column={2} border={true}><ElDescriptionsItem label={"任务 ID"}>{task.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建人"}>{task.value?.creatorName}
 
{task.value?.creatorDepartment ? (<span className={"department"}> (
{task.value?.creatorDepartment}
) </span>) : null}</ElDescriptionsItem>
<ElDescriptionsItem label={"执行人"}>{task.value?.assigneeName}
 
{task.value?.assigneeDepartment ? (<span className={"department"}> (
{task.value?.assigneeDepartment}
) </span>) : null}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核人"}>{task.value?.reviewerName || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"开始时间"}>{formatDateTime(task.value?.startDate)}</ElDescriptionsItem>
<ElDescriptionsItem label={"截止时间"}>{formatDateTime(task.value?.dueDate)}</ElDescriptionsItem>
<ElDescriptionsItem label={"预计工时"}>{task.value?.estimatedHours || '-'}
 小时</ElDescriptionsItem>
<ElDescriptionsItem label={"实际工时"}>{task.value?.actualHours || '-'}
 小时</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{formatDateTime(task.value?.createdAt)}</ElDescriptionsItem>
<ElDescriptionsItem label={"更新时间"}>{formatDateTime(task.value?.updatedAt)}</ElDescriptionsItem></ElDescriptions>
{task.value?.description ? (<div className={"section"}><h4 ><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 任务描述</h4>
<p className={"content-text"}>{task.value?.description}</p></div>) : null}
{task.value?.tags && task.value?.tags.length > 0 ? (<div className={"section"}><h4 ><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 标签</h4>
{(task.value?.tags)?.map((tag) => (<ElTag key={tag} size={"small"} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag}</ElTag>))}</div>) : null}
<div className={"section"}><h4 ><ElIcon ><Clock  /></ElIcon>
 任务进度</h4>
<div className={"progress-section"}><ElProgress percentage={task.value?.progress} strokeWidth={20} textInside={true} />
<div className={"progress-actions"}><ElButton type={"primary"} size={"small"} onClick={handleUpdateProgress} disabled={task.value?.status === 'completed' || task.value?.status === 'cancelled'}> 更新进度 </ElButton></div></div></div>
{showProgressSlider.value ? (<div className={"progress-slider-section"}><ElSlider modelValue={progressValue.value} onUpdate={(v) => { progressValue.value = v }} min={0} max={100} step={5} />
<div className={"slider-actions"}><ElButton size={"small"} onClick={(e) => { showProgressSlider.value = false }}>取消</ElButton>
<ElButton type={"primary"} size={"small"} loading={submitLoading.value} onClick={confirmProgressUpdate}> 确认 </ElButton></div></div>) : null}
<div className={"section"}><h4 >操作</h4>
<div className={"action-buttons"}>{task.value?.status !== 'completed' ? (<ElButton type={"success"} icon={Check} onClick={handleCompleteTask} loading={submitLoading.value}> 完成任务 </ElButton>) : null}
{task.value?.status === 'in_progress' ? (<ElButton type={"warning"} icon={VideoPause} onClick={handlePauseTask} loading={submitLoading.value}> 暂停任务 </ElButton>) : null}
{task.value?.status === 'paused' ? (<ElButton type={"primary"} icon={VideoPlay} onClick={handleResumeTask} loading={submitLoading.value}> 恢复任务 </ElButton>) : null}
{task.value?.status !== 'completed' && task.value?.status !== 'cancelled' ? (<ElButton type={"danger"} icon={Close} onClick={handleCancelTask} loading={submitLoading.value}> 取消任务 </ElButton>) : null}</div></div></ElCard>
<ElCard className={"logs-card"} shadow={"hover"} vSlotHeader={() => (<><span ><ElIcon ><Clock  /></ElIcon>
 任务日志</span></>)}><ElTimeline >{(taskLogs.value)?.map((log) => (<ElTimelineItem key={log.id} timestamp={formatDateTime(log.createdAt)} placement={"top"}><ElCard ><div className={"log-item"}><span className={cn("", ['action-tag', getActionClass(log.action)])}>{getActionLabel(log.action)}</span>
<span className={"operator"}><ElIcon ><User  /></ElIcon>
 
{log.operatorName}</span>
<p className={"log-content"}>{log.content || '-'}</p></div></ElCard></ElTimelineItem>))}</ElTimeline>
{taskLogs.value?.length === 0 ? (<div className={"empty-text"}> 暂无日志记录 </div>) : null}</ElCard>
<ElCard className={"comments-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span ><ElIcon ><ElCompat __tag="ChatDotRound"></ElCompat></ElIcon>
 评论</span>
<ElButton type={"primary"} size={"small"} onClick={(e) => { showCommentInput.value = !showCommentInput.value }}>{showCommentInput.value ? '取消' : '添加评论'}</ElButton></div></>)}>{showCommentInput.value ? (<div className={"comment-input-section"}><ElInput modelValue={commentText.value} onUpdate={(v) => { commentText.value = v }} type={"textarea"} rows={3} placeholder={"请输入评论内容"} maxLength={"1000"} show-word-limit={true} />
<div className={"comment-actions"}><ElButton type={"primary"} loading={submitLoading.value} onClick={handleAddComment}> 提交评论 </ElButton></div></div>) : null}
<div className={"comments-list"}>{(taskComments.value)?.map((comment) => (<div className={"comment-item"} key={comment.id}><div className={"comment-header"}><span className={"comment-author"}>{comment.authorName}</span>
<span className={"comment-time"}>{formatDateTime(comment.createdAt)}</span></div>
<div className={"comment-content"}>{comment.content}</div></div>))}</div>
{taskComments.value?.length === 0 ? (<div className={"empty-text"}> 暂无评论 </div>) : null}</ElCard></></div></div>
    ) }
  })
  return __vm.__jsx()
}
