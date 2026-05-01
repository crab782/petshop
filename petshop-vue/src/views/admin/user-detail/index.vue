<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { getUserDetailById, updateUserStatus, type UserDetail } from '@/api/admin'
import { ArrowLeft, Check, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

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
</script>

<template>
  <div class="user-detail space-y-6 p-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/users" class="flex items-center hover:text-foreground transition-colors">
        用户管理
      </router-link>
      <span>/</span>
      <span class="text-foreground font-medium">
        用户详情
      </span>
    </nav>

    <Card>
      <CardContent class="pt-6 pb-6">
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" />
          返回
        </Button>
      </CardContent>
    </Card>

    <Card v-if="loading">
      <CardContent class="pt-6 pb-6 flex items-center justify-center min-h-[200px]">
        <div class="flex items-center gap-2">
          <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span class="text-sm text-muted-foreground">加载中...</span>
        </div>
      </CardContent>
    </Card>

    <Card v-else-if="userDetail">
      <CardHeader class="pb-4">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">用户详情</CardTitle>
          <div class="flex gap-2">
            <Button
              v-if="userDetail?.status === '正常'"
              variant="destructive"
              @click="handleDisableAccount"
            >
              <X class="h-4 w-4 mr-2" />
              禁用账户
            </Button>
            <Button
              v-else
              variant="default"
              class="bg-green-600 hover:bg-green-700"
              @click="handleEnableAccount"
            >
              <Check class="h-4 w-4 mr-2" />
              启用账户
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent class="space-y-6">
        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-base">基本信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-4">
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">用户ID</span>
                <span class="text-sm font-medium">{{ userDetail.id }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">用户名</span>
                <span class="text-sm font-medium">{{ userDetail.username }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">邮箱</span>
                <span class="text-sm">{{ userDetail.email || '-' }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">手机号</span>
                <span class="text-sm">{{ userDetail.phone || '-' }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">注册时间</span>
                <span class="text-sm">{{ userDetail.createTime }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-sm text-muted-foreground mb-1">账户状态</span>
                <Badge
                  v-if="userDetail.status === '正常'"
                  variant="default"
                  class="w-fit bg-green-100 text-green-800 hover:bg-green-100"
                >
                  <Check class="h-3 w-3 mr-1" />
                  正常
                </Badge>
                <Badge
                  v-else
                  variant="destructive"
                  class="w-fit"
                >
                  <X class="h-3 w-3 mr-1" />
                  禁用
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-3">
            <CardTitle class="text-base">用户行为记录</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs v-model="activeTab">
              <TabsList>
                <TabsTrigger value="orders">最近订单</TabsTrigger>
                <TabsTrigger value="appointments">最近预约</TabsTrigger>
                <TabsTrigger value="reviews">评价记录</TabsTrigger>
              </TabsList>
              
              <TabsContent value="orders" class="mt-4">
                <div class="rounded-md border">
                  <table class="w-full text-sm">
                    <thead>
                      <tr class="border-b bg-muted/50">
                        <th class="h-12 px-4 text-left align-middle font-medium">订单编号</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">服务/商品</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">金额</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">状态</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">下单时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="order in userDetail.recentOrders"
                        :key="order.orderNo"
                        class="border-b transition-colors hover:bg-muted/50"
                      >
                        <td class="p-4">{{ order.orderNo }}</td>
                        <td class="p-4">{{ order.serviceName }}</td>
                        <td class="p-4">¥{{ order.totalPrice }}</td>
                        <td class="p-4">
                          <Badge
                            v-if="order.status === '已完成'"
                            variant="default"
                            class="bg-green-100 text-green-800 hover:bg-green-100"
                          >
                            {{ order.status }}
                          </Badge>
                          <Badge
                            v-else-if="order.status === '已取消'"
                            variant="destructive"
                          >
                            {{ order.status }}
                          </Badge>
                          <Badge
                            v-else
                            variant="secondary"
                          >
                            {{ order.status }}
                          </Badge>
                        </td>
                        <td class="p-4">{{ order.createTime }}</td>
                      </tr>
                      <tr v-if="!userDetail.recentOrders?.length">
                        <td colspan="5" class="p-8 text-center text-muted-foreground">
                          暂无订单记录
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </TabsContent>
              
              <TabsContent value="appointments" class="mt-4">
                <div class="rounded-md border">
                  <table class="w-full text-sm">
                    <thead>
                      <tr class="border-b bg-muted/50">
                        <th class="h-12 px-4 text-left align-middle font-medium">服务名称</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">商家</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">预约时间</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="appointment in userDetail.recentAppointments"
                        :key="appointment.appointmentTime"
                        class="border-b transition-colors hover:bg-muted/50"
                      >
                        <td class="p-4">{{ appointment.serviceName }}</td>
                        <td class="p-4">{{ appointment.merchantName }}</td>
                        <td class="p-4">{{ appointment.appointmentTime }}</td>
                        <td class="p-4">
                          <Badge
                            v-if="appointment.status === '已完成'"
                            variant="default"
                            class="bg-green-100 text-green-800 hover:bg-green-100"
                          >
                            {{ appointment.status }}
                          </Badge>
                          <Badge
                            v-else-if="appointment.status === '已取消'"
                            variant="destructive"
                          >
                            {{ appointment.status }}
                          </Badge>
                          <Badge
                            v-else
                            variant="secondary"
                          >
                            {{ appointment.status }}
                          </Badge>
                        </td>
                      </tr>
                      <tr v-if="!userDetail.recentAppointments?.length">
                        <td colspan="4" class="p-8 text-center text-muted-foreground">
                          暂无预约记录
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </TabsContent>
              
              <TabsContent value="reviews" class="mt-4">
                <div class="rounded-md border">
                  <table class="w-full text-sm">
                    <thead>
                      <tr class="border-b bg-muted/50">
                        <th class="h-12 px-4 text-left align-middle font-medium">服务/商品</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">商家</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">评分</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">评价内容</th>
                        <th class="h-12 px-4 text-left align-middle font-medium">评价时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="review in userDetail.reviews"
                        :key="review.createdAt"
                        class="border-b transition-colors hover:bg-muted/50"
                      >
                        <td class="p-4">{{ review.serviceName }}</td>
                        <td class="p-4">{{ review.merchantName }}</td>
                        <td class="p-4">
                          <div class="flex items-center gap-1">
                            <span
                              v-for="star in 5"
                              :key="star"
                              class="text-lg"
                              :class="star <= review.rating ? 'text-yellow-500' : 'text-muted-foreground'"
                            >
                              ★
                            </span>
                          </div>
                        </td>
                        <td class="p-4 max-w-[200px] truncate">{{ review.comment }}</td>
                        <td class="p-4">{{ review.createdAt }}</td>
                      </tr>
                      <tr v-if="!userDetail.reviews?.length">
                        <td colspan="5" class="p-8 text-center text-muted-foreground">
                          暂无评价记录
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </CardContent>
    </Card>

    <Card v-else>
      <CardContent class="pt-6 pb-6 flex items-center justify-center min-h-[200px]">
        <span class="text-muted-foreground">用户不存在</span>
      </CardContent>
    </Card>
  </div>
</template>
