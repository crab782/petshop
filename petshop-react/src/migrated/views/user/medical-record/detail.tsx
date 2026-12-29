// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/medical-record/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getUserMedicalRecordDetail, type MedicalRecord } from '@/api/medical'
import { ArrowLeft, Download, Printer, FileText, Clock, User, House, File, Calendar } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Avatar } from '@/components/ui/avatar'
import './detail.migrated.css'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()

const loading = ref(false)
const medicalRecord = ref<MedicalRecord | null>(null)

const fetchMedicalRecordDetail = async () => {
  const id = Number(route.params.id)
  if (!id) {
    toast.error('无效的医疗记录 ID')
    router.back()
    return
  }

  loading.value = true
  try {
    const res = await getUserMedicalRecordDetail(id)
    medicalRecord.value = res
  } catch {
    toast.error('获取医疗记录详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handlePrint = () => {
  window.print()
}

const handleDownload = (fileUrl: string, fileName: string) => {
  const link = document.createElement('a')
  link.href = fileUrl
  link.download = fileName
  link.click()
}

const getStatusBadgeVariant = (status: string): 'success' | 'warning' | 'secondary' | 'destructive' => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'pending':
      return 'warning'
    case 'cancelled':
      return 'destructive'
    default:
      return 'secondary'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'pending':
      return '进行中'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

const attachments = ref<Array<{ id: number; fileName: string; fileType: string; fileSize: number; fileUrl: string; createdAt: string }>>([])

onMounted(() => {
  fetchMedicalRecordDetail()
})

    return { __jsx: () => (
<div className={"vs-sr6gtr min-h-screen bg-gray-50 px-4 py-8"}><div className={"max-w-7xl mx-auto flex justify-center py-20"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>
<><div className={"max-w-7xl mx-auto space-y-6"}><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white rounded-lg p-6 shadow-sm"}><div className={"flex items-center gap-4"}><Button variant={"outline"} size={"icon"} onClick={handleBack}><ArrowLeft className={"w-5 h-5"} /></Button>
<div ><h1 className={"text-2xl font-bold text-gray-900"}>医疗记录详情</h1>
<p className={"text-sm text-gray-500 mt-1"}>就诊编号：
{medicalRecord.value?.id}</p></div></div>
<div className={"flex gap-2"}><Button onClick={handlePrint}><Printer className={"w-4 h-4 mr-2"} />
 打印 </Button></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2 space-y-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-3"}><CardTitle className={"text-lg"}>基本信息</CardTitle>
<Badge className={"text-base px-3 py-1"} variant={getStatusBadgeVariant(medicalRecord.value?.status)}>{getStatusText(medicalRecord.value?.status)}</Badge></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-lg"}><Avatar className={"w-8 h-8"} />
<div ><span className={"text-sm text-gray-500"}>宠物名称</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.petName}</p></div></div>
<div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-lg"}><Clock className={"w-4 h-4 text-gray-400"} />
<div ><span className={"text-sm text-gray-500"}>就诊日期</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.visitDate}</p></div></div>
<div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-lg"}><House className={"w-4 h-4 text-gray-400"} />
<div ><span className={"text-sm text-gray-500"}>科室</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.departmentName}</p></div></div>
<div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-lg"}><User className={"w-4 h-4 text-gray-400"} />
<div ><span className={"text-sm text-gray-500"}>医生</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.doctorName}</p></div></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>SOAP 病历记录</CardTitle></CardHeader>
<CardContent className={"space-y-4"}><div className={"p-4 bg-gray-50 rounded-lg border-l-4 border-green-500"}><div className={"flex items-center gap-3 mb-2"}><span className={"w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold"}>S</span>
<span className={"font-medium text-gray-900"}>主观资料 (Subjective)</span></div>
<p className={"text-sm text-gray-600 leading-relaxed"}>{medicalRecord.value?.symptoms || '无'}</p></div>
<div className={"p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500"}><div className={"flex items-center gap-3 mb-2"}><span className={"w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold"}>O</span>
<span className={"font-medium text-gray-900"}>客观资料 (Objective)</span></div>
<p className={"text-sm text-gray-600 leading-relaxed"}>{medicalRecord.value?.diagnosis || '无'}</p></div>
<div className={"p-4 bg-gray-50 rounded-lg border-l-4 border-amber-500"}><div className={"flex items-center gap-3 mb-2"}><span className={"w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center text-sm font-bold"}>A</span>
<span className={"font-medium text-gray-900"}>评估 (Assessment)</span></div>
<p className={"text-sm text-gray-600 leading-relaxed"}>{medicalRecord.value?.diagnosis || '无'}</p></div>
<div className={"p-4 bg-gray-50 rounded-lg border-l-4 border-purple-500"}><div className={"flex items-center gap-3 mb-2"}><span className={"w-7 h-7 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold"}>P</span>
<span className={"font-medium text-gray-900"}>计划 (Plan)</span></div>
<p className={"text-sm text-gray-600 leading-relaxed"}>{medicalRecord.value?.treatment || '无'}</p></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg flex items-center gap-2"}><File className={"w-5 h-5"} />
 附件列表 </CardTitle></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead >文件名</TableHead>
<TableHead className={"w-28"}>类型</TableHead>
<TableHead className={"w-24"}>大小</TableHead>
<TableHead className={"w-40"}>上传时间</TableHead>
<TableHead className={"w-28 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(attachments.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"font-medium"}>{row.fileName}</TableCell>
<TableCell >{row.fileType}</TableCell>
<TableCell >{(row.fileSize / 1024).toFixed(2)}
 KB</TableCell>
<TableCell className={"text-sm text-gray-500"}>{row.createdAt}</TableCell>
<TableCell className={"text-center"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleDownload(row.fileUrl, row.fileName) }}><Download className={"w-4 h-4 mr-1"} />
 下载 </Button></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>相关处方</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-col items-center justify-center py-10 text-gray-500"}><FileText className={"w-12 h-12 text-gray-300 mb-3"} />
<p >暂无处方记录</p></div>
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>相关检查</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-col items-center justify-center py-10 text-gray-500"}><FileText className={"w-12 h-12 text-gray-300 mb-3"} />
<p >暂无检查记录</p></div></CardContent></Card></div>
<div className={"space-y-6"}><Card ><CardHeader ><CardTitle className={"text-lg"}>就诊摘要</CardTitle></CardHeader>
<CardContent className={"space-y-4"}><div className={"p-3 bg-gray-50 rounded-lg"}><span className={"text-sm text-gray-500"}>就诊日期</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.visitDate}</p></div>
<div className={"p-3 bg-gray-50 rounded-lg"}><span className={"text-sm text-gray-500"}>科室</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.departmentName}</p></div>
<div className={"p-3 bg-gray-50 rounded-lg"}><span className={"text-sm text-gray-500"}>医生</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.doctorName}</p></div>
<div className={"p-3 bg-gray-50 rounded-lg"}><span className={"text-sm text-gray-500"}>状态</span>
<p className={"mt-1"}><Badge variant={getStatusBadgeVariant(medicalRecord.value?.status)}>{getStatusText(medicalRecord.value?.status)}</Badge></p></div>
<div className={"p-3 bg-gray-50 rounded-lg"}><span className={"text-sm text-gray-500"}>复诊日期</span>
<p className={"font-medium text-gray-900"}>{medicalRecord.value?.followUpDate}</p></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>快捷操作</CardTitle></CardHeader>
<CardContent className={"space-y-3"}><Button block={true} onClick={handlePrint}><Printer className={"w-4 h-4 mr-2"} />
 打印病历 </Button>
<Button variant={"outline"} block={true} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回列表 </Button></CardContent></Card></div></div></div></>
null</div>
    ) }
  })
  return __vm.__jsx()
}
