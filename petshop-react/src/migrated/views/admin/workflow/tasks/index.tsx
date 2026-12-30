// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/workflow/tasks/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { workflowApi, type TaskDTO, type TaskCommentDTO } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/migration/compat/composables'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const toast = useToast()

const tabs = [
  { name: 'pending', label: '待办任务' },
  { name: 'completed', label: '已办任务' }
]

const activeTab = ref('pending')
const pendingLoading = ref(false)
const completedLoading = ref(false)
const pendingTasks = ref<TaskDTO[]>([])
const completedTasks = ref<TaskDTO[]>([])

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const taskDialogVisible = ref(false)
const currentTask = ref<TaskDTO | null>(null)
const comments = ref<TaskCommentDTO[]>([])
const newComment = ref('')

const completeDialogVisible = ref(false)
const submitting = ref(false)
const completeForm = ref({
  approved: true,
  comment: ''
})

const transferDialogVisible = ref(false)
const transferForm = ref({
  targetUserId: '',
  reason: ''
})

const loadData = async () => {
  if (activeTab.value === 'pending') {
    await loadPendingTasks()
  } else {
    await loadCompletedTasks()
  }
}

const loadPendingTasks = async () => {
  pendingLoading.value = true
  try {
    const response = await workflowApi.listMyTasks(undefined, pagination.page, pagination.size)
    pendingTasks.value = response.data.data
    pagination.total = response.data.total
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    pendingLoading.value = false
  }
}

const loadCompletedTasks = async () => {
  completedLoading.value = true
  try {
    const response = await workflowApi.listMyTasks('completed', pagination.page, pagination.size)
    completedTasks.value = response.data.data
    pagination.total = response.data.total
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    completedLoading.value = false
  }
}

const handleTabChange = (tabName: string) => {
  activeTab.value = tabName
  pagination.page = 1
  loadData()
}

const viewTask = async (row: TaskDTO) => {
  currentTask.value = row
  taskDialogVisible.value = true
  
  try {
    const response = await workflowApi.getTaskComments(row.taskId)
    comments.value = response.data
  } catch (error: any) {
    toast.error(error.message || '加载评论失败')
  }
}

const claimTask = async (row: TaskDTO) => {
  try {
    await workflowApi.claimTask(row.taskId)
    toast.success('认领成功')
    loadData()
  } catch (error: any) {
    toast.error(error.message || '认领失败')
  }
}

const completeTask = (row: TaskDTO) => {
  currentTask.value = row
  completeForm.value = {
    approved: true,
    comment: ''
  }
  completeDialogVisible.value = true
}

const submitComplete = async () => {
  if (!currentTask.value) return
  
  submitting.value = true
  try {
    await workflowApi.completeTask(currentTask.value.taskId, {
      taskId: currentTask.value.taskId,
      approved: completeForm.value.approved,
      comment: completeForm.value.comment
    })
    toast.success('办理成功')
    completeDialogVisible.value = false
    loadData()
  } catch (error: any) {
    toast.error(error.message || '办理失败')
  } finally {
    submitting.value = false
  }
}

const transferTask = (row: TaskDTO) => {
  currentTask.value = row
  transferForm.value = {
    targetUserId: '',
    reason: ''
  }
  transferDialogVisible.value = true
}

const submitTransfer = async () => {
  if (!currentTask.value || !transferForm.value.targetUserId) {
    toast.warning('请选择目标用户')
    return
  }
  
  submitting.value = true
  try {
    await workflowApi.transferTask(currentTask.value.taskId, {
      taskId: currentTask.value.taskId,
      targetUserId: transferForm.value.targetUserId,
      reason: transferForm.value.reason
    })
    toast.success('转办成功')
    transferDialogVisible.value = false
    loadData()
  } catch (error: any) {
    toast.error(error.message || '转办失败')
  } finally {
    submitting.value = false
  }
}

const addComment = async () => {
  if (!currentTask.value || !newComment.value.trim()) return
  
  try {
    await workflowApi.addTaskComment(currentTask.value.taskId, newComment.value.trim())
    toast.success('评论成功')
    newComment.value = ''
    
    const response = await workflowApi.getTaskComments(currentTask.value.taskId)
    comments.value = response.data
  } catch (error: any) {
    toast.error(error.message || '评论失败')
  }
}

const isOverdue = (dueDate: string) => {
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-mnle5d p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >我的任务</CardTitle></div></CardHeader>
<CardContent ><div className={"border-b border-gray-200 mb-4"}><nav className={"-mb-px flex space-x-8"} aria-label={"Tabs"}>{(tabs)?.map((tab) => (<button key={tab.name} onClick={(e) => { handleTabChange(tab.name) }} className={cn("", [
                activeTab.value === tab.name
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors'
              ])}>{tab.label}</button>))}</nav></div>
{activeTab.value === 'pending' ? (<div ><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>任务名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>业务主键</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>优先级</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>创建时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>到期时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{pendingLoading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>加载中...</td></tr>) : ((pendingTasks.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null))}
{pendingTasks.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null}
{(pendingTasks.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.taskId}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.taskName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.processName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.businessKey}</td>
<td className={"px-6 py-4 whitespace-nowrap"}>{row.priority === 'high' ? (<Badge variant={"destructive"}>高</Badge>) : ((row.priority === 'medium' ? (<Badge variant={"secondary"}>中</Badge>) : (<Badge variant={"outline"}>低</Badge>)))}
{row.priority === 'medium' ? (<Badge variant={"secondary"}>中</Badge>) : (<Badge variant={"outline"}>低</Badge>)}
null</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.createTime}</td>
<td className={cn("px-6 py-4 whitespace-nowrap text-sm", { 'text-red-500 font-medium': isOverdue(row.dueDate) })}>{row.dueDate || '-'}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { viewTask(row) }}>查看</Button>
{!row.assignee ? (<Button variant={"link"} size={"sm"} onClick={(e) => { claimTask(row) }}>认领</Button>) : null}
{row.assignee ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { completeTask(row) }}>办理</Button>) : null}
{row.assignee ? (<Button className={"text-yellow-600"} variant={"link"} size={"sm"} onClick={(e) => { transferTask(row) }}>转办</Button>) : null}</td></tr>))}</tbody></table></div></div>) : (<div ><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>任务名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>业务主键</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>创建时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>完成时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{completedLoading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"6"}>加载中...</td></tr>) : ((completedTasks.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"6"}>暂无数据</td></tr>) : null))}
{completedTasks.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"6"}>暂无数据</td></tr>) : null}
{(completedTasks.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.taskId}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.taskName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.processName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.businessKey}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.createTime}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.endTime}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm"}><Button variant={"link"} size={"sm"} onClick={(e) => { viewTask(row) }}>查看</Button></td></tr>))}</tbody></table></div></div>)}
null
<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-gray-500"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center space-x-2"}><select className={"border border-gray-300 rounded-md px-2 py-1 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={loadData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; loadData() }}> 上一页 </Button>
<span className={"text-sm text-gray-500"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; loadData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={taskDialogVisible.value} onOpenChange={(e) => { taskDialogVisible.value = e }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >{currentTask.value?.taskName}</DialogTitle></DialogHeader>
{currentTask.value ? (<div className={"p-5"}><div className={"grid grid-cols-2 gap-4"}><div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>任务名称</div>
<div className={"font-medium"}>{currentTask.value?.taskName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>流程名称</div>
<div className={"font-medium"}>{currentTask.value?.processName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>业务主键</div>
<div className={"font-medium"}>{currentTask.value?.businessKey}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>任务状态</div>
<Badge variant={currentTask.value?.status === 'PENDING' ? 'secondary' : 'default'}>{currentTask.value?.status === 'PENDING' ? '待处理' : '已完成'}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>创建时间</div>
<div className={"font-medium"}>{currentTask.value?.createTime}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>到期时间</div>
<div className={"font-medium"}>{currentTask.value?.dueDate || '-'}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500"}>任务描述</div>
<div className={"font-medium"}>{currentTask.value?.description || '-'}</div></div></div>
<div className={"border-t my-4 pt-4"}><h4 className={"font-medium mb-3"}>任务评论</h4>
<div className={"max-h-72 overflow-y-auto"}>{(comments.value)?.map((comment) => (<div className={"p-2.5 border-b"} key={comment.id}><div className={"flex justify-between mb-1"}><span className={"font-medium"}>{comment.userName}</span>
<span className={"text-gray-400 text-xs"}>{comment.createTime}</span></div>
<div className={"text-gray-600"}>{comment.message}</div></div>))}
{comments.value?.length === 0 ? (<div className={"text-center text-gray-400 py-8"}> 暂无评论 </div>) : null}</div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-3"}>添加评论</h4>
<textarea className={"w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={newComment.value ?? ''} onChange={(e) => { newComment.value = e.target.value }} rows={"3"} placeholder={"请输入评论内容"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { taskDialogVisible.value = false }}>取消</Button>
<Button disabled={!newComment.value?.trim()} onClick={addComment}>添加评论</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={completeDialogVisible.value} onOpenChange={(e) => { completeDialogVisible.value = e }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >办理任务</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"flex items-center space-x-4"}><Label >审批意见</Label>
<div className={"flex space-x-4"}><label className={"flex items-center"}><input className={"mr-2"} type={"radio"} value={completeForm.value?.approved ?? ''} onChange={(e) => { completeForm.value.approved = e.target.value }} value={true} />
 同意 </label>
<label className={"flex items-center"}><input className={"mr-2"} type={"radio"} value={completeForm.value?.approved ?? ''} onChange={(e) => { completeForm.value.approved = e.target.value }} value={false} />
 拒绝 </label></div></div>
<div ><Label >审批备注</Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={completeForm.value?.comment ?? ''} onChange={(e) => { completeForm.value.comment = e.target.value }} rows={"3"} placeholder={"请输入审批备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { completeDialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={submitComplete}>{submitting.value ? '提交中...' : '提交'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={transferDialogVisible.value} onOpenChange={(e) => { transferDialogVisible.value = e }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >转办任务</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div ><Label >目标用户</Label>
<Select value={transferForm.value?.targetUserId} onValueChange={(v) => { transferForm.value.targetUserId = v }}><SelectTrigger className={"mt-1"}><SelectValue placeholder={"请选择用户"} /></SelectTrigger>
<SelectContent ><SelectItem value={"user1"}>张三</SelectItem>
<SelectItem value={"user2"}>李四</SelectItem>
<SelectItem value={"user3"}>王五</SelectItem></SelectContent></Select></div>
<div ><Label >转办原因</Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={transferForm.value?.reason ?? ''} onChange={(e) => { transferForm.value.reason = e.target.value }} rows={"3"} placeholder={"请输入转办原因"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { transferDialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={submitTransfer}>{submitting.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
