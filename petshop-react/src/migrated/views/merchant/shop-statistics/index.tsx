// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-statistics/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElCol, ElRow } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const stats = ref({
  todayOrders: 0,
  todayRevenue: 0
})

    return { __jsx: () => (
<div className={"vs-3x2zli shop-statistics-container"}><h2 >店铺统计</h2>
<ElRow gutter={20}><ElCol span={6}><ElCard vSlotHeader={() => (<>今日订单</>)}><div className={"stat-value"}>{stats.value?.todayOrders}</div></ElCard></ElCol>
<ElCol span={6}><ElCard vSlotHeader={() => (<>今日收入</>)}><div className={"stat-value"}>¥
{stats.value?.todayRevenue}</div></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
