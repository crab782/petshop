// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/hospitalization/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import './index.migrated.css'
import { ref } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const hospitalizations = ref([
  {
    id: 1,
    petName: '小白',
    ownerName: '张先生',
    roomNumber: 'A101',
    bedNumber: '01',
    admissionDate: '2024-01-15',
    status: 'hospitalized'
  }
])

    return { __jsx: () => (
<div className={"vs-opfa15 hospitalization-list"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>住院列表</h2>
<ElCard ><ElTable data={hospitalizations.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"petName"} label={"宠物名称"} />
<ElTableColumn prop={"ownerName"} label={"主人"} />
<ElTableColumn prop={"roomNumber"} label={"房间号"} />
<ElTableColumn prop={"bedNumber"} label={"床位号"} />
<ElTableColumn prop={"admissionDate"} label={"入院日期"} />
<ElTableColumn prop={"status"} label={"状态"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'hospitalized' ? 'success' : 'info'}>{row.status === 'hospitalized' ? '住院中' : '已出院'}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"200"} vSlotDefault={({ row }) => (<><ElButton size={"small"} onClick={(e) => { console.log('查看详情', row) }}>查看</ElButton>
{row.status === 'hospitalized' ? (<ElButton size={"small"} type={"danger"} onClick={(e) => { console.log('办理出院', row) }}> 出院 </ElButton>) : null}</>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
