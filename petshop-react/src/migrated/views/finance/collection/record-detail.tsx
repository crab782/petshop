// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/collection/record-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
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
const router = getRouter()
const route = getRoute()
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
<CardContent ><div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null
null</CardContent></Card>
<Dialog ><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >更新催收状态</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >催收状态</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(COLLECTION_STATUS)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请输入备注"} rows={3} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { statusDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitStatus}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >设置承诺还款日</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >承诺还款日期</Label>
<Input type={"date"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { promisedDateDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitPromisedDate}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >分配催收员</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >催收员ID</Label>
<Input type={"number"} placeholder={"请输入催收员ID"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { collectorDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitCollector}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
