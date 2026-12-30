// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-templates/preview.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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

const route = useRoute()
const router = useRouter()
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
{loading.value ? (<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2 space-y-6"}><Card ><CardHeader ><div className={"flex items-center gap-4"}><h2 className={"text-xl font-semibold"}>{templateData.name}</h2>
<Badge variant={getCategoryVariant(templateData.category)}>{getCategoryLabel(templateData.category)}</Badge></div></CardHeader>
<CardContent className={"space-y-6"}><div className={"flex items-start gap-3 p-4 bg-muted/50 rounded-lg"}><FileText className={"h-5 w-5 text-primary flex-shrink-0 mt-0.5"} />
<span className={"text-muted-foreground"}>{templateData.description || '暂无描述'}</span></div>
<div className={"grid grid-cols-2 md:grid-cols-4 gap-4 py-4"}><div className={"text-center"}><div className={"text-2xl font-bold text-foreground"}>{templateData.serviceItems.length}</div>
<div className={"text-sm text-muted-foreground"}>服务项数量</div></div>
<div className={"text-center"}><div className={"text-2xl font-bold text-foreground"}>{formatDuration(totalDuration.value)}</div>
<div className={"text-sm text-muted-foreground"}>总时长</div></div>
<div className={"text-center"}><div className={"text-2xl font-bold text-red-500"}>¥
{totalPrice.value?.toFixed(2)}</div>
<div className={"text-sm text-muted-foreground"}>总价格</div></div>
<div className={"text-center"}><div className={"text-2xl font-bold text-foreground"}>{templateData.usageCount}</div>
<div className={"text-sm text-muted-foreground"}>使用次数</div></div></div>
<hr className={"border-border"} />
<div ><h3 className={"text-lg font-semibold mb-4"}>服务项明细</h3>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16"}>序号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>服务名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>服务描述</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28"}>价格</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28"}>时长</th></tr></thead>
<tbody >{(sortedServiceItems.value)?.map((item, index) => (<tr className={"border-b last:border-0 hover:bg-muted/50"} key={index}><td className={"py-3 px-4 text-sm text-center"}>{index + 1}</td>
<td className={"py-3 px-4 text-sm font-medium"}>{item.name}</td>
<td className={"py-3 px-4 text-sm text-muted-foreground"}>{item.description || '-'}</td>
<td className={"py-3 px-4 text-sm text-right text-red-500 font-medium"}>¥
{item.price.toFixed(2)}</td>
<td className={"py-3 px-4 text-sm text-right"}>{item.duration}
分钟</td></tr>))}</tbody></table></div></div>
<hr className={"border-border"} />
<div ><h4 className={"text-base font-semibold mb-4"}>价格明细</h4>
<div className={"space-y-2"}><div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>服务项数量</span>
<span >{templateData.serviceItems.length}
 个</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>总时长</span>
<span >{formatDuration(totalDuration.value)}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>原价总计</span>
<span className={"line-through text-muted-foreground"}>¥
{totalPrice.value?.toFixed(2)}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>优惠</span>
<span className={"text-red-500"}>-¥0.00</span></div>
<div className={"flex justify-between py-2 font-semibold"}><span >应付总额</span>
<span className={"text-red-500 text-lg"}>¥
{totalPrice.value?.toFixed(2)}</span></div></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle >模板使用说明</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"flex gap-4"}><div className={"flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium"}>1</div>
<div ><h4 className={"font-medium"}>确认模板信息</h4>
<p className={"text-sm text-muted-foreground"}>仔细查看模板包含的服务项、价格和时长，确保符合您的需求。</p></div></div>
<div className={"flex gap-4"}><div className={"flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium"}>2</div>
<div ><h4 className={"font-medium"}>点击应用模板</h4>
<p className={"text-sm text-muted-foreground"}>点击右上角"应用此模板"按钮，开始创建服务。</p></div></div>
<div className={"flex gap-4"}><div className={"flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium"}>3</div>
<div ><h4 className={"font-medium"}>自定义配置</h4>
<p className={"text-sm text-muted-foreground"}>根据实际需求调整服务项的价格、时长等信息。</p></div></div>
<div className={"flex gap-4"}><div className={"flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium"}>4</div>
<div ><h4 className={"font-medium"}>完成创建</h4>
<p className={"text-sm text-muted-foreground"}>确认信息无误后保存，模板将自动应用到您的店铺。</p></div></div></div></CardContent></Card></div>
<div className={"space-y-6"}><Card ><CardHeader ><CardTitle >应用模板</CardTitle></CardHeader>
<CardContent className={"space-y-4"}><div className={"space-y-2"}><Label >模板名称</Label>
<div className={"text-sm"}>{templateData.name}</div></div>
<div className={"space-y-2"}><Label >适用类目</Label>
<Badge variant={getCategoryVariant(templateData.category)}>{getCategoryLabel(templateData.category)}</Badge></div>
<div className={"space-y-2"}><Label >服务项数量</Label>
<div className={"text-sm"}>{templateData.serviceItems.length}
 个</div></div>
<div className={"space-y-2"}><Label >总时长</Label>
<div className={"text-sm"}>{formatDuration(totalDuration.value)}</div></div>
<div className={"space-y-2"}><Label >总价格</Label>
<div className={"text-lg font-bold text-red-500"}>¥
{totalPrice.value?.toFixed(2)}</div></div>
<div className={"space-y-2"}><Label >使用次数</Label>
<div className={"text-sm"}>{templateData.usageCount}
 次</div></div>
<hr className={"border-border"} />
<div className={"flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg"}><Info className={"h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5"} />
<p className={"text-sm text-blue-700 dark:text-blue-300"}>应用模板后，您可以根据实际需求对服务项进行个性化调整。</p></div>
<Button className={"w-full"} size={"lg"} onClick={handleApply}><Check className={"h-4 w-4 mr-2"} />
 立即应用 </Button></CardContent></Card>
<Card ><CardHeader ><CardTitle >温馨提示</CardTitle></CardHeader>
<CardContent ><ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 模板应用后会自动创建相应的服务项目 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 您可以根据实际需求调整价格和服务内容 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 同一模板可以多次应用创建不同服务 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 模板使用次数越多，说明越受商家欢迎 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 如有疑问，可联系客服获取帮助 </li></ul></CardContent></Card></div></div>)}
null
<Dialog open={applyDialogVisible.value} onOpenChange={(v) => { applyDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >应用模板</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label required={true}>选择店铺</Label>
<Select value={applyForm.merchantId} onValueChange={(v) => { applyForm.merchantId = v }}><SelectTrigger ><SelectValue placeholder={"请选择要应用的店铺"} /></SelectTrigger>
<SelectContent >{(merchantList.value)?.map((merchant) => (<SelectItem key={merchant.id} value={String(merchant.id)}>{merchant.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >价格调整</Label>
<div className={"flex flex-col gap-2"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={applyForm.priceAdjustment ?? ''} onChange={(e) => { applyForm.priceAdjustment = e.target.value }} value={1} />
<span className={"text-sm"}>不调整</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={applyForm.priceAdjustment ?? ''} onChange={(e) => { applyForm.priceAdjustment = e.target.value }} value={0.9} />
<span className={"text-sm"}>9 折</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={applyForm.priceAdjustment ?? ''} onChange={(e) => { applyForm.priceAdjustment = e.target.value }} value={0.85} />
<span className={"text-sm"}>85 折</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={applyForm.priceAdjustment ?? ''} onChange={(e) => { applyForm.priceAdjustment = e.target.value }} value={0.8} />
<span className={"text-sm"}>8 折</span></label></div></div>
<div className={"space-y-2"}><Label >备注说明</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={applyForm.remark ?? ''} onChange={(e) => { applyForm.remark = e.target.value }} placeholder={"请输入备注说明（选填）"} rows={"3"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { applyDialogVisible.value = false }}>取消</Button>
<Button disabled={applyLoading.value} onClick={confirmApply}>{applyLoading.value ? '应用中...' : '确定应用'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
