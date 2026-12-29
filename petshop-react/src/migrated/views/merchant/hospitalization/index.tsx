// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/hospitalization/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, BedDouble, LogOut } from '@/migration/compat/icons'
import { getHospitalizations, dischargePatient, type HospitalizationRecord } from '@/api/hospitalization'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const loading = ref(false)
const records = ref<HospitalizationRecord[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')
const dischargeDialogVisible = ref(false)
const selectedRecord = ref<HospitalizationRecord | null>(null)
const dischargeNotes = ref('')

const filteredRecords = computed(() => {
  let result = records.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(record =>
      record.petName.toLowerCase().includes(keyword) ||
      record.ownerName.toLowerCase().includes(keyword) ||
      record.cageNumber.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(record => record.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'hospitalized', label: '住院中' },
  { value: 'discharged', label: '已出院' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'info' | 'success' | 'outline' }> = {
    hospitalized: { text: '住院中', variant: 'info' },
    discharged: { text: '已出院', variant: 'success' }
  }
  return configs[status] || { text: status, variant: 'outline' }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadRecords = async () => {
  loading.value = true
  try {
    records.value = await getHospitalizations()
  } catch (error) {
    toast.error('加载住院记录失败')
    console.error('加载住院记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // Search is handled by computed property
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = 'all'
}

const goToAdmit = () => {
  router.push('/merchant/hospitalization/admit')
}

const viewDetail = (record: HospitalizationRecord) => {
  router.push(`/merchant/hospitalization/${record.id}`)
}

const openDischargeDialog = (record: HospitalizationRecord) => {
  selectedRecord.value = record
  dischargeNotes.value = ''
  dischargeDialogVisible.value = true
}

const handleDischarge = async () => {
  if (!selectedRecord.value) return

  try {
    await dischargePatient(selectedRecord.value.id, dischargeNotes.value)
    toast.success('出院办理成功')
    dischargeDialogVisible.value = false
    loadRecords()
  } catch (error: any) {
    toast.error(error.message || '出院办理失败')
  }
}

onMounted(() => {
  loadRecords()
})

    return { __jsx: () => (
<div className={"vs-7zl8p2 hospitalization p-6"}><div className={"page-header mb-6"}><div className={"flex items-center justify-between"}><div ><h1 className={"text-2xl font-semibold"}>住院管理</h1>
<p className={"text-muted-foreground mt-1"}>管理宠物住院记录</p></div>
<Button onClick={goToAdmit}><Plus className={"w-4 h-4 mr-1"} />
 住院登记 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex-1 min-w-[200px]"}><label className={"text-sm font-medium mb-2 block"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} placeholder={"搜索宠物名、主人名、笼位号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select ><SelectTrigger ><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div>
<Dialog ><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >办理出院</DialogTitle>
<DialogDescription > 确认为 
{selectedRecord.value?.petName}
 办理出院手续 </DialogDescription></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid gap-2"}><Label htmlFor={"dischargeNotes"}>出院备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"dischargeNotes"} placeholder={"请输入出院备注（可选）"} rows={"3"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dischargeDialogVisible.value = false }}>取消</Button>
<Button onClick={handleDischarge}>确认出院</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
