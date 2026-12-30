// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  Notebook,
  Stethoscope,
  ClipboardCheck,
  Building2,
  Package,
  BedDouble,
  Calendar,
  Loader2
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAsync } from '@/migration/compat/composables'
import { getHISDashboard, type HISDashboardData } from '@/api/his'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const {
  data: dashboardData,
  loading: statsLoading,
  error: statsError,
  execute: fetchDashboard
} = useAsync<HISDashboardData>(getHISDashboard)

const functionCards = computed(() => [
  {
    title: '病历管理',
    description: '管理宠物电子病历',
    icon: Notebook,
    color: 'blue',
    path: '/merchant/his/medical-record',
    count: dashboardData.value?.medicalRecordCount || 0,
    label: '总病历数'
  },
  {
    title: '诊疗管理',
    description: '诊疗记录与处方',
    icon: Stethoscope,
    color: 'green',
    path: '/merchant/his/treatment',
    count: dashboardData.value?.treatmentCount || 0,
    label: '总诊疗数'
  },
  {
    title: '检查检验',
    description: '检查检验报告管理',
    icon: ClipboardCheck,
    color: 'orange',
    path: '/merchant/his/examination',
    count: dashboardData.value?.examinationCount || 0,
    label: '总检查数'
  },
  {
    title: '手术室管理',
    description: '手术室预约与排班',
    icon: Building2,
    color: 'purple',
    path: '/merchant/his/operating-room',
    count: dashboardData.value?.operatingRoomCount || 0,
    label: '手术室数'
  },
  {
    title: '药品管理',
    description: '药品库存与处方',
    icon: Package,
    color: 'cyan',
    path: '/merchant/his/medicine',
    count: dashboardData.value?.medicineCount || 0,
    label: '药品种类'
  },
  {
    title: '住院管理',
    description: '住院登记与管理',
    icon: BedDouble,
    color: 'pink',
    path: '/merchant/his/hospitalization',
    count: dashboardData.value?.hospitalizationCount || 0,
    label: '在院宠物数'
  }
])

const recentMedicalRecords = ref([
  {
    id: 1,
    petName: '小白',
    petType: '猫',
    ownerName: '张先生',
    diagnosis: '上呼吸道感染',
    createTime: '2024-01-15 10:30',
    status: 'treatment'
  },
  {
    id: 2,
    petName: '大黄',
    petType: '狗',
    ownerName: '李女士',
    diagnosis: '皮肤过敏',
    createTime: '2024-01-15 09:15',
    status: 'completed'
  },
  {
    id: 3,
    petName: '咪咪',
    petType: '猫',
    ownerName: '王先生',
    diagnosis: '肠胃炎',
    createTime: '2024-01-14 16:20',
    status: 'treatment'
  }
])

const statusMap: Record<string, { text: string; class: string }> = {
  treatment: { text: '治疗中', class: 'bg-blue-100 text-blue-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  discharged: { text: '已出院', class: 'bg-gray-100 text-gray-800' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, class: 'bg-gray-100 text-gray-800' }
}

const quickActions = [
  {
    title: '新建病历',
    icon: Notebook,
    color: 'default',
    action: () => router.push('/merchant/his/medical-record/edit')
  },
  {
    title: '新建诊疗',
    icon: Stethoscope,
    color: 'default',
    action: () => router.push('/merchant/his/treatment/edit')
  },
  {
    title: '新建检查',
    icon: ClipboardCheck,
    color: 'default',
    action: () => router.push('/merchant/his/examination/edit')
  },
  {
    title: '手术排班',
    icon: Calendar,
    color: 'default',
    action: () => router.push('/merchant/his/operating-room/schedule')
  }
]

const loadData = async () => {
  await fetchDashboard()
}

const retryLoad = () => {
  fetchDashboard()
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-l79taq p-6"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>HIS 系统首页</h2>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"}><>{(6)?.map((i) => (<div className={"bg-white rounded-lg shadow-md p-6"} key={i}><div className={"flex items-center gap-3"}><Loader2 className={"h-5 w-5 animate-spin text-gray-400"} />
<span className={"text-gray-400"}>加载中...</span></div></div>))}</>
{statsError.value ? (<div className={"col-span-full bg-white rounded-lg shadow-md p-6"}><div className={"text-center text-gray-500"}><i className={"fa fa-exclamation-circle text-4xl mb-2"} />
<p className={"mb-2"}>加载统计数据失败</p>
<Button size={"sm"} onClick={retryLoad}>重试</Button></div></div>) : ((functionCards.value)?.map((card) => (<Card className={"cursor-pointer hover:shadow-lg transition-shadow"} key={card.title} onClick={(e) => { router.push(card.path) }}><CardContent className={"p-6"}><div className={"flex items-center justify-between mb-4"}><div className={cn("", `p-3 rounded-lg bg-${card.color}-100`)}><DynamicComponent is={card.icon} size={32} className={cn("", `text-${card.color}-500`)} /></div>
<div className={"text-right"}><div className={"text-2xl font-bold text-gray-800"}>{card.count}</div>
<div className={"text-sm text-gray-500"}>{card.label}</div></div></div>
<h3 className={"text-lg font-semibold text-gray-800 mb-2"}>{card.title}</h3>
<p className={"text-sm text-gray-500"}>{card.description}</p></CardContent></Card>)))}
{(functionCards.value)?.map((card) => (<Card className={"cursor-pointer hover:shadow-lg transition-shadow"} key={card.title} onClick={(e) => { router.push(card.path) }}><CardContent className={"p-6"}><div className={"flex items-center justify-between mb-4"}><div className={cn("", `p-3 rounded-lg bg-${card.color}-100`)}><DynamicComponent is={card.icon} size={32} className={cn("", `text-${card.color}-500`)} /></div>
<div className={"text-right"}><div className={"text-2xl font-bold text-gray-800"}>{card.count}</div>
<div className={"text-sm text-gray-500"}>{card.label}</div></div></div>
<h3 className={"text-lg font-semibold text-gray-800 mb-2"}>{card.title}</h3>
<p className={"text-sm text-gray-500"}>{card.description}</p></CardContent></Card>))}</div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >最近病历</CardTitle>
<Button size={"sm"} onClick={(e) => { router.push('/merchant/his/medical-record') }}> 查看全部 </Button></div></CardHeader>
<CardContent ><table className={"w-full"}><thead ><tr className={"border-b bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>宠物名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>主人</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>诊断</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>时间</th></tr></thead>
<tbody >{(recentMedicalRecords.value)?.map((record) => (<tr className={"border-b hover:bg-gray-50"} key={record.id}><td className={"px-4 py-3 text-sm"}>{record.petName}</td>
<td className={"px-4 py-3 text-sm"}>{record.petType}</td>
<td className={"px-4 py-3 text-sm"}>{record.ownerName}</td>
<td className={"px-4 py-3 text-sm"}>{record.diagnosis}</td>
<td className={"px-4 py-3 text-sm"}><span className={cn("", `px-2 py-1 rounded text-xs font-medium ${getStatus(record.status).class}`)}>{getStatus(record.status).text}</span></td>
<td className={"px-4 py-3 text-sm text-gray-500"}>{record.createTime}</td></tr>))}</tbody></table></CardContent></Card>
<Card ><CardHeader ><CardTitle >快捷操作</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}>{(quickActions)?.map((action) => (<Button className={"h-24 flex flex-col items-center justify-center gap-2"} key={action.title} variant={"outline"} onClick={(e) => { action.action }}><DynamicComponent is={action.icon} size={28} />
<span >{action.title}</span></Button>))}</div></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}
