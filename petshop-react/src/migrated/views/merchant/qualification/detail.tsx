// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/qualification/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElIcon, ElImage, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getQualification } from '@/api/merchant/merchant-qualification'
import './detail.migrated.css'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const { Back, Edit, Download, Printer } = ElementPlusIcons

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const qualification = ref<any>({})

const loadQualification = async () => {
  const id = Number(route.params.id)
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

const formatJSON = (jsonStr: string) => {
  try {
    return JSON.stringify(JSON.parse(jsonStr), null, 2)
  } catch {
    return jsonStr
  }
}

const handleDownload = () => {
  if (qualification.value.fileUrl) {
    window.open(qualification.value.fileUrl, '_blank')
  }
}

const handlePrint = () => {
  window.print()
}

onMounted(() => {
  loadQualification()
})

    return { __jsx: () => (
<div className={"vs-oavsk8 qualification-detail-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >资质详情</span>
<div ><ElButton onClick={(e) => { $router.back() }}><ElIcon ><Back  /></ElIcon>
 返回 </ElButton>
{qualification.value?.status === 'submitted' ? (<ElButton type={"warning"} onClick={(e) => { $router.push(`/merchant/qualification/review?id=${qualification.id}`) }}><ElIcon ><Edit  /></ElIcon>
 审核 </ElButton>) : null}</div></div></>)}><div loading={loading.value}><ElDescriptions className={"mb-4"} title={"基本信息"} column={2} border={true}><ElDescriptionsItem label={"资质ID"}>{qualification.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"商户ID"}>{qualification.value?.merchantId}</ElDescriptionsItem>
<ElDescriptionsItem label={"资质类型"}>{getQualificationTypeName(qualification.value?.qualificationType)}</ElDescriptionsItem>
<ElDescriptionsItem label={"资质名称"}>{qualification.value?.qualificationName}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"} span={2}><ElTag type={getStatusType(qualification.value?.status)}>{qualification.value?.statusDescription}</ElTag></ElDescriptionsItem></ElDescriptions>
<ElDescriptions className={"mb-4"} title={"时间信息"} column={2} border={true}><ElDescriptionsItem label={"发证日期"}>{qualification.value?.issueDate || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"有效期至"}>{qualification.value?.expiryDate || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"剩余天数"}><span className={cn("", { 'text-danger': qualification.value?.remainingDays < 30 && qualification.value?.remainingDays >= 0 })}>{qualification.value?.remainingDays !== null ? qualification.value?.remainingDays + '天' : '-'}</span></ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{qualification.value?.createdTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"更新时间"} span={2}>{qualification.value?.updatedTime}</ElDescriptionsItem></ElDescriptions>
{qualification.value?.reviewTime || qualification.value?.reviewComment ? (<ElDescriptions className={"mb-4"} title={"审核信息"} column={2} border={true}><ElDescriptionsItem label={"审核时间"}>{qualification.value?.reviewTime || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核人ID"}>{qualification.value?.reviewerId || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核备注"} span={2}>{qualification.value?.reviewComment || '-'}</ElDescriptionsItem></ElDescriptions>) : null}
{qualification.value?.fileUrl ? (<div className={"file-section mb-4"}><h4 >资质文件</h4>
<ElImage src={qualification.value?.fileUrl} fit={"contain"} previewSrcList={[qualification.value?.fileUrl]} style={["max-width: 100%; max-height: 500px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>) : null}
{qualification.value?.ocrData ? (<div className={"ocr-section"}><h4 >OCR识别数据</h4>
<pre className={"json-display"}>{formatJSON(qualification.value?.ocrData)}</pre></div>) : null}
<div className={"action-buttons"}><ElButton type={"primary"} onClick={handleDownload}><ElIcon ><Download  /></ElIcon>
 下载文件 </ElButton>
<ElButton type={"info"} onClick={handlePrint}><ElIcon ><Printer  /></ElIcon>
 打印 </ElButton></div></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
