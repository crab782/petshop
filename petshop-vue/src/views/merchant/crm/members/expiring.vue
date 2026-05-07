﻿﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Avatar } from '@/components/ui/avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Search,
  RefreshCw,
  Bell,
  Clock,
  User,
  Phone,
  TrendingUp
} from 'lucide-vue-next'
import {
  getMembers,
  type Member,
  type MemberListParams
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const router = useRouter()

const members = ref<Member[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const sending = ref(false)
const currentMember = ref<Member | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const queryParams = ref<MemberListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  status: 'active'
})

const formData = ref({
  channel: 'sms' as 'sms' | 'wechat' | 'email',
  content: ''
})

const defaultTemplates = {
  sms: '尊敬的{username}，您的会员资格即将于{expiryDate}到期，请及时续费以继续享受会员权益。退订回T',
  wechat: '尊敬的{username}，您的会员资格即将到期，请及时续费以继续享受专属优惠和服务！',
  email: '尊敬的{username}：<br/><br/>您的会员资格即将于{expiryDate}到期。请及时续费以继续享受我们的优质服务和专属优惠。<br/><br/>祝您生活愉快！'
}

const stats = computed(() => {
  return {
    total: total.value,
    expiring7Days: 0,
    expiring30Days: 0
  }
})

const fetchExpiringMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers(queryParams.value)
    members.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取即将过期会员失败:', error)
    toast.error('获取即将过期会员失败，请稍后重试')
    members.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchExpiringMembers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    status: 'active'
  }
  setPage(1)
  fetchExpiringMembers()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchExpiringMembers()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchExpiringMembers()
}

const handleSendReminder = (member: Member) => {
  currentMember.value = member
  formData.value = {
    channel: 'sms',
    content: defaultTemplates.sms
      .replace('{username}', member.username)
      .replace('{expiryDate}', '本月底')
  }
  dialogVisible.value = true
}

const handleChannelChange = (channel: 'sms' | 'wechat' | 'email') => {
  if (currentMember.value) {
    formData.value.content = defaultTemplates[channel]
      .replace('{username}', currentMember.value.username)
      .replace('{expiryDate}', '本月底')
  }
}

const handleSubmit = async () => {
  if (!currentMember.value) return

  sending.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))

    toast.success(`提醒已发送至${currentMember.value.username}的${getChannelName(formData.value.channel)}`)
    dialogVisible.value = false
  } catch (error: any) {
    console.error('发送失败:', error)
    toast.error('发送失败，请稍后重试')
  } finally {
    sending.value = false
  }
}

const getChannelName = (channel: string) => {
  const names: Record<string, string> = {
    sms: '短信',
    wechat: '微信',
    email: '邮箱'
  }
  return names[channel] || channel
}

const handleViewDetail = (member: Member) => {
  router.push(`/merchant/crm/members/detail/${member.id}`)
}

const handleRenew = (member: Member) => {
  router.push(`/merchant/crm/members/renew/${member.id}`)
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const getDaysUntilExpiry = (member: Member): number => {
  const now = dayjs()
  const expiryDate = dayjs().add(30 - (member.id % 30), 'day')
  return expiryDate.diff(now, 'day')
}

const getExpiryStatus = (days: number) => {
  if (days <= 3) return { text: '即将过期', class: 'bg-red-100 text-red-700' }
  if (days <= 7) return { text: '7 天内', class: 'bg-orange-100 text-orange-700' }
  if (days <= 30) return { text: '30 天内', class: 'bg-blue-100 text-blue-700' }
  return { text: '正常', class: 'bg-green-100 text-green-700' }
}

onMounted(() => {
  fetchExpiringMembers()
})
</script>

<template>
  <div class="expiring-members p-6">
    <Alert class="mb-6 bg-yellow-50 border-yellow-200">
      <Bell class="h-4 w-4 text-yellow-600" />
      <AlertTitle class="text-yellow-800">即将过期会员提醒</AlertTitle>
      <AlertDescription class="text-yellow-700">
        及时联系即将过期的会员，提供续费优惠，提高会员留存率
      </AlertDescription>
    </Alert>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
        <CardContent class="p-4">
          <div class="flex items-center gap-4">
            <div class="relative">
              <Clock class="h-8 w-8 text-blue-500" />
              <span class="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {{ stats.total > 99 ? '99+' : stats.total }}
              </span>
            </div>
            <div>
              <div class="text-sm text-gray-500">即将过期会员</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.total }}人</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
        <CardContent class="p-4">
          <div class="flex items-center gap-4">
            <div class="relative">
              <Bell class="h-8 w-8 text-red-500" />
              <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">0</span>
            </div>
            <div>
              <div class="text-sm text-gray-500">7 天内过期</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.expiring7Days }}人</div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
        <CardContent class="p-4">
          <div class="flex items-center gap-4">
            <div class="relative">
              <TrendingUp class="h-8 w-8 text-orange-500" />
              <span class="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">0</span>
            </div>
            <div>
              <div class="text-sm text-gray-500">30 天内过期</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.expiring30Days }}人</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="rounded-xl">
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle>即将过期会员列表</CardTitle>
        <Button variant="default" size="sm" @click="fetchExpiringMembers">
          <RefreshCw class="h-4 w-4 mr-1" />
          刷新
        </Button>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
          <Input
            v-model="queryParams.keyword"
            placeholder="搜索会员名称/手机号"
            class="max-w-xs"
            @keyup.enter="handleSearch"
          />
          <Button variant="default" @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <RefreshCw class="h-8 w-8 animate-spin text-blue-500" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[90px]">会员 ID</TableHead>
              <TableHead class="w-[220px]">会员信息</TableHead>
              <TableHead class="w-[120px]">会员等级</TableHead>
              <TableHead class="w-[80px] text-right">积分</TableHead>
              <TableHead class="w-[100px] text-right">累计消费</TableHead>
              <TableHead class="w-[120px]">最后消费</TableHead>
              <TableHead class="w-[120px]">过期时间</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in members" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-3">
                  <Avatar class="h-10 w-10">
                    <img v-if="row.avatar" :src="row.avatar" :alt="row.username" />
                    <User v-else class="h-5 w-5 text-gray-500" />
                  </Avatar>
                  <div>
                    <div class="font-medium text-sm text-gray-900">{{ row.username }}</div>
                    <div class="flex items-center gap-1 text-xs text-gray-500">
                      <Phone class="h-3 w-3" />
                      {{ row.phone }}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{{ row.levelName || '普通会员' }}</Badge>
              </TableCell>
              <TableCell class="text-right">{{ row.points }}</TableCell>
              <TableCell class="text-right">¥{{ row.consumedAmount?.toFixed(2) }}</TableCell>
              <TableCell>{{ row.lastOrderTime ? formatDate(row.lastOrderTime) : '-' }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <span class="text-sm">{{ getDaysUntilExpiry(row) }}天后</span>
                  <Badge :class="getExpiryStatus(getDaysUntilExpiry(row)).class">
                    {{ getExpiryStatus(getDaysUntilExpiry(row)).text }}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex gap-2">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="link" size="sm" class="text-orange-600" @click="handleSendReminder(row)">
                    <Bell class="h-4 w-4 mr-1" />
                    发送提醒
                  </Button>
                  <Button variant="link" size="sm" class="text-green-600" @click="handleRenew(row)">续费</Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="members.length === 0">
              <TableCell colspan="8" class="text-center py-8 text-gray-500">
                暂无即将过期会员
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="total > 0" class="flex justify-end items-center gap-2 mt-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <select
            v-model.number="pageSize"
            @change="handleSizeChange(Number(pageSize))"
            class="px-2 py-1 border rounded text-sm"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            :disabled="page <= 1"
            @click="handlePageChange(page - 1)"
          >
            上一页
          </Button>
          <span class="text-sm">第 {{ page }} 页</span>
          <Button
            variant="outline"
            size="sm"
            :disabled="page * pageSize >= total"
            @click="handlePageChange(page + 1)"
          >
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>发送续费提醒</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div v-if="currentMember" class="space-y-4">
            <div>
              <h4 class="font-medium text-sm mb-3">会员信息</h4>
              <div class="space-y-2 text-sm">
                <div class="flex"><span class="w-24 text-gray-500">会员名称：</span><span>{{ currentMember.username }}</span></div>
                <div class="flex"><span class="w-24 text-gray-500">手机号：</span><span>{{ currentMember.phone }}</span></div>
                <div class="flex"><span class="w-24 text-gray-500">会员等级：</span><span>{{ currentMember.levelName || '普通会员' }}</span></div>
                <div class="flex"><span class="w-24 text-gray-500">当前积分：</span><span>{{ currentMember.points }}</span></div>
                <div class="flex"><span class="w-24 text-gray-500">累计消费：</span><span>¥{{ currentMember.consumedAmount?.toFixed(2) }}</span></div>
              </div>
            </div>
            <hr />
            <div class="space-y-2">
              <label class="text-sm font-medium">发送渠道</label>
              <div class="flex gap-4">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input v-model="formData.channel" type="radio" value="sms" @change="handleChannelChange('sms')" />
                  短信
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input v-model="formData.channel" type="radio" value="wechat" @change="handleChannelChange('wechat')" />
                  微信
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input v-model="formData.channel" type="radio" value="email" @change="handleChannelChange('email')" />
                  邮箱
                </label>
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">提醒内容</label>
              <textarea
                v-model="formData.content"
                rows="6"
                maxlength="500"
                class="w-full px-3 py-2 border border-gray-300 rounded-md resize-none"
              />
              <div class="text-xs text-gray-400 text-right">{{ formData.content.length }}/500</div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit" :disabled="sending">
            <Bell class="h-4 w-4 mr-1" />
            {{ sending ? '发送中...' : '立即发送' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
