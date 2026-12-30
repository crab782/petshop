// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/merchant-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getMerchantDetailById, updateMerchantStatus, type MerchantDetail } from '@/api/admin'
import { ArrowLeft, Check, X, Eye, Package, Ticket } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const merchantDetail = ref<MerchantDetail | null>(null)

const merchantId = () => Number(route.params.id)

const fetchMerchantDetail = async () => {
  if (!merchantId()) return
  loading.value = true
  try {
    const response = await fetch(`/api/admin/merchants/${merchantId()}`)
    if (!response.ok) throw new Error('获取店铺详情失败')
    const merchant = await response.json()
    merchantDetail.value = {
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      status: merchant.status,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : '',
      serviceCount: 0,
      productCount: 0,
      orderCount: 0,
      rating: '-' 
    }
  } catch (error) {
    toast.error('获取店铺详情失败')
    console.error('Error fetching merchant detail:', error)
  } finally {
    loading.value = false
  }
}

const handleDisableMerchant = async () => {
  try {
    if (!confirm(`确定要禁用店铺 "${merchantDetail.value?.name}" 吗？`)) return
    const response = await fetch(`/api/admin/merchants/${merchantId()}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'disabled' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('店铺已禁用')
    fetchMerchantDetail()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error disabling merchant:', error)
  }
}

const handleEnableMerchant = async () => {
  try {
    if (!confirm(`确定要启用店铺 "${merchantDetail.value?.name}" 吗？`)) return
    const response = await fetch(`/api/admin/merchants/${merchantId()}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'approved' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('店铺已启用')
    fetchMerchantDetail()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error enabling merchant:', error)
  }
}

const handleViewServices = () => {
  router.push({ path: '/admin/services', query: { merchantId: String(merchantId()) } })
}

const handleViewProducts = () => {
  router.push({ path: '/admin/products', query: { merchantId: String(merchantId()) } })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchMerchantDetail()
})

    return { __jsx: () => (
<div className={"vs-q6901j merchant-detail space-y-6 p-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground transition-colors"} to={"/admin/merchants"}> 商家管理 </RouterLinkCompat>
<span >/</span>
<span className={"text-foreground font-medium"}> 店铺详情 </span></nav>
<Card ><CardContent className={"pt-6 pb-6"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></CardContent></Card>
{loading.value ? (<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></CardContent></Card>) : ((merchantDetail.value ? (<Card ><CardHeader className={"pb-4"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>店铺详情</CardTitle>
<div className={"flex gap-2"}>{merchantDetail.value?.status === 'approved' ? (<Button variant={"destructive"} onClick={handleDisableMerchant}><X className={"h-4 w-4 mr-2"} />
 禁用店铺 </Button>) : ((merchantDetail.value?.status === 'disabled' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleEnableMerchant}><Check className={"h-4 w-4 mr-2"} />
 启用店铺 </Button>) : null))}
{merchantDetail.value?.status === 'disabled' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleEnableMerchant}><Check className={"h-4 w-4 mr-2"} />
 启用店铺 </Button>) : null}</div></div></CardHeader>
<CardContent className={"space-y-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>基本信息</CardTitle></CardHeader>
<CardContent ><div className={"flex items-center gap-6 mb-6"}><img className={"h-20 w-20 rounded-lg object-cover border"} src={merchantDetail.value?.avatar || '/placeholder-merchant.png'} alt={"Merchant avatar"} />
<div className={"flex flex-col gap-2"}><h2 className={"text-xl font-semibold"}>{merchantDetail.value?.name}</h2>
{merchantDetail.value?.status === 'approved' ? (<Badge className={"w-fit bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}> 营业中 </Badge>) : ((merchantDetail.value?.status === 'pending' ? (<Badge className={"w-fit bg-yellow-100 text-yellow-800 hover:bg-yellow-100"} variant={"secondary"}> 待审核 </Badge>) : (<Badge className={"w-fit"} variant={"destructive"}> 已禁用 </Badge>)))}
{merchantDetail.value?.status === 'pending' ? (<Badge className={"w-fit bg-yellow-100 text-yellow-800 hover:bg-yellow-100"} variant={"secondary"}> 待审核 </Badge>) : (<Badge className={"w-fit"} variant={"destructive"}> 已禁用 </Badge>)}
null</div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>店铺ID</span>
<span className={"text-sm font-medium"}>{merchantDetail.value?.id}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>店铺名称</span>
<span className={"text-sm font-medium"}>{merchantDetail.value?.name}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>联系人</span>
<span className={"text-sm"}>{merchantDetail.value?.contactPerson || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>联系电话</span>
<span className={"text-sm"}>{merchantDetail.value?.phone || '-'}</span></div>
<div className={"flex flex-col col-span-2"}><span className={"text-sm text-muted-foreground mb-1"}>店铺地址</span>
<span className={"text-sm"}>{merchantDetail.value?.address || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>营业时间</span>
<span className={"text-sm"}>{(merchantDetail.value as any).businessHours || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>创建时间</span>
<span className={"text-sm"}>{merchantDetail.value?.createTime}</span></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>店铺统计</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-4 gap-4"}><div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Ticket className={"h-8 w-8 text-blue-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.serviceCount || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>服务数量</div></div></div>
<div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Package className={"h-8 w-8 text-green-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.productCount || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>商品数量</div></div></div>
<div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Eye className={"h-8 w-8 text-orange-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.orderCount || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>订单数量</div></div></div>
<div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Check className={"h-8 w-8 text-red-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.rating || '-'}</div>
<div className={"text-sm text-muted-foreground mt-1"}>评分</div></div></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>快捷操作</CardTitle></CardHeader>
<CardContent ><div className={"flex gap-4"}><Button variant={"default"} onClick={handleViewServices}><Ticket className={"h-4 w-4 mr-2"} />
 查看服务列表 </Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleViewProducts}><Package className={"h-4 w-4 mr-2"} />
 查看商品列表 </Button></div></CardContent></Card></CardContent></Card>) : (<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><span className={"text-muted-foreground"}>店铺不存在</span></CardContent></Card>)))}
{merchantDetail.value ? (<Card ><CardHeader className={"pb-4"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>店铺详情</CardTitle>
<div className={"flex gap-2"}>{merchantDetail.value?.status === 'approved' ? (<Button variant={"destructive"} onClick={handleDisableMerchant}><X className={"h-4 w-4 mr-2"} />
 禁用店铺 </Button>) : ((merchantDetail.value?.status === 'disabled' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleEnableMerchant}><Check className={"h-4 w-4 mr-2"} />
 启用店铺 </Button>) : null))}
{merchantDetail.value?.status === 'disabled' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleEnableMerchant}><Check className={"h-4 w-4 mr-2"} />
 启用店铺 </Button>) : null}</div></div></CardHeader>
<CardContent className={"space-y-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>基本信息</CardTitle></CardHeader>
<CardContent ><div className={"flex items-center gap-6 mb-6"}><img className={"h-20 w-20 rounded-lg object-cover border"} src={merchantDetail.value?.avatar || '/placeholder-merchant.png'} alt={"Merchant avatar"} />
<div className={"flex flex-col gap-2"}><h2 className={"text-xl font-semibold"}>{merchantDetail.value?.name}</h2>
{merchantDetail.value?.status === 'approved' ? (<Badge className={"w-fit bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}> 营业中 </Badge>) : ((merchantDetail.value?.status === 'pending' ? (<Badge className={"w-fit bg-yellow-100 text-yellow-800 hover:bg-yellow-100"} variant={"secondary"}> 待审核 </Badge>) : (<Badge className={"w-fit"} variant={"destructive"}> 已禁用 </Badge>)))}
{merchantDetail.value?.status === 'pending' ? (<Badge className={"w-fit bg-yellow-100 text-yellow-800 hover:bg-yellow-100"} variant={"secondary"}> 待审核 </Badge>) : (<Badge className={"w-fit"} variant={"destructive"}> 已禁用 </Badge>)}
null</div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>店铺ID</span>
<span className={"text-sm font-medium"}>{merchantDetail.value?.id}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>店铺名称</span>
<span className={"text-sm font-medium"}>{merchantDetail.value?.name}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>联系人</span>
<span className={"text-sm"}>{merchantDetail.value?.contactPerson || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>联系电话</span>
<span className={"text-sm"}>{merchantDetail.value?.phone || '-'}</span></div>
<div className={"flex flex-col col-span-2"}><span className={"text-sm text-muted-foreground mb-1"}>店铺地址</span>
<span className={"text-sm"}>{merchantDetail.value?.address || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>营业时间</span>
<span className={"text-sm"}>{(merchantDetail.value as any).businessHours || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>创建时间</span>
<span className={"text-sm"}>{merchantDetail.value?.createTime}</span></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>店铺统计</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-4 gap-4"}><div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Ticket className={"h-8 w-8 text-blue-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.serviceCount || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>服务数量</div></div></div>
<div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Package className={"h-8 w-8 text-green-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.productCount || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>商品数量</div></div></div>
<div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Eye className={"h-8 w-8 text-orange-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.orderCount || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>订单数量</div></div></div>
<div className={"flex items-center gap-4 p-5 rounded-lg bg-muted"}><Check className={"h-8 w-8 text-red-500 flex-shrink-0"} />
<div className={"flex flex-col"}><div className={"text-2xl font-bold text-foreground"}>{merchantDetail.value?.rating || '-'}</div>
<div className={"text-sm text-muted-foreground mt-1"}>评分</div></div></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>快捷操作</CardTitle></CardHeader>
<CardContent ><div className={"flex gap-4"}><Button variant={"default"} onClick={handleViewServices}><Ticket className={"h-4 w-4 mr-2"} />
 查看服务列表 </Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleViewProducts}><Package className={"h-4 w-4 mr-2"} />
 查看商品列表 </Button></div></CardContent></Card></CardContent></Card>) : (<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><span className={"text-muted-foreground"}>店铺不存在</span></CardContent></Card>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
