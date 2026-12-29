// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/analysis/revenue.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElDescriptions, ElDescriptionsItem } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './revenue.migrated.css'

export const Revenue = RevenuePage
export default function RevenuePage() {
  const __vm = useCompatSetup(() => {
const revenueData = ref({
  serviceRevenue: 358900,
  productRevenue: 100000,
  totalRevenue: 458900,
  growthRate: 15.8
})

    return { __jsx: () => (
<div className={"vs-ge6gef pms-revenue"}><ElCard shadow={"never"} vSlotHeader={() => (<><span className={"title"}>营收分析</span></>)}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"服务收入"}> ¥
{(revenueData.value?.serviceRevenue / 10000).toFixed(2)}
万 </ElDescriptionsItem>
<ElDescriptionsItem label={"商品收入"}> ¥
{(revenueData.value?.productRevenue / 10000).toFixed(2)}
万 </ElDescriptionsItem>
<ElDescriptionsItem label={"总收入"}><span className={"text-primary font-semibold"}> ¥
{(revenueData.value?.totalRevenue / 10000).toFixed(2)}
万 </span></ElDescriptionsItem>
<ElDescriptionsItem label={"环比增长率"}><span className={"text-green-600"}> +
{revenueData.value?.growthRate}
% </span></ElDescriptionsItem></ElDescriptions></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
