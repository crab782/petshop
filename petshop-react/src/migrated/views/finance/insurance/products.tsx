// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/insurance/products.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getInsuranceProducts, type InsuranceProduct } from '@/api/insurance'

export const Products = ProductsPage
export default function ProductsPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const products = ref<InsuranceProduct[]>([])
const detailDialogVisible = ref(false)
const currentProduct = ref<InsuranceProduct | null>(null)

const searchForm = reactive({
  name: '',
  type: '',
  insuranceCompany: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size,
      status: 'active'
    }
    const data = await getInsuranceProducts(params)
    products.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    alert('获取保险产品列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchProducts()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.insuranceCompany = ''
  handleSearch()
}

const handlePrevPage = () => {
  if (pagination.page > 1) {
    pagination.page--
    fetchProducts()
  }
}

const handleNextPage = () => {
  if (pagination.page * pagination.size < pagination.total) {
    pagination.page++
    fetchProducts()
  }
}

const handlePurchase = (product: InsuranceProduct) => {
  router.push({
    path: '/finance/insurance/purchase',
    query: { productId: product.id }
  })
}

const handleViewDetail = (product: InsuranceProduct) => {
  currentProduct.value = product
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchProducts()
})

    return { __jsx: () => (
<div className={"vs-am393m p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >保险产品列表</CardTitle>
<Button onClick={handleSearch}>刷新</Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-5"}><div className={"space-y-2"}><Label >产品名称</Label>
<Input className={"w-[180px]"} value={searchForm.name ?? ''} onChange={(e) => { searchForm.name = e.target?.value ?? e }} placeholder={"请输入产品名称"} /></div>
<div className={"space-y-2"}><Label >保险类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pet_medical"}>宠物医疗</SelectItem>
<SelectItem value={"live_quality"}>活体质保</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >保险公司</Label>
<Input className={"w-[180px]"} value={searchForm.insuranceCompany ?? ''} onChange={(e) => { searchForm.insuranceCompany = e.target?.value ?? e }} placeholder={"请输入保险公司"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left text-sm font-medium min-w-[150px]"}>产品名称</th>
<th className={"p-3 text-left text-sm font-medium w-28"}>保险类型</th>
<th className={"p-3 text-left text-sm font-medium w-36"}>保险公司</th>
<th className={"p-3 text-left text-sm font-medium w-28"}>保额</th>
<th className={"p-3 text-left text-sm font-medium w-24"}>费率</th>
<th className={"p-3 text-left text-sm font-medium w-28"}>最低保费</th>
<th className={"p-3 text-left text-sm font-medium w-28"}>保障期限</th>
<th className={"p-3 text-left text-sm font-medium w-24"}>等待期</th>
<th className={"p-3 text-center text-sm font-medium w-24"}>状态</th>
<th className={"p-3 text-left text-sm font-medium w-36"}>操作</th></tr></thead>
<tbody >{(products.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3 text-sm"}>{row.name}</td>
<td className={"p-3 text-sm"}>{row.type === 'pet_medical' ? (<Badge className={"bg-green-500"}>宠物医疗</Badge>) : ((row.type === 'live_quality' ? (<Badge className={"bg-yellow-500"}>活体质保</Badge>) : null))}
{row.type === 'live_quality' ? (<Badge className={"bg-yellow-500"}>活体质保</Badge>) : null}</td>
<td className={"p-3 text-sm"}>{row.insuranceCompany}</td>
<td className={"p-3 text-sm"}>¥
{row.coverageAmount.toLocaleString()}</td>
<td className={"p-3 text-sm"}>{(row.premiumRate * 100).toFixed(2)}
%</td>
<td className={"p-3 text-sm"}>¥
{row.minPremium.toLocaleString()}</td>
<td className={"p-3 text-sm"}>{row.coveragePeriod}
天</td>
<td className={"p-3 text-sm"}>{row.waitingPeriod}
天</td>
<td className={"p-3 text-center"}>{row.status === 'active' ? (<Badge className={"bg-green-500"}>启用</Badge>) : (<Badge variant={"secondary"}>禁用</Badge>)}
null</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button className={"p-0 h-auto text-primary"} variant={"link"} onClick={(e) => { handlePurchase(row) }}>购买</Button>
<Button className={"p-0 h-auto text-muted-foreground"} variant={"link"} onClick={(e) => { handleViewDetail(row) }}>详情</Button></div></td></tr>))}</tbody></table></div>)}
null
<div className={"flex justify-between items-center mt-5"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={handlePrevPage}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={handleNextPage}>下一页</Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >产品详情</DialogTitle></DialogHeader>
{currentProduct.value ? (<div className={"py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>产品名称</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.name}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保险类型</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.type === 'pet_medical' ? (<Badge className={"bg-green-500"}>宠物医疗</Badge>) : ((currentProduct.value?.type === 'live_quality' ? (<Badge className={"bg-yellow-500"}>活体质保</Badge>) : null))}
{currentProduct.value?.type === 'live_quality' ? (<Badge className={"bg-yellow-500"}>活体质保</Badge>) : null}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保险公司</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.insuranceCompany}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保额</div>
<div className={"px-4 py-3 text-sm flex-1"}>¥
{currentProduct.value?.coverageAmount.toLocaleString()}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>费率</div>
<div className={"px-4 py-3 text-sm flex-1"}>{(currentProduct.value?.premiumRate * 100).toFixed(2)}
%</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>最低保费</div>
<div className={"px-4 py-3 text-sm flex-1"}>¥
{currentProduct.value?.minPremium.toLocaleString()}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保障期限</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.coveragePeriod}
天</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>等待期</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.waitingPeriod}
天</div></div>
<div className={"flex border rounded-md col-span-2"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>产品描述</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.description || '暂无'}</div></div>
<div className={"flex border rounded-md col-span-2"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保险条款</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentProduct.value?.terms || '暂无'}</div></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
