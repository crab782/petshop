// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-records/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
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
const route = getRoute()
const router = getRouter()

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
<Badge className={"text-base"} variant={getStatusVariant(record.value?.status)}>{getStatusText(record.value?.status)}</Badge></div></CardHeader>
<CardContent ><div className={"py-12 text-center"}>加载中...</div>
null
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
