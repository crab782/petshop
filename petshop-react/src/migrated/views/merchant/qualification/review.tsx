// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/qualification/review.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDivider, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElRadio, ElRadioGroup, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import type { FormInstance, FormRules } from '@/migration/compat/element'
import { getQualification, reviewQualification } from '@/api/merchant/merchant-qualification'
import './review.migrated.css'

export const Review = ReviewPage
export default function ReviewPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const { Back } = ElementPlusIcons


const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()

const loading = ref(false)
const submitLoading = ref(false)
const qualification = ref<any>({})

const reviewForm = reactive({
  reviewResult: 'approved',
  reviewComment: '',
  reviewerId: 1
})

const reviewRules: FormRules = {
  reviewResult: [{ required: true, message: '请选择审核结果', trigger: 'change' }]
}

const loadQualification = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('资质ID不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const res = await getQualification(id)
    if (res.data.code === 200) {
      qualification.value = res.data.data || {}
    }
  } catch (error) {
    ElMessage.error('获取资质信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  // 如果拒绝，备注必填
  if (reviewForm.reviewResult === 'rejected' && !reviewForm.reviewComment) {
    ElMessage.warning('拒绝时审核备注必填')
    return
  }

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await ElMessageBox.confirm('确认提交审核结果？', '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })

        const id = Number(route.query.id)
        const res = await reviewQualification(id, reviewForm)
        if (res.data.code === 200) {
          ElMessage.success('审核成功')
          router.push('/merchant/qualification')
        }
      } catch (error: any) {
        if (error !== 'cancel') {
          ElMessage.error('审核失败')
        }
      }
    }
  })
}

const getQualificationTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_quarantine: '动物检疫合格证',
    veterinary_license: '兽药经营许可证',
    pet_service: '宠物服务经营许可证'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    submitted: 'warning',
    reviewing: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  loadQualification()
})

    return { __jsx: () => (
<div className={"vs-wib38v qualification-review-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >资质审核</span>
<ElButton onClick={(e) => { $router.back() }}><ElIcon ><Back  /></ElIcon>
 返回 </ElButton></div></>)}><div loading={loading.value}><ElDescriptions className={"mb-4"} title={"资质信息"} column={2} border={true}><ElDescriptionsItem label={"资质类型"}>{getQualificationTypeName(qualification.value?.qualificationType)}</ElDescriptionsItem>
<ElDescriptionsItem label={"资质名称"}>{qualification.value?.qualificationName}</ElDescriptionsItem>
<ElDescriptionsItem label={"当前状态"}><ElTag type={getStatusType(qualification.value?.status)}>{qualification.value?.statusDescription}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"商户ID"}>{qualification.value?.merchantId}</ElDescriptionsItem>
<ElDescriptionsItem label={"发证日期"} span={2}>{qualification.value?.issueDate || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"有效期至"} span={2}>{qualification.value?.expiryDate || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"} span={2}>{qualification.value?.createdTime}</ElDescriptionsItem></ElDescriptions>
{qualification.value?.fileUrl ? (<div className={"file-preview-section mb-4"}><h4 >资质文件</h4>
<ElImage src={qualification.value?.fileUrl} fit={"contain"} previewSrcList={[qualification.value?.fileUrl]} style={["max-width: 100%; max-height: 500px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>) : null}
{qualification.value?.ocrData ? (<div className={"ocr-result-section mb-4"}><h4 >OCR识别结果</h4>
<ElInput type={"textarea"} value={qualification.value?.ocrData} rows={4} readOnly={true} /></div>) : null}
<ElDivider  />
<h4 className={"mb-4"}>审核操作</h4>
<ElForm ref={__bindRef(formRef)} model={reviewForm} rules={reviewRules} label-width={"100px"} style={["max-width: 600px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"审核结果"} prop={"reviewResult"}><ElRadioGroup modelValue={reviewForm.reviewResult} onUpdate={(v) => { reviewForm.reviewResult = v }}><ElRadio label={"approved"}><ElTag type={"success"}>通过</ElTag></ElRadio>
<ElRadio label={"rejected"}><ElTag type={"danger"}>拒绝</ElTag></ElRadio></ElRadioGroup></ElFormItem>
<ElFormItem label={"审核备注"} prop={"reviewComment"}><ElInput modelValue={reviewForm.reviewComment} onUpdate={(v) => { reviewForm.reviewComment = v }} type={"textarea"} rows={4} placeholder={"请输入审核备注（拒绝时必填）"} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitLoading.value}> 提交审核 </ElButton>
<ElButton onClick={(e) => { $router.back() }}>取消</ElButton></ElFormItem></ElForm></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
