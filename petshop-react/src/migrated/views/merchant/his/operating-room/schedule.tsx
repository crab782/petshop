// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/operating-room/schedule.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDatePicker, ElForm, ElFormItem, ElOption, ElSelect, ElTable, ElTableColumn } from '@/migration/compat/element'
import './schedule.migrated.css'
import { ref } from '@/migration/compat'


export const Schedule = SchedulePage
export default function SchedulePage() {
  const __vm = useCompatSetup(() => {
const schedule = ref([
  {
    id: 1,
    petName: '小白',
    surgeryName: '绝育手术',
    startTime: '2024-01-15 10:00',
    endTime: '2024-01-15 12:00',
    doctorName: '李医生'
  }
])

const handleSubmit = () => {
  console.log('提交排班')
}

    return { __jsx: () => (
<div className={"vs-825skb operating-room-schedule"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>手术排班</h2>
<ElCard className={"mb-6"}><ElForm label-width={"120px"}><ElFormItem label={"手术室"}><ElSelect placeholder={"请选择手术室"}><ElOption label={"手术室 A"} value={"1"} />
<ElOption label={"手术室 B"} value={"2"} /></ElSelect></ElFormItem>
<ElFormItem label={"日期"}><ElDatePicker type={"date"} placeholder={"选择日期"} /></ElFormItem></ElForm></ElCard>
<ElCard vSlotHeader={({ row }) => (<><div className={"flex justify-between"}><h3 className={"text-lg font-semibold"}>排班列表</h3>
<ElButton type={"primary"} size={"small"} onClick={handleSubmit}>添加排班</ElButton></div></>)}><ElTable data={schedule.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"petName"} label={"宠物名称"} />
<ElTableColumn prop={"surgeryName"} label={"手术名称"} />
<ElTableColumn prop={"startTime"} label={"开始时间"} />
<ElTableColumn prop={"endTime"} label={"结束时间"} />
<ElTableColumn prop={"doctorName"} label={"医生"} />
<ElTableColumn label={"操作"} width={"150"} vSlotDefault={({ row }) => (<><ElButton size={"small"} type={"danger"} onClick={(e) => { console.log('删除', row) }}>删除</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
