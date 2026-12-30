// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/analysis/satisfaction.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElProgress, ElRate, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './satisfaction.migrated.css'

export const Satisfaction = SatisfactionPage
export default function SatisfactionPage() {
  const __vm = useCompatSetup(() => {
const satisfactionData = ref({
  avgRating: 4.8,
  totalReviews: 1258,
  distribution: [
    { stars: 5, count: 980, percentage: 78 },
    { stars: 4, count: 200, percentage: 16 },
    { stars: 3, count: 50, percentage: 4 },
    { stars: 2, count: 18, percentage: 1.4 },
    { stars: 1, count: 10, percentage: 0.6 }
  ]
})

    return { __jsx: () => (
<div className={"vs-2omni9 pms-satisfaction"}><ElCard shadow={"never"} vSlotHeader={() => (<><span className={"title"}>满意度分析</span></>)}><div className={"satisfaction-overview mb-4"}><div className={"avg-rating"}><div className={"rating-value"}>{satisfactionData.value?.avgRating}</div>
<div className={"rating-stars"}><ElRate modelValue={satisfactionData.value?.avgRating} onUpdate={(v) => { satisfactionData.value.avgRating = v }} disabled={true} /></div>
<div className={"rating-count"}>共 
{satisfactionData.value?.totalReviews}
 条评价</div></div></div>
<ElTable data={satisfactionData.value?.distribution} border={true} stripe={true}><ElTableColumn label={"评分"} width={"150"} vSlotDefault={({ row }) => (<><div className={"flex items-center gap-2"}><span >{row.stars}
星</span>
<ElRate modelValue={row.stars} onUpdate={(v) => { row.stars = v }} disabled={true} size={"small"} /></div></>)} />
<ElTableColumn prop={"count"} label={"评价数"} width={"150"} />
<ElTableColumn prop={"percentage"} label={"占比"} width={"200"} vSlotDefault={({ row }) => (<><ElProgress percentage={row.percentage} showText={false} />
<span className={"ml-2"}>{row.percentage}
%</span></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
