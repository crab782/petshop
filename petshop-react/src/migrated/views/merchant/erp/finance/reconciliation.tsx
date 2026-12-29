// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/finance/reconciliation.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  Search, Download, Eye, Edit, Check, XCircle, FileCheck, 
  Wallet, CreditCard, Banknote, BanknoteIcon, Loader2
} from '@/migration/compat/icons'
import type { Component } from '@/migration/compat'
import dayjs from 'dayjs'

export const Reconciliation = ReconciliationPage
export default function ReconciliationPage() {
  const __vm = useCompatSetup(() => {
interface ReconciliationItem {
  id: number
  date: string
  channel: 'wechat' | 'alipay' | 'bank' | 'cash'
  orderAmount: number
  actualAmount: number
  difference: number
  status: 'matched' | 'mismatch' | 'pending' | 'adjusted'
  orderCount: number
  notes?: string
}

interface OrderDetail {
  id: number
  orderNo: string
  amount: number
  payTime: string
  status: string
}

const loading = ref(false)
const searchLoading = ref(false)
const dialogVisible = ref(false)
const currentRecord = ref<ReconciliationItem | null>(null)
const detailDialogVisible = ref(false)
const orderDetails = ref<OrderDetail[]>([])
const adjustmentType = ref('fee')
const adjustmentNotes = ref('')

const searchForm = ref({
  channel: '' as string,
  startDate: '' as string,
  endDate: '' as string,
  status: '' as string
})

const reconciliationData = ref<ReconciliationItem[]>([])

const channelOptions = [
  { value: 'wechat', label: '微信支付', icon: Wallet as Component },
  { value: 'alipay', label: '支付宝', icon: CreditCard as Component },
  { value: 'bank', label: '银行卡', icon: Banknote as Component },
  { value: 'cash', label: '现金', icon: BanknoteIcon as Component }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'matched', label: '已匹配' },
  { value: 'mismatch', label: '有差异' },
  { value: 'pending', label: '待处理' },
  { value: 'adjusted', label: '已调整' }
]

const channelBadgeVariant = (channel: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    wechat: 'default',
    alipay: 'secondary',
    bank: 'outline',
    cash: 'outline'
  }
  return map[channel] || 'default'
}

const channelText = (channel: string) => {
  const map: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡',
    cash: '现金'
  }
  return map[channel] || channel
}

const statusBadgeVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    matched: 'secondary',
    mismatch: 'destructive',
    pending: 'default',
    adjusted: 'outline'
  }
  return map[status] || 'default'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    matched: '已匹配',
    mismatch: '有差异',
    pending: '待处理',
    adjusted: '已调整'
  }
  return map[status] || status
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    reconciliationData.value = [
      { id: 1, date: '2026-04-25', channel: 'wechat', orderAmount: 15680.50, actualAmount: 15680.50, difference: 0, status: 'matched', orderCount: 45 },
      { id: 2, date: '2026-04-25', channel: 'alipay', orderAmount: 12350.00, actualAmount: 12350.00, difference: 0, status: 'matched', orderCount: 32 },
      { id: 3, date: '2026-04-25', channel: 'bank', orderAmount: 8900.00, actualAmount: 8900.00, difference: 0, status: 'matched', orderCount: 12 },
      { id: 4, date: '2026-04-24', channel: 'wechat', orderAmount: 18500.00, actualAmount: 18243.50, difference: -256.50, status: 'mismatch', orderCount: 52, notes: '手续费扣除' },
      { id: 5, date: '2026-04-24', channel: 'alipay', orderAmount: 9800.00, actualAmount: 9800.00, difference: 0, status: 'matched', orderCount: 28 },
      { id: 6, date: '2026-04-24', channel: 'cash', orderAmount: 2500.00, actualAmount: 2500.00, difference: 0, status: 'matched', orderCount: 8 },
      { id: 7, date: '2026-04-23', channel: 'wechat', orderAmount: 0, actualAmount: 0, difference: 0, status: 'pending', orderCount: 0 },
      { id: 8, date: '2026-04-23', channel: 'bank', orderAmount: 15600.00, actualAmount: 15600.00, difference: 0, status: 'adjusted', orderCount: 18, notes: '已确认无误' }
    ]
  } catch (error) {
    toast.error('获取对账数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  searchLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('搜索完成')
  } catch (error) {
    toast.error('搜索失败')
  } finally {
    searchLoading.value = false
  }
}

const handleReset = () => {
  searchForm.value = {
    channel: '',
    startDate: '',
    endDate: '',
    status: ''
  }
  fetchData()
}

const handleViewDetail = async (row: ReconciliationItem) => {
  currentRecord.value = row
  detailDialogVisible.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    orderDetails.value = [
      { id: 1, orderNo: 'SO202604250001', amount: 358.00, payTime: '2026-04-25 10:23:15', status: 'paid' },
      { id: 2, orderNo: 'SO202604250002', amount: 520.00, payTime: '2026-04-25 11:45:30', status: 'paid' },
      { id: 3, orderNo: 'SO202604250003', amount: 1280.00, payTime: '2026-04-25 14:20:45', status: 'paid' },
      { id: 4, orderNo: 'SO202604250004', amount: 890.00, payTime: '2026-04-25 16:10:20', status: 'paid' }
    ]
  } catch (error) {
    toast.error('加载订单详情失败')
  }
}

const handleAdjust = async (row: ReconciliationItem) => {
  currentRecord.value = row
  adjustmentType.value = 'fee'
  adjustmentNotes.value = row.notes || ''
  dialogVisible.value = true
}

const submitAdjustment = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('账目调整成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('调整失败')
  }
}

const handleConfirm = async (row: ReconciliationItem) => {
  if (confirm('确认该差异原因为手续费扣除，是否继续？')) {
    toast.success('差异已确认')
    fetchData()
  }
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('对账报告已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const filteredData = computed(() => {
  let data = reconciliationData.value
  if (searchForm.value.channel) {
    data = data.filter(item => item.channel === searchForm.value.channel)
  }
  if (searchForm.value.status && searchForm.value.status !== 'all') {
    data = data.filter(item => item.status === searchForm.value.status)
  }
  if (searchForm.value.startDate) {
    data = data.filter(item => item.date >= searchForm.value.startDate)
  }
  if (searchForm.value.endDate) {
    data = data.filter(item => item.date <= searchForm.value.endDate)
  }
  return data
})

const totalStats = computed(() => {
  const data = filteredData.value
  return {
    orderAmount: data.reduce((sum, item) => sum + item.orderAmount, 0),
    actualAmount: data.reduce((sum, item) => sum + item.actualAmount, 0),
    difference: data.reduce((sum, item) => sum + item.difference, 0),
    orderCount: data.reduce((sum, item) => sum + item.orderCount, 0)
  }
})

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-25p7bv space-y-4"}><Card className={"rounded-xl"}><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle className={"text-xl font-semibold"}>营收对账</CardTitle>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报告 </Button></CardHeader></Card>
<Card className={"rounded-xl"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><Label >支付渠道</Label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部渠道"} /></SelectTrigger>
<SelectContent >{(channelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始日期</Label>
<Input className={"w-[150px]"} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input className={"w-[150px]"} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch} disabled={searchLoading.value}><Loader2 className={"w-4 h-4 mr-2 animate-spin"} />
null
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><XCircle className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card className={"rounded-xl"}><CardContent className={"pt-6 text-center"}><div className={"text-sm text-muted-foreground mb-3"}>订单总金额</div>
<div className={"text-2xl font-semibold"}>¥
{totalStats.value?.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"pt-6 text-center"}><div className={"text-sm text-muted-foreground mb-3"}>实际到账</div>
<div className={"text-2xl font-semibold"}>¥
{totalStats.value?.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"pt-6 text-center"}><div className={"text-sm text-muted-foreground mb-3"}>差异金额</div>
<div className={cn("text-2xl font-semibold", totalStats.value?.difference !== 0 ? 'text-red-500' : 'text-green-500')}>{totalStats.value?.difference >= 0 ? '+' : ''}
¥
{totalStats.value?.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"pt-6 text-center"}><div className={"text-sm text-muted-foreground mb-3"}>订单总数</div>
<div className={"text-2xl font-semibold"}>{totalStats.value?.orderCount}</div></CardContent></Card></div>
<Card className={"rounded-xl"}><CardHeader ><CardTitle className={"text-base font-semibold"}>对账列表</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"text-left py-3 px-4 font-medium text-muted-foreground"}>对账日期</th>
<th className={"text-left py-3 px-4 font-medium text-muted-foreground"}>支付渠道</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>订单数</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>订单金额</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>实际到账</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>差异金额</th>
<th className={"text-left py-3 px-4 font-medium text-muted-foreground"}>状态</th>
<th className={"text-left py-3 px-4 font-medium text-muted-foreground"}>备注</th>
<th className={"text-left py-3 px-4 font-medium text-muted-foreground"}>操作</th></tr></thead>
<tbody ><tr ><td className={"text-center py-8"} colSpan={"9"}><Loader2 className={"w-6 h-6 animate-spin mx-auto text-muted-foreground"} /></td></tr>
null
{(filteredData.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"py-3 px-4"}>{row.date}</td>
<td className={"py-3 px-4"}><Badge variant={channelBadgeVariant(row.channel)}>{channelText(row.channel)}</Badge></td>
<td className={"py-3 px-4 text-right"}>{row.orderCount}</td>
<td className={"py-3 px-4 text-right font-medium"}>¥
{row.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td>
<td className={"py-3 px-4 text-right font-medium"}>¥
{row.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td>
<td className={cn("py-3 px-4 text-right font-medium", row.difference !== 0 ? 'text-red-500' : 'text-green-500')}>{row.difference >= 0 ? '+' : ''}
¥
{row.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td>
<td className={"py-3 px-4"}><Badge variant={statusBadgeVariant(row.status)}>{statusText(row.status)}</Badge></td>
<td className={"py-3 px-4 text-muted-foreground"}>{row.notes || '-'}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleAdjust(row) }}><Edit className={"w-4 h-4 mr-1"} />
 调整 </Button>
<Button className={"text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleConfirm(row) }}><Check className={"w-4 h-4 mr-1"} />
 确认 </Button></div></td></tr>))}</tbody></table></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >对账详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>对账日期</Label>
<div >{currentRecord.value?.date}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>支付渠道</Label>
<div >{channelText(currentRecord.value?.channel)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>订单总数</Label>
<div >{currentRecord.value?.orderCount}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>订单金额</Label>
<div >¥
{currentRecord.value?.orderAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>实际到账</Label>
<div >¥
{currentRecord.value?.actualAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>差异金额</Label>
<div className={cn("", currentRecord.value?.difference !== 0 ? 'text-red-500' : 'text-green-500')}>{currentRecord.value?.difference >= 0 ? '+' : ''}
¥
{currentRecord.value?.difference.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<Badge variant={statusBadgeVariant(currentRecord.value?.status)}>{statusText(currentRecord.value?.status)}</Badge></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>备注</Label>
<div >{currentRecord.value?.notes || '-'}</div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-3"}>订单明细</h4>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"text-left py-2 px-3 font-medium text-muted-foreground"}>订单号</th>
<th className={"text-right py-2 px-3 font-medium text-muted-foreground"}>金额</th>
<th className={"text-left py-2 px-3 font-medium text-muted-foreground"}>支付时间</th>
<th className={"text-left py-2 px-3 font-medium text-muted-foreground"}>状态</th></tr></thead>
<tbody >{(orderDetails.value)?.map((order) => (<tr className={"border-b"} key={order.id}><td className={"py-2 px-3"}>{order.orderNo}</td>
<td className={"py-2 px-3 text-right"}>¥
{order.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td>
<td className={"py-2 px-3"}>{order.payTime}</td>
<td className={"py-2 px-3"}><Badge variant={"secondary"}>{order.status === 'paid' ? '已支付' : order.status}</Badge></td></tr>))}</tbody></table></div></div></div></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >账目调整</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>对账日期</Label>
<div >{currentRecord.value?.date}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>支付渠道</Label>
<div >{currentRecord.value ? channelText(currentRecord.value?.channel) : ''}</div></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>差异金额</Label>
<div className={cn("", currentRecord.value?.difference !== 0 ? 'text-red-500' : 'text-green-500')}>{currentRecord.value?.difference >= 0 ? '+' : ''}
¥
{(currentRecord.value?.difference || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></div>
<div className={"space-y-2"}><Label >调整类型 
<span className={"text-red-500"}>*</span></Label>
<RadioGroup ><div className={"flex flex-wrap gap-4"}><div className={"flex items-center space-x-2"}><RadioGroupItem value={"fee"} id={"fee"} />
<Label htmlFor={"fee"}>手续费</Label></div>
<div className={"flex items-center space-x-2"}><RadioGroupItem value={"refund"} id={"refund"} />
<Label htmlFor={"refund"}>退款</Label></div>
<div className={"flex items-center space-x-2"}><RadioGroupItem value={"error"} id={"error"} />
<Label htmlFor={"error"}>差错</Label></div>
<div className={"flex items-center space-x-2"}><RadioGroupItem value={"other"} id={"other"} />
<Label htmlFor={"other"}>其他</Label></div></div></RadioGroup></div>
<div className={"space-y-2"}><Label >调整说明 
<span className={"text-red-500"}>*</span></Label>
<Textarea rows={3} placeholder={"请输入调整说明"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={submitAdjustment}>确认调整</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
