// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/hospitalization/detail.vue */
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
const hospitalization = ref({
  id: 1,
  petName: '小白',
  ownerName: '张先生',
  ownerPhone: '13800138000',
  roomNumber: 'A101',
  bedNumber: '01',
  admissionDate: '2024-01-15',
  expectedDischargeDate: '2024-01-20',
  status: 'hospitalized',
  notes: '需要特别护理'
})

    return { __jsx: () => (
<div className={"vs-qtfzmy hospitalization-detail"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>住院详情</h2>
<ElCard ><ElDescriptions title={"基本信息"} column={2} border={true}><ElDescriptionsItem label={"宠物名称"}>{hospitalization.value?.petName}</ElDescriptionsItem>
<ElDescriptionsItem label={"主人姓名"}>{hospitalization.value?.ownerName}</ElDescriptionsItem>
<ElDescriptionsItem label={"联系电话"}>{hospitalization.value?.ownerPhone}</ElDescriptionsItem>
<ElDescriptionsItem label={"房间号"}>{hospitalization.value?.roomNumber}</ElDescriptionsItem>
<ElDescriptionsItem label={"床位号"}>{hospitalization.value?.bedNumber}</ElDescriptionsItem>
<ElDescriptionsItem label={"入院日期"}>{hospitalization.value?.admissionDate}</ElDescriptionsItem>
<ElDescriptionsItem label={"预计出院日期"}>{hospitalization.value?.expectedDischargeDate}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}>{hospitalization.value?.status}</ElDescriptionsItem></ElDescriptions>
<ElDivider >备注信息</ElDivider>
<ElDescriptions column={1} border={true}><ElDescriptionsItem label={"备注"}>{hospitalization.value?.notes}</ElDescriptionsItem></ElDescriptions>
<div className={"mt-6"}><ElButton onClick={(e) => { $router.back() }}>返回</ElButton>
<ElButton type={"danger"}>办理出院</ElButton></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
