// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/analysis/popularity.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElProgress, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './popularity.migrated.css'

export const Popularity = PopularityPage
export default function PopularityPage() {
  const __vm = useCompatSetup(() => {
const popularityData = ref([
  { service: '宠物洗澡', views: 5200, bookings: 520, conversionRate: 10 },
  { service: '宠物美容', views: 3800, bookings: 380, conversionRate: 10 },
  { service: '宠物医疗', views: 2800, bookings: 280, conversionRate: 10 },
  { service: '宠物寄养', views: 1800, bookings: 180, conversionRate: 10 },
  { service: '宠物训练', views: 1200, bookings: 120, conversionRate: 10 }
])

    return { __jsx: () => (
<div className={"vs-6ukae0 pms-popularity"}><ElCard shadow={"never"} vSlotHeader={({ row, $index }) => (<><span className={"title"}>项目热度</span></>)}><ElTable data={popularityData.value} border={true} stripe={true}><ElTableColumn prop={"service"} label={"服务项目"} width={"200"} />
<ElTableColumn prop={"views"} label={"浏览量"} width={"120"} />
<ElTableColumn prop={"bookings"} label={"预约量"} width={"120"} />
<ElTableColumn prop={"conversionRate"} label={"转化率"} width={"150"} vSlotDefault={({ row, $index }) => (<><ElProgress percentage={row.conversionRate} showText={false} />
<span className={"ml-2"}>{row.conversionRate}
%</span></>)} />
<ElTableColumn label={"热度排名"} width={"120"} vSlotDefault={({ row, $index }) => (<><ElTag type={$index < 3 ? 'warning' : 'info'}> TOP 
{$index + 1}</ElTag></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
