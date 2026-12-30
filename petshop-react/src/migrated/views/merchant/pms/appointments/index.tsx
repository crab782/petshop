// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/appointments/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { Search, Calendar, Clock, User } = ElementPlusIcons

interface Appointment {
  id: number
  appointmentNo: string
  userName: string
  petName: string
  serviceName: string
  appointmentTime: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  totalPrice: number
  notes?: string
}

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const searchForm = ref({
  keyword: '',
  status: '',
  dateRange: []
})

const appointments = ref<Appointment[]>([
  {
    id: 1,
    appointmentNo: 'APT202401001',
    userName: '张三',
    petName: '小白',
    serviceName: '宠物洗澡',
    appointmentTime: '2024-01-15 10:00',
    status: 'pending',
    totalPrice: 198,
    notes: '第一次来'
  },
  {
    id: 2,
    appointmentNo: 'APT202401002',
    userName: '李四',
    petName: '小黑',
    serviceName: '宠物美容',
    appointmentTime: '2024-01-15 14:00',
    status: 'confirmed',
    totalPrice: 398
  }
])

const statusMap: Record<string, { label: string, type: string }> = {
  pending: { label: '待处理', type: 'warning' },
  confirmed: { label: '已确认', type: 'primary' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'info' }
}

const handleSearch = () => {
  console.log('搜索:', searchForm.value)
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: '',
    dateRange: []
  }
}

const handleViewDetail = (row: Appointment) => {
  console.log('查看详情:', row)
}

const handleConfirm = (row: Appointment) => {
  console.log('确认预约:', row)
}

const handleCancel = (row: Appointment) => {
  console.log('取消预约:', row)
}

onMounted(() => {
  // 加载预约列表数据
})

    return { __jsx: () => (
<div className={"vs-xpjcmx pms-appointments-list"}><ElCard shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><span className={"title"}>预约列表</span></div></>)}><ElForm className={"search-form"} model={searchForm.value} inline={true}><ElFormItem label={"关键字"}><ElInput modelValue={searchForm.value?.keyword} onUpdate={(v) => { searchForm.value.keyword = v }} placeholder={"预约编号/用户名称/宠物名称"} clearable={true} style={["width: 240px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Search  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"全部状态"} clearable={true} style={["width: 120px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"待处理"} value={"pending"} />
<ElOption label={"已确认"} value={"confirmed"} />
<ElOption label={"已完成"} value={"completed"} />
<ElOption label={"已取消"} value={"cancelled"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}>重置</ElButton></ElFormItem></ElForm>
<ElTable data={appointments.value} loading={loading.value} border={true} stripe={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"appointmentNo"} label={"预约编号"} width={"150"} />
<ElTableColumn label={"用户信息"} width={"150"} vSlotDefault={({ row }) => (<><div className={"user-info"}><ElIcon ><User  /></ElIcon>
<span >{row.userName}</span></div>
<div className={"pet-info text-gray-500 text-xs"}><ElIcon ><User  /></ElIcon>
<span >{row.petName}</span></div></>)} />
<ElTableColumn prop={"serviceName"} label={"服务项目"} width={"150"} />
<ElTableColumn label={"预约时间"} width={"160"} vSlotDefault={({ row }) => (<><div className={"flex items-center gap-1"}><ElIcon ><Calendar  /></ElIcon>
<span >{row.appointmentTime}</span></div></>)} />
<ElTableColumn prop={"totalPrice"} label={"金额"} width={"100"} vSlotDefault={({ row }) => (<><span className={"text-primary font-semibold"}>¥
{row.totalPrice.toFixed(2)}</span></>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusMap[row.status]?.type}>{statusMap[row.status]?.label}</ElTag></>)} />
<ElTableColumn prop={"notes"} label={"备注"} min-width={"150"} show-overflow-tooltip={true} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleViewDetail(row) }}>详情</ElButton>
{row.status === 'pending' ? (<ElButton link={true} type={"success"} onClick={(e) => { handleConfirm(row) }}> 确认 </ElButton>) : null}
{['pending', 'confirmed'].includes(row.status) ? (<ElButton link={true} type={"danger"} onClick={(e) => { handleCancel(row) }}> 取消 </ElButton>) : null}</>)} /></ElTable>
<div className={"pagination-container mt-4 flex justify-end"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} total={100} /></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
