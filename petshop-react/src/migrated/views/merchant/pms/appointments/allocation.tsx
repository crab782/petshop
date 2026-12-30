// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/appointments/allocation.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElOption, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './allocation.migrated.css'

export const Allocation = AllocationPage
export default function AllocationPage() {
  const __vm = useCompatSetup(() => {
interface Appointment {
  id: number
  appointmentNo: string
  userName: string
  petName: string
  serviceName: string
  appointmentTime: string
  technicianName?: string
}

const appointments = ref<Appointment[]>([
  {
    id: 1,
    appointmentNo: 'APT202401001',
    userName: '张三',
    petName: '小白',
    serviceName: '宠物洗澡',
    appointmentTime: '2024-01-15 10:00'
  },
  {
    id: 2,
    appointmentNo: 'APT202401002',
    userName: '李四',
    petName: '小黑',
    serviceName: '宠物美容',
    appointmentTime: '2024-01-15 14:00'
  }
])

const technicians = ref([
  { id: 1, name: '技师 A', status: 'available' },
  { id: 2, name: '技师 B', status: 'busy' },
  { id: 3, name: '技师 C', status: 'available' }
])

const handleAllocate = (appointment: Appointment, technicianId: number) => {
  console.log('分配预约:', appointment, '给技师:', technicianId)
}

    return { __jsx: () => (
<div className={"vs-9128cb pms-appointments-allocation"}><ElCard shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><span className={"title"}>预约分配</span></div></>)}><div className={"allocation-container"}><div className={"appointments-panel"}><h3 >待分配预约</h3>
<ElTable data={appointments.value} border={true} stripe={true}><ElTableColumn prop={"appointmentNo"} label={"预约编号"} width={"150"} />
<ElTableColumn label={"用户信息"} width={"150"} vSlotDefault={({ row }) => (<>{row.userName}
 (
{row.petName}
) </>)} />
<ElTableColumn prop={"serviceName"} label={"服务项目"} width={"150"} />
<ElTableColumn prop={"appointmentTime"} label={"预约时间"} width={"160"} />
<ElTableColumn prop={"technicianName"} label={"已分配技师"} width={"120"} vSlotDefault={({ row }) => (<>{row.technicianName || '未分配'}</>)} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElSelect modelValue={row.technicianName} onUpdate={(v) => { row.technicianName = v }} placeholder={"选择技师"} size={"small"} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(technicians.value)?.map((tech) => (<ElOption key={tech.id} label={tech.name} value={tech.name} disabled={tech.status === 'busy'} />))}</ElSelect>
<ElButton type={"primary"} size={"small"} onClick={(e) => { handleAllocate(row, 1) }}> 分配 </ElButton></>)} /></ElTable></div>
<div className={"technicians-panel mt-4"}><h3 >技师状态</h3>
<ElTable data={technicians.value} border={true} stripe={true}><ElTableColumn prop={"name"} label={"技师姓名"} width={"150"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'available' ? 'success' : 'warning'}>{row.status === 'available' ? '空闲' : '忙碌'}</ElTag></>)} /></ElTable></div></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
