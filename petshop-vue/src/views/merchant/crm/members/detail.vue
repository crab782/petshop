<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from '@/components/ui/tabs'
import {
  User,
  Phone,
  Mail,
  Calendar,
  TrendingUp,
  ShoppingBag,
  Star,
  ArrowLeft,
  Wallet,
  Clock,
  FileText
} from 'lucide-vue-next'
import {
  getMemberDetail,
  getMemberPoints,
  type Member,
  type MemberPointLog,
  type MemberLevel
} from '@/api/crm'
import { getMemberLevels } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const memberId = computed(() => Number(route.params.id))

const member = ref<Member | null>(null)
const levels = ref<MemberLevel[]>([])
const pointLogs = ref<MemberPointLog[]>([])
const loading = ref(false)
const pointsLoading = ref(false)

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-700' },
  inactive: { text: '不活跃', class: 'bg-orange-100 text-orange-700' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-700' }
}

const typeMap: Record<string, { text: string; class: string }> = {
  earn: { text: '获得积分', class: 'bg-green-100 text-green-700' },
  spend: { text: '消耗积分', class: 'bg-red-100 text-red-700' },
  adjust: { text: '调整积分', class: 'bg-blue-100 text-blue-700' },
  expire: { text: '积分过期', class: 'bg-gray-100 text-gray-700' }
}

const stats = computed(() => {
  if (!member.value) return null
  return {
    totalPoints: member.value.totalPoints || 0,
    availablePoints: member.value.points || 0,
    consumedPoints: (member.value.totalPoints || 0) - (member.value.points || 0),
    consumedAmount: member.value.consumedAmount || 0,
    orderCount: member.value.orderCount || 0
  }
})

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
  } catch (error) {
    console.error('获取会员详情失败:', error)
    toast.error('获取会员详情失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchLevels = async () => {
  try {
    const res = await getMemberLevels()
    levels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchPointLogs = async () => {
  pointsLoading.value = true
  try {
    const res = await getMemberPoints(memberId.value)
    pointLogs.value = res || []
  } catch (error) {
    console.error('获取积分流水失败:', error)
    toast.error('获取积分流水失败，请稍后重试')
    pointLogs.value = []
  } finally {
    pointsLoading.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const formatDateTime = (date?: string) => {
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

const handleEditMember = () => {
  router.push(`/merchant/crm/members/edit/${memberId.value}`)
}

const handleViewPoints = () => {
  router.push(`/merchant/crm/points?memberId=${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
  fetchLevels()
  fetchPointLogs()
})
</script>

<template>
  <div class="member-detail p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="outline" size="sm" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-1" />
        返回
      </Button>
      <h1 class="text-xl font-semibold text-gray-900">会员详情</h1>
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
              <div class="text-2xl font-bold text-gray-900">{{ stats?.totalPoints || 0 }}</div>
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
              <div class="text-2xl font-bold text-green-600">{{ stats?.availablePoints || 0 }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center">
              <TrendingUp class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">已消耗积分</div>
              <div class="text-2xl font-bold text-red-600">{{ stats?.consumedPoints || 0 }}</div>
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
              <div class="text-2xl font-bold text-blue-600">{{ stats?.consumedAmount?.toFixed(2) }}元</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card class="rounded-xl mb-6">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle>基本信息</CardTitle>
          <div class="flex gap-2">
            <Button variant="default" size="sm" @click="handleEditMember">编辑</Button>
            <Button variant="outline" size="sm" @click="handleViewPoints">积分管理</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="flex items-center gap-6 mb-6 pb-6 border-b">
            <Avatar class="h-20 w-20">
              <img v-if="member.avatar" :src="member.avatar" :alt="member.username" />
              <User v-else class="h-10 w-10 text-gray-500" />
            </Avatar>
            <div class="flex items-center gap-3">
              <h3 class="text-2xl font-semibold text-gray-900">{{ member.username }}</h3>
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
            <div class="flex items-center gap-3 text-sm col-span-2">
              <FileText class="h-4 w-4 text-gray-400" />
              <span class="text-gray-500 w-24">订单数量：</span>
              <span>{{ member.orderCount }} 单</span>
            </div>
            <div class="flex items-start gap-3 text-sm col-span-2">
              <span class="text-gray-500 w-24">备注：</span>
              <span>{{ member.remark || '-' }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-xl">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle>积分流水</CardTitle>
          <Button variant="default" size="sm" @click="handleViewPoints">查看全部</Button>
        </CardHeader>
        <CardContent>
          <div v-if="pointsLoading" class="flex justify-center py-8">
            <Clock class="h-8 w-8 animate-spin text-blue-500" />
          </div>
          <Table v-else>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[90px]">流水 ID</TableHead>
                <TableHead class="w-[120px]">类型</TableHead>
                <TableHead class="w-[100px] text-right">积分</TableHead>
                <TableHead class="w-[100px] text-right">余额</TableHead>
                <TableHead class="min-w-[150px]">来源</TableHead>
                <TableHead class="min-w-[150px]">描述</TableHead>
                <TableHead class="w-[160px]">时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in pointLogs" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>
                  <Badge :class="typeMap[row.type]?.class">
                    {{ typeMap[row.type]?.text }}
                  </Badge>
                </TableCell>
                <TableCell class="text-right">
                  <span
                    class="font-bold"
                    :class="row.type === 'earn' ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ row.type === 'earn' ? '+' : '-' }}{{ row.points }}
                  </span>
                </TableCell>
                <TableCell class="text-right">{{ row.balance }}</TableCell>
                <TableCell class="truncate max-w-[150px]" :title="row.source">{{ row.source }}</TableCell>
                <TableCell class="truncate max-w-[150px]" :title="row.description">{{ row.description }}</TableCell>
                <TableCell>{{ formatDateTime(row.createTime) }}</TableCell>
              </TableRow>
              <TableRow v-if="pointLogs.length === 0">
                <TableCell colspan="7" class="text-center py-8 text-gray-500">
                  暂无积分流水
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </template>
  </div>
</template>
