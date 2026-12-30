// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/appointments/allocation.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, User } from '@/migration/compat/icons'
import { getTechnicianList, allocateTechnician } from '@/api/merchant/pms/appointment'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import dayjs from 'dayjs'

export const Allocation = AllocationPage
export default function AllocationPage() {
  const __vm = useCompatSetup(() => {
interface Technician {
  id: number
  name: string
  skill: string
  currentLoad: number
  maxLoad: number
  status: 'available' | 'busy' | 'resting'
  avatar: string
  rating: number
}

interface Appointment {
  appointmentId: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianId?: number
}

const technicianList = ref<Technician[]>([])
const appointmentList = ref<Appointment[]>([])
const loading = ref(false)
const selectedTechnician = ref<number | null>(null)
const selectedAppointment = ref<number | null>(null)
const filterStatus = ref('pending')
const searchQuery = ref('')

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  available: { label: '空闲', color: 'text-green-700', bg: 'bg-green-100' },
  busy: { label: '忙碌', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  resting: { label: '休息', color: 'text-gray-700', bg: 'bg-gray-100' }
}

const filteredTechnicians = ref<Technician[]>([])

const fetchTechnicians = async () => {
  loading.value = true
  try {
    const res = await getTechnicianList()
    technicianList.value = res || []
    filteredTechnicians.value = technicianList.value
  } catch (error) {
    console.error('获取技师列表失败:', error)
    toast.error('获取技师列表失败')
    technicianList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (!searchQuery.value) {
    filteredTechnicians.value = technicianList.value
    return
  }
  filteredTechnicians.value = technicianList.value.filter(t =>
    t.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    t.skill.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
}

const handleAllocate = async (technicianId: number) => {
  if (!selectedAppointment.value) {
    toast.warning('请先选择需要分配的预约')
    return
  }
  try {
    await allocateTechnician({
      appointmentId: selectedAppointment.value,
      technicianId
    })
    toast.success('分配成功')
    fetchTechnicians()
  } catch (error) {
    console.error('分配失败:', error)
    toast.error('分配失败')
  }
}

const handleSelectAppointment = (appointmentId: number) => {
  selectedAppointment.value = appointmentId
}

const getStatusLabel = (status: string) => {
  return statusMap[status]?.label || status
}

const getStatusStyle = (status: string) => {
  const style = statusMap[status]
  return { color: style?.color, bg: style?.bg }
}

onMounted(() => {
  fetchTechnicians()
})

    return { __jsx: () => (
<div className={"vs-k8zz5g p-6 space-y-6"}><Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>技师分配</h3>
<div className={"flex gap-4 mb-4"}><div className={"relative flex-1"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"搜索技师姓名或技能..."} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Button variant={"default"} onClick={handleSearch}>搜索</Button></div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-16"}>选择</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-32"}>技师名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>技能</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-32"}>当前负载</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-24"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-24"}>评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-24"}>操作</th></tr></thead>
<tbody >{filteredTechnicians.value?.length === 0 && !loading.value ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"7"}>暂无技师数据</td></tr>) : null}
{(filteredTechnicians.value)?.map((tech) => (<tr className={"border-b hover:bg-gray-50"} key={tech.id}><td className={"px-4 py-3"}><input className={"h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"} type={"radio"} checked={selectedTechnician.value === tech.id} onChange={(e) => { selectedTechnician.value = tech.id }} /></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-3"}><div className={"h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center"}><User className={"h-5 w-5 text-blue-500"} /></div>
<span className={"font-medium text-sm"}>{tech.name}</span></div></td>
<td className={"px-4 py-3 text-sm"}>{tech.skill}</td>
<td className={"px-4 py-3"}><div className={"w-full bg-gray-200 rounded-full h-2"}><div className={cn("h-2 rounded-full", tech.currentLoad / tech.maxLoad > 0.8 ? 'bg-red-500' : 'bg-green-500')} style={[{ width: `${(tech.currentLoad / tech.maxLoad) * 100}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-gray-500 mt-1"}>{tech.currentLoad}
/
{tech.maxLoad}</span></td>
<td className={"px-4 py-3"}><span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", [getStatusStyle(tech.status).bg, getStatusStyle(tech.status).color])}>{getStatusLabel(tech.status)}</span></td>
<td className={"px-4 py-3 text-sm"}>{tech.rating.toFixed(1)}</td>
<td className={"px-4 py-3"}><Button className={"bg-blue-500 hover:bg-blue-600"} variant={"default"} size={"sm"} onClick={(e) => { handleAllocate(tech.id) }}> 分配 </Button></td></tr>))}</tbody></table></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>待分配预约</h3>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-16"}>选择</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>宠物</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>服务项目</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-44"}>预约时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-24"}>状态</th></tr></thead>
<tbody >{appointmentList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"6"}>暂无待分配预约</td></tr>) : null}
{(appointmentList.value)?.map((apt) => (<tr className={"border-b hover:bg-gray-50"} key={apt.appointmentId}><td className={"px-4 py-3"}><input className={"h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"} type={"radio"} checked={selectedAppointment.value === apt.appointmentId} onChange={(e) => { selectedAppointment.value = apt.appointmentId }} /></td>
<td className={"px-4 py-3 text-sm"}>{apt.userName}</td>
<td className={"px-4 py-3 text-sm"}>{apt.petName}</td>
<td className={"px-4 py-3 text-sm"}>{apt.serviceItemName}</td>
<td className={"px-4 py-3 text-sm"}>{dayjs(apt.appointmentTime).format('YYYY-MM-DD HH:mm')}</td>
<td className={"px-4 py-3"}><span className={"inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"}> 待分配 </span></td></tr>))}</tbody></table></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
