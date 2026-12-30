// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/approval-todo/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Search, Check, X, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { View, Close } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ApprovalTask {
  id: number
  title: string
  applicant: string
  department: string
  type: string
  priority: 'low' | 'medium' | 'high'
  submitTime: string
  deadline: string
  currentStep: string
  status: 'pending' | 'processing'
}

const loading = ref(false)
const searchForm = ref({
  title: '',
  type: '',
  priority: '',
  status: ''
})

const tableData = ref<ApprovalTask[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const approvalTypes = [
  { label: '请假审批', value: 'leave' },
  { label: '报销审批', value: 'reimbursement' },
  { label: '采购审批', value: 'purchase' },
  { label: '合同审批', value: 'contract' },
  { label: '用印审批', value: 'seal' },
  { label: '出差审批', value: 'business_trip' }
]

const priorityMap: Record<string, any> = {
  low: { type: 'info', text: '低' },
  medium: { type: 'warning', text: '中' },
  high: { type: 'danger', text: '高' }
}

const statusMap: Record<string, any> = {
  pending: { type: 'warning', text: '待处理' },
  processing: { type: 'primary', text: '处理中' }
}

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        title: '张三的请假申请',
        applicant: '张三',
        department: '技术部',
        type: 'leave',
        priority: 'medium',
        submitTime: '2024-03-25 10:30:00',
        deadline: '2024-03-27 18:00:00',
        currentStep: '部门经理审批',
        status: 'pending'
      },
      {
        id: 2,
        title: '李四的报销申请',
        applicant: '李四',
        department: '市场部',
        type: 'reimbursement',
        priority: 'high',
        submitTime: '2024-03-25 14:20:00',
        deadline: '2024-03-26 18:00:00',
        currentStep: '财务审批',
        status: 'processing'
      },
      {
        id: 3,
        title: '王五的采购申请',
        applicant: '王五',
        department: '行政部',
        type: 'purchase',
        priority: 'low',
        submitTime: '2024-03-24 09:15:00',
        deadline: '2024-03-28 18:00:00',
        currentStep: '总经理审批',
        status: 'pending'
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
    type: '',
    priority: '',
    status: ''
  }
  loadTableData()
}

const handleApprove = (row: ApprovalTask) => {
  console.log('批准:', row)
}

const handleReject = (row: ApprovalTask) => {
  console.log('拒绝:', row)
}

const handleView = (row: ApprovalTask) => {
  console.log('查看:', row)
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-jjlr4a approval-todo-container"}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"标题"}><ElInput modelValue={searchForm.value?.title} onUpdate={(v) => { searchForm.value.title = v }} placeholder={"请输入标题"} clearable={true} /></ElFormItem>
<ElFormItem label={"类型"}><ElSelect modelValue={searchForm.value?.type} onUpdate={(v) => { searchForm.value.type = v }} placeholder={"请选择类型"} clearable={true}>{(approvalTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"优先级"}><ElSelect modelValue={searchForm.value?.priority} onUpdate={(v) => { searchForm.value.priority = v }} placeholder={"请选择优先级"} clearable={true}><ElOption label={"低"} value={"low"} />
<ElOption label={"中"} value={"medium"} />
<ElOption label={"高"} value={"high"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"请选择状态"} clearable={true}><ElOption label={"待处理"} value={"pending"} />
<ElOption label={"处理中"} value={"processing"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >我的待办审批</span>
<ElTag type={"danger"}>待处理：
{tableData.value?.filter(t => t.status === 'pending').length}</ElTag></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true} highlight-current-row={true}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"title"} label={"标题"} min-width={"200"} />
<ElTableColumn prop={"applicant"} label={"申请人"} width={"100"} />
<ElTableColumn prop={"department"} label={"部门"} width={"100"} />
<ElTableColumn prop={"type"} label={"类型"} width={"120"} vSlotDefault={({ row }) => (<>{approvalTypes.find(t => t.value === row.type)?.label || row.type}</>)} />
<ElTableColumn prop={"priority"} label={"优先级"} width={"80"} vSlotDefault={({ row }) => (<><ElTag type={priorityMap[row.priority]?.type} size={"small"}>{priorityMap[row.priority]?.text}</ElTag></>)} />
<ElTableColumn prop={"currentStep"} label={"当前步骤"} min-width={"150"} />
<ElTableColumn prop={"deadline"} label={"截止时间"} width={"160"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-danger': new Date(row.deadline) < new Date() })}>{row.deadline}</span></>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusMap[row.status]?.type}>{statusMap[row.status]?.text}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
<ElButton type={"success"} icon={Check} size={"small"} text={true} onClick={(e) => { handleApprove(row) }}>批准</ElButton>
<ElButton type={"danger"} icon={Close} size={"small"} text={true} onClick={(e) => { handleReject(row) }}>拒绝</ElButton></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} /></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
