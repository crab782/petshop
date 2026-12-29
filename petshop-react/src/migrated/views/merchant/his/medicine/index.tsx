// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medicine/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import './index.migrated.css'
import { ref } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const medicines = ref([
  {
    id: 1,
    name: '阿莫西林',
    type: '抗生素',
    specification: '0.5g*24 粒',
    price: 25.00,
    stock: 100,
    status: 'available'
  },
  {
    id: 2,
    name: '布洛芬',
    type: '止痛药',
    specification: '0.2g*20 粒',
    price: 15.00,
    stock: 50,
    status: 'available'
  }
])

    return { __jsx: () => (
<div className={"vs-ffdlxt medicine-list"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>药品列表</h2>
<ElCard ><ElTable data={medicines.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"药品名称"} />
<ElTableColumn prop={"type"} label={"类型"} />
<ElTableColumn prop={"specification"} label={"规格"} />
<ElTableColumn prop={"price"} label={"价格"} vSlotDefault={({ row }) => (<>¥
{row.price.toFixed(2)}</>)} />
<ElTableColumn prop={"stock"} label={"库存"} />
<ElTableColumn prop={"status"} label={"状态"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'available' ? 'success' : 'danger'}>{row.status === 'available' ? '有货' : '缺货'}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"200"} vSlotDefault={({ row }) => (<><ElButton size={"small"} onClick={(e) => { console.log('查看详情', row) }}>查看</ElButton>
<ElButton size={"small"} type={"primary"} onClick={(e) => { console.log('编辑', row) }}>编辑</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
