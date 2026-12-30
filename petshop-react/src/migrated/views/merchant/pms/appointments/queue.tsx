// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/appointments/queue.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './queue.migrated.css'

export const Queue = QueuePage
export default function QueuePage() {
  const __vm = useCompatSetup(() => {
interface QueueItem {
  id: number
  queueNo: string
  userName: string
  petName: string
  serviceName: string
  waitTime: number
  status: 'waiting' | 'calling' | 'completed'
}

const queueList = ref<QueueItem[]>([
  {
    id: 1,
    queueNo: 'Q001',
    userName: '张三',
    petName: '小白',
    serviceName: '宠物洗澡',
    waitTime: 15,
    status: 'calling'
  },
  {
    id: 2,
    queueNo: 'Q002',
    userName: '李四',
    petName: '小黑',
    serviceName: '宠物美容',
    waitTime: 30,
    status: 'waiting'
  }
])

const statusMap: Record<string, { label: string, type: string }> = {
  waiting: { label: '等待中', type: 'info' },
  calling: { label: '叫号中', type: 'warning' },
  completed: { label: '已完成', type: 'success' }
}

const handleCallNext = () => {
  console.log('叫下一个')
}

const handleRepeatCall = () => {
  console.log('重复叫号')
}

    return { __jsx: () => (
<div className={"vs-lwpzpi pms-appointments-queue"}><ElCard shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><span className={"title"}>预约排队</span>
<ElButton type={"primary"} onClick={handleCallNext}>叫下一个</ElButton></div></>)}><ElTable data={queueList.value} border={true} stripe={true}><ElTableColumn prop={"queueNo"} label={"排队号"} width={"100"} />
<ElTableColumn label={"用户信息"} width={"200"} vSlotDefault={({ row }) => (<>{row.userName}
 (
{row.petName}
) </>)} />
<ElTableColumn prop={"serviceName"} label={"服务项目"} width={"150"} />
<ElTableColumn prop={"waitTime"} label={"等待时间"} width={"100"} vSlotDefault={({ row }) => (<>{row.waitTime}
分钟 </>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusMap[row.status]?.type}>{statusMap[row.status]?.label}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"150"} fixed={"right"} vSlotDefault={({ row }) => (<>{row.status === 'waiting' ? (<ElButton link={true} type={"primary"} onClick={handleRepeatCall}> 叫号 </ElButton>) : null}</>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
