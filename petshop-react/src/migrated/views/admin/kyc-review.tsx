// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/kyc-review.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElRadio, ElRadioGroup, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getKYCList, reviewKYC } from '@/api/merchant/merchant-kyc'
import './kyc-review.migrated.css'

export const KycReview = KycReviewPage
export default function KycReviewPage() {
  const __vm = useCompatSetup(() => {
const { Search, Refresh } = ElementPlusIcons

const loading = ref(false)
const kycList = ref<any[]>([])
const reviewDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentDetail = ref<any>(null)
const reviewingId = ref<number>(0)

const queryParams = reactive({
  kycType: '',
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const reviewForm = reactive({
  status: 'approved',
  reviewComment: '',
  rejectionReason: ''
})

const getKycTypeName = (type: string) => {
  const map: Record<string, string> = {
    legal: '法人认证',
    operator: '运营管理员认证',
    vet: '兽医认证'
  }
  return map[type] || type
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getKYCList({
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      status: queryParams.status,
      kycType: queryParams.kycType
    })
    if (res.data.code === 200) {
      kycList.value = res.data.data.records || []
      pagination.total = res.data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.currentPage = 1
  loadData()
}

const handleReset = () => {
  queryParams.kycType = ''
  queryParams.status = ''
  pagination.currentPage = 1
  loadData()
}

const handleView = (row: any) => {
  currentDetail.value = row
  detailDialogVisible.value = true
}

const handleReview = (row: any, status: string) => {
  reviewingId.value = row.id
  reviewForm.status = status
  reviewForm.reviewComment = ''
  reviewForm.rejectionReason = ''
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  try {
    const res = await reviewKYC(reviewingId.value, reviewForm)
    if (res.data.code === 200) {
      ElMessage.success('审核成功')
      reviewDialogVisible.value = false
      loadData()
    }
  } catch (error) {
    ElMessage.error('审核失败')
  }
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadData()
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadData()
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-vno0eo kyc-review-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >KYC 认证审核</span></div></>)}><ElForm className={"filter-form"} inline={true} model={queryParams}><ElFormItem label={"认证类型"}><ElSelect modelValue={queryParams.kycType} onUpdate={(v) => { queryParams.kycType = v }} placeholder={"请选择"} clearable={true}><ElOption label={"全部"} value={true} />
<ElOption label={"法人认证"} value={"legal"} />
<ElOption label={"运营管理员认证"} value={"operator"} />
<ElOption label={"兽医认证"} value={"vet"} /></ElSelect></ElFormItem>
<ElFormItem label={"审核状态"}><ElSelect modelValue={queryParams.status} onUpdate={(v) => { queryParams.status = v }} placeholder={"请选择"} clearable={true}><ElOption label={"全部"} value={true} />
<ElOption label={"待审核"} value={"pending"} />
<ElOption label={"已通过"} value={"approved"} />
<ElOption label={"已拒绝"} value={"rejected"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleQuery}><ElIcon ><Search  /></ElIcon>
 查询 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><Refresh  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={kycList.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"merchantId"} label={"商户ID"} width={"100"} />
<ElTableColumn prop={"kycType"} label={"认证类型"} width={"150"} vSlotDefault={({ row }) => (<>{getKycTypeName(row.kycType)}</>)} />
<ElTableColumn prop={"legalName"} label={"姓名"} width={"120"} />
<ElTableColumn prop={"idCardNumber"} label={"身份证号"} width={"200"} />
<ElTableColumn prop={"bankName"} label={"开户银行"} width={"150"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{row.statusText}</ElTag></>)} />
<ElTableColumn prop={"submissionTime"} label={"提交时间"} width={"180"} />
<ElTableColumn prop={"reviewTime"} label={"审核时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} link={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
{row.status === 'pending' ? (<ElButton type={"success"} link={true} onClick={(e) => { handleReview(row, 'approved') }}> 通过 </ElButton>) : null}
{row.status === 'pending' ? (<ElButton type={"danger"} link={true} onClick={(e) => { handleReview(row, 'rejected') }}> 拒绝 </ElButton>) : null}</>)} /></ElTable>
<ElPagination className={"pagination"} currentPage={pagination.currentPage} onUpdateCurrentPage={(v) => { pagination.currentPage = v }} pageSize={pagination.pageSize} onUpdatePageSize={(v) => { pagination.pageSize = v }} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} total={pagination.total} onSizeChange={handleSizeChange} onCurrentChange={handleCurrentChange} /></ElCard>
<ElDialog modelValue={reviewDialogVisible.value} onUpdate={(v) => { reviewDialogVisible.value = v }} title={"审核认证"} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { reviewDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={submitReview}>确定</ElButton></>)}><ElForm model={reviewForm} label-width={"100px"}><ElFormItem label={"审核结果"}><ElRadioGroup modelValue={reviewForm.status} onUpdate={(v) => { reviewForm.status = v }}><ElRadio label={"approved"}>通过</ElRadio>
<ElRadio label={"rejected"}>拒绝</ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"审核备注"}><ElInput modelValue={reviewForm.reviewComment} onUpdate={(v) => { reviewForm.reviewComment = v }} type={"textarea"} rows={3} placeholder={"请输入审核备注"} /></ElFormItem>
{reviewForm.status === 'rejected' ? (<ElFormItem label={"拒绝原因"}><ElInput modelValue={reviewForm.rejectionReason} onUpdate={(v) => { reviewForm.rejectionReason = v }} type={"textarea"} rows={3} placeholder={"请输入拒绝原因"} /></ElFormItem>) : null}</ElForm></ElDialog>
<ElDialog modelValue={detailDialogVisible.value} onUpdate={(v) => { detailDialogVisible.value = v }} title={"认证详情"} width={"800px"}>{currentDetail.value ? (<ElDescriptions column={2} border={true}><ElDescriptionsItem label={"认证ID"}>{currentDetail.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"商户ID"}>{currentDetail.value?.merchantId}</ElDescriptionsItem>
<ElDescriptionsItem label={"认证类型"}>{getKycTypeName(currentDetail.value?.kycType)}</ElDescriptionsItem>
<ElDescriptionsItem label={"姓名"}>{currentDetail.value?.legalName}</ElDescriptionsItem>
<ElDescriptionsItem label={"身份证号"}>{currentDetail.value?.idCardNumber}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}><ElTag type={getStatusType(currentDetail.value?.status)}>{currentDetail.value?.statusText}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"银行名称"}>{currentDetail.value?.bankName}</ElDescriptionsItem>
<ElDescriptionsItem label={"银行账号"}>{currentDetail.value?.bankAccount}</ElDescriptionsItem>
<ElDescriptionsItem label={"账户名称"}>{currentDetail.value?.bankAccountName}</ElDescriptionsItem>
<ElDescriptionsItem label={"提交时间"}>{currentDetail.value?.submissionTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核时间"} span={2}>{currentDetail.value?.reviewTime || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核备注"} span={2}>{currentDetail.value?.reviewComment || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"拒绝原因"} span={2}>{currentDetail.value?.rejectionReason || '-'}</ElDescriptionsItem></ElDescriptions>) : null}</ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
