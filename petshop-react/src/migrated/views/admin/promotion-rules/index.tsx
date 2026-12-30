// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/promotion-rules/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Search } from '@/migration/compat/icons'
import {
  getPromotionRules,
  createPromotionRule,
  updatePromotionRule,
  deletePromotionRule,
  togglePromotionRule,
  type PromotionRule
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'PromotionRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加优惠规则')

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const tableData = ref<PromotionRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<PromotionRule[]>([])
const formErrors = ref<Record<string, string>>({})

const formData = reactive<PromotionRule>({
  id: 0,
  name: '',
  description: '',
  type: 'full_reduction',
  condition: {
    minAmount: 0,
    minQuantity: undefined,
    firstOrderOnly: false,
    userLevelLimit: undefined
  },
  discount: {
    type: 'reduction',
    value: 0,
    maxDiscount: undefined,
    couponAmount: undefined
  },
  startTime: '',
  endTime: '',
  applicableCategories: [],
  applicableProducts: [],
  applicableServices: [],
  usageLimit: undefined,
  usedCount: 0,
  status: 'enabled'
})

const ruleTypeOptions = [
  { value: 'full_reduction', label: '满减' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' }
]

const discountTypeOptions = [
  { value: 'reduction', label: '减价' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' }
]

const categoryOptions = [
  { value: 1, label: '宠物美容' },
  { value: 2, label: '宠物医疗' },
  { value: 3, label: '宠物寄养' },
  { value: 4, label: '宠物训练' },
  { value: 5, label: '宠物用品' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      type: searchForm.type,
      status: searchForm.status
    }
    const data = await getPromotionRules(params)
    tableData.value = data
    pagination.total = data.length
  } catch {
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加优惠规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: PromotionRule) => {
  dialogTitle.value = '编辑优惠规则'
  Object.assign(formData, JSON.parse(JSON.stringify(row)))
  dialogVisible.value = true
}

const handleDelete = async (row: PromotionRule) => {
  try {
    if (confirm('确定要删除该优惠规则吗？')) {
      await deletePromotionRule(row.id)
      toast.success('删除成功')
      loadTableData()
    }
  } catch {
    toast.error('删除失败')
  }
}

const validateForm = () => {
  formErrors.value = {}
  if (!formData.name.trim()) {
    formErrors.value.name = '请输入规则名称'
  } else if (formData.name.length > 100) {
    formErrors.value.name = '规则名称不能超过 100 个字符'
  }
  if (!formData.type) {
    formErrors.value.type = '请选择优惠类型'
  }
  if (!formData.startTime) {
    formErrors.value.startTime = '请选择开始时间'
  }
  if (!formData.endTime) {
    formErrors.value.endTime = '请选择结束时间'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (formData.id) {
      await updatePromotionRule(formData.id, formData)
      toast.success('更新成功')
    } else {
      await createPromotionRule(formData)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTableData()
  } catch {
    toast.error('操作失败')
  }
}

const handleToggleStatus = async (row: PromotionRule) => {
  try {
    await togglePromotionRule(row.id)
    toast.success('状态更新成功')
    loadTableData()
  } catch {
    toast.error('状态更新失败')
  }
}

const handleSelectionChange = (row: PromotionRule, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePromotionRule(row.id, { status: 'enabled' })))
    toast.success('批量启用成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePromotionRule(row.id, { status: 'disabled' })))
    toast.success('批量禁用成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    if (confirm('确定要删除选中的优惠规则吗？')) {
      await Promise.all(selectedRows.value.map(row => deletePromotionRule(row.id)))
      toast.success('批量删除成功')
      loadTableData()
    }
  } catch {
    toast.error('批量操作失败')
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    description: '',
    type: 'full_reduction',
    condition: {
      minAmount: 0,
      minQuantity: undefined,
      firstOrderOnly: false,
      userLevelLimit: undefined
    },
    discount: {
      type: 'reduction',
      value: 0,
      maxDiscount: undefined,
      couponAmount: undefined
    },
    startTime: '',
    endTime: '',
    applicableCategories: [],
    applicableProducts: [],
    applicableServices: [],
    usageLimit: undefined,
    usedCount: 0,
    status: 'enabled'
  })
  formErrors.value = {}
}

const handleTypeChange = () => {
  if (formData.type === 'full_reduction') {
    formData.discount.type = 'reduction'
  } else if (formData.type === 'discount') {
    formData.discount.type = 'discount'
  } else if (formData.type === 'coupon') {
    formData.discount.type = 'coupon'
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'enabled':
      return 'default'
    case 'disabled':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getRuleTypeLabel = (type: string) => {
  const option = ruleTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-kuca1s p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>优惠规则</span></nav>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >优惠规则管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"mr-2 h-4 w-4"} />
添加优惠规则</Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-6"}><div className={"space-y-2"}><div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"请输入规则名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"优惠类型"} /></SelectTrigger>
<SelectContent >{(ruleTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div>
<div className={"flex gap-2 ml-auto"}><Button variant={"secondary"} disabled={selectedRows.value?.length === 0} onClick={handleBatchEnable}>批量启用</Button>
<Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDisable}>批量禁用</Button>
<Button variant={"destructive"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDelete}>批量删除</Button></div></div>
<div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"} />
<TableHead className={"w-[80px]"}>ID</TableHead>
<TableHead >规则名称</TableHead>
<TableHead className={"w-[100px]"}>优惠类型</TableHead>
<TableHead >优惠条件</TableHead>
<TableHead >优惠力度</TableHead>
<TableHead className={"w-[180px]"}>使用时间</TableHead>
<TableHead className={"w-[120px]"}>使用进度</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={"secondary"}>{getRuleTypeLabel(row.type)}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-1"}>{row.condition.minAmount > 0 ? (<span >满¥
{row.condition.minAmount}</span>) : null}
{row.condition.minQuantity ? (<span >/ 
{row.condition.minQuantity}
件</span>) : null}
{row.condition.firstOrderOnly ? (<Badge className={"ml-1"} variant={"outline"}>首单</Badge>) : null}</div></TableCell>
<TableCell >{row.discount.type === 'reduction' ? (<div > 减¥
{row.discount.value}
 
{row.discount.maxDiscount ? (<span >(最高¥
{row.discount.maxDiscount}
)</span>) : null}</div>) : ((row.discount.type === 'discount' ? (<div >{row.discount.value}
折 
{row.discount.maxDiscount ? (<span >(最高减¥
{row.discount.maxDiscount}
)</span>) : null}</div>) : ((row.discount.type === 'coupon' ? (<div > ¥
{row.discount.couponAmount}
券 </div>) : null))))}
{row.discount.type === 'discount' ? (<div >{row.discount.value}
折 
{row.discount.maxDiscount ? (<span >(最高减¥
{row.discount.maxDiscount}
)</span>) : null}</div>) : ((row.discount.type === 'coupon' ? (<div > ¥
{row.discount.couponAmount}
券 </div>) : null))}
{row.discount.type === 'coupon' ? (<div > ¥
{row.discount.couponAmount}
券 </div>) : null}</TableCell>
<TableCell ><div className={"text-xs text-muted-foreground"}><div >{row.startTime}</div>
<div >{row.endTime}</div></div></TableCell>
<TableCell >{row.usageLimit ? (<div >{row.usedCount}
/
{row.usageLimit}</div>) : (<div >无限制</div>)}
null</TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(row.status)}>{row.status === 'enabled' ? '启用' : '禁用'}</Badge></TableCell>
<TableCell ><div className={"flex gap-2"}><Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { handleToggleStatus(row) }}>{row.status === 'enabled' ? '禁用' : '启用'}</Button>
<Button className={"p-0 h-auto text-destructive"} variant={"link"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></TableCell></TableRow>))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={"10"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table></div>
<div className={"flex items-center justify-end mt-4 gap-2"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<Select modelValue={pagination.pageSize.toString()} onValueChange={(v) => { pagination.pageSize = parseInt(v); loadTableData() }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; loadTableData() }}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; loadTableData() }}>下一页</Button></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onOpenChange={(e) => { !e && resetForm() }}><DialogContent className={"max-w-3xl max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-6 py-4"}><div className={"space-y-2"}><Label >规则名称 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.name ?? ''} onChange={(e) => { formData.name = e.target?.value ?? e }} placeholder={"请输入规则名称"} maxLength={"100"} />
{formErrors.value?.name ? (<p className={"text-sm text-destructive"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label >描述</Label>
<Input value={formData.description ?? ''} onChange={(e) => { formData.description = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入规则描述"} /></div>
<div className={"space-y-2"}><Label >优惠类型 
<span className={"text-destructive"}>*</span></Label>
<Select value={formData.type} onValueChange={(v) => { formData.type = v }} onValueChange={(v) => { handleTypeChange }}><SelectTrigger ><SelectValue placeholder={"请选择优惠类型"} /></SelectTrigger>
<SelectContent >{(ruleTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
{formErrors.value?.type ? (<p className={"text-sm text-destructive"}>{formErrors.value?.type}</p>) : null}</div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-4"}>优惠条件</h4>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >最低金额</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.condition.minAmount ?? ''} onChange={(e) => { formData.condition.minAmount = e.target?.value ?? e }} type={"number"} placeholder={"最低消费金额"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div></div>
<div className={"space-y-2"}><Label >最低数量</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.condition.minQuantity ?? ''} onChange={(e) => { formData.condition.minQuantity = e.target?.value ?? e }} type={"number"} placeholder={"最低购买数量"} min={1} />
<span className={"text-sm text-muted-foreground"}>件</span></div></div>
<div className={"flex items-center gap-2"}><Switch modelValue={formData.condition.firstOrderOnly} onUpdate={(v) => { formData.condition.firstOrderOnly = v }} />
<Label >首单限制</Label>
<span className={"text-xs text-muted-foreground"}>仅首单用户可用</span></div>
<div className={"space-y-2"}><Label >用户等级</Label>
<Input value={formData.condition.userLevelLimit ?? ''} onChange={(e) => { formData.condition.userLevelLimit = e.target?.value ?? e }} type={"number"} placeholder={"最低用户等级要求"} min={1} /></div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-4"}>优惠配置</h4>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >优惠方式</Label>
<Select value={formData.discount.type} onValueChange={(v) => { formData.discount.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择优惠方式"} /></SelectTrigger>
<SelectContent >{(discountTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >{formData.discount.type === 'discount' ? '折扣率' : '优惠金额'}</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.discount.value ?? ''} onChange={(e) => { formData.discount.value = e.target?.value ?? e }} type={"number"} placeholder={"请输入数值"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>{formData.discount.type === 'discount' ? '折' : '元'}</span></div></div>
{formData.discount.type === 'reduction' || formData.discount.type === 'discount' ? (<div className={"space-y-2"}><Label >最高优惠</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.discount.maxDiscount ?? ''} onChange={(e) => { formData.discount.maxDiscount = e.target?.value ?? e }} type={"number"} placeholder={"最高优惠金额"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div></div>) : null}
{formData.discount.type === 'coupon' ? (<div className={"space-y-2"}><Label >券面额</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.discount.couponAmount ?? ''} onChange={(e) => { formData.discount.couponAmount = e.target?.value ?? e }} type={"number"} placeholder={"优惠券面额"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div></div>) : null}</div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-4"}>适用范围</h4>
<div className={"space-y-2"}><Label >适用类目</Label>
<div className={"grid grid-cols-2 gap-3 mt-2"}>{(categoryOptions)?.map((item) => (<div className={"flex items-center gap-2"} key={item.value}><Checkbox checked={formData.applicableCategories.includes(item.value)} onCheckedChange={(e) => { (checked: boolean) => {
                    if (checked) { formData.applicableCategories.push(item.value) } else { formData.applicableCategories = formData.applicableCategories.filter((c: number) => c !== item.value) }
                  } }} />
<Label >{item.label}</Label></div>))}</div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-4"}>使用时间</h4>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >开始时间 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.startTime ?? ''} onChange={(e) => { formData.startTime = e.target?.value ?? e }} type={"datetime-local"} />
{formErrors.value?.startTime ? (<p className={"text-sm text-destructive"}>{formErrors.value?.startTime}</p>) : null}</div>
<div className={"space-y-2"}><Label >结束时间 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.endTime ?? ''} onChange={(e) => { formData.endTime = e.target?.value ?? e }} type={"datetime-local"} />
{formErrors.value?.endTime ? (<p className={"text-sm text-destructive"}>{formErrors.value?.endTime}</p>) : null}</div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-4"}>使用限制</h4>
<div className={"space-y-2"}><Label >使用次数限制</Label>
<Input value={formData.usageLimit ?? ''} onChange={(e) => { formData.usageLimit = e.target?.value ?? e }} type={"number"} placeholder={"总使用次数限制 (不填为无限制)"} min={1} /></div></div>
<div className={"flex items-center gap-2"}><Label >状态:</Label>
<div className={"flex gap-4"}><div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"radio"} value={'enabled'} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} id={"status-enabled"} />
<Label htmlFor={"status-enabled"}>启用</Label></div>
<div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"radio"} value={'disabled'} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} id={"status-disabled"} />
<Label htmlFor={"status-disabled"}>禁用</Label></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
