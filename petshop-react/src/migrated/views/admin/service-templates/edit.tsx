// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-templates/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Eye } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getServiceTemplateDetail,
  createServiceTemplate,
  updateServiceTemplate
} from '@/api/serviceTemplate'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface FormData {
  name: string
  description: string
  category: string
  serviceItems: ServiceItem[]
}

const route = getRoute()
const router = getRouter()
const submitLoading = ref(false)
const previewVisible = ref(false)

const isEdit = computed(() => !!route.query.id)

const formData = reactive<FormData>({
  name: '',
  description: '',
  category: '',
  serviceItems: []
})

const totalDuration = computed(() => {
  return formData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return formData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const getCategoryLabel = (category: string): string => {
  const categoryMap: Record<string, string> = {
    grooming: '宠物美容',
    medical: '宠物医疗',
    training: '宠物训练',
    boarding: '宠物寄养',
    photography: '宠物摄影',
    other: '其他'
  }
  return categoryMap[category] || category
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const validateServiceItems = (): boolean => {
  if (formData.serviceItems.length === 0) {
    toast.warning('请至少添加一个服务项')
    return false
  }

  for (let i = 0; i < formData.serviceItems.length; i++) {
    const item = formData.serviceItems[i]
    if (!item.name || !item.name.trim()) {
      toast.warning(`第${i + 1}个服务项的名称不能为空`)
      return false
    }
    if (item.price < 0) {
      toast.warning(`第${i + 1}个服务项的价格不能为负数`)
      return false
    }
    if (item.duration < 1) {
      toast.warning(`第${i + 1}个服务项的时长不能小于 1 分钟`)
      return false
    }
  }
  return true
}

const handleAddServiceItem = () => {
  formData.serviceItems.push({
    name: '',
    description: '',
    price: 0,
    duration: 30,
    sort: formData.serviceItems.length
  })
}

const handleDeleteServiceItem = (index: number) => {
  formData.serviceItems.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formData.name) {
    toast.warning('请输入模板名称')
    return
  }
  if (!formData.category) {
    toast.warning('请选择适用类目')
    return
  }
  if (!validateServiceItems()) return

  submitLoading.value = true
  try {
    const data = {
      ...formData,
      serviceItems: formData.serviceItems.map((item, index) => ({
        ...item,
        sort: index
      }))
    }

    if (isEdit.value && route.query.id) {
      await updateServiceTemplate(route.query.id, data)
      toast.success('更新成功')
    } else {
      await createServiceTemplate(data)
      toast.success('创建成功')
    }

    router.push('/admin/service-templates')
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitLoading.value = false
  }
}

const handlePreview = () => {
  if (!validateServiceItems()) return
  previewVisible.value = true
}

const handleBack = () => {
  router.back()
}

const loadTemplate = async () => {
  if (!route.query.id) return

  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const template = res.data

    formData.name = template.name
    formData.description = template.description
    formData.category = template.category
    formData.serviceItems = template.serviceItems || []
  } catch (error) {
    toast.error('加载模板详情失败')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadTemplate()
  } else {
    formData.serviceItems = [{
      name: '',
      description: '',
      price: 0,
      duration: 30,
      sort: 0
    }]
  }
})

    return { __jsx: () => (
<div className={"vs-80lr6g p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑服务模板' : '新建服务模板'}</h2></div>
<Card ><CardContent className={"pt-6"}><form className={"space-y-6 max-w-[1200px]"}><div className={"space-y-2"}><Label required={true}>模板名称</Label>
<Input className={"max-w-[500px]"} placeholder={"请输入模板名称"} maxLength={"100"} /></div>
<div className={"space-y-2"}><Label >模板描述</Label>
<textarea className={"flex min-h-[100px] w-full max-w-[600px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请输入模板描述"} rows={"4"} maxLength={"500"} /></div>
<div className={"space-y-2"}><Label required={true}>适用类目</Label>
<Select ><SelectTrigger className={"max-w-[300px]"}><SelectValue placeholder={"请选择适用类目"} /></SelectTrigger>
<SelectContent ><SelectItem value={"grooming"}>宠物美容</SelectItem>
<SelectItem value={"medical"}>宠物医疗</SelectItem>
<SelectItem value={"training"}>宠物训练</SelectItem>
<SelectItem value={"boarding"}>宠物寄养</SelectItem>
<SelectItem value={"photography"}>宠物摄影</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<hr className={"border-border"} />
<div className={"space-y-4"}><div className={"flex justify-between items-center"}><Label className={"text-base"} required={true}>服务项列表</Label>
<Button type={"button"} size={"sm"} onClick={handleAddServiceItem}><Plus className={"h-4 w-4 mr-2"} />
 添加服务项 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16"}>序号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground min-w-[180px]"}>服务名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground min-w-[200px]"}>服务描述</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32"}>价格 (元)</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32"}>时长 (分钟)</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24"}>排序</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>操作</th></tr></thead>
<tbody >{(formData.serviceItems)?.map((item, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4 text-sm text-center"}>{index + 1}</td>
<td className={"py-3 px-4"}><Input placeholder={"服务名称"} /></td>
<td className={"py-3 px-4"}><Input placeholder={"服务描述"} /></td>
<td className={"py-3 px-4"}><Input type={"number"} placeholder={"0.00"} min={"0"} step={"0.01"} /></td>
<td className={"py-3 px-4"}><Input type={"number"} placeholder={"分钟"} min={"1"} /></td>
<td className={"py-3 px-4"}><Input type={"number"} placeholder={"0"} min={"0"} /></td>
<td className={"py-3 px-4 text-center"}><Button className={"text-destructive hover:text-destructive"} type={"button"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteServiceItem(index) }}><Trash2 className={"h-4 w-4"} /></Button></td></tr>))}</tbody></table></div>
<div className={"grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg"}><div className={"text-center"}><div className={"text-xl font-bold"}>{formData.serviceItems.length}</div>
<div className={"text-sm text-muted-foreground"}>服务项数量</div></div>
<div className={"text-center"}><div className={"text-xl font-bold"}>{totalDuration.value}</div>
<div className={"text-sm text-muted-foreground"}>总时长 (分钟)</div></div>
<div className={"text-center"}><div className={"text-xl font-bold text-red-500"}>¥
{totalPrice.value?.toFixed(2)}</div>
<div className={"text-sm text-muted-foreground"}>总价 (元)</div></div></div></div>
<hr className={"border-border"} />
<div className={"flex gap-3"}><Button type={"button"} disabled={submitLoading.value} onClick={handleSubmit}>{submitLoading.value ? '保存中...' : '保存模板'}</Button>
<Button type={"button"} variant={"outline"} onClick={handlePreview}><Eye className={"h-4 w-4 mr-2"} />
 预览模板 </Button>
<Button type={"button"} variant={"outline"} onClick={handleBack}>取消</Button></div></form></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >模板预览</DialogTitle></DialogHeader>
<div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>{formData.name || '未命名模板'}</h3>
<p className={"text-muted-foreground"}>{formData.description || '暂无描述'}</p>
<hr className={"border-border"} />
<div className={"flex flex-wrap gap-4 text-sm"}><span >类目：
{getCategoryLabel(formData.category) || '未选择'}</span>
<span >服务项：
{formData.serviceItems.length}
 个</span>
<span >总时长：
{formatDuration(totalDuration.value)}</span>
<span >总价：¥
{totalPrice.value?.toFixed(2)}</span></div>
<hr className={"border-border"} />
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>服务名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>描述</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-muted-foreground"}>价格 (元)</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-muted-foreground"}>时长 (分钟)</th></tr></thead>
<tbody >{(formData.serviceItems)?.map((item, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4 text-sm"}>{item.name || '-'}</td>
<td className={"py-3 px-4 text-sm text-muted-foreground"}>{item.description || '-'}</td>
<td className={"py-3 px-4 text-sm text-right"}>¥
{item.price.toFixed(2)}</td>
<td className={"py-3 px-4 text-sm text-right"}>{item.duration}</td></tr>))}</tbody></table></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { previewVisible.value = false }}>关闭</Button>
<Button onClick={(e) => { previewVisible.value = false }}>确认使用此模板</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
