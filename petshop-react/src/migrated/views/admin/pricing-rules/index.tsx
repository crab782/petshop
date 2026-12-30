// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pricing-rules/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Search } from '@/migration/compat/icons'
import {
  getPricingRules,
  createPricingRule,
  updatePricingRule,
  deletePricingRule,
  togglePricingRule,
  type PricingRule
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({ name: 'PricingRules' })

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加定价规则')
const formErrors = ref<Record<string, string>>({})

const searchForm = reactive({ keyword: '', status: '' })
const tableData = ref<PricingRule[]>([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
const selectedRows = ref<PricingRule[]>([])

const formData = reactive<PricingRule>({
  id: 0, name: '', description: '', applicableCategories: [], categoryNames: [],
  priceRange: { min: 0, max: 0 }, markupRate: 0, minPrice: 0, maxPrice: 0,
  status: 'enabled', createdAt: '', updatedAt: ''
})

const categoryOptions = [
  { value: 1, label: '宠物美容' }, { value: 2, label: '宠物医疗' },
  { value: 3, label: '宠物寄养' }, { value: 4, label: '宠物训练' }, { value: 5, label: '宠物用品' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const data = await getPricingRules({ page: pagination.page, pageSize: pagination.pageSize, keyword: searchForm.keyword, status: searchForm.status })
    tableData.value = data
    pagination.total = data.length
  } catch { toast.error('加载数据失败') } finally { loading.value = false }
}

const handleSearch = () => { pagination.page = 1; loadTableData() }
const handleReset = () => { searchForm.keyword = ''; searchForm.status = ''; pagination.page = 1; loadTableData() }
const handleAdd = () => { dialogTitle.value = '添加定价规则'; resetForm(); dialogVisible.value = true }
const handleEdit = (row: PricingRule) => { dialogTitle.value = '编辑定价规则'; Object.assign(formData, JSON.parse(JSON.stringify(row))); dialogVisible.value = true }

const handleDelete = async (row: PricingRule) => {
  try { if (confirm('确定要删除该定价规则吗？')) { await deletePricingRule(row.id); toast.success('删除成功'); loadTableData() } } catch { toast.error('删除失败') }
}

const validateForm = () => {
  formErrors.value = {}
  if (!formData.name.trim()) formErrors.value.name = '请输入规则名称'
  else if (formData.name.length > 100) formErrors.value.name = '规则名称不能超过 100 个字符'
  if (isNaN(Number(formData.markupRate))) formErrors.value.markupRate = '加价率必须是数字'
  if (isNaN(Number(formData.minPrice))) formErrors.value.minPrice = '最低价必须是数字'
  if (isNaN(Number(formData.maxPrice))) formErrors.value.maxPrice = '最高价必须是数字'
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return
  try {
    if (formData.id) { await updatePricingRule(formData.id, formData); toast.success('更新成功') }
    else { await createPricingRule(formData); toast.success('创建成功') }
    dialogVisible.value = false; loadTableData()
  } catch { toast.error('操作失败') }
}

const handleToggleStatus = async (row: PricingRule) => {
  try { await togglePricingRule(row.id); toast.success('状态更新成功'); loadTableData() } catch { toast.error('状态更新失败') }
}

const handleSelectionChange = (row: PricingRule, checked: boolean) => {
  if (checked) { if (!selectedRows.value.find(r => r.id === row.id)) selectedRows.value.push(row) }
  else { selectedRows.value = selectedRows.value.filter(r => r.id !== row.id) }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) { toast.warning('请先选择数据'); return }
  try { await Promise.all(selectedRows.value.map(row => updatePricingRule(row.id, { status: 'enabled' }))); toast.success('批量启用成功'); loadTableData() } catch { toast.error('批量操作失败') }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) { toast.warning('请先选择数据'); return }
  try { await Promise.all(selectedRows.value.map(row => updatePricingRule(row.id, { status: 'disabled' }))); toast.success('批量禁用成功'); loadTableData() } catch { toast.error('批量操作失败') }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) { toast.warning('请先选择数据'); return }
  try { if (confirm('确定要删除选中的定价规则吗？')) { await Promise.all(selectedRows.value.map(row => deletePricingRule(row.id))); toast.success('批量删除成功'); loadTableData() } } catch { toast.error('批量操作失败') }
}

const resetForm = () => {
  Object.assign(formData, { id: 0, name: '', description: '', applicableCategories: [], categoryNames: [], priceRange: { min: 0, max: 0 }, markupRate: 0, minPrice: 0, maxPrice: 0, status: 'enabled' })
  formErrors.value = {}
}

onMounted(() => { loadTableData() })

    return { __jsx: () => (
<div className={"vs-vfxqrh p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>定价规则</span></nav>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >定价规则管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"mr-2 h-4 w-4"} />
添加定价规则</Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-6"}><div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"请输入规则名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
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
<TableHead >描述</TableHead>
<TableHead >适用类目</TableHead>
<TableHead className={"w-[120px]"}>价格区间</TableHead>
<TableHead className={"w-[100px]"}>加价率</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell className={"max-w-[200px] truncate"} title={row.description}>{row.description}</TableCell>
<TableCell ><div className={"flex flex-wrap gap-1"}>{(row.categoryNames)?.map((name, index) => (<Badge className={"text-xs"} key={index} variant={"secondary"}>{name}</Badge>))}</div></TableCell>
<TableCell >¥
{row.minPrice}
 - ¥
{row.maxPrice}</TableCell>
<TableCell >{row.markupRate}
%</TableCell>
<TableCell ><Badge variant={row.status === 'enabled' ? 'default' : 'destructive'}>{row.status === 'enabled' ? '启用' : '禁用'}</Badge></TableCell>
<TableCell ><div className={"flex gap-2"}><Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { handleToggleStatus(row) }}>{row.status === 'enabled' ? '禁用' : '启用'}</Button>
<Button className={"p-0 h-auto text-destructive"} variant={"link"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></TableCell></TableRow>))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={"9"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table></div>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onOpenChange={(e) => { !e && resetForm() }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >规则名称 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.name ?? ''} onChange={(e) => { formData.name = e.target?.value ?? e }} placeholder={"请输入规则名称"} maxLength={"100"} />
{formErrors.value?.name ? (<p className={"text-sm text-destructive"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label >描述</Label>
<Input value={formData.description ?? ''} onChange={(e) => { formData.description = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入规则描述"} /></div>
<div className={"space-y-2"}><Label >适用类目</Label>
<div className={"grid grid-cols-2 gap-3 mt-2"}>{(categoryOptions)?.map((item) => (<div className={"flex items-center gap-2"} key={item.value}><Checkbox checked={formData.applicableCategories.includes(item.value)} onCheckedChange={(e) => { (checked: boolean) => { if (checked) formData.applicableCategories.push(item.value); else formData.applicableCategories = formData.applicableCategories.filter((c: number) => c !== item.value) } }} />
<Label >{item.label}</Label></div>))}</div></div>
<div className={"space-y-2"}><Label >价格区间</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.priceRange.min ?? ''} onChange={(e) => { formData.priceRange.min = e.target?.value ?? e }} type={"number"} placeholder={"最低价"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>至</span>
<Input className={"flex-1"} value={formData.priceRange.max ?? ''} onChange={(e) => { formData.priceRange.max = e.target?.value ?? e }} type={"number"} placeholder={"最高价"} min={0} step={"0.01"} /></div></div>
<div className={"space-y-2"}><Label >加价率 
<span className={"text-destructive"}>*</span></Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.markupRate ?? ''} onChange={(e) => { formData.markupRate = e.target?.value ?? e }} type={"number"} placeholder={"请输入加价率"} min={0} max={100} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>%</span></div>
{formErrors.value?.markupRate ? (<p className={"text-sm text-destructive"}>{formErrors.value?.markupRate}</p>) : null}</div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >最低价 
<span className={"text-destructive"}>*</span></Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.minPrice ?? ''} onChange={(e) => { formData.minPrice = e.target?.value ?? e }} type={"number"} placeholder={"请输入最低价"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div>
{formErrors.value?.minPrice ? (<p className={"text-sm text-destructive"}>{formErrors.value?.minPrice}</p>) : null}</div>
<div className={"space-y-2"}><Label >最高价 
<span className={"text-destructive"}>*</span></Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={formData.maxPrice ?? ''} onChange={(e) => { formData.maxPrice = e.target?.value ?? e }} type={"number"} placeholder={"请输入最高价"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div>
{formErrors.value?.maxPrice ? (<p className={"text-sm text-destructive"}>{formErrors.value?.maxPrice}</p>) : null}</div></div>
<div className={"flex items-center gap-2"}><Label >状态:</Label>
<div className={"flex gap-4"}><div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"radio"} value={"enabled"} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} id={"status-enabled"} />
<Label htmlFor={"status-enabled"}>启用</Label></div>
<div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"radio"} value={"disabled"} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} id={"status-disabled"} />
<Label htmlFor={"status-disabled"}>禁用</Label></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
