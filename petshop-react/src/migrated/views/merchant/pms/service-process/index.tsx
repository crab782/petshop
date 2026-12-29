// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-process/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Eye, ChevronUp, ChevronDown, Pencil, Trash2 } from '@/migration/compat/icons'
import {
  getServiceProcesses,
  addServiceProcess,
  updateServiceProcess,
  deleteServiceProcess,
  getServiceItemDetail,
  type PmsServiceProcess,
  type ServiceProcessCreateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const serviceItemId = ref<number>(0)
const processes = ref<PmsServiceProcess[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const previewVisible = ref(false)
const dialogTitle = ref('添加流程步骤')
const isEdit = ref(false)
const editingIndex = ref(-1)

const formData = ref<ServiceProcessCreateRequest>({
  stepName: '',
  stepOrder: 1,
  description: '',
  estimatedDuration: 0
})

const serviceItem = ref<PmsServiceItem | null>(null)

const fetchProcesses = async () => {
  if (!serviceItemId.value) return

  loading.value = true
  try {
    processes.value = await getServiceProcesses(serviceItemId.value)
    processes.value.sort((a, b) => a.stepOrder - b.stepOrder)
  } catch (error) {
    toast.error('获取服务流程列表失败')
    console.error('获取服务流程列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadServiceItem = async () => {
  const id = route.query.serviceItemId as string
  if (!id) {
    toast.warning('未指定服务项目')
    router.back()
    return
  }

  serviceItemId.value = parseInt(id)
  loading.value = true
  try {
    serviceItem.value = await getServiceItemDetail(serviceItemId.value)
  } catch (error) {
    toast.error('获取服务项目信息失败')
    console.error('获取服务项目信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加流程步骤'
  editingIndex.value = -1
  formData.value = {
    stepName: '',
    stepOrder: processes.value.length > 0
      ? Math.max(...processes.value.map(p => p.stepOrder)) + 1
      : 1,
    description: '',
    estimatedDuration: 0
  }
  dialogVisible.value = true
}

const handleEdit = (row: PmsServiceProcess, index: number) => {
  isEdit.value = true
  dialogTitle.value = '编辑流程步骤'
  editingIndex.value = index
  formData.value = {
    stepName: row.stepName,
    stepOrder: row.stepOrder,
    description: row.description || '',
    estimatedDuration: row.estimatedDuration || 0
  }
  dialogVisible.value = true
}

const handleDelete = async (row: PmsServiceProcess, index: number) => {
  if (!confirm(`确定要删除步骤"${row.stepName}"吗？`)) return

  processes.value.splice(index, 1)
  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
  toast.success('删除成功')
}

const handleMoveUp = (index: number) => {
  if (index === 0) {
    toast.warning('已经是第一个步骤')
    return
  }

  const temp = processes.value[index]
  processes.value[index] = processes.value[index - 1]
  processes.value[index - 1] = temp

  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
}

const handleMoveDown = (index: number) => {
  if (index === processes.value.length - 1) {
    toast.warning('已经是最后一个步骤')
    return
  }

  const temp = processes.value[index]
  processes.value[index] = processes.value[index + 1]
  processes.value[index + 1] = temp

  processes.value.forEach((p, i) => {
    p.stepOrder = i + 1
  })
}

const handleSave = async () => {
  if (!formData.value.stepName) {
    toast.error('请输入步骤名称')
    return
  }

  loading.value = true
  try {
    if (isEdit.value && editingIndex.value >= 0) {
      const process = processes.value[editingIndex.value]
      await updateServiceProcess(process.id, formData.value)

      processes.value[editingIndex.value] = {
        ...process,
        ...formData.value
      }
      toast.success('流程步骤更新成功')
    } else {
      const newProcess: PmsServiceProcess = {
        id: Date.now(),
        serviceItemId: serviceItemId.value,
        ...formData.value
      }
      processes.value.push(newProcess)

      await addServiceProcess(serviceItemId.value, formData.value)
      toast.success('流程步骤添加成功')
    }

    dialogVisible.value = false
    fetchProcesses()
  } catch (error) {
    toast.error(isEdit.value ? '更新流程步骤失败' : '添加流程步骤失败')
    console.error('保存流程步骤失败:', error)
  } finally {
    loading.value = false
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '-'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  loadServiceItem()
  fetchProcesses()
})

    return { __jsx: () => (
<div className={"vs-4witom pms-service-process"}><div className={"page-header"}><h2 className={"page-title"}>服务流程管理</h2>
<div className={"header-actions"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-1"} />
 添加步骤 </Button>
<Button variant={"secondary"} onClick={handlePreview}><Eye className={"w-4 h-4 mr-1"} />
 流程预览 </Button></div></div>
<div className={"service-info-card mb-4 p-4 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-3"}>当前服务项目</h3>
<div className={"grid grid-cols-2 md:grid-cols-3 gap-4 text-sm"}><div ><span className={"text-muted-foreground"}>服务名称：</span>
<span className={"font-medium"}>{serviceItem.value?.name}</span></div>
<div ><span className={"text-muted-foreground"}>服务编码：</span>
<span className={"font-medium"}>{serviceItem.value?.code || '-'}</span></div>
<div ><span className={"text-muted-foreground"}>服务价格：</span>
<span className={"font-medium"}>¥
{serviceItem.value?.price}</span></div>
<div ><span className={"text-muted-foreground"}>服务时长：</span>
<span className={"font-medium"}>{formatDuration(serviceItem.value?.duration)}</span></div>
<div ><span className={"text-muted-foreground"}>服务类型：</span>
<span className={"font-medium"}>{serviceItem.value?.type || '其他'}</span></div>
<div ><span className={"text-muted-foreground"}>状态：</span>
<Badge variant={serviceItem.value?.status === 1 ? 'success' : 'secondary'}>{serviceItem.value?.status === 1 ? '启用' : '禁用'}</Badge></div></div></div>
<div className={"process-card p-4 rounded-lg border bg-card"}><div className={"card-header flex justify-between items-center mb-4"}><span className={"text-base font-semibold"}>流程步骤</span>
<Badge variant={"outline"}>共 
{processes.value?.length}
 个步骤</Badge></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div>
<Dialog ><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle>
<DialogDescription > 请填写流程步骤的详细信息 </DialogDescription></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid gap-2"}><Label htmlFor={"stepName"}>步骤名称</Label>
<Input id={"stepName"} placeholder={"请输入步骤名称"} maxLength={"100"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"stepOrder"}>步骤顺序</Label>
<Input id={"stepOrder"} type={"number"} min={"1"} placeholder={"请输入步骤顺序"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"description"}>操作说明</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"description"} placeholder={"请输入操作说明"} maxLength={"500"} rows={"3"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"estimatedDuration"}>预计时长（分钟）</Label>
<Input id={"estimatedDuration"} type={"number"} min={"1"} step={"5"} placeholder={"请输入预计时长"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button disabled={loading.value} onClick={handleSave}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >流程预览</DialogTitle></DialogHeader>
<div className={"process-preview py-4"}>{(processes.value)?.map((process, index) => (<div className={"preview-item flex items-start mb-6 last:mb-0"} key={process.id}><div className={"step-number w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0"}>{index + 1}</div>
<div className={"step-content flex-1 ml-4 p-3 bg-gray-50 rounded-lg"}><div className={"step-name font-semibold text-base mb-2"}>{process.stepName}</div>
<div className={"step-desc text-sm text-muted-foreground mb-2"}>{process.description}</div>
<div className={"step-duration text-xs text-muted-foreground"}>{formatDuration(process.estimatedDuration)}</div></div></div>))}</div>
null
<DialogFooter ><Button variant={"outline"} onClick={(e) => { previewVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
