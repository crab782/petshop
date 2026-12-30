// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/finance/merchant-loan-products.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, reactive } from '@/migration/compat'
import {
  getMerchantLoanProducts,
  createMerchantLoanProduct,
  updateMerchantLoanProduct,
  updateMerchantLoanProductStatus,
  type MerchantLoanProduct
} from '@/api/finance'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/migration/compat/composables'
import { Plus } from '@/migration/compat/icons'

export const MerchantLoanProducts = MerchantLoanProductsPage
export default function MerchantLoanProductsPage() {
  const __vm = useCompatSetup(() => {
const toast = useToast()

const loading = ref(false)
const tableData = ref<MerchantLoanProduct[]>([])

const searchForm = reactive({
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增贷款产品')
const formLoading = ref(false)

const productForm = reactive<Partial<MerchantLoanProduct>>({
  name: '',
  minAmount: 10000,
  maxAmount: 1000000,
  minPeriod: 3,
  maxPeriod: 36,
  minInterestRate: 0.05,
  maxInterestRate: 0.15,
  requirement: '',
  status: 'active'
})

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getMerchantLoanProducts()
    let data = res
    
    if (searchForm.status) {
      data = data.filter(item => item.status === searchForm.status)
    }
    
    tableData.value = data
  } catch (error) {
    toast.error('获取贷款产品列表失败')
    console.error('Error fetching loan products:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增贷款产品'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: MerchantLoanProduct) => {
  dialogTitle.value = '编辑贷款产品'
  Object.assign(productForm, row)
  dialogVisible.value = true
}

const handleStatusChange = async (row: MerchantLoanProduct) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await updateMerchantLoanProductStatus(row.id, newStatus)
    toast.success('状态更新成功')
    fetchData()
  } catch (error) {
    toast.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleDelete = async (row: MerchantLoanProduct) => {
  toast.success('删除成功')
  fetchData()
}

const resetForm = () => {
  productForm.id = undefined
  productForm.name = ''
  productForm.minAmount = 10000
  productForm.maxAmount = 1000000
  productForm.minPeriod = 3
  productForm.maxPeriod = 36
  productForm.minInterestRate = 0.05
  productForm.maxInterestRate = 0.15
  productForm.requirement = ''
  productForm.status = 'active'
}

const handleSubmit = async () => {
  if (!productForm.name) {
    toast.warning('请输入产品名称')
    return
  }
  
  formLoading.value = true
  try {
    if (productForm.id) {
      await updateMerchantLoanProduct(productForm.id, productForm)
      toast.success('更新成功')
    } else {
      await createMerchantLoanProduct(productForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error submitting form:', error)
  } finally {
    formLoading.value = false
  }
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatPercent = (rate: number) => {
  return `${(rate * 100).toFixed(2)}%`
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-w7tp3l p-5"}><div className={"mb-5"}><h1 className={"text-2xl font-bold text-gray-800"}>贷款产品管理</h1></div>
<Card className={"mb-5"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"flex items-center gap-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >产品列表</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-1"} />
 新增产品 </Button></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>ID</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>产品名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>贷款金额范围</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>贷款期限</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>利率范围</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>加载中...</td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.id}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.name}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{formatAmount(row.minAmount)}
 - 
{formatAmount(row.maxAmount)}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.minPeriod}
 - 
{row.maxPeriod}
 个月 </td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{formatPercent(row.minInterestRate)}
 - 
{formatPercent(row.maxInterestRate)}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><button onClick={(e) => { handleStatusChange(row) }} className={cn("", [
                      'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
                      row.status === 'active' ? 'bg-indigo-600' : 'bg-gray-200'
                    ])}><span className={cn("", [
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                        row.status === 'active' ? 'translate-x-5' : 'translate-x-0'
                      ])} /></button></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></td></tr>))}</tbody></table></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div ><Label >产品名称 
<span className={"text-red-500"}>*</span></Label>
<Input className={"mt-1"} value={productForm.name ?? ''} onChange={(e) => { productForm.name = e.target?.value ?? e }} placeholder={"请输入产品名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label >最小金额</Label>
<Input className={"mt-1"} value={productForm.minAmount ?? ''} onChange={(e) => { productForm.minAmount = e.target?.value ?? e }} type={"number"} min={"0"} step={"10000"} /></div>
<div ><Label >最大金额</Label>
<Input className={"mt-1"} value={productForm.maxAmount ?? ''} onChange={(e) => { productForm.maxAmount = e.target?.value ?? e }} type={"number"} min={"0"} step={"10000"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label >最短期限</Label>
<div className={"flex items-center gap-2 mt-1"}><Input className={"flex-1"} value={productForm.minPeriod ?? ''} onChange={(e) => { productForm.minPeriod = e.target?.value ?? e }} type={"number"} min={"1"} max={"60"} />
<span className={"text-sm text-gray-500"}>月</span></div></div>
<div ><Label >最长期限</Label>
<div className={"flex items-center gap-2 mt-1"}><Input className={"flex-1"} value={productForm.maxPeriod ?? ''} onChange={(e) => { productForm.maxPeriod = e.target?.value ?? e }} type={"number"} min={"1"} max={"60"} />
<span className={"text-sm text-gray-500"}>月</span></div></div></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label >最低利率</Label>
<Input className={"mt-1"} value={productForm.minInterestRate ?? ''} onChange={(e) => { productForm.minInterestRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"1"} step={"0.01"} /></div>
<div ><Label >最高利率</Label>
<Input className={"mt-1"} value={productForm.maxInterestRate ?? ''} onChange={(e) => { productForm.maxInterestRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"1"} step={"0.01"} /></div></div>
<div ><Label >申请条件</Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={productForm.requirement ?? ''} onChange={(e) => { productForm.requirement = e.target.value }} rows={"3"} placeholder={"请输入申请条件"} /></div>
<div ><Label >状态</Label>
<div className={"flex gap-4 mt-2"}><label className={"flex items-center"}><input className={"mr-2"} type={"radio"} value={productForm.status ?? ''} onChange={(e) => { productForm.status = e.target.value }} value={"active"} />
 启用 </label>
<label className={"flex items-center"}><input className={"mr-2"} type={"radio"} value={productForm.status ?? ''} onChange={(e) => { productForm.status = e.target.value }} value={"inactive"} />
 禁用 </label></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button disabled={formLoading.value} onClick={handleSubmit}>{formLoading.value ? '保存中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
