// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-templates/preview.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Edit, Check, FileText, ArrowLeft, Clock, DollarSign, BarChart3, Info, Store, Percent, MessageSquare } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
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
  applyServiceTemplate
} from '@/api/serviceTemplate'

export const Preview = PreviewPage
export default function PreviewPage() {
  const __vm = useCompatSetup(() => {
interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface TemplateData {
  id: number | string
  name: string
  description: string
  category: string
  status: 'enabled' | 'disabled'
  serviceItems: ServiceItem[]
  serviceItemCount: number
  usageCount: number
  createdAt: string
  updatedAt: string
}

interface Merchant {
  id: number | string
  name: string
}

interface ApplyForm {
  merchantId: string
  priceAdjustment: number
  remark: string
}

const route = getRoute()
const router = getRouter()
const loading = ref(false)
const applyLoading = ref(false)
const applyDialogVisible = ref(false)

const templateData = reactive<TemplateData>({
  id: '',
  name: '',
  description: '',
  category: '',
  status: 'enabled',
  serviceItems: [],
  serviceItemCount: 0,
  usageCount: 0,
  createdAt: '',
  updatedAt: ''
})

const merchantList = ref<Merchant[]>([
  { id: '1', name: '测试店铺 1' },
  { id: '2', name: '测试店铺 2' }
])

const applyForm = reactive<ApplyForm>({
  merchantId: '',
  priceAdjustment: 1,
  remark: ''
})

const totalDuration = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const sortedServiceItems = computed(() => {
  return [...templateData.serviceItems].sort((a, b) => a.sort - b.sort)
})

const categoryMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  grooming: { label: '宠物美容', variant: 'default' },
  medical: { label: '宠物医疗', variant: 'destructive' },
  training: { label: '宠物训练', variant: 'warning' },
  boarding: { label: '宠物寄养', variant: 'secondary' },
  photography: { label: '宠物摄影', variant: 'success' },
  other: { label: '其他', variant: 'outline' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryVariant = (category: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' => {
  return categoryMap[category]?.variant || 'outline'
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const loadTemplateDetail = async () => {
  loading.value = true
  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const data = res.data
    Object.assign(templateData, data)
  } catch (error) {
    toast.error('加载模板详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/service-templates/edit?id=${templateData.id}`)
}

const handleApply = () => {
  if (templateData.status !== 'enabled') {
    toast.warning('该模板已禁用，无法应用')
    return
  }
  applyDialogVisible.value = true
}

const confirmApply = async () => {
  if (!applyForm.merchantId) {
    toast.warning('请选择要应用的店铺')
    return
  }

  applyLoading.value = true
  try {
    await applyServiceTemplate(templateData.id, {
      merchantId: applyForm.merchantId,
      customization: {
        priceAdjustment: applyForm.priceAdjustment,
        remark: applyForm.remark
      }
    })
    
    toast.success('模板应用成功')
    applyDialogVisible.value = false
    router.push('/admin/service-templates')
  } catch (error) {
    toast.error('模板应用失败')
  } finally {
    applyLoading.value = false
  }
}

onMounted(() => {
  if (route.query.id) {
    loadTemplateDetail()
  } else {
    toast.error('模板 ID 不能为空')
    router.back()
  }
})

    return { __jsx: () => (
<div className={"vs-pduwt2 p-6"}><div className={"flex justify-between items-center mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>模板预览</h2></div>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={handleEdit}><Edit className={"h-4 w-4 mr-2"} />
 编辑模板 </Button>
<Button onClick={handleApply}><Check className={"h-4 w-4 mr-2"} />
 应用此模板 </Button></div></div>
<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<Dialog ><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >应用模板</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label required={true}>选择店铺</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择要应用的店铺"} /></SelectTrigger>
<SelectContent >{(merchantList.value)?.map((merchant) => (<SelectItem key={merchant.id} value={String(merchant.id)}>{merchant.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >价格调整</Label>
<div className={"flex flex-col gap-2"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={1} />
<span className={"text-sm"}>不调整</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={0.9} />
<span className={"text-sm"}>9 折</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={0.85} />
<span className={"text-sm"}>85 折</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={0.8} />
<span className={"text-sm"}>8 折</span></label></div></div>
<div className={"space-y-2"}><Label >备注说明</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请输入备注说明（选填）"} rows={"3"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { applyDialogVisible.value = false }}>取消</Button>
<Button disabled={applyLoading.value} onClick={confirmApply}>{applyLoading.value ? '应用中...' : '确定应用'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
