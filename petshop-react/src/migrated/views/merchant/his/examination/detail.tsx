// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/examination/detail.vue */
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

const examination = ref({
  id: 1,
  petName: '小白',
  examinationType: '血液检查',
  examinationItem: '血常规',
  result: '白细胞偏高',
  status: 'completed',
  createTime: '2024-01-15 10:30'
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待检查', variant: 'outline' },
  in_progress: { text: '检查中', variant: 'secondary' },
  completed: { text: '已完成', variant: 'default' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, variant: 'outline' as const }
}

    return { __jsx: () => (
<div className={"vs-immj0j p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>检查检验详情</h2>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
<Card ><CardContent className={"p-6"}><div className={"space-y-6"}><div className={"border-b pb-3"}><h3 className={"text-lg font-semibold text-gray-800"}>基本信息</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物名称</span>
<span className={"text-sm text-gray-900"}>{examination.value?.petName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>检查类型</span>
<span className={"text-sm text-gray-900"}>{examination.value?.examinationType}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>检查项目</span>
<span className={"text-sm text-gray-900"}>{examination.value?.examinationItem}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>状态</span>
<Badge variant={getStatus(examination.value?.status).variant}>{getStatus(examination.value?.status).text}</Badge></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>创建时间</span>
<span className={"text-sm text-gray-900"}>{examination.value?.createTime}</span></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>检查结果</h3></div>
<div ><p className={"text-sm text-gray-900"}>{examination.value?.result}</p></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
