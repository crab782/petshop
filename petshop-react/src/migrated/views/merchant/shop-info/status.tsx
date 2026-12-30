// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-info/status.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Store, Clock, Info, AlertTriangle } from '@/migration/compat/icons'
import { useAsync } from '@/migration/compat/composables'
import {
  getMerchantShopStatus,
  updateMerchantShopStatus,
  type MerchantShopStatus
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert'
import { AlertTitle } from '@/components/ui/alert'

export const Status = StatusPage
export default function StatusPage() {
  const __vm = useCompatSetup(() => {
const statusDescription = ref('')

const shopStatusAsync = useAsync<MerchantShopStatus>(async () => {
  try {
    const result = await getMerchantShopStatus()
    return result
  } catch (error) {
    toast.error('获取店铺状态失败')
    return {
      isOpen: false,
      status: 'closed',
      statusDescription: '',
      lastStatusChange: new Date().toISOString()
    }
  }
})

const loading = computed(() => shopStatusAsync.loading.value)
const shopStatus = computed(() => shopStatusAsync.data.value)

const fetchShopStatus = async () => {
  const result = await shopStatusAsync.execute()
  if (result) {
    statusDescription.value = result.statusDescription || ''
  }
}

const handleToggleStatus = async () => {
  if (!shopStatus.value) return

  const newStatus = shopStatus.value.isOpen ? 'closed' : 'open'
  const actionText = shopStatus.value.isOpen ? '关闭店铺' : '开启店铺'

  if (!confirm(`确定要${actionText}吗？${shopStatus.value.isOpen ? '关闭后顾客将无法下单' : '开启后顾客可以正常下单'}`)) {
    return
  }

  try {
    await updateMerchantShopStatus({
      isOpen: !shopStatus.value.isOpen,
      status: newStatus,
      statusDescription: statusDescription.value
    })

    toast.success(`${actionText}成功`)
    await fetchShopStatus()
  } catch (error: any) {
    toast.error('操作失败，请稍后重试')
  }
}

const handleSetPauseStatus = async () => {
  if (!shopStatus.value) return

  if (!confirm('确定要暂停营业吗？暂停营业期间顾客将无法下单，但店铺信息仍然可见。')) {
    return
  }

  try {
    await updateMerchantShopStatus({
      isOpen: false,
      status: 'paused',
      statusDescription: statusDescription.value
    })

    toast.success('已暂停营业')
    await fetchShopStatus()
  } catch (error: any) {
    toast.error('操作失败，请稍后重试')
  }
}

const handleSaveDescription = async () => {
  try {
    await updateMerchantShopStatus({
      isOpen: shopStatus.value?.isOpen || false,
      status: shopStatus.value?.status || 'closed',
      statusDescription: statusDescription.value
    })

    toast.success('状态说明保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  }
}

const getStatusTagType = (status: string) => {
  const statusMap: Record<string, any> = {
    open: 'success',
    closed: 'secondary',
    paused: 'warning'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    open: '营业中',
    closed: '已关闭',
    paused: '暂停营业'
  }
  return statusMap[status] || status
}

const getStatusTip = (status: string) => {
  const tipMap: Record<string, string> = {
    open: '店铺正在营业中，顾客可以正常下单',
    closed: '店铺已关闭，顾客无法下单',
    paused: '店铺暂停营业，顾客无法下单但店铺信息可见'
  }
  return tipMap[status] || ''
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchShopStatus()
})

    return { __jsx: () => (
<div className={"vs-hul7e5 shop-status p-6 space-y-6"}><div className={"page-header"}><h2 className={"text-2xl font-semibold"}>店铺状态管理</h2></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-6"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Store className={"h-5 w-5"} />
 当前状态 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"space-y-6"}><div className={"flex items-center gap-6"}><div className={cn("w-[120px] h-[120px] rounded-full flex items-center justify-center transition-all", shopStatus.value?.isOpen ? 'bg-blue-50 text-green-600' : 'bg-gray-100 text-gray-400')}><Store className={"h-[60px] w-[60px]"} /></div>
<div className={"flex-1 space-y-3"}><div ><Badge className={"text-base px-4 py-1"} variant={getStatusTagType(shopStatus.value?.status || 'closed')}>{getStatusText(shopStatus.value?.status || 'closed')}</Badge></div>
<div className={"text-muted-foreground"}>{shopStatus.value?.statusDescription || '暂无状态说明'}</div>
<div className={"flex items-center gap-2 text-sm text-muted-foreground"}><Clock className={"h-4 w-4"} />
<span >上次状态变更：
{formatDate(shopStatus.value?.lastStatusChange || '')}</span></div></div></div>
<div className={"border-t pt-6"}><div className={"flex gap-3 justify-center"}>{shopStatus.value?.isOpen ? (<Button variant={"destructive"} size={"lg"} disabled={loading.value} onClick={handleToggleStatus}> 关闭店铺 </Button>) : (<Button variant={"default"} size={"lg"} disabled={loading.value} onClick={handleToggleStatus}> 开启店铺 </Button>)}
null
{shopStatus.value?.status !== 'paused' ? (<Button variant={"outline"} size={"lg"} disabled={loading.value} onClick={handleSetPauseStatus}> 暂停营业 </Button>) : (<Button variant={"secondary"} size={"lg"} disabled={loading.value} onClick={handleToggleStatus}> 恢复营业 </Button>)}
null</div></div></div>)}
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Info className={"h-5 w-5"} />
 状态说明 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"space-y-4"}><textarea className={"flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={statusDescription.value ?? ''} onChange={(e) => { statusDescription.value = e.target.value }} disabled={loading.value} placeholder={"请输入状态说明，如：休息中、临时有事等"} maxLength={"200"} />
<div className={"flex justify-end"}><Button disabled={loading.value} onClick={handleSaveDescription}> 保存说明 </Button></div>
<div className={"border-t pt-4"}><Alert ><Info className={"h-4 w-4"} />
<AlertTitle >状态说明提示</AlertTitle>
<AlertDescription ><p className={"mb-2"}>状态说明会在以下场景展示：</p>
<ul className={"list-disc list-inside space-y-1 text-sm"}><li >店铺首页状态提示</li>
<li >用户下单前的提醒</li>
<li >系统通知中</li></ul></AlertDescription></Alert></div></div>)}
null</CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertTriangle className={"h-5 w-5"} />
 状态说明 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"border rounded-lg p-4"}><div className={"flex items-center gap-2 mb-2"}><Badge variant={"success"}>营业中</Badge></div>
<p className={"text-sm text-muted-foreground"}>{getStatusTip('open')}</p></div>
<div className={"border rounded-lg p-4"}><div className={"flex items-center gap-2 mb-2"}><Badge variant={"secondary"}>已关闭</Badge></div>
<p className={"text-sm text-muted-foreground"}>{getStatusTip('closed')}</p></div>
<div className={"border rounded-lg p-4"}><div className={"flex items-center gap-2 mb-2"}><Badge variant={"warning"}>暂停营业</Badge></div>
<p className={"text-sm text-muted-foreground"}>{getStatusTip('paused')}</p></div></div>
<div className={"border-t pt-6"}><h4 className={"font-semibold mb-3"}>注意事项：</h4>
<ul className={"list-disc list-inside space-y-2 text-sm text-muted-foreground"}><li >关闭店铺后，顾客将无法在首页和列表页找到您的店铺</li>
<li >暂停营业期间，店铺信息仍然可见，但无法下单</li>
<li >状态变更会立即生效，请谨慎操作</li>
<li >建议在非营业时间关闭店铺，避免顾客投诉</li></ul></div></div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
