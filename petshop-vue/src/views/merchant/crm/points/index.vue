﻿﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
import {
  Wallet,
  TrendingUp,
  Plus,
  Minus,
  RefreshCw,
  ArrowLeft,
  Calendar,
  FileText
} from 'lucide-vue-next'
import {
  getMemberDetail,
  getMemberPoints,
  adjustMemberPoints,
  type Member,
  type MemberPointLog
} from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const memberId = computed(() => Number(route.query.memberId || 0))

const member = ref<Member | null>(null)
const pointLogs = ref<MemberPointLog[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)

const formRef = ref()
const formData = ref({
  points: 0,
  type: 'earn' as 'earn' | 'spend' | 'adjust',
  source: 'manual',
  description: ''
})

const sourceOptions = [
  { value: 'manual', label: '手动调整' },
  { value: 'order', label: '订单奖励' },
  { value: 'activity', label: '活动赠送' },
  { value: 'compensation', label: '赔偿补偿' },
  { value: 'other', label: '其他' }
]

const typeMap: Record<string, { text: string; color: string }> = {
  earn: { text: '获得积分', color: 'bg-green-100 text-green-700' },
  spend: { text: '消耗积分', color: 'bg-red-100 text-red-700' },
  adjust: { text: '调整积分', color: 'bg-blue-100 text-blue-700' },
  expire: { text: '积分过期', color: 'bg-gray-100 text-gray-700' }
}

const stats = computed(() => {
  if (!member.value) return null

  const totalEarned = pointLogs.value
    .filter(log => log.type === 'earn' || log.type === 'adjust')
    .reduce((sum, log) => sum + log.points, 0)

  const totalSpent = pointLogs.value
    .filter(log => log.type === 'spend' || log.type === 'expire')
    .reduce((sum, log) => sum + log.points, 0)

  return {
    totalPoints: member.value.totalPoints || 0,
    availablePoints: member.value.points || 0,
    consumedPoints: totalSpent,
    earnedPoints: totalEarned
  }
})

const fetchMemberDetail = async () => {
  if (!memberId.value) return

  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
  } catch (error) {
    console.error('获取会员信息失败:', error)
    toast.error('获取会员信息失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchPointLogs = async () => {
  if (!memberId.value) return

  try {
    const res = await getMemberPoints(memberId.value)
    pointLogs.value = res || []
  } catch (error) {
    console.error('获取积分流水失败:', error)
    toast.error('获取积分流水失败，请稍后重试')
    pointLogs.value = []
  }
}

const handleAddPoints = () => {
  formData.value = {
    points: 0,
    type: 'earn',
    source: 'manual',
    description: ''
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formData.value.points || formData.value.points <= 0) {
    toast.warning('请输入有效的积分数量')
    return
  }
  if (!formData.value.description || formData.value.description.length < 5) {
    toast.warning('积分说明至少 5 个字符')
    return
  }
  if (!formData.value.source) {
    toast.warning('请选择积分来源')
    return
  }

  submitting.value = true
  try {
    await adjustMemberPoints(memberId.value, formData.value)
    toast.success('积分调整成功')
    dialogVisible.value = false
    fetchMemberDetail()
    fetchPointLogs()
  } catch (error: any) {
    console.error('积分调整失败:', error)
    toast.error('积分调整失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const handleBack = () => {
  if (memberId.value) {
    router.push(`/merchant/crm/members/detail/${memberId.value}`)
  } else {
    router.push('/merchant/crm/members')
  }
}

onMounted(() => {
  if (memberId.value) {
    fetchMemberDetail()
    fetchPointLogs()
  } else {
    toast.warning('未指定会员，请从会员列表进入')
    setTimeout(() => {
      router.push('/merchant/crm/members')
    }, 1500)
  }
})
</script>

<template>
  <div class="crm-points p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="outline" size="sm" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-1" />
        返回
      </Button>
      <h1 class="text-xl font-semibold text-gray-900">积分管理</h1>
    </div>

    <div v-if="loading" class="animate-pulse space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="h-24 bg-gray-200 rounded-lg" />
      </div>
    </div>

    <template v-if="member && stats && !loading">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <Wallet class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">总积分</div>
              <div class="text-2xl font-bold text-gray-900">{{ stats.totalPoints }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <Plus class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">可用积分</div>
              <div class="text-2xl font-bold text-green-600">{{ stats.availablePoints }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center">
              <TrendingUp class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">已获得积分</div>
              <div class="text-2xl font-bold text-blue-600">{{ stats.earnedPoints }}</div>
            </div>
          </CardContent>
        </Card>
        <Card class="rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
          <CardContent class="p-4 flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center">
              <Minus class="h-6 w-6 text-white" />
            </div>
            <div>
              <div class="text-sm text-gray-500">已消耗积分</div>
              <div class="text-2xl font-bold text-red-600">{{ stats.consumedPoints }}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card class="rounded-xl">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <div class="flex items-center gap-4">
            <CardTitle>积分流水</CardTitle>
            <span class="text-sm text-gray-500">会员：{{ member.username }}</span>
          </div>
          <div class="flex gap-2">
            <Button variant="default" size="sm" @click="handleAddPoints">
              <Plus class="h-4 w-4 mr-1" />
              调整积分
            </Button>
            <Button variant="outline" size="sm" @click="fetchPointLogs">
              <RefreshCw class="h-4 w-4 mr-1" />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[90px]">流水 ID</TableHead>
                <TableHead class="w-[120px]">类型</TableHead>
                <TableHead class="w-[120px] text-right">积分</TableHead>
                <TableHead class="w-[120px] text-right">调整后余额</TableHead>
                <TableHead class="w-[150px]">来源</TableHead>
                <TableHead class="min-w-[200px]">描述</TableHead>
                <TableHead class="w-[120px]">操作人</TableHead>
                <TableHead class="w-[160px]">时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in pointLogs" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>
                  <Badge :class="typeMap[row.type]?.color">
                    {{ typeMap[row.type]?.text }}
                  </Badge>
                </TableCell>
                <TableCell class="text-right">
                  <span
                    class="font-bold text-sm"
                    :class="row.type === 'earn' || row.type === 'adjust' ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ row.type === 'earn' || row.type === 'adjust' ? '+' : '-' }}{{ row.points }}
                  </span>
                </TableCell>
                <TableCell class="text-right">
                  <span class="text-blue-600 font-medium">{{ row.balance }}</span>
                </TableCell>
                <TableCell>
                  {{ sourceOptions.find(opt => opt.value === row.source)?.label || row.source }}
                </TableCell>
                <TableCell class="truncate max-w-[200px]" :title="row.description">{{ row.description }}</TableCell>
                <TableCell>{{ row.operatorName }}</TableCell>
                <TableCell>
                  <div class="flex items-center gap-1 text-sm text-gray-500">
                    <Calendar class="h-3 w-3" />
                    {{ formatDate(row.createTime) }}
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="pointLogs.length === 0">
                <TableCell colspan="8" class="text-center py-8 text-gray-500">
                  暂无积分流水
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </template>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>调整积分</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">操作类型</label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="formData.type" type="radio" value="earn" class="text-green-600" />
                <Plus class="h-4 w-4 text-green-600" />
                <span>增加积分</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="formData.type" type="radio" value="spend" class="text-red-600" />
                <Minus class="h-4 w-4 text-red-600" />
                <span>减少积分</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="formData.type" type="radio" value="adjust" class="text-blue-600" />
                <TrendingUp class="h-4 w-4 text-blue-600" />
                <span>手动调整</span>
              </label>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">积分数量</label>
            <input
              v-model.number="formData.points"
              type="number"
              min="1"
              max="100000"
              step="10"
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">积分来源</label>
            <select
              v-model="formData.source"
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option v-for="option in sourceOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">说明</label>
            <textarea
              v-model="formData.description"
              rows="4"
              maxlength="200"
              placeholder="请输入积分调整说明"
              class="w-full px-3 py-2 border border-gray-300 rounded-md resize-none"
            />
            <div class="text-xs text-gray-400 text-right">{{ formData.description.length }}/200</div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '提交中...' : '确认调整' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
