// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-records/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Camera } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getServiceRecordDetail, getQualityChecks, type ServiceRecordDTO, type PmsServiceQualityCheck } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const record = ref<ServiceRecordDTO | null>(null)
const loading = ref(false)
const qualityChecks = ref<PmsServiceQualityCheck[]>([])

const recordId = computed(() => {
  return parseInt(route.query.id as string) || 0
})

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    in_progress: 'default',
    completed: 'default',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const fetchRecordDetail = async () => {
  if (!recordId.value) {
    toast.error('记录 ID 无效')
    return
  }

  loading.value = true
  try {
    const data = await getServiceRecordDetail(recordId.value)
    record.value = data
    
    if (data.id) {
      const checks = await getQualityChecks(data.id)
      qualityChecks.value = checks || []
    }
  } catch (error) {
    toast.error('获取服务记录详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getQualityCheckVariant = (passStatus: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<number, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    1: 'default',
    2: 'destructive',
    3: 'outline'
  }
  return map[passStatus] || 'secondary'
}

const getQualityCheckText = (passStatus: number) => {
  const map: Record<number, string> = {
    1: '通过',
    2: '不通过',
    3: '待复查'
  }
  return map[passStatus] || '未知'
}

onMounted(() => {
  fetchRecordDetail()
})

    return { __jsx: () => (
<div className={"vs-1y8q1y p-6 space-y-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回列表 </Button>
<CardTitle >服务记录详情</CardTitle>
{record.value ? (<Badge className={"text-base"} variant={getStatusVariant(record.value?.status)}>{getStatusText(record.value?.status)}</Badge>) : null}</div></CardHeader>
<CardContent >{loading.value ? (<div className={"py-12 text-center"}>加载中...</div>) : ((record.value ? (<div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div ><div className={"text-sm text-gray-500"}>记录编号</div>
<div className={"font-medium"}>{record.value?.recordNo || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>预约编号</div>
<div className={"font-medium"}>{record.value?.appointmentNo || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>用户名称</div>
<div className={"font-medium"}>{record.value?.userName || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>宠物名称</div>
<div className={"font-medium"}>{record.value?.petName || '-'}</div></div>
<div className={"col-span-2"}><div className={"text-sm text-gray-500"}>服务名称</div>
<div className={"font-medium"}>{record.value?.serviceItemName || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>服务技师</div>
<div className={"font-medium"}>{record.value?.technicianName || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>实际时长</div>
<div className={"font-medium"}>{record.value?.actualDuration ? `${record.actualDuration}分钟` : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>开始时间</div>
<div className={"font-medium"}>{record.value?.startTime ? dayjs(record.value?.startTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>结束时间</div>
<div className={"font-medium"}>{record.value?.endTime ? dayjs(record.value?.endTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>质量评分</div>
<div className={"font-medium"}>{record.value?.qualityScore ? `${record.qualityScore.toFixed(1)} / 5` : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>客户满意度</div>
<div className={"font-medium"}>{record.value?.customerSatisfaction ? `${record.customerSatisfaction} / 5` : '-'}</div></div>
{record.value?.serviceResult ? (<div className={"col-span-2"}><div className={"text-sm text-gray-500"}>服务结果</div>
<div className={"font-medium"}>{record.value?.serviceResult}</div></div>) : null}</div>
<Tabs defaultValue={"before-photos"}><TabsList ><TabsTrigger value={"before-photos"}>服务前照片</TabsTrigger>
<TabsTrigger value={"after-photos"}>服务后照片</TabsTrigger>
<TabsTrigger value={"quality-checks"}>质量检查</TabsTrigger>
<TabsTrigger value={"feedback"}>客户反馈</TabsTrigger></TabsList>
<TabsContent className={"space-y-4 mt-4"} value={"before-photos"}>{record.value?.beforePhotos && record.value?.beforePhotos.length > 0 ? (<div className={"grid grid-cols-3 gap-4"}>{(record.value?.beforePhotos)?.map((photo, index) => (<img className={"w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"} key={index} src={photo} />))}</div>) : (<div className={"py-8 text-center text-gray-500"}>暂无服务前照片</div>)}
null</TabsContent>
<TabsContent className={"space-y-4 mt-4"} value={"after-photos"}>{record.value?.afterPhotos && record.value?.afterPhotos.length > 0 ? (<div className={"grid grid-cols-3 gap-4"}>{(record.value?.afterPhotos)?.map((photo, index) => (<img className={"w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"} key={index} src={photo} />))}</div>) : (<div className={"py-8 text-center text-gray-500"}>暂无服务后照片</div>)}
null</TabsContent>
<TabsContent className={"space-y-4 mt-4"} value={"quality-checks"}>{qualityChecks.value?.length > 0 ? (<div className={"border rounded-lg overflow-hidden"}><Table ><TableHeader ><TableRow ><TableHead >检查日期</TableHead>
<TableHead >检查类型</TableHead>
<TableHead >总分</TableHead>
<TableHead >检查结果</TableHead>
<TableHead >检查人 ID</TableHead>
<TableHead >发现问题</TableHead>
<TableHead >改进建议</TableHead></TableRow></TableHeader>
<TableBody >{(qualityChecks.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.checkDate}</TableCell>
<TableCell >{row.checkType}</TableCell>
<TableCell >{row.totalScore?.toFixed(1) || '-'}</TableCell>
<TableCell ><Badge variant={getQualityCheckVariant(row.passStatus)}>{getQualityCheckText(row.passStatus)}</Badge></TableCell>
<TableCell >{row.inspectorId}</TableCell>
<TableCell className={"max-w-48 truncate"}>{row.issuesFound}</TableCell>
<TableCell >{row.improvementSuggestions || '-'}</TableCell></TableRow>))}</TableBody></Table></div>) : (<div className={"py-8 text-center text-gray-500"}>暂无质量检查记录</div>)}
null</TabsContent>
<TabsContent className={"space-y-4 mt-4"} value={"feedback"}><div className={"space-y-4"}><div ><div className={"text-sm text-gray-500"}>满意度评分</div>
<div className={"font-medium text-lg"}>{record.value?.customerSatisfaction ? `${record.customerSatisfaction} / 5` : '-'}</div></div>
{record.value?.serviceResult ? (<div ><div className={"text-sm text-gray-500"}>服务结果说明</div>
<div className={"font-medium"}>{record.value?.serviceResult}</div></div>) : null}</div></TabsContent></Tabs></div>) : (<div className={"py-12 text-center text-gray-500"}>暂无服务记录数据</div>)))}
{record.value ? (<div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div ><div className={"text-sm text-gray-500"}>记录编号</div>
<div className={"font-medium"}>{record.value?.recordNo || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>预约编号</div>
<div className={"font-medium"}>{record.value?.appointmentNo || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>用户名称</div>
<div className={"font-medium"}>{record.value?.userName || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>宠物名称</div>
<div className={"font-medium"}>{record.value?.petName || '-'}</div></div>
<div className={"col-span-2"}><div className={"text-sm text-gray-500"}>服务名称</div>
<div className={"font-medium"}>{record.value?.serviceItemName || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>服务技师</div>
<div className={"font-medium"}>{record.value?.technicianName || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>实际时长</div>
<div className={"font-medium"}>{record.value?.actualDuration ? `${record.actualDuration}分钟` : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>开始时间</div>
<div className={"font-medium"}>{record.value?.startTime ? dayjs(record.value?.startTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>结束时间</div>
<div className={"font-medium"}>{record.value?.endTime ? dayjs(record.value?.endTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>质量评分</div>
<div className={"font-medium"}>{record.value?.qualityScore ? `${record.qualityScore.toFixed(1)} / 5` : '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>客户满意度</div>
<div className={"font-medium"}>{record.value?.customerSatisfaction ? `${record.customerSatisfaction} / 5` : '-'}</div></div>
{record.value?.serviceResult ? (<div className={"col-span-2"}><div className={"text-sm text-gray-500"}>服务结果</div>
<div className={"font-medium"}>{record.value?.serviceResult}</div></div>) : null}</div>
<Tabs defaultValue={"before-photos"}><TabsList ><TabsTrigger value={"before-photos"}>服务前照片</TabsTrigger>
<TabsTrigger value={"after-photos"}>服务后照片</TabsTrigger>
<TabsTrigger value={"quality-checks"}>质量检查</TabsTrigger>
<TabsTrigger value={"feedback"}>客户反馈</TabsTrigger></TabsList>
<TabsContent className={"space-y-4 mt-4"} value={"before-photos"}>{record.value?.beforePhotos && record.value?.beforePhotos.length > 0 ? (<div className={"grid grid-cols-3 gap-4"}>{(record.value?.beforePhotos)?.map((photo, index) => (<img className={"w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"} key={index} src={photo} />))}</div>) : (<div className={"py-8 text-center text-gray-500"}>暂无服务前照片</div>)}
null</TabsContent>
<TabsContent className={"space-y-4 mt-4"} value={"after-photos"}>{record.value?.afterPhotos && record.value?.afterPhotos.length > 0 ? (<div className={"grid grid-cols-3 gap-4"}>{(record.value?.afterPhotos)?.map((photo, index) => (<img className={"w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"} key={index} src={photo} />))}</div>) : (<div className={"py-8 text-center text-gray-500"}>暂无服务后照片</div>)}
null</TabsContent>
<TabsContent className={"space-y-4 mt-4"} value={"quality-checks"}>{qualityChecks.value?.length > 0 ? (<div className={"border rounded-lg overflow-hidden"}><Table ><TableHeader ><TableRow ><TableHead >检查日期</TableHead>
<TableHead >检查类型</TableHead>
<TableHead >总分</TableHead>
<TableHead >检查结果</TableHead>
<TableHead >检查人 ID</TableHead>
<TableHead >发现问题</TableHead>
<TableHead >改进建议</TableHead></TableRow></TableHeader>
<TableBody >{(qualityChecks.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.checkDate}</TableCell>
<TableCell >{row.checkType}</TableCell>
<TableCell >{row.totalScore?.toFixed(1) || '-'}</TableCell>
<TableCell ><Badge variant={getQualityCheckVariant(row.passStatus)}>{getQualityCheckText(row.passStatus)}</Badge></TableCell>
<TableCell >{row.inspectorId}</TableCell>
<TableCell className={"max-w-48 truncate"}>{row.issuesFound}</TableCell>
<TableCell >{row.improvementSuggestions || '-'}</TableCell></TableRow>))}</TableBody></Table></div>) : (<div className={"py-8 text-center text-gray-500"}>暂无质量检查记录</div>)}
null</TabsContent>
<TabsContent className={"space-y-4 mt-4"} value={"feedback"}><div className={"space-y-4"}><div ><div className={"text-sm text-gray-500"}>满意度评分</div>
<div className={"font-medium text-lg"}>{record.value?.customerSatisfaction ? `${record.customerSatisfaction} / 5` : '-'}</div></div>
{record.value?.serviceResult ? (<div ><div className={"text-sm text-gray-500"}>服务结果说明</div>
<div className={"font-medium"}>{record.value?.serviceResult}</div></div>) : null}</div></TabsContent></Tabs></div>) : (<div className={"py-12 text-center text-gray-500"}>暂无服务记录数据</div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
