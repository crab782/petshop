// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/finance/merchant-loan/products.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, ChevronRight, AlertCircle } from '@/migration/compat/icons'
import { getLoanProducts, getAvailableProducts, type MerchantLoanProduct } from '@/api/merchant-loan'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import './products.migrated.css'

export const Products = ProductsPage
export default function ProductsPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const products = ref<MerchantLoanProduct[]>([])
const selectedProduct = ref<MerchantLoanProduct | null>(null)
const detailDialogVisible = ref(false)

const filterForm = ref({
  amount: 100000,
  period: 12
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(0) + '万'
  }
  return amount.toLocaleString() + '元'
}

const loadProducts = async () => {
  loading.value = true
  try {
    const res = await getLoanProducts()
    products.value = res.data || []
  } catch (error) {
    toast.error('加载贷款产品失败')
  } finally {
    loading.value = false
  }
}

const searchProducts = async () => {
  loading.value = true
  try {
    const res = await getAvailableProducts(filterForm.value.amount, filterForm.value.period)
    products.value = res.data || []
    if (products.value.length === 0) {
      toast.info('没有符合条件的贷款产品')
    }
  } catch (error) {
    toast.error('查询失败')
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  filterForm.value = {
    amount: 100000,
    period: 12
  }
  loadProducts()
}

const applyProduct = (product: MerchantLoanProduct) => {
  router.push({
    path: '/finance/merchant-loan/apply',
    query: { productId: product.id }
  })
}

const viewDetail = (product: MerchantLoanProduct) => {
  selectedProduct.value = product
  detailDialogVisible.value = true
}

onMounted(() => {
  loadProducts()
})

    return { __jsx: () => (
<div className={"vs-u1ei2 loan-products"}><Card className={"mb-4"}><CardHeader ><div className={"header-content"}><CardTitle className={"text-xl font-semibold"}>贷款产品</CardTitle>
<p className={"text-sm text-gray-500 mt-1"}>选择适合您的贷款产品，助力业务发展</p></div></CardHeader></Card>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>申请金额</label>
<Input className={"w-[200px]"} value={filterForm.value?.amount ?? ''} onChange={(e) => { filterForm.value.amount = e.target?.value ?? e }} type={"number"} placeholder={"申请金额"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>申请期限（月）</label>
<Input className={"w-[200px]"} value={filterForm.value?.period ?? ''} onChange={(e) => { filterForm.value.period = e.target?.value ?? e }} type={"number"} placeholder={"申请期限"} /></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={searchProducts}><Search className={"h-4 w-4 mr-1"} />
 查询可用产品 </Button>
<Button variant={"outline"} onClick={resetFilter}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((products.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><AlertCircle className={"w-8 h-8 text-gray-400"} /></div>
<p className={"text-gray-500"}>暂无可用贷款产品</p></div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"}>{(products.value)?.map((product) => (<Card className={"hover:shadow-lg transition cursor-pointer"} key={product.id}><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-4"}><h3 className={"text-lg font-semibold text-gray-900"}>{product.name}</h3>
<Badge className={cn("", product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800')}>{product.status === 'active' ? '可申请' : '已下架'}</Badge></div>
<div className={"space-y-3 mb-4"}><div className={"flex justify-between items-center py-2 border-b border-dashed border-gray-200"}><span className={"text-sm text-gray-500"}>贷款额度</span>
<span className={"text-sm font-medium text-gray-900"}>{formatMoney(product.minAmount)}
 - 
{formatMoney(product.maxAmount)}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-dashed border-gray-200"}><span className={"text-sm text-gray-500"}>贷款期限</span>
<span className={"text-sm font-medium text-gray-900"}>{product.minPeriod}
 - 
{product.maxPeriod}
 个月</span></div>
<div className={"flex justify-between items-center py-2 border-b border-dashed border-gray-200"}><span className={"text-sm text-gray-500"}>年化利率</span>
<span className={"text-sm font-medium text-red-600"}>{(product.minInterestRate * 100).toFixed(2)}
% - 
{(product.maxInterestRate * 100).toFixed(2)}
%</span></div></div>
{product.requirement ? (<div className={"text-sm text-gray-500 mb-4"}>{product.requirement}</div>) : null}
<div className={"flex gap-2"}><Button className={"flex-1 bg-primary"} disabled={product.status !== 'active'} onClick={(e) => { applyProduct(product) }}> 立即申请 </Button>
<Button className={"flex-1"} variant={"outline"} onClick={(e) => { viewDetail(product) }}> 查看详情 </Button></div></CardContent></Card>))}</div>)))}
{products.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><AlertCircle className={"w-8 h-8 text-gray-400"} /></div>
<p className={"text-gray-500"}>暂无可用贷款产品</p></div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"}>{(products.value)?.map((product) => (<Card className={"hover:shadow-lg transition cursor-pointer"} key={product.id}><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-4"}><h3 className={"text-lg font-semibold text-gray-900"}>{product.name}</h3>
<Badge className={cn("", product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800')}>{product.status === 'active' ? '可申请' : '已下架'}</Badge></div>
<div className={"space-y-3 mb-4"}><div className={"flex justify-between items-center py-2 border-b border-dashed border-gray-200"}><span className={"text-sm text-gray-500"}>贷款额度</span>
<span className={"text-sm font-medium text-gray-900"}>{formatMoney(product.minAmount)}
 - 
{formatMoney(product.maxAmount)}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-dashed border-gray-200"}><span className={"text-sm text-gray-500"}>贷款期限</span>
<span className={"text-sm font-medium text-gray-900"}>{product.minPeriod}
 - 
{product.maxPeriod}
 个月</span></div>
<div className={"flex justify-between items-center py-2 border-b border-dashed border-gray-200"}><span className={"text-sm text-gray-500"}>年化利率</span>
<span className={"text-sm font-medium text-red-600"}>{(product.minInterestRate * 100).toFixed(2)}
% - 
{(product.maxInterestRate * 100).toFixed(2)}
%</span></div></div>
{product.requirement ? (<div className={"text-sm text-gray-500 mb-4"}>{product.requirement}</div>) : null}
<div className={"flex gap-2"}><Button className={"flex-1 bg-primary"} disabled={product.status !== 'active'} onClick={(e) => { applyProduct(product) }}> 立即申请 </Button>
<Button className={"flex-1"} variant={"outline"} onClick={(e) => { viewDetail(product) }}> 查看详情 </Button></div></CardContent></Card>))}</div>)}
null
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >产品详情</DialogTitle></DialogHeader>
{selectedProduct.value ? (<div className={"space-y-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>产品名称</Label>
<span className={"text-sm"}>{selectedProduct.value?.name}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>贷款额度</Label>
<span className={"text-sm"}>{formatMoney(selectedProduct.value?.minAmount)}
 - 
{formatMoney(selectedProduct.value?.maxAmount)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>贷款期限</Label>
<span className={"text-sm"}>{selectedProduct.value?.minPeriod}
 - 
{selectedProduct.value?.maxPeriod}
 个月</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>年化利率</Label>
<span className={"text-sm text-red-600"}>{(selectedProduct.value?.minInterestRate * 100).toFixed(2)}
% - 
{(selectedProduct.value?.maxInterestRate * 100).toFixed(2)}
%</span></div>
{selectedProduct.value?.requirement ? (<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>申请条件</Label>
<span className={"text-sm"}>{selectedProduct.value?.requirement}</span></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
