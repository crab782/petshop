// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/merchant-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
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
const route = getRoute()
const router = getRouter()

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
<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></CardContent></Card>
null
null</div>
    ) }
  })
  return __vm.__jsx()
}
