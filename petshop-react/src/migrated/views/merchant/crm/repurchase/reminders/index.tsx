// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/repurchase/reminders/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Bell, Send } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getRepurchaseReminders, sendRepurchaseReminder, type RepurchaseReminder } from '@/api/crm'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-fd7xip repurchase-reminders max-w-7xl mx-auto space-y-4"}><Card ><CardHeader ><div className={"flex justify-between"}><h2 className={"text-xl font-semibold"}>复购提醒</h2>
<Button onClick={handleBatchSend} disabled={selectedRows.value?.length === 0}><Send className={"w-4 h-4 mr-2"} />
批量发送</Button></div></CardHeader></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4"}><select className={"h-10 rounded-md border px-3 text-sm w-28"}><option value={true}>全部状态</option>
<option value={"pending"}>待发送</option>
<option value={"sent"}>已发送</option>
<option value={"ignored"}>已忽略</option></select>
<select className={"h-10 rounded-md border px-3 text-sm w-32"}><option value={true}>全部</option>
<option value={"0"}>今天</option>
<option value={"3"}>3 天内</option>
<option value={"7"}>7 天内</option>
<option value={"15"}>15 天内</option></select>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
查询</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
重置</Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条</span>
<div className={"flex gap-2"}><select className={"rounded-md border px-2 py-1 text-sm"} onChange={fetchReminders}><option value={10}>10条/页</option>
<option value={20}>20条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.page <= 1} onClick={(e) => { pagination.value.page --; fetchReminders() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.page >= Math.ceil(pagination.value?.total / pagination.value?.pageSize)} onClick={(e) => { pagination.value.page ++; fetchReminders() }}>下一页</Button></div></div></CardContent></Card>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; dialogVisible.value = false }}><div className={"bg-background rounded-lg shadow-lg max-w-md w-full p-6"}><h3 className={"text-lg font-semibold mb-4"}>发送复购提醒</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>客户</label>
<input className={"w-full rounded-md border px-3 py-2 text-sm bg-muted"} value={selectedReminder.value?.customerName} disabled={true} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>商品/服务</label>
<input className={"w-full rounded-md border px-3 py-2 text-sm bg-muted"} value={selectedReminder.value?.productName || selectedReminder.value?.serviceName} disabled={true} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>发送渠道</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2"}><input className={"rounded"} type={"radio"} value={"sms"} />
📱 短信</label>
<label className={"flex items-center gap-2"}><input className={"rounded"} type={"radio"} value={"wechat"} />
💬 微信</label>
<label className={"flex items-center gap-2"}><input className={"rounded"} type={"radio"} value={"email"} />
📧 邮件</label></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>提醒内容</label>
<textarea className={"w-full rounded-md border px-3 py-2 text-sm min-h-[100px]"} placeholder={"请输入提醒内容"} /></div></div>
<div className={"flex justify-end gap-2 mt-6"}><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}><Send className={"w-4 h-4 mr-2"} />
发送</Button></div></div></div>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; batchDialogVisible.value = false }}><div className={"bg-background rounded-lg shadow-lg max-w-sm w-full p-6 text-center"}><div className={"w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4"}><Bell className={"w-8 h-8"} /></div>
<h3 className={"text-lg font-semibold mb-2"}>确认批量发送</h3>
<p className={"text-muted-foreground mb-6"}>将向 
{selectedRows.value?.length}
 位客户发送复购提醒</p>
<div className={"flex justify-center gap-2"}><Button variant={"outline"} onClick={(e) => { batchDialogVisible.value = false }}>取消</Button>
<Button onClick={handleBatchSubmit}>确认发送</Button></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
