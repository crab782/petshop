// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/exit/review.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElRadio, ElRadioGroup, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
const { Search, Refresh } = ElementPlusIcons
import { getExitList, reviewExit } from '@/api/merchant/merchant-exit'
import './review.migrated.css'

export const Review = ReviewPage
export default function ReviewPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const loading = ref(false)
const submitting = ref(false)
const exitList = ref<any[]>([])

const queryParams = reactive({
  reviewStatus: '',
  exitType: '',
  keyword: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const reviewDialogVisible = ref(false)
const detailDialogVisible = ref(false)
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
  queryParams.keyword = ''
  pagination.currentPage = 1
  loadExitList()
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

onMounted(() => {
  loadExitList()
})

    return { __jsx: () => (
<div className={"vs-9xujjt merchant-exit-review-container"}><ElCard vSlotHeader={({ row }) => (<><div className={"card-header"}><span >退出审核</span></div></>)}><ElForm className={"filter-form"} inline={true} model={queryParams} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"审核状态"}><ElSelect placeholder={"请选择"} clearable={true} onChange={handleQuery}><ElOption label={"全部"} value={true} />
<ElOption label={"申请中"} value={"applying"} />
<ElOption label={"审核中"} value={"reviewing"} />
<ElOption label={"已批准"} value={"approved"} />
<ElOption label={"已驳回"} value={"rejected"} /></ElSelect></ElFormItem>
<ElFormItem label={"退出类型"}><ElSelect placeholder={"请选择"} clearable={true} onChange={handleQuery}><ElOption label={"全部"} value={true} />
<ElOption label={"主动退出"} value={"voluntary"} />
<ElOption label={"强制清退"} value={"forced"} /></ElSelect></ElFormItem>
<ElFormItem label={"关键字"}><ElInput placeholder={"搜索退出原因"} clearable={true} onChange={handleQuery} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleQuery}><ElIcon ><Search  /></ElIcon>
 查询 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><Refresh  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={exitList.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"merchantId"} label={"商户ID"} width={"100"} />
<ElTableColumn prop={"exitType"} label={"退出类型"} width={"120"} vSlotDefault={({ row }) => (<><ElTag type={row.exitType === 'voluntary' ? 'primary' : 'danger'}>{row.exitTypeLabel}</ElTag></>)} />
<ElTableColumn prop={"exitReason"} label={"退出原因"} />
<ElTableColumn prop={"reviewStatus"} label={"审核状态"} width={"120"} vSlotDefault={({ row }) => (<><ElTag type={getReviewStatusType(row.reviewStatus)}>{row.reviewStatusLabel}</ElTag></>)} />
<ElTableColumn prop={"applyTime"} label={"申请时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} link={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
<ElButton type={"success"} link={true} onClick={(e) => { handleReview(row, 'approved') }}> 通过 </ElButton>
<ElButton type={"danger"} link={true} onClick={(e) => { handleReview(row, 'rejected') }}> 驳回 </ElButton></>)} /></ElTable>
<ElPagination className={"pagination"} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} total={pagination.total} onSizeChange={handleSizeChange} onCurrentChange={handleCurrentChange} /></ElCard>
<ElDialog title={reviewForm.reviewResult === 'approved' ? '通过审核' : '驳回申请'} width={"500px"} vSlotFooter={({ row }) => (<><ElButton onClick={(e) => { reviewDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={submitReview} loading={submitting.value}>确定</ElButton></>)}><ElForm model={reviewForm} label-width={"100px"}><ElFormItem label={"审核结果"}><ElRadioGroup ><ElRadio label={"approved"}>通过</ElRadio>
<ElRadio label={"rejected"}>驳回</ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"审核意见"}><ElInput type={"textarea"} rows={4} placeholder={"请填写审核意见"} /></ElFormItem></ElForm></ElDialog>
<ElDialog title={"退出申请详情"} width={"800px"}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"退出申请编号"}>{currentExit.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"商户ID"}>{currentExit.value?.merchantId}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出类型"}>{currentExit.value?.exitTypeLabel}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出原因"}>{currentExit.value?.exitReason}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出说明"} span={2}>{currentExit.value?.exitDescription || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"结算金额"}>{currentExit.value?.settlementAmount || '¥0.00'}</ElDescriptionsItem>
<ElDescriptionsItem label={"待退款金额"}>{currentExit.value?.pendingRefundAmount || '¥0.00'}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请时间"}>{currentExit.value?.applyTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核状态"}>{currentExit.value?.reviewStatusLabel}</ElDescriptionsItem></ElDescriptions></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
