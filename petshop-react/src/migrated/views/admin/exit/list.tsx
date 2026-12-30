// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/exit/list.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDatePicker, ElDescriptions, ElDescriptionsItem, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElRadio, ElRadioGroup, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getExitList, reviewExit, unfreezeMerchant } from '@/api/merchant/merchant-exit'
import './list.migrated.css'

export const List = ListPage
export default function ListPage() {
  const __vm = useCompatSetup(() => {
const { Search, Refresh } = ElementPlusIcons

const router = useRouter()
const loading = ref(false)
const submitting = ref(false)
const exitList = ref<any[]>([])
const dateRange = ref<string[]>([])

const queryParams = reactive({
  reviewStatus: '',
  exitType: '',
  status: '',
  keyword: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const reviewDialogVisible = ref(false)
const currentExit = ref<any>(null)
const reviewForm = reactive({
  id: 0,
  reviewResult: 'approved' as 'approved' | 'rejected',
  reviewComment: ''
})

const loadExitList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...queryParams
    }
    const res = await getExitList(params as any)
    exitList.value = res.records || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载退出列表失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.currentPage = 1
  loadExitList()
}

const handleReset = () => {
  queryParams.reviewStatus = ''
  queryParams.exitType = ''
  queryParams.status = ''
  queryParams.keyword = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  dateRange.value = []
  pagination.currentPage = 1
  loadExitList()
}

const handleDateChange = (val: string[] | null) => {
  if (val && val.length === 2) {
    queryParams.startDate = val[0]
    queryParams.endDate = val[1]
  } else {
    queryParams.startDate = ''
    queryParams.endDate = ''
  }
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadExitList()
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadExitList()
}

const handleView = (row: any) => {
  currentExit.value = row
  detailDialogVisible.value = true
}

const handleUnfreeze = async (row: any) => {
  try {
    await unfreezeMerchant(row.merchantId)
    ElMessage.success('解冻成功')
    loadExitList()
  } catch (error) {
    ElMessage.error('解冻失败')
  }
}

const handleReview = (row: any, result: 'approved' | 'rejected') => {
  reviewForm.id = row.id
  reviewForm.reviewResult = result
  reviewForm.reviewComment = ''
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  if (!reviewForm.reviewComment) {
    ElMessage.warning('请填写审核意见')
    return
  }

  submitting.value = true
  try {
    await reviewExit(reviewForm.id, reviewForm)
    ElMessage.success('审核成功')
    reviewDialogVisible.value = false
    loadExitList()
  } catch (error) {
    ElMessage.error('审核失败')
  } finally {
    submitting.value = false
  }
}

const getReviewStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'applying': 'info',
    'reviewing': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'completed': 'success'
  }
  return typeMap[status] || 'info'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'frozen': 'danger',
    'settling': 'warning',
    'cancelled': 'info'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  loadExitList()
})

    return { __jsx: () => (
<div className={"vs-phn29 merchant-exit-list-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >退出管理列表</span></div></>)}><ElForm className={"filter-form"} inline={true} model={queryParams} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"审核状态"}><ElSelect modelValue={queryParams.reviewStatus} onUpdate={(v) => { queryParams.reviewStatus = v }} placeholder={"请选择"} clearable={true} onChange={handleQuery}><ElOption label={"全部"} value={true} />
<ElOption label={"申请中"} value={"applying"} />
<ElOption label={"审核中"} value={"reviewing"} />
<ElOption label={"已批准"} value={"approved"} />
<ElOption label={"已驳回"} value={"rejected"} />
<ElOption label={"已完成"} value={"completed"} /></ElSelect></ElFormItem>
<ElFormItem label={"退出类型"}><ElSelect modelValue={queryParams.exitType} onUpdate={(v) => { queryParams.exitType = v }} placeholder={"请选择"} clearable={true} onChange={handleQuery}><ElOption label={"全部"} value={true} />
<ElOption label={"主动退出"} value={"voluntary"} />
<ElOption label={"强制清退"} value={"forced"} /></ElSelect></ElFormItem>
<ElFormItem label={"退出状态"}><ElSelect modelValue={queryParams.status} onUpdate={(v) => { queryParams.status = v }} placeholder={"请选择"} clearable={true} onChange={handleQuery}><ElOption label={"全部"} value={true} />
<ElOption label={"正常"} value={"active"} />
<ElOption label={"已冻结"} value={"frozen"} />
<ElOption label={"结算中"} value={"settling"} />
<ElOption label={"已注销"} value={"cancelled"} /></ElSelect></ElFormItem>
<ElFormItem label={"关键字"}><ElInput modelValue={queryParams.keyword} onUpdate={(v) => { queryParams.keyword = v }} placeholder={"搜索退出原因"} clearable={true} onChange={handleQuery} /></ElFormItem>
<ElFormItem label={"时间范围"}><ElDatePicker modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v }} type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} onChange={handleDateChange} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleQuery}><ElIcon ><Search  /></ElIcon>
 查询 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><Refresh  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={exitList.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"merchantId"} label={"商户ID"} width={"100"} />
<ElTableColumn prop={"exitType"} label={"退出类型"} width={"120"} vSlotDefault={({ row }) => (<><ElTag type={row.exitType === 'voluntary' ? 'primary' : 'danger'}>{row.exitTypeLabel}</ElTag></>)} />
<ElTableColumn prop={"exitReason"} label={"退出原因"} min-width={"150"} />
<ElTableColumn prop={"reviewStatus"} label={"审核状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getReviewStatusType(row.reviewStatus)}>{row.reviewStatusLabel}</ElTag></>)} />
<ElTableColumn prop={"status"} label={"退出状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{row.statusLabel}</ElTag></>)} />
<ElTableColumn prop={"settlementAmount"} label={"结算金额"} width={"120"} vSlotDefault={({ row }) => (<>{row.settlementAmount ? '¥' + row.settlementAmount : '-'}</>)} />
<ElTableColumn prop={"applyTime"} label={"申请时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"250"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} link={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
{row.status === 'frozen' ? (<ElButton type={"success"} link={true} onClick={(e) => { handleUnfreeze(row) }}> 解冻 </ElButton>) : null}
{row.reviewStatus === 'applying' || row.reviewStatus === 'reviewing' ? (<ElButton type={"success"} link={true} onClick={(e) => { handleReview(row, 'approved') }}> 通过 </ElButton>) : null}
{row.reviewStatus === 'applying' || row.reviewStatus === 'reviewing' ? (<ElButton type={"danger"} link={true} onClick={(e) => { handleReview(row, 'rejected') }}> 驳回 </ElButton>) : null}</>)} /></ElTable>
<ElPagination className={"pagination"} currentPage={pagination.currentPage} onUpdateCurrentPage={(v) => { pagination.currentPage = v }} pageSize={pagination.pageSize} onUpdatePageSize={(v) => { pagination.pageSize = v }} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} total={pagination.total} onSizeChange={handleSizeChange} onCurrentChange={handleCurrentChange} /></ElCard>
<ElDialog modelValue={detailDialogVisible.value} onUpdate={(v) => { detailDialogVisible.value = v }} title={"退出申请详情"} width={"800px"}>{currentExit.value ? (<ElDescriptions column={2} border={true}><ElDescriptionsItem label={"退出申请编号"}>{currentExit.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"商户ID"}>{currentExit.value?.merchantId}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出类型"}>{currentExit.value?.exitTypeLabel}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出原因"}>{currentExit.value?.exitReason}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出说明"} span={2}>{currentExit.value?.exitDescription || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"结算金额"}>{currentExit.value?.settlementAmount ? '¥' + currentExit.value?.settlementAmount : '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"待退款金额"}>{currentExit.value?.pendingRefundAmount ? '¥' + currentExit.value?.pendingRefundAmount : '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请时间"}>{currentExit.value?.applyTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核状态"}>{currentExit.value?.reviewStatusLabel}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核人"}>{currentExit.value?.reviewerName || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核时间"}>{currentExit.value?.reviewedAt || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核意见"} span={2}>{currentExit.value?.reviewComment || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"资质已注销"}><ElTag type={currentExit.value?.qualificationsCancelled ? 'success' : 'info'}>{currentExit.value?.qualificationsCancelled ? '是' : '否'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"账户已关闭"}><ElTag type={currentExit.value?.accountClosed ? 'success' : 'info'}>{currentExit.value?.accountClosed ? '是' : '否'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"关闭时间"}>{currentExit.value?.closedAt || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"关闭原因"}>{currentExit.value?.closureReason || '-'}</ElDescriptionsItem></ElDescriptions>) : null}</ElDialog>
<ElDialog modelValue={reviewDialogVisible.value} onUpdate={(v) => { reviewDialogVisible.value = v }} title={reviewForm.reviewResult === 'approved' ? '通过审核' : '驳回申请'} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { reviewDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={submitReview} loading={submitting.value}>确定</ElButton></>)}><ElForm model={reviewForm} label-width={"100px"}><ElFormItem label={"审核结果"}><ElRadioGroup modelValue={reviewForm.reviewResult} onUpdate={(v) => { reviewForm.reviewResult = v }}><ElRadio label={"approved"}>通过</ElRadio>
<ElRadio label={"rejected"}>驳回</ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"审核意见"}><ElInput modelValue={reviewForm.reviewComment} onUpdate={(v) => { reviewForm.reviewComment = v }} type={"textarea"} rows={4} placeholder={"请填写审核意见"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
