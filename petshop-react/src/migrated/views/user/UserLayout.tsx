// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/UserLayout.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, onUnmounted, watch, type Component } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import {
  User,
  Home,
  Package,
  Calendar,
  Settings,
  Maximize2,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
  Search,
  Bell,
  Star,
  Ticket,
  Store,
  ShoppingCart,
  List,
  FileText,
  Pencil,
  MapPin,
  MessageCircle,
  BookOpen,
  UserCircle
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { DropdownMenuContent } from '@/components/ui/dropdown-menu'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { Avatar } from '@/components/ui/avatar'
import { getCart } from '@/api/user'
import './UserLayout.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const UserLayout = UserLayoutPage
export default function UserLayoutPage() {
  const __vm = useCompatSetup(() => {
interface MenuItem {
  key: string
  icon: Component
  label: string
}

const router = getRouter()
const route = getRoute()
const isCollapse = ref(false)
const searchQuery = ref('')
const userInfo = ref<any>(null)
const cartCount = ref(0)

const menuItems: MenuItem[] = [
  { key: '/user/home', icon: Store, label: '商店浏览' },
  { key: '/user/services', icon: Maximize2, label: '服务浏览' },
  { key: '/user/services/list', icon: List, label: '服务列表' },
  { key: '/user/appointments/book', icon: Calendar, label: '预约服务' },
  { key: '/user/pets', icon: Package, label: '宠物管理' },
  { key: '/user/appointments', icon: Ticket, label: '预约管理' },
  { key: '/user/orders', icon: FileText, label: '订单管理' },
  { key: '/user/favorites', icon: Star, label: '收藏评价' },
  { key: '/user/profile', icon: Settings, label: '个人中心' },
  { key: '/user/profile/edit', icon: Pencil, label: '编辑资料' },
  { key: '/user/announcements', icon: BookOpen, label: '公告列表' },
  { key: '/user/cart', icon: ShoppingCart, label: '购物车' },
  { key: '/user/reviews', icon: MessageCircle, label: '服务评价' },
  { key: '/user/reviews/my', icon: Star, label: '我的评价' },
  { key: '/user/search', icon: Search, label: '搜索页' },
  { key: '/user/notifications', icon: Bell, label: '消息通知' },
  { key: '/user/addresses', icon: MapPin, label: '收货地址' }
]

const username = computed(() => {
  if (userInfo.value?.username) {
    return userInfo.value.username
  }
  if (userInfo.value?.phone) {
    return userInfo.value.phone
  }
  return '用户'
})

const handleLogout = () => {
  localStorage.removeItem('user_token')
  localStorage.removeItem('userInfo')
  sessionStorage.removeItem('user_token')
  sessionStorage.removeItem('userInfo')
  router.push('/login')
}

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/user/search', query: { keyword: searchQuery.value } })
  }
}

const loadUserInfo = () => {
  const stored = localStorage.getItem('userInfo')
  if (stored) {
    try {
      userInfo.value = JSON.parse(stored)
    } catch (e) {
      console.error('Failed to parse userInfo:', e)
    }
  }
}

const loadCartCount = async () => {
  try {
    const data = await getCart()
    cartCount.value = data.length
  } catch (e) {
    console.error('Failed to load cart count:', e)
  }
}

const isActive = (key: string) => {
  return routePath.value === key
}

onMounted(() => {
  loadUserInfo()
  loadCartCount()
})

const routePath = ref(route.path)
watch(() => route.path, (newPath) => {
  routePath.value = newPath
}, { deep: false })

onUnmounted(() => {
  
})

    return { __jsx: () => (
<div className={"vs-u0ukcp flex h-screen bg-gray-100"}><aside className={cn("", [
        'bg-white border-r border-gray-200 shadow-md transition-all duration-300 overflow-hidden flex flex-col',
        isCollapse.value ? 'w-16' : 'w-52'
      ])}><div className={"h-[60px] flex items-center justify-center gap-2 text-green-500 text-lg font-bold border-b border-gray-200 bg-white shadow-sm shrink-0"}><i className={"fa fa-paw text-2xl"} />
<span className={"whitespace-nowrap"}>宠物家园</span></div>
<nav className={"flex-1 overflow-y-auto py-2"}><ul className={"space-y-1 px-2"}>{(menuItems)?.map((item) => (<li key={item.key}><ElCompat __tag="RouterLink"><DynamicComponent is={item.icon} size={20} className={cn("", ['shrink-0', isCollapse.value && 'mx-auto'])} />
<span className={"whitespace-nowrap"}>{item.label}</span></ElCompat></li>))}</ul></nav></aside>
<div className={"flex-1 flex flex-col min-w-0"}><header className={"h-[60px] bg-green-500 text-white flex items-center justify-between px-6 shadow-lg shrink-0"}><div className={"flex items-center gap-4 flex-1"}><Button className={"text-white hover:bg-white/20"} variant={"ghost"} size={"icon"} onClick={(e) => { isCollapse.value = !isCollapse.value }}><DynamicComponent is={isCollapse.value ? ChevronsRight : ChevronsLeft} size={20} /></Button>
<div className={"flex-1 max-w-md"}><div className={"relative"}><Input className={"w-full bg-white/20 border-none text-white placeholder:text-white/70 rounded-full pr-10"} type={"text"} placeholder={"搜索服务、商品、商家"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors"} onClick={handleSearch}><Search size={18} /></button></div></div></div>
<div className={"flex items-center gap-4"}><div className={"relative"}><Button className={"text-white hover:bg-white/20"} variant={"ghost"} size={"icon"} onClick={(e) => { router.push('/user/cart') }}><ShoppingCart size={20} />
<span className={"absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-xs flex items-center justify-center px-1"}>{cartCount.value > 99 ? '99+' : cartCount.value}</span></Button></div>
<div className={"relative"}><Button className={"text-white hover:bg-white/20"} variant={"ghost"} size={"icon"} onClick={(e) => { router.push('/user/notifications') }}><Bell size={20} />
<span className={"absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-xs flex items-center justify-center px-1"}> 3 </span></Button></div>
<DropdownMenu ><DropdownMenuTrigger as-child={true}><button className={"flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/20"}><Avatar className={"w-8 h-8 bg-white/20"}><UserCircle className={"text-white/80"} size={32} /></Avatar>
<span className={"hidden sm:inline"}>{username.value}</span>
<i className={"fa fa-caret-down text-white ml-1"} /></button></DropdownMenuTrigger>
<DropdownMenuContent className={"w-48"} align={"end"}><DropdownMenuItem className={"cursor-pointer"} onSelect={handleLogout}><LogOut className={"mr-2"} size={16} />
 退出登录 </DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></header>
<main className={"flex-1 overflow-y-auto p-5 bg-gray-100"}><router-view  /></main></div></div>
    ) }
  })
  return __vm.__jsx()
}
