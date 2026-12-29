// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medicine/prescription.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElTable, ElTableColumn } from '@/migration/compat/element'
import './prescription.migrated.css'
import { ref } from '@/migration/compat'


export const Prescription = PrescriptionPage
export default function PrescriptionPage() {
  const __vm = useCompatSetup(() => {
const prescriptions = ref([
  {
    id: 1,
    petName: '小白',
    doctorName: '李医生',
    medicineCount: 3,
    totalPrice: 150.00,
    status: 'completed',
    createTime: '2024-01-15 10:30'
  }
])

    return { __jsx: () => (
<div className={"vs-iaua6t medicine-prescription"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>处方管理</h2>
<ElCard ><ElTable data={prescriptions.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"petName"} label={"宠物名称"} />
<ElTableColumn prop={"doctorName"} label={"医生"} />
<ElTableColumn prop={"medicineCount"} label={"药品数量"} />
<ElTableColumn prop={"totalPrice"} label={"总金额"} vSlotDefault={({ row }) => (<>¥
{row.totalPrice.toFixed(2)}</>)} />
<ElTableColumn prop={"status"} label={"状态"} />
<ElTableColumn prop={"createTime"} label={"创建时间"} />
<ElTableColumn label={"操作"} width={"150"} vSlotDefault={({ row }) => (<><ElButton size={"small"} onClick={(e) => { console.log('查看详情', row) }}>查看</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
