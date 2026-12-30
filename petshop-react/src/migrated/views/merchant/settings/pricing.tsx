// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/settings/pricing.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Save } from '@/migration/compat/icons'
import {
  getPricingSettings,
  updatePricingSettings,
  getServicePricingList,
  createServicePricing,
  updateServicePricing,
  deleteServicePricing,
  type PricingSettings,
  type ServicePricing
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Pricing = PricingPage
export default function PricingPage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('general')
const saving = ref(false)
const loading = ref(false)

const defaultPricingSettings: PricingSettings = {
  defaultPricingType: 'fixed',
  enableDynamicPricing: false,
  peakHoursMultiplier: 1.2,
  offPeakDiscount: 0.8,
  weekendMultiplier: 1.3,
  holidayMultiplier: 1.5,
  memberDiscount: 0.9,
  newCustomerDiscount: 0.85,
  minServicePrice: 10,
  maxServicePrice: 10000,
  priceRounding: 'nearest'
}

const pricingSettings = ref<PricingSettings>({ ...defaultPricingSettings })

const servicePricingList = ref<ServicePricing[]>([])
const pricingDialogVisible = ref(false)
const pricingDialogTitle = ref('新增服务定价')
const servicePricingForm = reactive({
  id: null as number | null,
  serviceName: '',
  basePrice: 0,
  smallDogPrice: 0,
  mediumDogPrice: 0,
  largeDogPrice: 0,
  catPrice: 0,
  duration: 60,
  description: '',
  isActive: true
})

const pricingTypeOptions = [
  { value: 'fixed', label: '固定定价' },
  { value: 'dynamic', label: '动态定价' },
  { value: 'tiered', label: '阶梯定价' }
]

const priceRoundingOptions = [
  { value: 'nearest', label: '四舍五入' },
  { value: 'up', label: '向上取整' },
  { value: 'down', label: '向下取整' },
  { value: 'none', label: '不取整' }
]

const fetchPricingSettings = async () => {
  loading.value = true
  try {
    const res = await getPricingSettings()
    if (res) {
      pricingSettings.value = { ...defaultPricingSettings, ...res }
    }
  } catch (error) {
    toast.error('获取定价设置失败')
  } finally {
    loading.value = false
  }
}

const fetchServicePricingList = async () => {
  loading.value = true
  try {
    const res = await getServicePricingList()
    servicePricingList.value = res.data || []
  } catch (error) {
    toast.error('获取服务定价列表失败')
  } finally {
    loading.value = false
  }
}

const handleSaveSettings = async () => {
  saving.value = true
  try {
    await updatePricingSettings(pricingSettings.value)
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

const handleCreatePricing = () => {
  pricingDialogTitle.value = '新增服务定价'
  Object.assign(servicePricingForm, {
    id: null,
    serviceName: '',
    basePrice: 0,
    smallDogPrice: 0,
    mediumDogPrice: 0,
    largeDogPrice: 0,
    catPrice: 0,
    duration: 60,
    description: '',
    isActive: true
  })
  pricingDialogVisible.value = true
}

const handleEditPricing = (row: ServicePricing) => {
  pricingDialogTitle.value = '编辑服务定价'
  Object.assign(servicePricingForm, {
    id: row.id,
    serviceName: row.serviceName,
    basePrice: row.basePrice,
    smallDogPrice: row.smallDogPrice || 0,
    mediumDogPrice: row.mediumDogPrice || 0,
    largeDogPrice: row.largeDogPrice || 0,
    catPrice: row.catPrice || 0,
    duration: row.duration || 60,
    description: row.description || '',
    isActive: row.isActive
  })
  pricingDialogVisible.value = true
}

const handleDeletePricing = async (row: ServicePricing) => {
  if (!confirm('确定要删除该服务定价吗？')) return
  
  try {
    await deleteServicePricing(row.id)
    toast.success('删除成功')
    fetchServicePricingList()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleSubmitPricing = async () => {
  if (!servicePricingForm.serviceName || servicePricingForm.basePrice <= 0) {
    toast.warning('请填写完整信息')
    return
  }

  try {
    if (servicePricingForm.id) {
      await updateServicePricing(servicePricingForm.id, servicePricingForm)
      toast.success('更新成功')
    } else {
      await createServicePricing(servicePricingForm)
      toast.success('创建成功')
    }
    pricingDialogVisible.value = false
    fetchServicePricingList()
  } catch (error) {
    toast.error(servicePricingForm.id ? '更新失败' : '创建失败')
  }
}

onMounted(() => {
  fetchPricingSettings()
  fetchServicePricingList()
})

    return { __jsx: () => (
<div className={"vs-315e6p pricing-settings p-6 space-y-6"}><div className={"page-header"}><h2 className={"text-2xl font-semibold"}>定价设置</h2></div>
<Card >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Tabs className={"w-full"} value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList className={"grid w-full grid-cols-2"}><TabsTrigger value={"general"}>通用定价设置</TabsTrigger>
<TabsTrigger value={"service"}>服务定价管理</TabsTrigger></TabsList>
<TabsContent className={"p-6 space-y-6"} value={"general"}><div className={"grid gap-6"}><div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>默认定价类型</Label>
<div className={"flex items-center gap-2"}><Select value={pricingSettings.value?.defaultPricingType} onValueChange={(v) => { pricingSettings.value.defaultPricingType = v }}><SelectTrigger className={"w-[200px]"}><SelectValue placeholder={"选择定价类型"} /></SelectTrigger>
<SelectContent >{(pricingTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>启用动态定价</Label>
<div className={"flex items-center gap-2"}><Switch modelValue={pricingSettings.value?.enableDynamicPricing} onUpdate={(v) => { pricingSettings.value.enableDynamicPricing = v }} />
<span className={"text-sm text-muted-foreground"}>根据时段自动调整价格</span></div></div>
<div className={"border-t my-4"} />
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>高峰时段加价倍数</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.peakHoursMultiplier ?? ''} onChange={(e) => { pricingSettings.value.peakHoursMultiplier = e.target?.value ?? e }} type={"number"} min={"1"} max={"3"} step={"0.1"} />
<span className={"text-sm text-muted-foreground"}>例如：1.2 表示加价 20%</span></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>低谷时段折扣</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.offPeakDiscount ?? ''} onChange={(e) => { pricingSettings.value.offPeakDiscount = e.target?.value ?? e }} type={"number"} min={"0.5"} max={"1"} step={"0.05"} />
<span className={"text-sm text-muted-foreground"}>例如：0.8 表示打 8 折</span></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>周末加价倍数</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.weekendMultiplier ?? ''} onChange={(e) => { pricingSettings.value.weekendMultiplier = e.target?.value ?? e }} type={"number"} min={"1"} max={"3"} step={"0.1"} />
<span className={"text-sm text-muted-foreground"}>周末服务价格倍数</span></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>节假日加价倍数</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.holidayMultiplier ?? ''} onChange={(e) => { pricingSettings.value.holidayMultiplier = e.target?.value ?? e }} type={"number"} min={"1"} max={"3"} step={"0.1"} />
<span className={"text-sm text-muted-foreground"}>节假日服务价格倍数</span></div></div>
<div className={"border-t my-4"} />
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>会员折扣</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.memberDiscount ?? ''} onChange={(e) => { pricingSettings.value.memberDiscount = e.target?.value ?? e }} type={"number"} min={"0.5"} max={"1"} step={"0.05"} />
<span className={"text-sm text-muted-foreground"}>会员享受的折扣比例</span></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>新客折扣</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.newCustomerDiscount ?? ''} onChange={(e) => { pricingSettings.value.newCustomerDiscount = e.target?.value ?? e }} type={"number"} min={"0.5"} max={"1"} step={"0.05"} />
<span className={"text-sm text-muted-foreground"}>新客户首次消费折扣</span></div></div>
<div className={"border-t my-4"} />
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>最低服务价格</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.minServicePrice ?? ''} onChange={(e) => { pricingSettings.value.minServicePrice = e.target?.value ?? e }} type={"number"} min={"0"} />
<span className={"text-sm text-muted-foreground"}>元，服务最低价格限制</span></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>最高服务价格</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} value={pricingSettings.value?.maxServicePrice ?? ''} onChange={(e) => { pricingSettings.value.maxServicePrice = e.target?.value ?? e }} type={"number"} min={"0"} />
<span className={"text-sm text-muted-foreground"}>元，服务最高价格限制</span></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 items-center"}><Label className={"text-right"}>价格取整方式</Label>
<div className={"flex items-center gap-2"}><Select value={pricingSettings.value?.priceRounding} onValueChange={(v) => { pricingSettings.value.priceRounding = v }}><SelectTrigger className={"w-[200px]"}><SelectValue placeholder={"选择取整方式"} /></SelectTrigger>
<SelectContent >{(priceRoundingOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"flex justify-end pt-4"}><Button disabled={saving.value} onClick={handleSaveSettings}><Save className={"mr-1 h-4 w-4"} />
 保存设置 </Button></div></div></TabsContent>
<TabsContent className={"p-6 space-y-6"} value={"service"}><div className={"flex justify-between items-center"}><h3 className={"text-lg font-semibold"}>服务定价列表</h3>
<Button onClick={handleCreatePricing}><Plus className={"mr-1 h-4 w-4"} />
 新增定价 </Button></div>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >服务名称</TableHead>
<TableHead className={"w-[100px]"}>基础价格</TableHead>
<TableHead className={"w-[100px]"}>小型犬</TableHead>
<TableHead className={"w-[100px]"}>中型犬</TableHead>
<TableHead className={"w-[100px]"}>大型犬</TableHead>
<TableHead className={"w-[100px]"}>猫咪</TableHead>
<TableHead className={"w-[80px]"}>时长</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[120px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(servicePricingList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.serviceName}</TableCell>
<TableCell >¥
{row.basePrice}</TableCell>
<TableCell >¥
{row.smallDogPrice || '-'}</TableCell>
<TableCell >¥
{row.mediumDogPrice || '-'}</TableCell>
<TableCell >¥
{row.largeDogPrice || '-'}</TableCell>
<TableCell >¥
{row.catPrice || '-'}</TableCell>
<TableCell >{row.duration}
分钟</TableCell>
<TableCell ><Badge variant={row.isActive ? 'success' : 'secondary'}>{row.isActive ? '启用' : '禁用'}</Badge></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEditPricing(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDeletePricing(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
{servicePricingList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table></TabsContent></Tabs>)}
null</Card>
<Dialog open={pricingDialogVisible.value} onOpenChange={(v) => { pricingDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{pricingDialogTitle.value}</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>服务名称</Label>
<Input className={"col-span-3"} value={servicePricingForm.serviceName ?? ''} onChange={(e) => { servicePricingForm.serviceName = e.target?.value ?? e }} placeholder={"请输入服务名称"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>基础价格</Label>
<Input className={"col-span-3"} value={servicePricingForm.basePrice ?? ''} onChange={(e) => { servicePricingForm.basePrice = e.target?.value ?? e }} type={"number"} min={"0"} placeholder={"请输入基础价格"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>小型犬价格</Label>
<Input className={"col-span-3"} value={servicePricingForm.smallDogPrice ?? ''} onChange={(e) => { servicePricingForm.smallDogPrice = e.target?.value ?? e }} type={"number"} min={"0"} placeholder={"0 表示不区分"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>中型犬价格</Label>
<Input className={"col-span-3"} value={servicePricingForm.mediumDogPrice ?? ''} onChange={(e) => { servicePricingForm.mediumDogPrice = e.target?.value ?? e }} type={"number"} min={"0"} placeholder={"0 表示不区分"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>大型犬价格</Label>
<Input className={"col-span-3"} value={servicePricingForm.largeDogPrice ?? ''} onChange={(e) => { servicePricingForm.largeDogPrice = e.target?.value ?? e }} type={"number"} min={"0"} placeholder={"0 表示不区分"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>猫咪价格</Label>
<Input className={"col-span-3"} value={servicePricingForm.catPrice ?? ''} onChange={(e) => { servicePricingForm.catPrice = e.target?.value ?? e }} type={"number"} min={"0"} placeholder={"0 表示不区分"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>服务时长</Label>
<div className={"col-span-3 flex items-center gap-2"}><Input className={"w-[150px]"} value={servicePricingForm.duration ?? ''} onChange={(e) => { servicePricingForm.duration = e.target?.value ?? e }} type={"number"} min={"5"} step={"5"} />
<span className={"text-sm text-muted-foreground"}>分钟</span></div></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>服务描述</Label>
<textarea className={"col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={servicePricingForm.description ?? ''} onChange={(e) => { servicePricingForm.description = e.target.value }} placeholder={"请输入服务描述"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>启用状态</Label>
<div className={"col-span-3 flex items-center gap-2"}><Switch modelValue={servicePricingForm.isActive} onUpdate={(v) => { servicePricingForm.isActive = v }} />
<span className={"text-sm text-muted-foreground"}>{servicePricingForm.isActive ? '已启用' : '已禁用'}</span></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { pricingDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmitPricing}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
