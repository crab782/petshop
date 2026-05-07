﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Bell, Send } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getRepurchaseReminders, sendRepurchaseReminder, type RepurchaseReminder } from '@/api/crm'

const reminders = ref<RepurchaseReminder[]>([])
const loading = ref(false)
const selectedRows = ref<RepurchaseReminder[]>([])
const dialogVisible = ref(false)
const batchDialogVisible = ref(false)
const selectedReminder = ref<RepurchaseReminder | null>(null)

const sendForm = ref({ customerId: 0, productId: undefined as number | undefined, serviceId: undefined as number | undefined, channel: 'sms' as const, content: '' })
const queryParams = ref({ status: '', daysUntilRepurchase: '' })
const pagination = ref({ page: 1, pageSize: 10, total: 0 })

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待发送', variant: 'destructive' },
  sent: { text: '已发送', variant: 'secondary' },
  ignored: { text: '已忽略', variant: 'outline' }
}

const channelMap: Record<string, { text: string; icon: string }> = { sms: { text: '短信', icon: '📱' }, wechat: { text: '微信', icon: '💬' }, email: { text: '邮件', icon: '📧' } }

const fetchReminders = async () => {
  loading.value = true
  try {
    const params: any = { page: pagination.value.page - 1, pageSize: pagination.value.pageSize, status: queryParams.value.status || undefined, daysUntilRepurchase: queryParams.value.daysUntilRepurchase ? Number(queryParams.value.daysUntilRepurchase) : undefined }
    const res = await getRepurchaseReminders(params)
    reminders.value = res.data || []
    pagination.value.total = res.total || 0
  } catch { toast.error('获取复购提醒列表失败') } finally { loading.value = false }
}

const handleSearch = () => { pagination.value.page = 1; fetchReminders() }
const handleReset = () => { queryParams.value = { status: '', daysUntilRepurchase: '' }; pagination.value = { page: 1, pageSize: 10, total: 0 }; fetchReminders() }
const handleSend = (row: RepurchaseReminder) => { selectedReminder.value = row; sendForm.value = { customerId: row.customerId, productId: row.productId, serviceId: row.serviceId, channel: 'sms', content: `尊敬的${row.customerName}，您购买的${row.productName || row.serviceName}该复查/补货了，现在下单享 8 折优惠！` }; dialogVisible.value = true }
const handleBatchSend = () => { if (selectedRows.value.length === 0) { toast.warning('请选择要发送的提醒'); return } batchDialogVisible.value = true }
const handleSubmit = async () => { try { await sendRepurchaseReminder(sendForm.value); toast.success('发送成功'); dialogVisible.value = false; fetchReminders() } catch { toast.error('发送失败') } }
const handleBatchSubmit = async () => { try { for (const row of selectedRows.value) { await sendRepurchaseReminder({ customerId: row.customerId, productId: row.productId, serviceId: row.serviceId, channel: 'sms', content: `尊敬的${row.customerName}，您购买的${row.productName || row.serviceName}该复查/补货了，现在下单享 8 折优惠！` }) } toast.success(`批量发送${selectedRows.value.length}条提醒成功`); batchDialogVisible.value = false; fetchReminders() } catch { toast.error('批量发送失败') } }
const getDaysDisplay = (days: number) => days < 0 ? { text: `已过期${Math.abs(days)}天`, variant: 'destructive' as const } : days === 0 ? { text: '今天', variant: 'destructive' as const } : days <= 3 ? { text: `${days} 天后`, variant: 'destructive' as const } : { text: `${days} 天后`, variant: 'outline' as const }

onMounted(() => fetchReminders())
</script>

<template>
  <div class="repurchase-reminders max-w-7xl mx-auto space-y-4">
    <Card><CardHeader><div class="flex justify-between"><h2 class="text-xl font-semibold">复购提醒</h2><Button @click="handleBatchSend" :disabled="selectedRows.length === 0"><Send class="w-4 h-4 mr-2" />批量发送</Button></div></CardHeader></Card>

    <Card><CardContent class="pt-6"><div class="flex flex-wrap gap-4">
      <select v-model="queryParams.status" class="h-10 rounded-md border px-3 text-sm w-28"><option value="">全部状态</option><option value="pending">待发送</option><option value="sent">已发送</option><option value="ignored">已忽略</option></select>
      <select v-model="queryParams.daysUntilRepurchase" class="h-10 rounded-md border px-3 text-sm w-32"><option value="">全部</option><option value="0">今天</option><option value="3">3 天内</option><option value="7">7 天内</option><option value="15">15 天内</option></select>
      <div class="flex gap-2"><Button @click="handleSearch"><Search class="w-4 h-4 mr-2" />查询</Button><Button variant="outline" @click="handleReset"><RefreshCw class="w-4 h-4 mr-2" />重置</Button></div>
    </div></CardContent></Card>

    <Card><CardContent class="pt-6">
      <div v-if="loading" class="flex justify-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
      <div v-else class="rounded-md border overflow-hidden">
        <table class="w-full text-sm"><thead><tr class="border-b bg-muted/50"><th class="p-3 text-left w-12"><input type="checkbox" @change="(e: any) => selectedRows = e.target.checked ? [...reminders] : []" /></th><th class="p-3 text-left">ID</th><th class="p-3 text-left">客户</th><th class="p-3 text-left">商品/服务</th><th class="p-3 text-left">最后购买时间</th><th class="p-3 text-left">预计复购时间</th><th class="p-3 text-left">剩余天数</th><th class="p-3 text-left">状态</th><th class="p-3 text-left">发送渠道</th><th class="p-3 text-left">发送时间</th><th class="p-3 text-right">操作</th></tr></thead>
        <tbody><tr v-for="row in reminders" :key="row.id" class="border-b hover:bg-muted/30">
          <td class="p-3"><input type="checkbox" :checked="selectedRows.some(r => r.id === row.id)" @change="(e: any) => e.target.checked ? selectedRows.push(row) : selectedRows = selectedRows.filter(r => r.id !== row.id)" /></td>
          <td class="p-3">{{ row.id }}</td><td class="p-3">{{ row.customerName }}</td><td class="p-3 truncate max-w-[150px]">{{ row.productName || row.serviceName || '-' }}</td>
          <td class="p-3">{{ row.lastPurchaseTime }}</td><td class="p-3">{{ row.estimatedRepurchaseTime }}</td>
          <td class="p-3"><Badge :variant="getDaysDisplay(row.daysUntilRepurchase).variant">{{ getDaysDisplay(row.daysUntilRepurchase).text }}</Badge></td>
          <td class="p-3"><Badge :variant="statusMap[row.status]?.variant">{{ statusMap[row.status]?.text }}</Badge></td>
          <td class="p-3" v-if="row.sendChannel">{{ channelMap[row.sendChannel]?.icon }} {{ channelMap[row.sendChannel]?.text }}</td><td class="p-3" v-else>-</td>
          <td class="p-3">{{ row.sendTime || '-' }}</td>
          <td class="p-3 text-right"><Button v-if="row.status === 'pending'" size="sm" @click="handleSend(row)"><Bell class="w-3 h-3 mr-1" />发送</Button><Badge v-else variant="outline" class="text-xs">已处理</Badge></td>
        </tr></tbody></table>
      </div>
      <div class="flex justify-between items-center mt-4"><span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span><div class="flex gap-2"><select v-model="pagination.pageSize" @change="fetchReminders" class="rounded-md border px-2 py-1 text-sm"><option :value="10">10条/页</option><option :value="20">20条/页</option></select><Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchReminders()">上一页</Button><Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)" @click="pagination.page++; fetchReminders()">下一页</Button></div></div>
    </CardContent></Card>

    <div v-if="dialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="dialogVisible = false">
      <div class="bg-background rounded-lg shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold mb-4">发送复购提醒</h3>
        <div class="space-y-4"><div class="space-y-2"><label class="text-sm font-medium">客户</label><input :value="selectedReminder?.customerName" disabled class="w-full rounded-md border px-3 py-2 text-sm bg-muted" /></div>
          <div class="space-y-2"><label class="text-sm font-medium">商品/服务</label><input :value="selectedReminder?.productName || selectedReminder?.serviceName" disabled class="w-full rounded-md border px-3 py-2 text-sm bg-muted" /></div>
          <div class="space-y-2"><label class="text-sm font-medium">发送渠道</label><div class="flex gap-4"><label class="flex items-center gap-2"><input type="radio" v-model="sendForm.channel" value="sms" class="rounded" />📱 短信</label><label class="flex items-center gap-2"><input type="radio" v-model="sendForm.channel" value="wechat" class="rounded" />💬 微信</label><label class="flex items-center gap-2"><input type="radio" v-model="sendForm.channel" value="email" class="rounded" />📧 邮件</label></div></div>
          <div class="space-y-2"><label class="text-sm font-medium">提醒内容</label><textarea v-model="sendForm.content" class="w-full rounded-md border px-3 py-2 text-sm min-h-[100px]" placeholder="请输入提醒内容"></textarea></div>
        </div>
        <div class="flex justify-end gap-2 mt-6"><Button variant="outline" @click="dialogVisible = false">取消</Button><Button @click="handleSubmit"><Send class="w-4 h-4 mr-2" />发送</Button></div>
      </div>
    </div>

    <div v-if="batchDialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="batchDialogVisible = false">
      <div class="bg-background rounded-lg shadow-lg max-w-sm w-full p-6 text-center">
        <div class="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4"><Bell class="w-8 h-8" /></div>
        <h3 class="text-lg font-semibold mb-2">确认批量发送</h3><p class="text-muted-foreground mb-6">将向 {{ selectedRows.length }} 位客户发送复购提醒</p>
        <div class="flex justify-center gap-2"><Button variant="outline" @click="batchDialogVisible = false">取消</Button><Button @click="handleBatchSubmit">确认发送</Button></div>
      </div>
    </div>
  </div>
</template>
