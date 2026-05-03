<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Users, Building2, ShoppingCart, TrendingUp, Store, Megaphone, Settings } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const router = useRouter()
const currentDate = ref('')
const loading = ref(false)

const stats = ref([
  { title: '总用户数', value: '0', subtitle: '位注册用户', icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
  { title: '总商家数', value: '0', subtitle: '家合作商家', icon: Building2, color: 'text-purple-500', bg: 'bg-purple-50' },
  { title: '本月营收', value: '0', subtitle: '本月收入', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' },
  { title: '今日订单', value: '0', subtitle: '笔订单', icon: ShoppingCart, color: 'text-orange-500', bg: 'bg-orange-50' }
])

const recentUsers = ref<any[]>([])
const pendingMerchants = ref<any[]>([])
const announcements = ref<any[]>([])

const quickActions = [
  { title: '用户管理', icon: Users, color: 'text-blue-500', bg: 'bg-blue-50', path: '/admin/users', description: '管理注册用户' },
  { title: '商家审核', icon: Store, color: 'text-purple-500', bg: 'bg-purple-50', path: '/admin/merchants/audit', description: '审核商家入驻' },
  { title: '发布公告', icon: Megaphone, color: 'text-orange-500', bg: 'bg-orange-50', path: '/admin/announcements/edit', description: '发布系统公告' },
  { title: '系统设置', icon: Settings, color: 'text-gray-500', bg: 'bg-gray-50', path: '/admin/system', description: '系统参数配置' }
]

const fetchDashboardStats = async () => {
  try {
    const response = await fetch('/api/admin/dashboard')
    if (!response.ok) throw new Error('获取仪表盘数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value[0].value = data.data.userCount.toString()
      stats.value[1].value = data.data.merchantCount.toString()
      stats.value[3].value = data.data.orderCount.toString()
    }
  } catch (error) {
    toast.error('获取仪表盘数据失败')
    console.error('Error fetching dashboard stats:', error)
  }
}

const fetchRecentUsers = async () => {
  try {
    const response = await fetch('/api/admin/dashboard/recent-users?page=0&pageSize=5')
    if (!response.ok) throw new Error('获取最近用户数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data && data.data.data) {
      recentUsers.value = data.data.data.map((user: any) => ({
        id: user.id,
        username: user.username,
        phone: user.phone ? user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-',
        email: user.email || '-',
        avatar: user.avatar || '',
        registerTime: user.createdAt ? new Date(user.createdAt).toLocaleString('zh-CN') : ''
      }))
    }
  } catch (error) {
    toast.error('获取最近用户数据失败')
    console.error('Error fetching recent users:', error)
  }
}

const fetchPendingMerchants = async () => {
  try {
    const response = await fetch('/api/admin/dashboard/pending-merchants?page=0&pageSize=3')
    if (!response.ok) throw new Error('获取待审核商家数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data && data.data.data) {
      pendingMerchants.value = data.data.data.map((merchant: any) => ({
        id: merchant.id,
        name: merchant.name,
        contact: merchant.contactPerson || '-',
        phone: merchant.phone ? merchant.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-',
        email: merchant.email || '-',
        address: merchant.address || '-',
        registerTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
      }))
    }
  } catch (error) {
    toast.error('获取待审核商家数据失败')
    console.error('Error fetching pending merchants:', error)
  }
}

const fetchAnnouncements = async () => {
  try {
    const response = await fetch('/api/admin/dashboard/announcements?page=0&pageSize=3')
    if (!response.ok) throw new Error('获取公告数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data && data.data.data) {
      announcements.value = data.data.data.map((announcement: any) => ({
        id: announcement.id,
        title: announcement.title,
        content: announcement.content || '',
        publishTime: announcement.createdAt ? new Date(announcement.createdAt).toLocaleString('zh-CN') : '',
        publisher: '系统管理员'
      }))
    }
  } catch (error) {
    toast.error('获取公告数据失败')
    console.error('Error fetching announcements:', error)
  }
}

const handleQuickAction = (action: any) => {
  router.push(action.path)
}

const fetchAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchDashboardStats(),
      fetchRecentUsers(),
      fetchPendingMerchants(),
      fetchAnnouncements()
    ])
  } catch (error) {
    console.error('Error fetching data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  currentDate.value = new Date().toLocaleDateString('zh-CN')
  fetchAllData()
})
</script>

<template>
  <div class="admin-dashboard p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <span class="text-foreground">仪表盘</span>
    </nav>

    <Card>
      <CardContent class="pt-6">
        <h1 class="text-2xl font-bold">欢迎回来，管理员！</h1>
        <p class="text-sm text-muted-foreground mt-1">今天是 {{ currentDate }}，祝您工作顺利！</p>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card v-for="(stat, index) in stats" :key="index">
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div :class="`p-3 rounded-lg ${stat.bg}`">
              <component :is="stat.icon" :class="`h-6 w-6 ${stat.color}`" />
            </div>
            <div>
              <p class="text-sm text-muted-foreground">{{ stat.title }}</p>
              <p class="text-2xl font-bold">{{ stat.value }}</p>
              <p class="text-xs text-muted-foreground">{{ stat.subtitle }}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div class="xl:col-span-2 space-y-6">
        <Card>
          <CardHeader class="pb-3">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">最近注册用户</CardTitle>
              <Button variant="link" size="sm" @click="handleQuickAction({ path: '/admin/users' })">查看全部</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="loading" class="flex justify-center py-8">
              <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="border-b bg-muted/50">
                    <th class="p-3 text-left w-20">用户ID</th>
                    <th class="p-3 text-left">用户名</th>
                    <th class="p-3 text-left">手机号</th>
                    <th class="p-3 text-left">邮箱</th>
                    <th class="p-3 text-left">注册时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in recentUsers" :key="row.id" class="border-b hover:bg-muted/50">
                    <td class="p-3 text-sm">{{ row.id }}</td>
                    <td class="p-3 text-sm">{{ row.username }}</td>
                    <td class="p-3 text-sm">{{ row.phone }}</td>
                    <td class="p-3 text-sm">{{ row.email }}</td>
                    <td class="p-3 text-sm">{{ row.registerTime }}</td>
                  </tr>
                  <tr v-if="recentUsers.length === 0">
                    <td colspan="5" class="p-8 text-center text-muted-foreground">暂无最近注册用户</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-3">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">待审核商家</CardTitle>
              <Button variant="link" size="sm" @click="handleQuickAction({ path: '/admin/merchants/audit' })">查看全部</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="loading" class="flex justify-center py-8">
              <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="border-b bg-muted/50">
                    <th class="p-3 text-left w-20">商家ID</th>
                    <th class="p-3 text-left">商家名称</th>
                    <th class="p-3 text-left">联系人</th>
                    <th class="p-3 text-left">联系电话</th>
                    <th class="p-3 text-left">地址</th>
                    <th class="p-3 text-left">申请时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in pendingMerchants" :key="row.id" class="border-b hover:bg-muted/50">
                    <td class="p-3 text-sm">{{ row.id }}</td>
                    <td class="p-3 text-sm">{{ row.name }}</td>
                    <td class="p-3 text-sm">{{ row.contact }}</td>
                    <td class="p-3 text-sm">{{ row.phone }}</td>
                    <td class="p-3 text-sm truncate max-w-[150px]">{{ row.address }}</td>
                    <td class="p-3 text-sm">{{ row.registerTime }}</td>
                  </tr>
                  <tr v-if="pendingMerchants.length === 0">
                    <td colspan="6" class="p-8 text-center text-muted-foreground">暂无待审核商家</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-6">
        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-base">快捷操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-3">
              <div 
                v-for="(action, index) in quickActions" 
                :key="index"
                class="flex flex-col items-center p-4 border rounded-lg cursor-pointer hover:shadow-md hover:border-primary transition-all"
                @click="handleQuickAction(action)"
              >
                <div :class="`p-3 rounded-full mb-3 ${action.bg}`">
                  <component :is="action.icon" :class="`h-5 w-5 ${action.color}`" />
                </div>
                <h3 class="text-sm font-medium text-center">{{ action.title }}</h3>
                <p class="text-xs text-muted-foreground text-center mt-1">{{ action.description }}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-3">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">系统公告</CardTitle>
              <Button variant="link" size="sm" @click="handleQuickAction({ path: '/admin/announcements' })">查看全部</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="loading" class="flex justify-center py-8">
              <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
            <div v-else class="space-y-3">
              <div 
                v-for="(announcement, index) in announcements" 
                :key="index"
                class="p-3 border rounded-lg cursor-pointer hover:shadow-md hover:border-primary transition-all"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium truncate flex-1">{{ announcement.title }}</span>
                  <span class="text-xs text-muted-foreground whitespace-nowrap ml-2">{{ announcement.publishTime }}</span>
                </div>
                <p class="text-xs text-muted-foreground line-clamp-2">{{ announcement.content }}</p>
                <div class="mt-2 text-xs text-muted-foreground text-right">发布人：{{ announcement.publisher }}</div>
              </div>
              <div v-if="announcements.length === 0" class="py-8 text-center text-muted-foreground text-sm">暂无系统公告</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
