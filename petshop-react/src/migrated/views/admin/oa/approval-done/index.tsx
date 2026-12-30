// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/approval-done/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDatePicker, ElForm, ElFormItem, ElInput, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { Search, Eye } from '@/migration/compat/icons'
import './index.migrated.css'
import { View } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ApprovalRecord {
  id: number
  title: string
  applicant: string
  department: string
  type: string
  result: 'approved' | 'rejected'
  handleTime: string
  opinion: string
  currentStep: string
}

const loading = ref(false)
const searchForm = ref({
  title: '',
  type: '',
  result: '',
  dateRange: []
})

const tableData = ref<ApprovalRecord[]>([])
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

const resultMap: Record<string, any> = {
  approved: { type: 'success', text: '已批准' },
  rejected: { type: 'danger', text: '已拒绝' }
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
        result: 'approved',
        handleTime: '2024-03-20 15:30:00',
        opinion: '同意',
        currentStep: '部门经理审批'
      },
      {
        id: 2,
        title: '李四的报销申请',
        applicant: '李四',
        department: '市场部',
        type: 'reimbursement',
        result: 'approved',
        handleTime: '2024-03-19 10:20:00',
        opinion: '已审核通过',
        currentStep: '财务审批'
      },
      {
        id: 3,
        title: '王五的采购申请',
        applicant: '王五',
        department: '行政部',
        type: 'purchase',
        result: 'rejected',
        handleTime: '2024-03-18 16:15:00',
        opinion: '预算不足，请重新申请',
        currentStep: '总经理审批'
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
    result: '',
    dateRange: []
  }
  loadTableData()
}

const handleView = (row: ApprovalRecord) => {
  console.log('查看:', row)
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-6krvle approval-done-container"}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"标题"}><ElInput modelValue={searchForm.value?.title} onUpdate={(v) => { searchForm.value.title = v }} placeholder={"请输入标题"} clearable={true} /></ElFormItem>
<ElFormItem label={"类型"}><ElSelect modelValue={searchForm.value?.type} onUpdate={(v) => { searchForm.value.type = v }} placeholder={"请选择类型"} clearable={true}>{(approvalTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"结果"}><ElSelect modelValue={searchForm.value?.result} onUpdate={(v) => { searchForm.value.result = v }} placeholder={"请选择结果"} clearable={true}><ElOption label={"已批准"} value={"approved"} />
<ElOption label={"已拒绝"} value={"rejected"} /></ElSelect></ElFormItem>
<ElFormItem label={"日期范围"}><ElDatePicker modelValue={searchForm.value?.dateRange} onUpdate={(v) => { searchForm.value.dateRange = v }} type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >已办审批记录</span>
<div ><ElTag className={"mr-2"} type={"success"}>已批准：
{tableData.value?.filter(t => t.result === 'approved').length}</ElTag>
<ElTag type={"danger"}>已拒绝：
{tableData.value?.filter(t => t.result === 'rejected').length}</ElTag></div></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"title"} label={"标题"} min-width={"200"} />
<ElTableColumn prop={"applicant"} label={"申请人"} width={"100"} />
<ElTableColumn prop={"department"} label={"部门"} width={"100"} />
<ElTableColumn prop={"type"} label={"类型"} width={"120"} vSlotDefault={({ row }) => (<>{approvalTypes.find(t => t.value === row.type)?.label || row.type}</>)} />
<ElTableColumn prop={"result"} label={"审批结果"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={resultMap[row.result]?.type}>{resultMap[row.result]?.text}</ElTag></>)} />
<ElTableColumn prop={"currentStep"} label={"处理步骤"} min-width={"150"} />
<ElTableColumn prop={"opinion"} label={"审批意见"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn prop={"handleTime"} label={"处理时间"} width={"160"} />
<ElTableColumn label={"操作"} width={"100"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true} onClick={(e) => { handleView(row) }}>查看</ElButton></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} /></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
