// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medicine/stock.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElDescriptions, ElDescriptionsItem, ElTable, ElTableColumn } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import './stock.migrated.css'
import { ref } from '@/migration/compat'


export const Stock = StockPage
export default function StockPage() {
  const __vm = useCompatSetup(() => {
const stock = ref({
  medicineName: '阿莫西林',
  currentStock: 100,
  minStock: 20,
  maxStock: 500,
  unit: '盒',
  history: [
    { date: '2024-01-15', change: -10, reason: '处方使用', balance: 100 },
    { date: '2024-01-14', change: 50, reason: '采购入库', balance: 110 }
  ]
})

    return { __jsx: () => (
<div className={"vs-l9z9m3 medicine-stock"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>药品库存</h2>
<ElCard className={"mb-6"}><ElDescriptions title={"库存信息"} column={2} border={true}><ElDescriptionsItem label={"药品名称"}>{stock.value?.medicineName}</ElDescriptionsItem>
<ElDescriptionsItem label={"当前库存"}>{stock.value?.currentStock}
 
{stock.value?.unit}</ElDescriptionsItem>
<ElDescriptionsItem label={"最低库存"}>{stock.value?.minStock}
 
{stock.value?.unit}</ElDescriptionsItem>
<ElDescriptionsItem label={"最高库存"}>{stock.value?.maxStock}
 
{stock.value?.unit}</ElDescriptionsItem></ElDescriptions></ElCard>
<ElCard vSlotHeader={({ row }) => (<><h3 className={"text-lg font-semibold"}>库存变动记录</h3></>)}><ElTable data={stock.value?.history} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"date"} label={"日期"} />
<ElTableColumn prop={"change"} label={"变动数量"} vSlotDefault={({ row }) => (<><span className={cn("", row.change > 0 ? 'text-green-600' : 'text-red-600')}>{row.change > 0 ? '+' : ''}
{row.change}</span></>)} />
<ElTableColumn prop={"reason"} label={"原因"} />
<ElTableColumn prop={"balance"} label={"结存"} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
