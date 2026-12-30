// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/collection/record-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { ArrowLeft, Edit, Calendar, User, Bell } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  getRecordById,
  updateStatus,
  setPromisedPaymentDate,
  assignCollector,
  sendReminder,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  type CollectionRecord
} from '@/api/finance/collection'

export const RecordDetail = RecordDetailPage
export default function RecordDetailPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()
const loading = ref(false)
const submitting = ref(false)
const record = ref<CollectionRecord | null>(null)

const statusDialogVisible = ref(false)
const promisedDateDialogVisible = ref(false)
const collectorDialogVisible = ref(false)

const statusForm = reactive({
  status: '',
  note: ''
})

const promisedDateForm = reactive({
  promisedDate: ''
})

const collectorForm = reactive({
  collectorId: 0
})

const loadRecord = async () => {
  const id = route.params.id as string
  if (!id) {
    router.back()
    return
  }

  loading.value = true
  try {
    record.value = await getRecordById(parseInt(id))
  } catch (error) {
    console.error('加载催收记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleUpdateStatus = () => {
  if (!record.value) return
  statusForm.status = record.value.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await updateStatus(record.value.id, statusForm.status, statusForm.note)
    alert('状态更新成功')
    statusDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSetPromisedDate = () => {
  if (!record.value) return
  promisedDateForm.promisedDate = record.value.promisedPaymentDate || ''
  promisedDateDialogVisible.value = true
}

const handleSubmitPromisedDate = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await setPromisedPaymentDate(record.value.id, promisedDateForm.promisedDate)
    alert('承诺还款日设置成功')
    promisedDateDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('设置承诺还款日失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleAssignCollector = () => {
  if (!record.value) return
  collectorForm.collectorId = record.value.collectorId || 0
  collectorDialogVisible.value = true
}

const handleSubmitCollector = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await assignCollector(record.value.id, collectorForm.collectorId)
    alert('催收员分配成功')
    collectorDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('分配催收员失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSendReminder = async () => {
  if (!record.value) return
  
  try {
    const success = await sendReminder(record.value.id)
    if (success) {
      alert('提醒发送成功')
    } else {
      alert('提醒发送失败')
    }
  } catch (error) {
    console.error('发送提醒失败:', error)
    alert('发送提醒失败')
  }
}

const goBack = () => {
  router.back()
}

const formatAmount = (amount: number) => {
  return amount.toFixed(2)
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const getOverdueDaysVariant = (days: number) => {
  if (days <= 30) return 'default'
  if (days <= 60) return 'secondary'
  return 'destructive'
}

onMounted(() => {
  loadRecord()
})

    return { __jsx: () => (
<div className={"vs-e5eir3 p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >催收记录详情</CardTitle>
<Button variant={"outline"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : ((record.value ? (<div className={"py-5"}><div className={"flex justify-around py-8"}><div className={"text-center"}><div className={"text-sm text-muted-foreground mb-2"}>催收状态</div>
<Badge className={"text-base px-3 py-1"} style={[{ backgroundColor: getStatusColor(record.value?.collectionStatus), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getStatusLabel(record.value?.collectionStatus)}</Badge></div>
<div className={"text-center"}><div className={"text-sm text-muted-foreground mb-2"}>逾期金额</div>
<div className={"text-3xl font-bold text-red-500"}>¥
{formatAmount(record.value?.overdueAmount)}</div></div>
<div className={"text-center"}><div className={"text-sm text-muted-foreground mb-2"}>逾期天数</div>
<Badge className={"text-base px-3 py-1"} variant={getOverdueDaysVariant(record.value?.overdueDays)}>{record.value?.overdueDays}
 天 </Badge></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>记录ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.id}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>贷款类型</div>
<div className={"px-4 py-3 text-sm flex-1"}>{getLoanTypeLabel(record.value?.loanType)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>贷款ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.loanId}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>用户ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.userId}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>商家ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.merchantId}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>催收员ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.collectorId || '-'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>催收方式</div>
<div className={"px-4 py-3 text-sm flex-1"}>{getMethodLabel(record.value?.collectionMethod)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>承诺还款日</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDate(record.value?.promisedPaymentDate)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>创建时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(record.value?.createdAt)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>更新时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(record.value?.updatedAt)}</div></div></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>催收备注</h3>
<div className={"bg-muted p-4 rounded-md min-h-[60px] whitespace-pre-wrap break-all"}>{record.value?.collectionNote || '暂无备注'}</div></div>
<hr className={"my-4 border-border"} />
<div ><h3 className={"mb-4 text-base font-medium text-foreground"}>操作</h3>
<div className={"flex flex-wrap gap-3"}><Button onClick={handleUpdateStatus}><Edit className={"w-4 h-4 mr-2"} />
 更新状态 </Button>
<Button variant={"secondary"} onClick={handleSetPromisedDate}><Calendar className={"w-4 h-4 mr-2"} />
 设置承诺还款日 </Button>
<Button variant={"outline"} onClick={handleAssignCollector}><User className={"w-4 h-4 mr-2"} />
 分配催收员 </Button>
<Button className={"bg-green-600 hover:bg-green-700 text-white"} variant={"secondary"} onClick={handleSendReminder}><Bell className={"w-4 h-4 mr-2"} />
 发送提醒 </Button></div></div></div>) : (<div className={"text-center py-10 text-muted-foreground"}> 催收记录不存在 </div>)))}
{record.value ? (<div className={"py-5"}><div className={"flex justify-around py-8"}><div className={"text-center"}><div className={"text-sm text-muted-foreground mb-2"}>催收状态</div>
<Badge className={"text-base px-3 py-1"} style={[{ backgroundColor: getStatusColor(record.value?.collectionStatus), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getStatusLabel(record.value?.collectionStatus)}</Badge></div>
<div className={"text-center"}><div className={"text-sm text-muted-foreground mb-2"}>逾期金额</div>
<div className={"text-3xl font-bold text-red-500"}>¥
{formatAmount(record.value?.overdueAmount)}</div></div>
<div className={"text-center"}><div className={"text-sm text-muted-foreground mb-2"}>逾期天数</div>
<Badge className={"text-base px-3 py-1"} variant={getOverdueDaysVariant(record.value?.overdueDays)}>{record.value?.overdueDays}
 天 </Badge></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>记录ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.id}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>贷款类型</div>
<div className={"px-4 py-3 text-sm flex-1"}>{getLoanTypeLabel(record.value?.loanType)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>贷款ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.loanId}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>用户ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.userId}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>商家ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.merchantId}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>催收员ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{record.value?.collectorId || '-'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>催收方式</div>
<div className={"px-4 py-3 text-sm flex-1"}>{getMethodLabel(record.value?.collectionMethod)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>承诺还款日</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDate(record.value?.promisedPaymentDate)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>创建时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(record.value?.createdAt)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>更新时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(record.value?.updatedAt)}</div></div></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>催收备注</h3>
<div className={"bg-muted p-4 rounded-md min-h-[60px] whitespace-pre-wrap break-all"}>{record.value?.collectionNote || '暂无备注'}</div></div>
<hr className={"my-4 border-border"} />
<div ><h3 className={"mb-4 text-base font-medium text-foreground"}>操作</h3>
<div className={"flex flex-wrap gap-3"}><Button onClick={handleUpdateStatus}><Edit className={"w-4 h-4 mr-2"} />
 更新状态 </Button>
<Button variant={"secondary"} onClick={handleSetPromisedDate}><Calendar className={"w-4 h-4 mr-2"} />
 设置承诺还款日 </Button>
<Button variant={"outline"} onClick={handleAssignCollector}><User className={"w-4 h-4 mr-2"} />
 分配催收员 </Button>
<Button className={"bg-green-600 hover:bg-green-700 text-white"} variant={"secondary"} onClick={handleSendReminder}><Bell className={"w-4 h-4 mr-2"} />
 发送提醒 </Button></div></div></div>) : (<div className={"text-center py-10 text-muted-foreground"}> 催收记录不存在 </div>)}
null</CardContent></Card>
<Dialog open={statusDialogVisible.value} onOpenChange={(v) => { statusDialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >更新催收状态</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >催收状态</Label>
<Select value={statusForm.status} onValueChange={(v) => { statusForm.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(COLLECTION_STATUS)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={statusForm.note ?? ''} onChange={(e) => { statusForm.note = e.target.value }} placeholder={"请输入备注"} rows={3} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { statusDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitStatus}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={promisedDateDialogVisible.value} onOpenChange={(v) => { promisedDateDialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >设置承诺还款日</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >承诺还款日期</Label>
<Input value={promisedDateForm.promisedDate ?? ''} onChange={(e) => { promisedDateForm.promisedDate = e.target?.value ?? e }} type={"date"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { promisedDateDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitPromisedDate}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={collectorDialogVisible.value} onOpenChange={(v) => { collectorDialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >分配催收员</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >催收员ID</Label>
<Input value={collectorForm.collectorId ?? ''} onChange={(e) => { collectorForm.collectorId = e.target?.value ?? e }} type={"number"} placeholder={"请输入催收员ID"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { collectorDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitCollector}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
