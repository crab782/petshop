﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import {
  Users,
  UserCheck,
  TrendingUp,
  Megaphone,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Phone,
  Mail,
  Calendar,
  User
} from 'lucide-vue-next'
import {
  getMembers,
  getFollowups,
  type Member,
  type Followup
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const router = useRouter()

const memberList = ref<Member[]>([])
const followupList = ref<Followup[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const currentMember = ref<Member | null>(null)

const searchForm = ref({
  keyword: '',
  levelId: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const quickFollowupForm = ref({
  type: 'phone' as 'phone' | 'visit' | 'wechat' | 'email',
  content: '',
  customerId: 0,
  customerName: ''
})

const stats = ref({
  totalMembers: 0,
  activeMembers: 0,
  newMembersThisMonth: 0,
  totalRevenue: 0
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-700' },
  inactive: { text: '不活跃', class: 'bg-orange-100 text-orange-700' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-700' }
}

const fetchMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      status: searchForm.value.status || undefined
    })
    memberList.value = res.data || []
    setTotal(res.total || 0)

    stats.value = {
      totalMembers: res.total || 0,
      activeMembers: (res.data || []).filter(m => m.status === 'active').length,
      newMembersThisMonth: 0,
      totalRevenue: (res.data || []).reduce((sum, m) => sum + (m.consumedAmount || 0), 0)
    }
  } catch (error) {
    console.error('获取会员列表失败:', error)
    toast.error('获取会员列表失败，请稍后重试')
    memberList.value = []
  } finally {
    loading.value = false
  }
}

const fetchRecentFollowups = async () => {
  try {
    const res = await getFollowups({ page: 1, pageSize: 5 })
    followupList.value = res.data || []
  } catch (error) {
    console.error('获取回访记录失败:', error)
  }
}

const handleSearch = () => {
  setPage(1)
  fetchMembers()
}

const handleReset = () => {
  searchForm.value = { keyword: '', levelId: '', status: '' }
  resetPagination()
  fetchMembers()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchMembers()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
  fetchMembers()
}

const handleViewDetail = (row: Member) => {
  router.push(`/merchant/crm/members/detail/${row.id}`)
}

const handleQuickFollowup = (row: Member) => {
  currentMember.value = row
  quickFollowupForm.value = {
    type: 'phone',
    content: '',
    customerId: row.id,
    customerName: row.username
  }
  dialogOpen.value = true
}

const handleSubmitFollowup = async () => {
  if (!quickFollowupForm.value.content) {
    toast.warning('请填写回访内容')
    return
  }

  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('回访记录已添加')
    dialogOpen.value = false
    fetchRecentFollowups()
  } catch (error: any) {
    console.error('添加回访记录失败:', error)
    toast.error('添加回访记录失败')
  }
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

onMounted(() => {
  fetchMembers()
  fetchRecentFollowups()
})
</script>

<template>
  <div class="crm-dashboard p-6">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card class="rounded-xl">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center">
            <Users class="h-7 w-7 text-white" />
          </div>
          <div>
            <div class="text-sm text-gray-500">会员总数</div>
            <div class="text-2xl font-bold">{{ stats.totalMembers }}</div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center">
            <UserCheck class="h-7 w-7 text-white" />
          </div>
          <div>
            <div class="text-sm text-gray-500">活跃会员</div>
            <div class="text-2xl font-bold text-green-600">{{ stats.activeMembers }}</div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-orange-500 flex items-center justify-center">
            <TrendingUp class="h-7 w-7 text-white" />
          </div>
          <div>
            <div class="text-sm text-gray-500">本月新增</div>
            <div class="text-2xl font-bold text-orange-600">{{ stats.newMembersThisMonth }}</div>
          </div>
        </CardContent>
      </Card>
      <Card class="rounded-xl">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-purple-500 flex items-center justify-center">
            <Megaphone class="h-7 w-7 text-white" />
          </div>
          <div>
            <div class="text-sm text-gray-500">累计消费</div>
            <div class="text-2xl font-bold text-purple-600">¥{{ stats.totalRevenue.toFixed(2) }}</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="rounded-xl mb-6">
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle>会员列表</CardTitle>
        <Button variant="default" @click="router.push('/merchant/crm/members')">
          <Plus class="h-4 w-4 mr-1" />
          添加会员
        </Button>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
          <Input
            v-model="searchForm.keyword"
            placeholder="搜索会员名称/手机号"
            class="max-w-xs"
            @keyup.enter="handleSearch"
          />
          <select
            v-model="searchForm.status"
            class="px-3 py-2 border rounded-md text-sm"
          >
            <option value="">全部状态</option>
            <option value="active">活跃</option>
            <option value="inactive">不活跃</option>
            <option value="frozen">冻结</option>
          </select>
          <Button variant="default" @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[220px]">会员信息</TableHead>
              <TableHead class="w-[100px]">等级</TableHead>
              <TableHead class="w-[80px] text-right">积分</TableHead>
              <TableHead class="w-[120px] text-right">累计消费</TableHead>
              <TableHead class="w-[120px]">最后消费</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[180px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in memberList" :key="row.id">
              <TableCell>
                <div class="flex items-center gap-3">
                  <Avatar class="h-10 w-10">
                    <img v-if="row.avatar" :src="row.avatar" :alt="row.username" />
                    <User v-else class="h-5 w-5 text-gray-500" />
                  </Avatar>
                  <div>
                    <div class="font-medium text-sm">{{ row.username }}</div>
                    <div class="text-xs text-gray-500">{{ row.phone }}</div>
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
                <Badge :class="statusMap[row.status]?.class">{{ statusMap[row.status]?.text }}</Badge>
              </TableCell>
              <TableCell>
                <div class="flex gap-2">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">
                    <Eye class="h-4 w-4 mr-1" />
                    详情
                  </Button>
                  <Button variant="link" size="sm" class="text-blue-600" @click="handleQuickFollowup(row)">
                    <Phone class="h-4 w-4 mr-1" />
                    回访
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="memberList.length === 0">
              <TableCell colspan="7" class="text-center py-8 text-gray-500">暂无会员数据</TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="total > 0" class="flex justify-end items-center gap-2 mt-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条</span>
          <select v-model.number="pageSize" @change="handleSizeChange(Number(pageSize))" class="px-2 py-1 border rounded text-sm">
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
          <Button variant="outline" size="sm" :disabled="page <= 1" @click="handlePageChange(page - 1)">上一页</Button>
          <span class="text-sm">第 {{ page }} 页</span>
          <Button variant="outline" size="sm" :disabled="page * pageSize >= total" @click="handlePageChange(page + 1)">下一页</Button>
        </div>
      </CardContent>
    </Card>

    <Card class="rounded-xl">
      <CardHeader>
        <CardTitle>最近回访记录</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[150px]">客户</TableHead>
              <TableHead class="w-[120px]">回访方式</TableHead>
              <TableHead class="min-w-[200px]">内容</TableHead>
              <TableHead class="w-[160px]">时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in followupList" :key="row.id">
              <TableCell>{{ row.customerName }}</TableCell>
              <TableCell>
                <Badge variant="outline">
                  {{ row.type === 'phone' ? '电话' : row.type === 'visit' ? '上门' : row.type === 'wechat' ? '微信' : '邮件' }}
                </Badge>
              </TableCell>
              <TableCell class="truncate max-w-[200px]" :title="row.content">{{ row.content }}</TableCell>
              <TableCell>{{ dayjs(row.followUpTime).format('YYYY-MM-DD HH:mm') }}</TableCell>
            </TableRow>
            <TableRow v-if="followupList.length === 0">
              <TableCell colspan="4" class="text-center py-8 text-gray-500">暂无回访记录</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>快速回访 - {{ currentMember?.username }}</DialogTitle>
        </DialogHeader>
        <div class="py-4 space-y-4">
          <div>
            <label class="text-sm font-medium mb-1 block">回访方式</label>
            <select v-model="quickFollowupForm.type" class="w-full px-3 py-2 border rounded-md">
              <option value="phone">电话回访</option>
              <option value="wechat">微信回访</option>
              <option value="visit">上门拜访</option>
              <option value="email">邮件回访</option>
            </select>
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">回访内容</label>
            <textarea
              v-model="quickFollowupForm.content"
              rows="4"
              class="w-full px-3 py-2 border rounded-md resize-none"
              placeholder="请输入回访内容"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">取消</Button>
          <Button @click="handleSubmitFollowup">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
