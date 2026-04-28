<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, type Component } from 'vue'
import { useRouter, useRoute } from 'vue-router'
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
} from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import DropdownMenu from '@/components/ui/dropdown-menu/DropdownMenu.vue'
import DropdownMenuTrigger from '@/components/ui/dropdown-menu/DropdownMenuTrigger.vue'
import DropdownMenuContent from '@/components/ui/dropdown-menu/DropdownMenuContent.vue'
import DropdownMenuItem from '@/components/ui/dropdown-menu/DropdownMenuItem.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import { getCart } from '@/api/user'

interface MenuItem {
  key: string
  icon: Component
  label: string
}

const router = useRouter()
const route = useRoute()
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
</script>

<template>
  <div class="flex h-screen bg-gray-100">
    <aside
      :class="[
        'bg-white border-r border-gray-200 shadow-md transition-all duration-300 overflow-hidden flex flex-col',
        isCollapse ? 'w-16' : 'w-52'
      ]"
    >
      <div class="h-[60px] flex items-center justify-center gap-2 text-green-500 text-lg font-bold border-b border-gray-200 bg-white shadow-sm shrink-0">
        <i class="fa fa-paw text-2xl"></i>
        <span v-if="!isCollapse" class="whitespace-nowrap">宠物家园</span>
      </div>
      
      <nav class="flex-1 overflow-y-auto py-2">
        <ul class="space-y-1 px-2">
          <li v-for="item in menuItems" :key="item.key">
            <RouterLink
              :to="item.key"
              :class="[
                'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200',
                isActive(item.key)
                  ? 'bg-green-500 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              ]"
            >
              <component :is="item.icon" :size="20" :class="['shrink-0', isCollapse && 'mx-auto']" />
              <span v-if="!isCollapse" class="whitespace-nowrap">{{ item.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header class="h-[60px] bg-green-500 text-white flex items-center justify-between px-6 shadow-lg shrink-0">
        <div class="flex items-center gap-4 flex-1">
          <Button
            variant="ghost"
            size="icon"
            class="text-white hover:bg-white/20"
            @click="isCollapse = !isCollapse"
          >
            <component :is="isCollapse ? ChevronsRight : ChevronsLeft" :size="20" />
          </Button>
          <div class="flex-1 max-w-md">
            <div class="relative">
              <Input
                v-model="searchQuery"
                type="text"
                placeholder="搜索服务、商品、商家"
                class="w-full bg-white/20 border-none text-white placeholder:text-white/70 rounded-full pr-10"
                @keyup.enter="handleSearch"
              />
              <button
                @click="handleSearch"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
              >
                <Search :size="18" />
              </button>
            </div>
          </div>
        </div>
        
        <div class="flex items-center gap-4">
          <div class="relative">
            <Button
              variant="ghost"
              size="icon"
              class="text-white hover:bg-white/20"
              @click="router.push('/user/cart')"
            >
              <ShoppingCart :size="20" />
              <span
                v-if="cartCount > 0"
                class="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-xs flex items-center justify-center px-1"
              >
                {{ cartCount > 99 ? '99+' : cartCount }}
              </span>
            </Button>
          </div>
          
          <div class="relative">
            <Button
              variant="ghost"
              size="icon"
              class="text-white hover:bg-white/20"
              @click="router.push('/user/notifications')"
            >
              <Bell :size="20" />
              <span class="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-xs flex items-center justify-center px-1">
                3
              </span>
            </Button>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <button class="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/20">
                <Avatar class="w-8 h-8 bg-white/20">
                  <UserCircle :size="32" class="text-white/80" />
                </Avatar>
                <span class="hidden sm:inline">{{ username }}</span>
                <i class="fa fa-caret-down text-white ml-1"></i>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-48">
              <DropdownMenuItem class="cursor-pointer" @select="handleLogout">
                <LogOut :size="16" class="mr-2" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main class="flex-1 overflow-y-auto p-5 bg-gray-100">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  aside {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
  }
}
</style>
