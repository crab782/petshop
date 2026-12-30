// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/user-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getUserDetailById, updateUserStatus, type UserDetail } from '@/api/admin'
import { ArrowLeft, Check, X } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const userDetail = ref<UserDetail | null>(null)
const activeTab = ref('orders')

const userId = () => Number(route.params.id)

const fetchUserDetail = async () => {
  if (!userId()) return
  loading.value = true
  try {
    const response = await fetch(`/api/admin/users/${userId()}`)
    if (!response.ok) throw new Error('获取用户详情失败')
    const user = await response.json()
    userDetail.value = {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      status: user.status === 'active' ? '正常' : '禁用',
      createTime: user.createdAt ? new Date(user.createdAt).toLocaleString('zh-CN') : '',
      recentOrders: [],
      recentAppointments: [],
      reviews: []
    }
  } catch (error) {
    toast.error('获取用户详情失败')
    console.error('Error fetching user detail:', error)
  } finally {
    loading.value = false
  }
}

const handleDisableAccount = async () => {
  try {
    if (!confirm(`确定要禁用用户 "${userDetail.value?.username}" 吗？`)) return
    const response = await fetch(`/api/admin/users/${userId()}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'disabled' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('账户已禁用')
    fetchUserDetail()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error disabling account:', error)
  }
}

const handleEnableAccount = async () => {
  try {
    if (!confirm(`确定要启用用户 "${userDetail.value?.username}" 吗？`)) return
    const response = await fetch(`/api/admin/users/${userId()}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'active' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('账户已启用')
    fetchUserDetail()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error enabling account:', error)
  }
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchUserDetail()
})

    return { __jsx: () => (
<div className={"vs-82tw4m user-detail space-y-6 p-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground transition-colors"} to={"/admin/users"}> 用户管理 </RouterLinkCompat>
<span >/</span>
<span className={"text-foreground font-medium"}> 用户详情 </span></nav>
<Card ><CardContent className={"pt-6 pb-6"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></CardContent></Card>
{loading.value ? (<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></CardContent></Card>) : ((userDetail.value ? (<Card ><CardHeader className={"pb-4"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>用户详情</CardTitle>
<div className={"flex gap-2"}>{userDetail.value?.status === '正常' ? (<Button variant={"destructive"} onClick={handleDisableAccount}><X className={"h-4 w-4 mr-2"} />
 禁用账户 </Button>) : (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleEnableAccount}><Check className={"h-4 w-4 mr-2"} />
 启用账户 </Button>)}
null</div></div></CardHeader>
<CardContent className={"space-y-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>基本信息</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}><div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>用户ID</span>
<span className={"text-sm font-medium"}>{userDetail.value?.id}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>用户名</span>
<span className={"text-sm font-medium"}>{userDetail.value?.username}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>邮箱</span>
<span className={"text-sm"}>{userDetail.value?.email || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>手机号</span>
<span className={"text-sm"}>{userDetail.value?.phone || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>注册时间</span>
<span className={"text-sm"}>{userDetail.value?.createTime}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>账户状态</span>
{userDetail.value?.status === '正常' ? (<Badge className={"w-fit bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}><Check className={"h-3 w-3 mr-1"} />
 正常 </Badge>) : (<Badge className={"w-fit"} variant={"destructive"}><X className={"h-3 w-3 mr-1"} />
 禁用 </Badge>)}
null</div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>用户行为记录</CardTitle></CardHeader>
<CardContent ><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList ><TabsTrigger value={"orders"}>最近订单</TabsTrigger>
<TabsTrigger value={"appointments"}>最近预约</TabsTrigger>
<TabsTrigger value={"reviews"}>评价记录</TabsTrigger></TabsList>
<TabsContent className={"mt-4"} value={"orders"}><div className={"rounded-md border"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium"}>订单编号</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>服务/商品</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>金额</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>下单时间</th></tr></thead>
<tbody >{(userDetail.value?.recentOrders)?.map((order) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={order.orderNo}><td className={"p-4"}>{order.orderNo}</td>
<td className={"p-4"}>{order.serviceName}</td>
<td className={"p-4"}>¥
{order.totalPrice}</td>
<td className={"p-4"}>{order.status === '已完成' ? (<Badge className={"bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}>{order.status}</Badge>) : ((order.status === '已取消' ? (<Badge variant={"destructive"}>{order.status}</Badge>) : (<Badge variant={"secondary"}>{order.status}</Badge>)))}
{order.status === '已取消' ? (<Badge variant={"destructive"}>{order.status}</Badge>) : (<Badge variant={"secondary"}>{order.status}</Badge>)}
null</td>
<td className={"p-4"}>{order.createTime}</td></tr>))}
{!userDetail.value.recentOrders?.length ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"5"}> 暂无订单记录 </td></tr>) : null}</tbody></table></div></TabsContent>
<TabsContent className={"mt-4"} value={"appointments"}><div className={"rounded-md border"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium"}>服务名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>商家</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>预约时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>状态</th></tr></thead>
<tbody >{(userDetail.value?.recentAppointments)?.map((appointment) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={appointment.appointmentTime}><td className={"p-4"}>{appointment.serviceName}</td>
<td className={"p-4"}>{appointment.merchantName}</td>
<td className={"p-4"}>{appointment.appointmentTime}</td>
<td className={"p-4"}>{appointment.status === '已完成' ? (<Badge className={"bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}>{appointment.status}</Badge>) : ((appointment.status === '已取消' ? (<Badge variant={"destructive"}>{appointment.status}</Badge>) : (<Badge variant={"secondary"}>{appointment.status}</Badge>)))}
{appointment.status === '已取消' ? (<Badge variant={"destructive"}>{appointment.status}</Badge>) : (<Badge variant={"secondary"}>{appointment.status}</Badge>)}
null</td></tr>))}
{!userDetail.value.recentAppointments?.length ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"4"}> 暂无预约记录 </td></tr>) : null}</tbody></table></div></TabsContent>
<TabsContent className={"mt-4"} value={"reviews"}><div className={"rounded-md border"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium"}>服务/商品</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>商家</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>评分</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>评价内容</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>评价时间</th></tr></thead>
<tbody >{(userDetail.value?.reviews)?.map((review) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={review.createdAt}><td className={"p-4"}>{review.serviceName}</td>
<td className={"p-4"}>{review.merchantName}</td>
<td className={"p-4"}><div className={"flex items-center gap-1"}>{(5)?.map((star) => (<span key={star} className={cn("text-lg", star <= review.rating ? 'text-yellow-500' : 'text-muted-foreground')}> ★ </span>))}</div></td>
<td className={"p-4 max-w-[200px] truncate"}>{review.comment}</td>
<td className={"p-4"}>{review.createdAt}</td></tr>))}
{!userDetail.value.reviews?.length ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"5"}> 暂无评价记录 </td></tr>) : null}</tbody></table></div></TabsContent></Tabs></CardContent></Card></CardContent></Card>) : (<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><span className={"text-muted-foreground"}>用户不存在</span></CardContent></Card>)))}
{userDetail.value ? (<Card ><CardHeader className={"pb-4"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>用户详情</CardTitle>
<div className={"flex gap-2"}>{userDetail.value?.status === '正常' ? (<Button variant={"destructive"} onClick={handleDisableAccount}><X className={"h-4 w-4 mr-2"} />
 禁用账户 </Button>) : (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleEnableAccount}><Check className={"h-4 w-4 mr-2"} />
 启用账户 </Button>)}
null</div></div></CardHeader>
<CardContent className={"space-y-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>基本信息</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}><div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>用户ID</span>
<span className={"text-sm font-medium"}>{userDetail.value?.id}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>用户名</span>
<span className={"text-sm font-medium"}>{userDetail.value?.username}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>邮箱</span>
<span className={"text-sm"}>{userDetail.value?.email || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>手机号</span>
<span className={"text-sm"}>{userDetail.value?.phone || '-'}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>注册时间</span>
<span className={"text-sm"}>{userDetail.value?.createTime}</span></div>
<div className={"flex flex-col"}><span className={"text-sm text-muted-foreground mb-1"}>账户状态</span>
{userDetail.value?.status === '正常' ? (<Badge className={"w-fit bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}><Check className={"h-3 w-3 mr-1"} />
 正常 </Badge>) : (<Badge className={"w-fit"} variant={"destructive"}><X className={"h-3 w-3 mr-1"} />
 禁用 </Badge>)}
null</div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>用户行为记录</CardTitle></CardHeader>
<CardContent ><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList ><TabsTrigger value={"orders"}>最近订单</TabsTrigger>
<TabsTrigger value={"appointments"}>最近预约</TabsTrigger>
<TabsTrigger value={"reviews"}>评价记录</TabsTrigger></TabsList>
<TabsContent className={"mt-4"} value={"orders"}><div className={"rounded-md border"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium"}>订单编号</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>服务/商品</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>金额</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>下单时间</th></tr></thead>
<tbody >{(userDetail.value?.recentOrders)?.map((order) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={order.orderNo}><td className={"p-4"}>{order.orderNo}</td>
<td className={"p-4"}>{order.serviceName}</td>
<td className={"p-4"}>¥
{order.totalPrice}</td>
<td className={"p-4"}>{order.status === '已完成' ? (<Badge className={"bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}>{order.status}</Badge>) : ((order.status === '已取消' ? (<Badge variant={"destructive"}>{order.status}</Badge>) : (<Badge variant={"secondary"}>{order.status}</Badge>)))}
{order.status === '已取消' ? (<Badge variant={"destructive"}>{order.status}</Badge>) : (<Badge variant={"secondary"}>{order.status}</Badge>)}
null</td>
<td className={"p-4"}>{order.createTime}</td></tr>))}
{!userDetail.value.recentOrders?.length ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"5"}> 暂无订单记录 </td></tr>) : null}</tbody></table></div></TabsContent>
<TabsContent className={"mt-4"} value={"appointments"}><div className={"rounded-md border"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium"}>服务名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>商家</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>预约时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>状态</th></tr></thead>
<tbody >{(userDetail.value?.recentAppointments)?.map((appointment) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={appointment.appointmentTime}><td className={"p-4"}>{appointment.serviceName}</td>
<td className={"p-4"}>{appointment.merchantName}</td>
<td className={"p-4"}>{appointment.appointmentTime}</td>
<td className={"p-4"}>{appointment.status === '已完成' ? (<Badge className={"bg-green-100 text-green-800 hover:bg-green-100"} variant={"default"}>{appointment.status}</Badge>) : ((appointment.status === '已取消' ? (<Badge variant={"destructive"}>{appointment.status}</Badge>) : (<Badge variant={"secondary"}>{appointment.status}</Badge>)))}
{appointment.status === '已取消' ? (<Badge variant={"destructive"}>{appointment.status}</Badge>) : (<Badge variant={"secondary"}>{appointment.status}</Badge>)}
null</td></tr>))}
{!userDetail.value.recentAppointments?.length ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"4"}> 暂无预约记录 </td></tr>) : null}</tbody></table></div></TabsContent>
<TabsContent className={"mt-4"} value={"reviews"}><div className={"rounded-md border"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium"}>服务/商品</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>商家</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>评分</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>评价内容</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>评价时间</th></tr></thead>
<tbody >{(userDetail.value?.reviews)?.map((review) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={review.createdAt}><td className={"p-4"}>{review.serviceName}</td>
<td className={"p-4"}>{review.merchantName}</td>
<td className={"p-4"}><div className={"flex items-center gap-1"}>{(5)?.map((star) => (<span key={star} className={cn("text-lg", star <= review.rating ? 'text-yellow-500' : 'text-muted-foreground')}> ★ </span>))}</div></td>
<td className={"p-4 max-w-[200px] truncate"}>{review.comment}</td>
<td className={"p-4"}>{review.createdAt}</td></tr>))}
{!userDetail.value.reviews?.length ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"5"}> 暂无评价记录 </td></tr>) : null}</tbody></table></div></TabsContent></Tabs></CardContent></Card></CardContent></Card>) : (<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><span className={"text-muted-foreground"}>用户不存在</span></CardContent></Card>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
