<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { ArrowLeft, Phone, Mail, Calendar, Star, Wallet, Clock, ShoppingBag, FileText, Pencil } from 'lucide-vue-next'
import { getMemberDetail, type Member } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const memberId = ref(Number(route.params.id) || 0)
const loading = ref(false)
const member = ref<Member | null>(null)

const stats = ref({
  totalPoints: 0,
  availablePoints: 0,
  consumedPoints: 0,
  consumedAmount: 0,
  orderCount: 0
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-700' },
  inactive: { text: '不活跃', class: 'bg-orange-100 text-orange-700' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-700' }
}

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
    stats.value = {
      totalPoints: res.totalPoints || 0,
      availablePoints: res.points || 0,
      consumedPoints: (res.totalPoints || 0) - (res.points || 0),
      consumedAmount: res.consumedAmount || 0,
      orderCount: res.orderCount || 0
    }
  } catch (error) {
    console.error('获取会员详情失败:', error)
    toast.error('获取会员详情失败')
  } finally {
    loading.value = false
  }
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const getLevelColor = (levelName?: string): string => {
  if (!levelName) return '#909399'
  const colors: Record<string, string> = {
    '普通会员': '#909399',
    '白银会员': '#C0C4CC',
    '黄金会员': '#E6A23C',
    '铂金会员': '#409EFF',
    '钻石会员': '#67C23A'
  }
  return colors[levelName] || '#909399'
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/merchant/crm/members/edit/${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
})
</script>

<template>
  <div class="customer-detail-page p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="outline" size="sm" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-1" />
        返回
      </Button>
      <h1 class="text-xl font-semibold">会员详情</h1>
    </div>

    <div v-if="loading" class="animate-pulse space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="h-24 bg-gray-200 rounded-lg" />
      </div>
    </div>

    <template v-if="member && !loading">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center">
              <Star class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">总积分</div>
              <div class="text-2xl font-bold">{{ stats.totalPoints }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <Wallet class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">可用积分</div>
              <div class="text-2xl font-bold text-green-600">{{ stats.availablePoints }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <ShoppingBag class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">消费金额</div>
              <div class="text-2xl font-bold text-blue-600">¥{{ stats.consumedAmount.toFixed(2) }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <FileText class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">订单数量</div>
              <div class="text-2xl font-bold text-purple-600">{{ stats.orderCount }}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs default-value="basic">
        <TabsList class="mb-4">
          <TabsTrigger value="basic">基本信息</TabsTrigger>
          <TabsTrigger value="orders">订单记录</TabsTrigger>
          <TabsTrigger value="followups">回访记录</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card class="rounded-xl">
            <CardHeader class="flex flex-row items-center justify-between pb-2">
              <CardTitle>基本信息</CardTitle>
              <Button variant="default" size="sm" @click="handleEdit">
                <Pencil class="h-4 w-4 mr-1" />
                编辑
              </Button>
            </CardHeader>
            <CardContent>
              <div class="flex items-center gap-6 mb-6 pb-6 border-b">
                <Avatar class="h-20 w-20">
                  <img v-if="member.avatar" :src="member.avatar" :alt="member.username" />
                  <Star v-else class="h-10 w-10 text-gray-500" />
                </Avatar>
                <div class="flex items-center gap-3">
                  <h3 class="text-2xl font-semibold">{{ member.username }}</h3>
                  <Badge :style="{ backgroundColor: getLevelColor(member.levelName) }" class="text-white">
                    {{ member.levelName || '普通会员' }}
                  </Badge>
                  <Badge :class="statusMap[member.status]?.class">
                    {{ statusMap[member.status]?.text }}
                  </Badge>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex items-center gap-3 text-sm">
                  <span class="text-gray-500 w-24">会员 ID：</span>
                  <span>{{ member.id }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <Phone class="h-4 w-4 text-gray-400" />
                  <span class="text-gray-500 w-24">手机号：</span>
                  <span>{{ member.phone }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <Mail class="h-4 w-4 text-gray-400" />
                  <span class="text-gray-500 w-24">邮箱：</span>
                  <span>{{ member.email || '-' }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <Calendar class="h-4 w-4 text-gray-400" />
                  <span class="text-gray-500 w-24">生日：</span>
                  <span>{{ member.birthday ? formatDate(member.birthday) : '-' }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <Clock class="h-4 w-4 text-gray-400" />
                  <span class="text-gray-500 w-24">注册时间：</span>
                  <span>{{ formatDateTime(member.createTime) }}</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <ShoppingBag class="h-4 w-4 text-gray-400" />
                  <span class="text-gray-500 w-24">最后消费：</span>
                  <span>{{ member.lastOrderTime ? formatDate(member.lastOrderTime) : '-' }}</span>
                </div>
                <div class="flex items-start gap-3 text-sm col-span-2">
                  <span class="text-gray-500 w-24">备注：</span>
                  <span>{{ member.remark || '-' }}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card class="rounded-xl">
            <CardContent class="p-6">
              <p class="text-gray-500 text-center py-8">订单记录功能开发中...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="followups">
          <Card class="rounded-xl">
            <CardContent class="p-6">
              <p class="text-gray-500 text-center py-8">回访记录功能开发中...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </template>
  </div>
</template>
