﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Gift } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getReferrals, sendReferralReward, type Referral } from '@/api/crm'

const referrals = ref<Referral[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const selectedReferral = ref<Referral | null>(null)
const queryParams = ref({ status: '', startDate: '', endDate: '' })
const pagination = ref({ page: 1, pageSize: 10, total: 0 })
const stats = ref({ total: 0, pending: 0, completed: 0, invalid: 0, totalReward: 0 })

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = { pending: { text: '待处理', variant: 'destructive' }, completed: { text: '已完成', variant: 'secondary' }, invalid: { text: '无效', variant: 'outline' } }
const rewardStatusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = { pending: { text: '待发放', variant: 'destructive' }, sent: { text: '已发放', variant: 'secondary' }, failed: { text: '发放失败', variant: 'destructive' } }

const fetchReferrals = async () => {
  loading.value = true
  try {
    const params: any = { page: pagination.value.page - 1, pageSize: pagination.value.pageSize, status: queryParams.value.status || undefined, startDate: queryParams.value.startDate || undefined, endDate: queryParams.value.endDate || undefined }
    const res = await getReferrals(params)
    referrals.value = res.data || []
    pagination.value.total = res.total || 0
    stats.value = { total: referrals.value.length, pending: referrals.value.filter(r => r.status === 'pending').length, completed: referrals.value.filter(r => r.status === 'completed').length, invalid: referrals.value.filter(r => r.status === 'invalid').length, totalReward: referrals.value.filter(r => r.status === 'completed').reduce((sum, r) => sum + (r.rewardAmount || 0), 0) }
  } catch { toast.error('获取推荐记录失败') } finally { loading.value = false }
}

const handleSearch = () => { pagination.value.page = 1; fetchReferrals() }
const handleReset = () => { queryParams.value = { status: '', startDate: '', endDate: '' }; pagination.value = { page: 1, pageSize: 10, total: 0 }; fetchReferrals() }
const handleSendReward = (row: Referral) => { selectedReferral.value = row; dialogVisible.value = true }
const handleConfirmReward = async () => { if (!selectedReferral.value) return; try { await sendReferralReward(selectedReferral.value.id); toast.success('奖励发放成功'); dialogVisible.value = false; fetchReferrals() } catch { toast.error('奖励发放失败') } }

onMounted(() => fetchReferrals())
</script>

<template>
  <div class="referrals-page max-w-7xl mx-auto space-y-4">
    <Card><CardHeader><h2 class="text-xl font-semibold">推荐管理</h2></CardHeader></Card>

    <div class="grid grid-cols-5 gap-4">
      <Card class="text-center"><CardContent class="pt-6"><div class="text-2xl font-bold">{{ stats.total }}</div><div class="text-sm text-muted-foreground mt-2">总推荐数</div></CardContent></Card>
      <Card class="text-center"><CardContent class="pt-6"><div class="text-2xl font-bold text-yellow-500">{{ stats.pending }}</div><div class="text-sm text-muted-foreground mt-2">待处理</div></CardContent></Card>
      <Card class="text-center"><CardContent class="pt-6"><div class="text-2xl font-bold text-green-500">{{ stats.completed }}</div><div class="text-sm text-muted-foreground mt-2">已完成</div></CardContent></Card>
      <Card class="text-center"><CardContent class="pt-6"><div class="text-2xl font-bold text-muted-foreground">{{ stats.invalid }}</div><div class="text-sm text-muted-foreground mt-2">无效推荐</div></CardContent></Card>
      <Card class="text-center"><CardContent class="pt-6"><div class="text-2xl font-bold text-blue-500">¥{{ stats.totalReward.toFixed(2) }}</div><div class="text-sm text-muted-foreground mt-2">已发奖励</div></CardContent></Card>
    </div>

    <Card><CardContent class="pt-6"><div class="flex flex-wrap gap-4">
      <select v-model="queryParams.status" class="h-10 rounded-md border px-3 text-sm w-28"><option value="">全部状态</option><option value="pending">待处理</option><option value="completed">已完成</option><option value="invalid">无效</option></select>
      <input v-model="queryParams.startDate" type="date" class="h-10 rounded-md border px-3 text-sm" />
      <span class="self-center text-muted-foreground">至</span>
      <input v-model="queryParams.endDate" type="date" class="h-10 rounded-md border px-3 text-sm" />
      <div class="flex gap-2"><Button @click="handleSearch"><Search class="w-4 h-4 mr-2" />查询</Button><Button variant="outline" @click="handleReset"><RefreshCw class="w-4 h-4 mr-2" />重置</Button></div>
    </div></CardContent></Card>

    <Card><CardContent class="pt-6">
      <div v-if="loading" class="flex justify-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
      <div v-else class="rounded-md border overflow-hidden">
        <table class="w-full text-sm"><thead><tr class="border-b bg-muted/50"><th class="p-3 text-left">推荐 ID</th><th class="p-3 text-left">推荐人</th><th class="p-3 text-left">被推荐人</th><th class="p-3 text-left">联系方式</th><th class="p-3 text-left">推荐状态</th><th class="p-3 text-left">奖励金额</th><th class="p-3 text-left">奖励状态</th><th class="p-3 text-left">发放时间</th><th class="p-3 text-left">推荐时间</th><th class="p-3 text-right">操作</th></tr></thead>
        <tbody><tr v-for="row in referrals" :key="row.id" class="border-b hover:bg-muted/30">
          <td class="p-3">{{ row.id }}</td><td class="p-3">{{ row.referrerName }}</td><td class="p-3">{{ row.referredName }}</td><td class="p-3">{{ row.referredPhone }}</td>
          <td class="p-3"><Badge :variant="statusMap[row.status]?.variant">{{ statusMap[row.status]?.text }}</Badge></td>
          <td class="p-3">¥{{ (row.rewardAmount || 0).toFixed(2) }}</td>
          <td class="p-3"><Badge :variant="rewardStatusMap[row.rewardStatus]?.variant">{{ rewardStatusMap[row.rewardStatus]?.text }}</Badge></td>
          <td class="p-3">{{ row.rewardTime || '-' }}</td><td class="p-3">{{ row.createTime }}</td>
          <td class="p-3 text-right"><Button v-if="row.status === 'completed' && row.rewardStatus === 'pending'" size="sm" @click="handleSendReward(row)"><Gift class="w-3 h-3 mr-1" />发奖励</Button><Badge v-else variant="outline" class="text-xs">已处理</Badge></td>
        </tr></tbody></table>
      </div>
      <div class="flex justify-between items-center mt-4"><span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span><div class="flex gap-2"><select v-model="pagination.pageSize" @change="fetchReferrals" class="rounded-md border px-2 py-1 text-sm"><option :value="10">10条/页</option><option :value="20">20条/页</option></select><Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchReferrals()">上一页</Button><Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)" @click="pagination.page++; fetchReferrals()">下一页</Button></div></div>
    </CardContent></Card>

    <div v-if="dialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="dialogVisible = false">
      <div class="bg-background rounded-lg shadow-lg max-w-sm w-full p-6 text-center">
        <div class="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4"><Gift class="w-8 h-8" /></div>
        <h3 class="text-lg font-semibold mb-2">确认发放奖励</h3><p class="text-muted-foreground mb-6">向 {{ selectedReferral?.referrerName }} 发放奖励 ¥{{ (selectedReferral?.rewardAmount || 0).toFixed(2) }}</p>
        <div class="flex justify-center gap-2"><Button variant="outline" @click="dialogVisible = false">取消</Button><Button @click="handleConfirmReward"><Gift class="w-4 h-4 mr-2" />确认发放</Button></div>
      </div>
    </div>
  </div>
</template>
