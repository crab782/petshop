// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/meeting-room/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElInput, ElOption, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { Search, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { View, Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface MeetingRoom {
  id: number
  name: string
  location: string
  capacity: number
  facilities: string[]
  status: 'available' | 'occupied' | 'maintenance'
  description: string
}

const loading = ref(false)
const searchForm = ref({
  name: '',
  status: ''
})

const tableData = ref<MeetingRoom[]>([])

const statusMap: Record<string, any> = {
  available: { type: 'success', text: '可用' },
  occupied: { type: 'warning', text: '使用中' },
  maintenance: { type: 'danger', text: '维护中' }
}

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        name: '第一会议室',
        location: 'A 栋 3 楼',
        capacity: 20,
        facilities: ['投影仪', '音响', '视频会议'],
        status: 'available',
        description: '大型会议室，适合部门会议'
      },
      {
        id: 2,
        name: '第二会议室',
        location: 'A 栋 3 楼',
        capacity: 10,
        facilities: ['投影仪', '白板'],
        status: 'occupied',
        description: '中型会议室，适合小组讨论'
      },
      {
        id: 3,
        name: '第三会议室',
        location: 'B 栋 2 楼',
        capacity: 6,
        facilities: ['电视', '白板'],
        status: 'available',
        description: '小型会议室，适合面试或私密会谈'
      }
    ]
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    status: ''
  }
  loadTableData()
}

const handleAdd = () => {
  console.log('添加会议室')
}

const handleView = (row: MeetingRoom) => {
  console.log('查看:', row)
}

const handleEdit = (row: MeetingRoom) => {
  console.log('编辑:', row)
}

const handleDelete = (row: MeetingRoom) => {
  console.log('删除:', row)
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-5t6mn7 meeting-room-container"}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"会议室名称"}><ElInput modelValue={searchForm.value?.name} onUpdate={(v) => { searchForm.value.name = v }} placeholder={"请输入会议室名称"} clearable={true} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"可用"} value={"available"} />
<ElOption label={"使用中"} value={"occupied"} />
<ElOption label={"维护中"} value={"maintenance"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >会议室列表</span>
<ElButton type={"primary"} icon={Plus} onClick={handleAdd}>添加会议室</ElButton></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"会议室名称"} min-width={"150"} />
<ElTableColumn prop={"location"} label={"位置"} width={"120"} />
<ElTableColumn prop={"capacity"} label={"容纳人数"} width={"100"} />
<ElTableColumn label={"设施"} min-width={"200"} vSlotDefault={({ row }) => (<>{(row.facilities)?.map((facility) => (<ElTag className={"mr-1"} key={facility} size={"small"}>{facility}</ElTag>))}</>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusMap[row.status]?.type}>{statusMap[row.status]?.text}</ElTag></>)} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
<ElButton type={"primary"} icon={Edit} size={"small"} text={true} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
<ElButton type={"danger"} icon={Delete} size={"small"} text={true} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
