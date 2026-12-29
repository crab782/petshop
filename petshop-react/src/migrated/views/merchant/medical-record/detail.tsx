// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/medical-record/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, User, PawPrint, Calendar, FileText, ClipboardList, Package, BedDouble, Scissors } from '@/migration/compat/icons'
import { getMedicalRecordDetail, type MedicalRecordDetail } from '@/api/medical-record'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import './detail.migrated.css'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const record = ref<MedicalRecordDetail | null>(null)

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

const loadRecord = async () => {
  const recordId = route.params.id as string
  if (!recordId) {
    toast.error('病历ID不存在')
    router.back()
    return
  }

  loading.value = true
  try {
    record.value = await getMedicalRecordDetail(parseInt(recordId))
  } catch (error) {
    toast.error('加载病历详情失败')
    console.error('加载病历详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadRecord()
})

    return { __jsx: () => (
<div className={"vs-4quljo medical-record-detail p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>病历详情</h2></div></div>
<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div>
    ) }
  })
  return __vm.__jsx()
}
