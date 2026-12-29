// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-standard/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus } from '@/migration/compat/icons'
import {
  updateServiceStandard,
  getServiceItemDetail,
  type PmsServiceStandard,
  type ServiceStandardUpdateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const serviceItemId = ref<number>(0)
const standard = ref<PmsServiceStandard | null>(null)
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('编辑服务标准')

const formData = ref<ServiceStandardUpdateRequest>({
  standardName: '',
  standardType: 'quality',
  standardContent: '',
  status: 1
})

const serviceItem = ref<PmsServiceItem | null>(null)

const standardTypes = [
  { value: 'quality', label: '质量标准' },
  { value: 'hygiene', label: '卫生标准' },
  { value: 'safety', label: '安全标准' },
  { value: 'service', label: '服务标准' },
  { value: 'technical', label: '技术标准' },
  { value: 'other', label: '其他标准' }
]

const fetchStandard = async () => {
  if (!serviceItemId.value) return

  loading.value = true
  try {
    standard.value = null
  } catch (error) {
    toast.error('获取服务标准失败')
    console.error('获取服务标准失败:', error)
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

const handleEdit = () => {
  if (standard.value) {
    formData.value = {
      standardName: standard.value.standardName,
      standardType: standard.value.standardType,
      standardContent: standard.value.standardContent,
      status: standard.value.status
    }
  } else {
    formData.value = {
      standardName: '',
      standardType: 'quality',
      standardContent: '',
      status: 1
    }
  }
  dialogTitle.value = standard.value ? '编辑服务标准' : '添加服务标准'
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!formData.value.standardName) {
    toast.error('请输入标准名称')
    return
  }
  if (!formData.value.standardContent) {
    toast.error('请输入标准要求')
    return
  }

  loading.value = true
  try {
    await updateServiceStandard(serviceItemId.value, formData.value)
    toast.success('服务标准保存成功')
    dialogVisible.value = false
    fetchStandard()
  } catch (error) {
    toast.error('保存服务标准失败')
    console.error('保存服务标准失败:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getStandardTypeLabel = (type: string) => {
  return standardTypes.find(t => t.value === type)?.label || type
}

onMounted(() => {
  loadServiceItem()
  fetchStandard()
})

    return { __jsx: () => (
<div className={"vs-2v7gm0 pms-service-standard"}><div className={"page-header"}><h2 className={"page-title"}>服务标准管理</h2>
<div className={"header-actions"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<Button onClick={handleEdit}><Plus className={"w-4 h-4 mr-1"} />
 
{standard.value ? '编辑标准' : '添加标准'}</Button></div></div>
<div className={"service-info-card mb-4 p-4 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-3"}>当前服务项目</h3>
<div className={"grid grid-cols-2 md:grid-cols-3 gap-4 text-sm"}><div ><span className={"text-muted-foreground"}>服务名称：</span>
<span className={"font-medium"}>{serviceItem.value?.name}</span></div>
<div ><span className={"text-muted-foreground"}>服务编码：</span>
<span className={"font-medium"}>{serviceItem.value?.code || '-'}</span></div>
<div ><span className={"text-muted-foreground"}>服务价格：</span>
<span className={"font-medium"}>¥
{serviceItem.value?.price}</span></div>
<div ><span className={"text-muted-foreground"}>服务时长：</span>
<span className={"font-medium"}>{serviceItem.value?.duration}
分钟</span></div>
<div ><span className={"text-muted-foreground"}>服务类型：</span>
<span className={"font-medium"}>{serviceItem.value?.type || '其他'}</span></div>
<div ><span className={"text-muted-foreground"}>状态：</span>
<Badge variant={serviceItem.value?.status === 1 ? 'success' : 'secondary'}>{serviceItem.value?.status === 1 ? '启用' : '禁用'}</Badge></div></div></div>
<div className={"standard-card p-4 rounded-lg border bg-card"}><div className={"card-header flex justify-between items-center mb-4"}><span className={"text-base font-semibold"}>质量标准</span></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div>
<Dialog ><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle>
<DialogDescription > 请填写服务标准的详细信息 </DialogDescription></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid gap-2"}><Label htmlFor={"standardName"}>标准名称</Label>
<Input id={"standardName"} placeholder={"请输入标准名称"} maxLength={"100"} /></div>
<div className={"grid gap-2"}><Label >标准类型</Label>
<div className={"flex flex-wrap gap-4"}>{(standardTypes)?.map((type) => (<label className={"flex items-center gap-2 cursor-pointer"} key={type.value}><input className={"h-4 w-4"} type={"radio"} value={type.value} />
<span className={"text-sm"}>{type.label}</span></label>))}</div></div>
<div className={"grid gap-2"}><Label htmlFor={"standardContent"}>标准要求</Label>
<textarea className={"flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"standardContent"} placeholder={"请输入标准要求的详细内容"} maxLength={"2000"} rows={"6"} /></div>
<div className={"flex items-center justify-between"}><Label htmlFor={"status"}>启用状态</Label>
<div className={"flex items-center gap-2"}><Switch checked={formData.value?.status === 1} onCheckedChange={(e) => { formData.value.status = e ? 1 : 0 }} />
<span className={"text-sm text-muted-foreground"}>{formData.value?.status === 1 ? '启用' : '禁用'}</span></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button disabled={loading.value} onClick={handleSave}>保存</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
