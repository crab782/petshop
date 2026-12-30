// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/workflow/definitions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { workflowApi, type ProcessDefinitionDTO, type ProcessDefinitionCreateRequest } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/migration/compat/composables'
import { Plus } from '@/migration/compat/icons'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const toast = useToast()

const loading = ref(false)
const tableData = ref<ProcessDefinitionDTO[]>([])

const searchForm = ref({
  category: ''
})

const createDialogVisible = ref(false)
const createLoading = ref(false)
const createForm = ref<ProcessDefinitionCreateRequest>({
  processKey: '',
  processName: '',
  category: '',
  description: '',
  bpmnXml: ''
})

const createErrors = ref<Record<string, string>>({})

const confirmDialogVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmCallback = ref<() => void>(() => {})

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

const loadData = async () => {
  loading.value = true
  try {
    const response = await workflowApi.listProcessDefinitions(searchForm.value.category)
    tableData.value = response.data
  } catch (error: any) {
    toast.error(error.message || '加载数据失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value.category = ''
  loadData()
}

const showCreateDialog = () => {
  createForm.value = {
    processKey: '',
    processName: '',
    category: '',
    description: '',
    bpmnXml: ''
  }
  createErrors.value = {}
  createDialogVisible.value = true
}

const validateCreateForm = () => {
  const errors: Record<string, string> = {}
  if (!createForm.value.processKey) {
    errors.processKey = '请输入流程标识'
  }
  if (!createForm.value.processName) {
    errors.processName = '请输入流程名称'
  }
  if (!createForm.value.category) {
    errors.category = '请选择流程分类'
  }
  createErrors.value = errors
  return Object.keys(errors).length === 0
}

const createProcess = async () => {
  if (!validateCreateForm()) return
  
  const defaultBpmn = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             xmlns:activiti="http://activiti.org/bpmn"
             targetNamespace="http://petshop.com/workflow">
  <process id="${createForm.value.processKey}" name="${createForm.value.processName}" isExecutable="true">
    <startEvent id="startEvent" name="开始"/>
    <endEvent id="endEvent" name="结束"/>
  </process>
</definitions>`
  
  createForm.value.bpmnXml = defaultBpmn
  
  createLoading.value = true
  try {
    const response = await workflowApi.deployProcess(createForm.value)
    toast.success('创建成功')
    createDialogVisible.value = false
    loadData()
    router.push(`/admin/workflow/designer/${response.data.id}`)
  } catch (error: any) {
    toast.error(error.message || '创建失败')
  } finally {
    createLoading.value = false
  }
}

const viewDetail = (row: ProcessDefinitionDTO) => {
  router.push(`/admin/workflow/definitions/${row.id}`)
}

const designProcess = (row: ProcessDefinitionDTO) => {
  router.push(`/admin/workflow/designer/${row.id}`)
}

const toggleStatus = (row: ProcessDefinitionDTO) => {
  const action = row.suspended ? '激活' : '挂起'
  showConfirm('提示', `确定要${action}该流程定义吗？`, async () => {
    try {
      if (row.suspended) {
        await workflowApi.activateProcessDefinition(row.id.toString())
      } else {
        await workflowApi.suspendProcessDefinition(row.id.toString())
      }
      
      toast.success(`${action}成功`)
      loadData()
    } catch (error: any) {
      toast.error(error.message || `${action}失败`)
    }
  })
}

const exportProcess = async (row: ProcessDefinitionDTO) => {
  try {
    const response = await workflowApi.exportProcessDefinition(row.id.toString())
    const blob = new Blob([response.data], { type: 'application/xml' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${row.processKey}.bpmn20.xml`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败')
  }
}

const deleteProcess = (row: ProcessDefinitionDTO) => {
  showConfirm('警告', '确定要删除该流程定义吗？删除后无法恢复！', async () => {
    try {
      await workflowApi.deleteProcessDefinition(row.id.toString())
      toast.success('删除成功')
      loadData()
    } catch (error: any) {
      toast.error(error.message || '删除失败')
    }
  })
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-gaznot p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >流程定义管理</CardTitle>
<Button onClick={showCreateDialog}><Plus className={"w-4 h-4 mr-1"} />
 新建流程 </Button></div></CardHeader>
<CardContent ><div className={"flex items-center space-x-4 mb-5"}><div className={"flex items-center space-x-2"}><Label >流程分类</Label>
<Select value={searchForm.value?.category} onValueChange={(v) => { searchForm.value.category = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"请选择分类"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"approval"}>审批流程</SelectItem>
<SelectItem value={"business"}>业务流程</SelectItem>
<SelectItem value={"management"}>管理流程</SelectItem></SelectContent></Select></div>
<Button onClick={loadData}>查询</Button>
<Button variant={"outline"} onClick={resetSearch}>重置</Button></div>
<div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>流程标识</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>分类</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>版本</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>创建时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>加载中...</td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.processName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.processKey}</td>
<td className={"px-6 py-4 whitespace-nowrap"}>{row.category === 'approval' ? (<Badge variant={"default"}>审批流程</Badge>) : ((row.category === 'business' ? (<Badge variant={"secondary"}>业务流程</Badge>) : ((row.category === 'management' ? (<Badge variant={"outline"}>管理流程</Badge>) : (<Badge >{row.category}</Badge>)))))}
{row.category === 'business' ? (<Badge variant={"secondary"}>业务流程</Badge>) : ((row.category === 'management' ? (<Badge variant={"outline"}>管理流程</Badge>) : (<Badge >{row.category}</Badge>)))}
{row.category === 'management' ? (<Badge variant={"outline"}>管理流程</Badge>) : (<Badge >{row.category}</Badge>)}
null</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.version}</td>
<td className={"px-6 py-4 whitespace-nowrap"}>{!row.suspended ? (<Badge variant={"default"}>已激活</Badge>) : (<Badge variant={"destructive"}>已挂起</Badge>)}
null</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.createTime}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { viewDetail(row) }}>查看</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { designProcess(row) }}>设计</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { toggleStatus(row) }} className={cn("", row.suspended ? 'text-green-600' : 'text-yellow-600')}>{row.suspended ? '激活' : '挂起'}</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { exportProcess(row) }}>导出</Button>
<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { deleteProcess(row) }}>删除</Button></td></tr>))}</tbody></table></div></CardContent></Card>
<Dialog open={createDialogVisible.value} onOpenChange={(e) => { createDialogVisible.value = e }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >新建流程定义</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div ><Label >流程标识 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.value?.processKey ?? ''} onChange={(e) => { createForm.value.processKey = e.target?.value ?? e }} placeholder={"请输入流程标识"} className={cn("mt-1", { 'border-red-500': createErrors.value?.processKey })} />
{createErrors.value?.processKey ? (<p className={"text-red-500 text-xs mt-1"}>{createErrors.value?.processKey}</p>) : null}</div>
<div ><Label >流程名称 
<span className={"text-red-500"}>*</span></Label>
<Input value={createForm.value?.processName ?? ''} onChange={(e) => { createForm.value.processName = e.target?.value ?? e }} placeholder={"请输入流程名称"} className={cn("mt-1", { 'border-red-500': createErrors.value?.processName })} />
{createErrors.value?.processName ? (<p className={"text-red-500 text-xs mt-1"}>{createErrors.value?.processName}</p>) : null}</div>
<div ><Label >流程分类 
<span className={"text-red-500"}>*</span></Label>
<Select value={createForm.value?.category} onValueChange={(v) => { createForm.value.category = v }}><SelectTrigger className={cn("mt-1", { 'border-red-500': createErrors.value?.category })}><SelectValue placeholder={"请选择分类"} /></SelectTrigger>
<SelectContent ><SelectItem value={"approval"}>审批流程</SelectItem>
<SelectItem value={"business"}>业务流程</SelectItem>
<SelectItem value={"management"}>管理流程</SelectItem></SelectContent></Select>
{createErrors.value?.category ? (<p className={"text-red-500 text-xs mt-1"}>{createErrors.value?.category}</p>) : null}</div>
<div ><Label >流程描述</Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={createForm.value?.description ?? ''} onChange={(e) => { createForm.value.description = e.target.value }} rows={"3"} placeholder={"请输入流程描述"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { createDialogVisible.value = false }}>取消</Button>
<Button disabled={createLoading.value} onClick={createProcess}>{createLoading.value ? '创建中...' : '创建并设计'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialogVisible.value} onOpenChange={(e) => { confirmDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{confirmTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
