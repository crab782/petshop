// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/workflow/instances/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { workflowApi, type ProcessInstanceDTO, type ProcessMonitorDTO } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/migration/compat/composables'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const toast = useToast()

const loading = ref(false)
const tableData = ref<ProcessInstanceDTO[]>([])

const searchForm = ref({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const diagramDialogVisible = ref(false)
const diagramUrl = ref('')

const monitorDialogVisible = ref(false)
const monitorData = ref<ProcessMonitorDTO | null>(null)

const confirmDialogVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmCallback = ref<() => void>(() => {})

const promptDialogVisible = ref(false)
const promptTitle = ref('')
const promptPlaceholder = ref('')
const promptValue = ref('')
const promptCallback = ref<(value: string) => void>(() => {})

const showConfirm = (title: string, message: string, callback: () => void) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmCallback.value = callback
  confirmDialogVisible.value = true
}

const confirmAction = () => {
  confirmDialogVisible.value = false
  confirmCallback.value()
}

const showPrompt = (title: string, placeholder: string, callback: (value: string) => void) => {
  promptTitle.value = title
  promptPlaceholder.value = placeholder
  promptValue.value = ''
  promptCallback.value = callback
  promptDialogVisible.value = true
}

const promptAction = () => {
  if (!promptValue.value.trim()) {
    toast.warning('请输入终止原因')
    return
  }
  promptDialogVisible.value = false
  promptCallback.value(promptValue.value)
}

const loadData = async () => {
  loading.value = true
  try {
    const response = await workflowApi.listProcessInstances(
      searchForm.value.status,
      pagination.page,
      pagination.size
    )
    tableData.value = response.data.data
    pagination.total = response.data.total
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value.status = ''
  pagination.page = 1
  loadData()
}

const viewDetail = (row: ProcessInstanceDTO) => {
  router.push(`/admin/workflow/instances/${row.processInstanceId}`)
}

const viewDiagram = async (row: ProcessInstanceDTO) => {
  try {
    const response = await workflowApi.getProcessDiagram(row.processInstanceId)
    const blob = new Blob([response.data], { type: 'image/png' })
    diagramUrl.value = URL.createObjectURL(blob)
    diagramDialogVisible.value = true
  } catch (error: any) {
    toast.error(error.message || '加载流程图失败')
  }
}

const viewMonitor = async (row: ProcessInstanceDTO) => {
  try {
    const response = await workflowApi.getProcessMonitor(row.processInstanceId)
    monitorData.value = response.data
    monitorDialogVisible.value = true
  } catch (error: any) {
    toast.error(error.message || '加载监控数据失败')
  }
}

const suspendInstance = (row: ProcessInstanceDTO) => {
  showConfirm('提示', '确定要挂起该流程实例吗？', async () => {
    try {
      await workflowApi.suspendProcessInstance(row.processInstanceId)
      toast.success('挂起成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '挂起失败')
    }
  })
}

const activateInstance = (row: ProcessInstanceDTO) => {
  showConfirm('提示', '确定要激活该流程实例吗？', async () => {
    try {
      await workflowApi.activateProcessInstance(row.processInstanceId)
      toast.success('激活成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '激活失败')
    }
  })
}

const terminateInstance = (row: ProcessInstanceDTO) => {
  showPrompt('终止流程', '请输入终止原因', async (value) => {
    try {
      await workflowApi.terminateProcessInstance(row.processInstanceId, value)
      toast.success('终止成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '终止失败')
    }
  })
}

const formatDuration = (milliseconds: number) => {
  if (!milliseconds) return '-'
  
  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (days > 0) {
    return `${days}天 ${hours % 24}小时`
  } else if (hours > 0) {
    return `${hours}小时 ${minutes % 60}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟 ${seconds % 60}秒`
  } else {
    return `${seconds}秒`
  }
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-lqvjyp p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >流程实例管理</CardTitle></div></CardHeader>
<CardContent ><div className={"flex items-center space-x-4 mb-5"}><div className={"flex items-center space-x-2"}><Label >流程状态</Label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"RUNNING"}>运行中</SelectItem>
<SelectItem value={"SUSPENDED"}>已挂起</SelectItem>
<SelectItem value={"COMPLETED"}>已完成</SelectItem>
<SelectItem value={"TERMINATED"}>已终止</SelectItem></SelectContent></Select></div>
<Button onClick={loadData}>查询</Button>
<Button variant={"outline"} onClick={resetSearch}>重置</Button></div>
<div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程标题</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>业务主键</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>发起人</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>开始时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>结束时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"8"}>加载中...</td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"8"}>暂无数据</td></tr>) : null))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"8"}>暂无数据</td></tr>) : null}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.processInstanceId}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.title}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.processName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.businessKey}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.initiatorName}</td>
<td className={"px-6 py-4 whitespace-nowrap"}>{row.status === 'RUNNING' ? (<Badge variant={"default"}>运行中</Badge>) : ((row.status === 'SUSPENDED' ? (<Badge variant={"secondary"}>已挂起</Badge>) : ((row.status === 'COMPLETED' ? (<Badge variant={"outline"}>已完成</Badge>) : ((row.status === 'TERMINATED' ? (<Badge variant={"destructive"}>已终止</Badge>) : (<Badge >{row.status}</Badge>)))))))}
{row.status === 'SUSPENDED' ? (<Badge variant={"secondary"}>已挂起</Badge>) : ((row.status === 'COMPLETED' ? (<Badge variant={"outline"}>已完成</Badge>) : ((row.status === 'TERMINATED' ? (<Badge variant={"destructive"}>已终止</Badge>) : (<Badge >{row.status}</Badge>)))))}
{row.status === 'COMPLETED' ? (<Badge variant={"outline"}>已完成</Badge>) : ((row.status === 'TERMINATED' ? (<Badge variant={"destructive"}>已终止</Badge>) : (<Badge >{row.status}</Badge>)))}
{row.status === 'TERMINATED' ? (<Badge variant={"destructive"}>已终止</Badge>) : (<Badge >{row.status}</Badge>)}
null</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.startTime}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.endTime}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { viewDetail(row) }}>查看</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { viewDiagram(row) }}>流程图</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { viewMonitor(row) }}>监控</Button>
{row.status === 'RUNNING' ? (<Button className={"text-yellow-600"} variant={"link"} size={"sm"} onClick={(e) => { suspendInstance(row) }}> 挂起 </Button>) : null}
{row.status === 'SUSPENDED' ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { activateInstance(row) }}> 激活 </Button>) : null}
{row.status === 'RUNNING' || row.status === 'SUSPENDED' ? (<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { terminateInstance(row) }}> 终止 </Button>) : null}</td></tr>))}</tbody></table></div>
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
<Dialog open={diagramDialogVisible.value} onOpenChange={(e) => { diagramDialogVisible.value = e }}><DialogContent className={"max-w-4xl"}><DialogHeader ><DialogTitle >流程图</DialogTitle></DialogHeader>
<div className={"text-center"}>{diagramUrl.value ? (<img className={"max-w-full max-h-96 mx-auto"} src={diagramUrl.value} alt={"流程图"} />) : null}</div></DialogContent></Dialog>
<Dialog open={monitorDialogVisible.value} onOpenChange={(e) => { monitorDialogVisible.value = e }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >流程监控</DialogTitle></DialogHeader>
{monitorData.value ? (<div className={"p-5"}><div className={"grid grid-cols-2 gap-4"}><div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>流程名称</div>
<div className={"font-medium"}>{monitorData.value?.processName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>流程状态</div>
<Badge variant={monitorData.value?.status === 'RUNNING' ? 'default' : 'outline'}>{monitorData.value?.status}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>当前节点</div>
<div className={"font-medium"}>{monitorData.value?.currentNode}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>任务总数</div>
<div className={"font-medium"}>{monitorData.value?.statistics.totalTasks}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>已完成任务</div>
<div className={"font-medium"}>{monitorData.value?.statistics.completedTasks}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>待处理任务</div>
<div className={"font-medium"}>{monitorData.value?.statistics.pendingTasks}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>平均耗时</div>
<div className={"font-medium"}>{formatDuration(monitorData.value?.statistics.averageDuration)}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500"}>预计剩余时间</div>
<div className={"font-medium"}>{formatDuration(monitorData.value?.statistics.estimatedRemainingTime)}</div></div></div></div>) : null}</DialogContent></Dialog>
<Dialog open={confirmDialogVisible.value} onOpenChange={(e) => { confirmDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{confirmTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmAction}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={promptDialogVisible.value} onOpenChange={(e) => { promptDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{promptTitle.value}</DialogTitle></DialogHeader>
<div ><Input value={promptValue.value ?? ''} onChange={(e) => { promptValue.value = e.target?.value ?? e }} placeholder={promptPlaceholder.value} /></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { promptDialogVisible.value = false }}>取消</Button>
<Button onClick={promptAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
