// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/user-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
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
const route = getRoute()
const router = getRouter()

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
<Card ><CardContent className={"pt-6 pb-6 flex items-center justify-center min-h-[200px]"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></CardContent></Card>
null
null</div>
    ) }
  })
  return __vm.__jsx()
}
