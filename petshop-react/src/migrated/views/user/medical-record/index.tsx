// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/medical-record/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus } from '@/migration/compat/icons'
import { getMedicalRecords, type MedicalRecord } from '@/api/medical'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const petId = Number(route.params.id)

const loading = ref(false)
const records = ref<MedicalRecord[]>([])
const activeTab = ref('all')
const filterStatus = ref('')
const filterType = ref('')

const paginatedRecords = computed(() => {
  return records.value
})

const recordCount = computed(() => ({
  all: records.value.length,
  prescription: records.value.filter(r => r.type === 'prescription').length,
  vaccine: records.value.filter(r => r.type === 'vaccine').length,
  checkup: records.value.filter(r => r.type === 'checkup').length
}))

const handleBack = () => {
  router.push('/user/pets')
}

const handleAdd = () => {
  router.push(`/user/pets/${petId}/medical-records/add`)
}

const handleView = (row: MedicalRecord) => {
  router.push(`/user/pets/${petId}/medical-records/${row.id}`)
}

const handleEdit = (row: MedicalRecord) => {
  router.push(`/user/pets/${petId}/medical-records/${row.id}/edit`)
}

const handleFilter = () => {
  fetchRecords()
}

const handleReset = () => {
  filterStatus.value = ''
  filterType.value = ''
  fetchRecords()
}

const statusTagType = (status: string): 'success' | 'warning' | 'secondary' => {
  const map: Record<string, 'success' | 'warning' | 'secondary'> = {
    'completed': 'success',
    'pending': 'warning',
    'cancelled': 'secondary'
  }
  return map[status] || 'secondary'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    'completed': '已完成',
    'pending': '进行中',
    'cancelled': '已取消'
  }
  return map[status] || status
}

const typeLabel = (type: string) => {
  const map: Record<string, string> = {
    'prescription': '处方',
    'vaccine': '疫苗',
    'checkup': '体检'
  }
  return map[type] || type
}

const fetchRecords = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (filterType.value) {
      params.type = filterType.value
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const res = await getMedicalRecords(petId, params)
    records.value = res || []
  } catch {
    toast.error('获取病历记录失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRecords()
})

    return { __jsx: () => (
<div className={"vs-l22qos min-h-screen bg-gray-50 px-4 py-8"}><div className={"max-w-7xl mx-auto"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-4"}><Button variant={"outline"} size={"icon"} onClick={handleBack}><ArrowLeft className={"w-5 h-5"} /></Button>
<CardTitle >病历记录</CardTitle></div>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加记录 </Button></div></CardHeader>
<CardContent className={"space-y-6"}><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><div className={"bg-white rounded-lg p-2 inline-flex"}><TabsList ><TabsTrigger value={"all"}>全部 (
{recordCount.value?.all}
)</TabsTrigger>
<TabsTrigger value={"prescription"}>处方 (
{recordCount.value?.prescription}
)</TabsTrigger>
<TabsTrigger value={"vaccine"}>疫苗 (
{recordCount.value?.vaccine}
)</TabsTrigger>
<TabsTrigger value={"checkup"}>体检 (
{recordCount.value?.checkup}
)</TabsTrigger></TabsList></div>
<div className={"flex flex-col sm:flex-row gap-4 mt-6"}><div className={"flex-1"}><Select value={filterType.value} onValueChange={(v) => { filterType.value = v }}><SelectTrigger ><SelectValue placeholder={"记录类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部类型</SelectItem>
<SelectItem value={"prescription"}>处方</SelectItem>
<SelectItem value={"vaccine"}>疫苗</SelectItem>
<SelectItem value={"checkup"}>体检</SelectItem></SelectContent></Select></div>
<div className={"flex-1"}><Select value={filterStatus.value} onValueChange={(v) => { filterStatus.value = v }}><SelectTrigger ><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"pending"}>进行中</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleFilter}>筛选</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<TabsContent value={"all"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((paginatedRecords.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-16 text-center"}>记录ID</TableHead>
<TableHead >记录标题</TableHead>
<TableHead className={"w-32 text-center"}>记录类型</TableHead>
<TableHead className={"w-40 text-center"}>就诊日期</TableHead>
<TableHead className={"w-32 text-center"}>状态</TableHead>
<TableHead className={"w-40 text-center"}>主治兽医</TableHead>
<TableHead className={"w-40 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"text-center"}>{typeLabel(row.type)}</TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.visitDate}</TableCell>
<TableCell className={"text-center"}><Badge variant={statusTagType(row.status)}>{statusLabel(row.status)}</Badge></TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.vetName}</TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button></div></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"flex flex-col items-center justify-center py-20"}><p className={"text-gray-500"}>暂无病历记录</p></div>)))}
{paginatedRecords.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-16 text-center"}>记录ID</TableHead>
<TableHead >记录标题</TableHead>
<TableHead className={"w-32 text-center"}>记录类型</TableHead>
<TableHead className={"w-40 text-center"}>就诊日期</TableHead>
<TableHead className={"w-32 text-center"}>状态</TableHead>
<TableHead className={"w-40 text-center"}>主治兽医</TableHead>
<TableHead className={"w-40 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"text-center"}>{typeLabel(row.type)}</TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.visitDate}</TableCell>
<TableCell className={"text-center"}><Badge variant={statusTagType(row.status)}>{statusLabel(row.status)}</Badge></TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.vetName}</TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button></div></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"flex flex-col items-center justify-center py-20"}><p className={"text-gray-500"}>暂无病历记录</p></div>)}
null</TabsContent>
{(['prescription', 'vaccine', 'checkup'])?.map((type) => (<TabsContent key={type} value={type}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((paginatedRecords.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-16 text-center"}>记录ID</TableHead>
<TableHead >记录标题</TableHead>
<TableHead className={"w-32 text-center"}>记录类型</TableHead>
<TableHead className={"w-40 text-center"}>就诊日期</TableHead>
<TableHead className={"w-32 text-center"}>状态</TableHead>
<TableHead className={"w-40 text-center"}>主治兽医</TableHead>
<TableHead className={"w-40 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"text-center"}>{typeLabel(row.type)}</TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.visitDate}</TableCell>
<TableCell className={"text-center"}><Badge variant={statusTagType(row.status)}>{statusLabel(row.status)}</Badge></TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.vetName}</TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button></div></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"flex flex-col items-center justify-center py-20"}><p className={"text-gray-500"}>暂无
{typeLabel(type)}
记录</p></div>)))}
{paginatedRecords.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-16 text-center"}>记录ID</TableHead>
<TableHead >记录标题</TableHead>
<TableHead className={"w-32 text-center"}>记录类型</TableHead>
<TableHead className={"w-40 text-center"}>就诊日期</TableHead>
<TableHead className={"w-32 text-center"}>状态</TableHead>
<TableHead className={"w-40 text-center"}>主治兽医</TableHead>
<TableHead className={"w-40 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"text-center"}>{typeLabel(row.type)}</TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.visitDate}</TableCell>
<TableCell className={"text-center"}><Badge variant={statusTagType(row.status)}>{statusLabel(row.status)}</Badge></TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.vetName}</TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}>查看</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button></div></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"flex flex-col items-center justify-center py-20"}><p className={"text-gray-500"}>暂无
{typeLabel(type)}
记录</p></div>)}
null</TabsContent>))}</Tabs></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}
