// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/meeting/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { Search, Plus, Edit, Trash2, Eye, Calendar } from '@/migration/compat/icons'
import './index.migrated.css'
import { View, Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Meeting {
  id: number
  title: string
  roomName: string
  organizer: string
  department: string
  startTime: string
  endTime: string
  participants: number
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
}

const loading = ref(false)
const searchForm = ref({
  title: '',
  roomName: '',
  organizer: '',
  status: ''
})

const tableData = ref<Meeting[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const statusMap: Record<string, any> = {
  scheduled: { type: 'primary', text: '已安排' },
  ongoing: { type: 'success', text: '进行中' },
  completed: { type: 'info', text: '已结束' },
  cancelled: { type: 'danger', text: '已取消' }
}

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        title: '2024 年第一季度经营分析会',
        roomName: '第一会议室',
        organizer: '张三',
        department: '总经办',
        startTime: '2024-03-28 09:00',
        endTime: '2024-03-28 11:00',
        participants: 15,
        status: 'scheduled'
      },
      {
        id: 2,
        title: '技术部项目评审会',
        roomName: '第二会议室',
        organizer: '李四',
        department: '技术部',
        startTime: '2024-03-27 14:00',
        endTime: '2024-03-27 16:00',
        participants: 8,
        status: 'ongoing'
      },
      {
        id: 3,
        title: '市场部周例会',
        roomName: '第三会议室',
        organizer: '王五',
        department: '市场部',
        startTime: '2024-03-26 10:00',
        endTime: '2024-03-26 11:30',
        participants: 12,
        status: 'completed'
      }
    ]
    pagination.value.total = tableData.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    title: '',
    roomName: '',
    organizer: '',
    status: ''
  }
  loadTableData()
}

const handleAdd = () => {
  console.log('创建会议')
}

const handleView = (row: Meeting) => {
  console.log('查看:', row)
}

const handleEdit = (row: Meeting) => {
  console.log('编辑:', row)
}

const handleDelete = (row: Meeting) => {
  console.log('删除:', row)
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-uv8rdt meeting-container"}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"会议标题"}><ElInput modelValue={searchForm.value?.title} onUpdate={(v) => { searchForm.value.title = v }} placeholder={"请输入标题"} clearable={true} /></ElFormItem>
<ElFormItem label={"会议室"}><ElInput modelValue={searchForm.value?.roomName} onUpdate={(v) => { searchForm.value.roomName = v }} placeholder={"请输入会议室"} clearable={true} /></ElFormItem>
<ElFormItem label={"组织者"}><ElInput modelValue={searchForm.value?.organizer} onUpdate={(v) => { searchForm.value.organizer = v }} placeholder={"请输入组织者"} clearable={true} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"已安排"} value={"scheduled"} />
<ElOption label={"进行中"} value={"ongoing"} />
<ElOption label={"已结束"} value={"completed"} />
<ElOption label={"已取消"} value={"cancelled"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >会议列表</span>
<ElButton type={"primary"} icon={Plus} onClick={handleAdd}>创建会议</ElButton></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"title"} label={"会议标题"} min-width={"250"} />
<ElTableColumn prop={"roomName"} label={"会议室"} width={"120"} />
<ElTableColumn prop={"organizer"} label={"组织者"} width={"100"} />
<ElTableColumn prop={"department"} label={"部门"} width={"100"} />
<ElTableColumn label={"会议时间"} width={"320"} vSlotDefault={({ row }) => (<><ElIcon ><Calendar  /></ElIcon>
 
{row.startTime}
 - 
{row.endTime}</>)} />
<ElTableColumn prop={"participants"} label={"参会人数"} width={"100"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusMap[row.status]?.type}>{statusMap[row.status]?.text}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
<ElButton type={"primary"} icon={Edit} size={"small"} text={true} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
<ElButton type={"danger"} icon={Delete} size={"small"} text={true} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} /></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
