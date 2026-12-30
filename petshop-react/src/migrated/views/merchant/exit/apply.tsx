// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/exit/apply.vue */
import * as React from 'react'
import { __bindRef, useCompatSetup } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDivider, ElForm, ElFormItem, ElInput, ElOption, ElRadio, ElRadioGroup, ElSelect, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import type { FormInstance, FormRules } from '@/migration/compat/element'
import { applyExit, checkExitEligibility, type MerchantExitRequest } from '@/api/merchant/merchant-exit'
import './apply.migrated.css'

export const Apply = ApplyPage
export default function ApplyPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)

const formData = ref<MerchantExitRequest>({
  merchantId: 1,
  exitType: 'voluntary',
  exitReason: '',
  exitDescription: ''
})

const rules = reactive<FormRules>({
  exitType: [{ required: true, message: '请选择退出类型', trigger: 'change' }],
  exitReason: [{ required: true, message: '请选择退出原因', trigger: 'change' }]
})

const eligibilityCheck = ref<any>(null)
const eligibilityMessage = ref('')

const checkEligibility = async () => {
  try {
    const res = await checkExitEligibility(formData.value.merchantId)
    eligibilityCheck.value = res
    if (!res.eligible) {
      eligibilityMessage.value = res.message
    } else {
      eligibilityMessage.value = '恭喜！您符合退出条件，可以提交退出申请'
    }
  } catch (error) {
    ElMessage.error('检查退出条件失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      await ElMessageBox.confirm(
        '提交退出申请后，平台将进行审核，审核通过后将进入结算流程。确认提交吗？',
        '确认退出',
        {
          confirmButtonText: '确认提交',
          cancelButtonText: '再想想',
          type: 'warning'
        }
      )

      loading.value = true
      await applyExit(formData.value)
      ElMessage.success('退出申请提交成功')
      router.push('/merchant/exit/status')
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.response?.data?.message || '提交失败')
      }
    } finally {
      loading.value = false
    }
  })
}

const handleCancel = () => {
  router.back()
}

onMounted(() => {
  checkEligibility()
})

    return { __jsx: () => (
<div className={"vs-7pw2t0 merchant-exit-apply-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >申请退出</span></div></>)}><ElForm ref={__bindRef(formRef)} model={formData.value} rules={rules} label-width={"120px"} loading={loading.value}><ElAlert title={eligibilityMessage.value} type={eligibilityCheck.value?.eligible ? 'success' : 'warning'} show-icon={true} closable={false} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElFormItem label={"退出类型"} prop={"exitType"}><ElRadioGroup ><ElRadio label={"voluntary"}>主动退出</ElRadio>
<ElRadio label={"forced"} disabled={true}>强制清退（平台操作）</ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"退出原因"} prop={"exitReason"}><ElSelect placeholder={"请选择退出原因"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"经营不善，主动退出"} value={"经营不善，主动退出"} />
<ElOption label={"业务转型，退出平台"} value={"业务转型，退出平台"} />
<ElOption label={"个人原因，无法继续经营"} value={"个人原因，无法继续经营"} />
<ElOption label={"其他原因"} value={"其他原因"} /></ElSelect></ElFormItem>
<ElFormItem label={"退出说明"} prop={"exitDescription"}><ElInput type={"textarea"} rows={4} placeholder={"请填写退出说明（选填）"} maxLength={"500"} show-word-limit={true} /></ElFormItem>
<ElDivider content-position={"left"}>退出条件检查</ElDivider>
<ElDescriptions column={2} border={true}><ElDescriptionsItem label={"未完成订单数"}><ElTag type={eligibilityCheck.value?.pendingOrderCount === 0 ? 'success' : 'danger'}>{eligibilityCheck.value?.pendingOrderCount ?? '-'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"待结算金额"}> ¥
{eligibilityCheck.value?.pendingSettlementAmount ?? '0.00'}</ElDescriptionsItem>
<ElDescriptionsItem label={"待退款金额"}> ¥
{eligibilityCheck.value?.pendingRefundAmount ?? '0.00'}</ElDescriptionsItem>
<ElDescriptionsItem label={"退出资格"}><ElTag type={eligibilityCheck.value?.eligible ? 'success' : 'danger'}>{eligibilityCheck.value?.eligible ? '符合' : '不符合'}</ElTag></ElDescriptionsItem></ElDescriptions>
<ElFormItem style={["margin-top: 30px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElButton type={"primary"} onClick={handleSubmit} disabled={!eligibilityCheck.value?.eligible}> 提交申请 </ElButton>
<ElButton onClick={handleCancel}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
