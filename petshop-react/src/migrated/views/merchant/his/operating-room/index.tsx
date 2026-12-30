// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/operating-room/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import './index.migrated.css'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const operatingRooms = ref([
  {
    id: 1,
    name: '手术室 A',
    type: '普通手术室',
    status: 'available',
    capacity: 1
  },
  {
    id: 2,
    name: '手术室 B',
    type: '无菌手术室',
    status: 'in_use',
    capacity: 1
  }
])

    return { __jsx: () => (
<div className={"vs-ybi2ta operating-room-list"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>手术室列表</h2>
<ElCard ><ElTable data={operatingRooms.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"手术室名称"} />
<ElTableColumn prop={"type"} label={"类型"} />
<ElTableColumn prop={"status"} label={"状态"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'available' ? 'success' : 'warning'}>{row.status === 'available' ? '可用' : row.status === 'in_use' ? '使用中' : '维护中'}</ElTag></>)} />
<ElTableColumn prop={"capacity"} label={"容量"} />
<ElTableColumn label={"操作"} width={"250"} vSlotDefault={({ row }) => (<><ElButton size={"small"} onClick={(e) => { console.log('查看详情', row) }}>查看</ElButton>
<ElButton size={"small"} type={"primary"} onClick={(e) => { $router.push(`/merchant/his/operating-room/schedule/${row.id}`) }}>排班</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
