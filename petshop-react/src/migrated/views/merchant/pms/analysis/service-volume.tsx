// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/analysis/service-volume.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElProgress, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './service-volume.migrated.css'

export const ServiceVolume = ServiceVolumePage
export default function ServiceVolumePage() {
  const __vm = useCompatSetup(() => {
const serviceVolumeData = ref([
  { service: '宠物洗澡', count: 520, percentage: 35 },
  { service: '宠物美容', count: 380, percentage: 26 },
  { service: '宠物医疗', count: 280, percentage: 19 },
  { service: '宠物寄养', count: 180, percentage: 12 },
  { service: '其他', count: 120, percentage: 8 }
])

    return { __jsx: () => (
<div className={"vs-98h3tn pms-service-volume"}><ElCard shadow={"never"} vSlotHeader={({ row }) => (<><span className={"title"}>服务量分析</span></>)}><ElTable data={serviceVolumeData.value} border={true} stripe={true}><ElTableColumn prop={"service"} label={"服务项目"} width={"200"} />
<ElTableColumn prop={"count"} label={"服务次数"} width={"150"} />
<ElTableColumn prop={"percentage"} label={"占比"} width={"150"} vSlotDefault={({ row }) => (<><div className={"progress-container"}><ElProgress percentage={row.percentage} showText={false} />
<span className={"ml-2"}>{row.percentage}
%</span></div></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
