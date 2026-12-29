// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/treatment/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const treatment = ref({
  id: 1,
  petName: '小白',
  doctorName: '李医生',
  diagnosis: '上呼吸道感染',
  treatmentPlan: '抗生素治疗',
  prescription: '阿莫西林',
  status: 'in_progress',
  createTime: '2024-01-15 10:30'
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待接诊', variant: 'outline' },
  in_progress: { text: '治疗中', variant: 'secondary' },
  completed: { text: '已完成', variant: 'default' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, variant: 'outline' as const }
}

    return { __jsx: () => (
<div className={"vs-n7p82s p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>诊疗详情</h2>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
<Card ><CardContent className={"p-6"}><div className={"space-y-6"}><div className={"border-b pb-3"}><h3 className={"text-lg font-semibold text-gray-800"}>基本信息</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物名称</span>
<span className={"text-sm text-gray-900"}>{treatment.value?.petName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>诊疗医生</span>
<span className={"text-sm text-gray-900"}>{treatment.value?.doctorName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>状态</span>
<Badge variant={getStatus(treatment.value?.status).variant}>{getStatus(treatment.value?.status).text}</Badge></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>创建时间</span>
<span className={"text-sm text-gray-900"}>{treatment.value?.createTime}</span></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>诊疗信息</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>诊断:</span>
<p className={"text-sm text-gray-900 mt-1"}>{treatment.value?.diagnosis}</p></div>
<div ><span className={"text-sm font-medium text-gray-600"}>治疗方案:</span>
<p className={"text-sm text-gray-900 mt-1"}>{treatment.value?.treatmentPlan}</p></div>
<div ><span className={"text-sm font-medium text-gray-600"}>处方:</span>
<p className={"text-sm text-gray-900 mt-1"}>{treatment.value?.prescription}</p></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
