// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/operating-room/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDivider } from '@/migration/compat/element'
import './detail.migrated.css'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const operatingRoom = ref({
  id: 1,
  name: '手术室 A',
  type: '普通手术室',
  status: 'available',
  capacity: 1,
  equipment: '无影灯、麻醉机、监护仪'
})

    return { __jsx: () => (
<div className={"vs-ubpi0b operating-room-detail"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>手术室详情</h2>
<ElCard ><ElDescriptions title={"基本信息"} column={2} border={true}><ElDescriptionsItem label={"手术室名称"}>{operatingRoom.value?.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"类型"}>{operatingRoom.value?.type}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}>{operatingRoom.value?.status}</ElDescriptionsItem>
<ElDescriptionsItem label={"容量"}>{operatingRoom.value?.capacity}</ElDescriptionsItem></ElDescriptions>
<ElDivider >设备信息</ElDivider>
<ElDescriptions column={1} border={true}><ElDescriptionsItem label={"设备"}>{operatingRoom.value?.equipment}</ElDescriptionsItem></ElDescriptions>
<div className={"mt-6"}><ElButton onClick={(e) => { $router.back() }}>返回</ElButton></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
