// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/approval-process/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDialog, ElForm, ElFormItem, ElInput, ElInputNumber, ElOption, ElPagination, ElRadio, ElRadioGroup, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { Search, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { View, Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ApprovalProcess {
  id: number
  name: string
  type: string
  status: 'active' | 'inactive'
  steps: number
  description: string
  created_at: string
}

const loading = ref(false)
const searchForm = ref({
  name: '',
  type: '',
  status: ''
})

const tableData = ref<ApprovalProcess[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const editMode = ref(false)
const currentForm = ref({
  name: '',
  type: '',
  status: 'active',
  description: '',
  steps: 1
})

const processTypes = [
  { label: '请假审批', value: 'leave' },
  { label: '报销审批', value: 'reimbursement' },
  { label: '采购审批', value: 'purchase' },
  { label: '合同审批', value: 'contract' },
  { label: '用印审批', value: 'seal' },
  { label: '出差审批', value: 'business_trip' }
]

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        name: '员工请假审批流程',
        type: 'leave',
        status: 'active',
        steps: 3,
        description: '适用于员工请假申请',
        created_at: '2024-01-15 10:30:00'
      },
      {
        id: 2,
        name: '费用报销审批流程',
        type: 'reimbursement',
        status: 'active',
        steps: 4,
        description: '适用于各类费用报销',
        created_at: '2024-01-20 14:20:00'
      },
      {
        id: 3,
        name: '采购申请审批流程',
        type: 'purchase',
        status: 'active',
        steps: 5,
        description: '适用于物资采购申请',
        created_at: '2024-02-01 09:15:00'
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
    name: '',
    type: '',
    status: ''
  }
  loadTableData()
}

const handleAdd = () => {
  editMode.value = false
  currentForm.value = {
    name: '',
    type: '',
    status: 'active',
    description: '',
    steps: 1
  }
  dialogVisible.value = true
}

const handleEdit = (row: ApprovalProcess) => {
  editMode.value = true
  currentForm.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row: ApprovalProcess) => {
  // 删除逻辑
  console.log('删除:', row)
}

const handleSubmit = () => {
  dialogVisible.value = false
  loadTableData()
}

const getStatusTag = (status: string) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusText = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-ifmg2z approval-process-container"}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"流程名称"}><ElInput modelValue={searchForm.value?.name} onUpdate={(v) => { searchForm.value.name = v }} placeholder={"请输入流程名称"} clearable={true} /></ElFormItem>
<ElFormItem label={"流程类型"}><ElSelect modelValue={searchForm.value?.type} onUpdate={(v) => { searchForm.value.type = v }} placeholder={"请选择流程类型"} clearable={true}>{(processTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"启用"} value={"active"} />
<ElOption label={"禁用"} value={"inactive"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >审批流程列表</span>
<ElButton type={"primary"} icon={Plus} onClick={handleAdd}>新增流程</ElButton></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"流程名称"} min-width={"200"} />
<ElTableColumn prop={"type"} label={"流程类型"} width={"120"} vSlotDefault={({ row }) => (<>{processTypes.find(t => t.value === row.type)?.label || row.type}</>)} />
<ElTableColumn prop={"steps"} label={"审批步骤"} width={"100"} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusTag(row.status)}>{getStatusText(row.status)}</ElTag></>)} />
<ElTableColumn prop={"created_at"} label={"创建时间"} width={"160"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true}>查看</ElButton>
<ElButton type={"primary"} icon={Edit} size={"small"} text={true} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
<ElButton type={"danger"} icon={Delete} size={"small"} text={true} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} /></div></ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editMode.value ? '编辑审批流程' : '新增审批流程'} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmit}>确定</ElButton></>)}><ElForm model={currentForm.value} label-width={"100px"}><ElFormItem label={"流程名称"} required={true}><ElInput modelValue={currentForm.value?.name} onUpdate={(v) => { currentForm.value.name = v }} placeholder={"请输入流程名称"} /></ElFormItem>
<ElFormItem label={"流程类型"} required={true}><ElSelect modelValue={currentForm.value?.type} onUpdate={(v) => { currentForm.value.type = v }} placeholder={"请选择流程类型"}>{(processTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"} required={true}><ElRadioGroup modelValue={currentForm.value?.status} onUpdate={(v) => { currentForm.value.status = v }}><ElRadio label={"active"}>启用</ElRadio>
<ElRadio label={"inactive"}>禁用</ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"审批步骤"} required={true}><ElInputNumber modelValue={currentForm.value?.steps} onUpdate={(v) => { currentForm.value.steps = v }} min={1} max={10} /></ElFormItem>
<ElFormItem label={"描述"}><ElInput modelValue={currentForm.value?.description} onUpdate={(v) => { currentForm.value.description = v }} type={"textarea"} rows={3} placeholder={"请输入流程描述"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
