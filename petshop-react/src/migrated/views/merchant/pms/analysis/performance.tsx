// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/analysis/performance.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElRate, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './performance.migrated.css'

export const Performance = PerformancePage
export default function PerformancePage() {
  const __vm = useCompatSetup(() => {
const technicians = ref([
  { id: 1, name: '技师 A', completedCount: 180, avgRating: 4.9, revenue: 58000 },
  { id: 2, name: '技师 B', completedCount: 165, avgRating: 4.8, revenue: 52000 },
  { id: 3, name: '技师 C', completedCount: 150, avgRating: 4.7, revenue: 48000 }
])

    return { __jsx: () => (
<div className={"vs-3kq2vh pms-performance"}><ElCard shadow={"never"} vSlotHeader={() => (<><span className={"title"}>技师绩效</span></>)}><ElTable data={technicians.value} border={true} stripe={true}><ElTableColumn prop={"name"} label={"技师姓名"} width={"150"} />
<ElTableColumn prop={"completedCount"} label={"完成单数"} width={"120"} />
<ElTableColumn prop={"avgRating"} label={"平均评分"} width={"150"} vSlotDefault={({ row }) => (<><ElRate modelValue={row.avgRating} onUpdate={(v) => { row.avgRating = v }} disabled={true} size={"small"} />
<span className={"ml-2"}>{row.avgRating}</span></>)} />
<ElTableColumn prop={"revenue"} label={"创造收入"} width={"150"} vSlotDefault={({ row }) => (<><span className={"text-primary"}>¥
{(row.revenue / 10000).toFixed(2)}
万</span></>)} />
<ElTableColumn label={"绩效排名"} width={"120"} vSlotDefault={({ row, $index }) => (<><ElTag type={$index === 0 ? 'success' : $index === 1 ? 'warning' : 'info'}> TOP 
{$index + 1}</ElTag></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
