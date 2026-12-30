// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/adoption-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAlert, ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCheckbox, ElCol, ElDescriptions, ElDescriptionsItem, ElDialog, ElEmpty, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElResult, ElRow, ElTabPane, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute } from '@/migration/compat/router'
import { Phone, FileCheck } from '@/migration/compat/icons'
import { ElMessage } from '@/migration/compat/element'
import { getAdoptionPetDetail, getMyAdoptionApplication, submitAdoptionApplication } from '@/api/adoption'
import type { AdoptionApplication } from '@/api/adoption'
import './index.migrated.css'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({ name: 'UserAdoptionDetail' })

interface AdoptionPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  description: string
  adoptionRequirements: string
  healthStatus: string
  vaccinationStatus: string
  sterilized: boolean
  location: string
  contactPhone: string
  status: 'available' | 'adopted' | 'pending' | 'offline'
  createdAt: string
  personality?: string
  specialNeeds?: string
  story?: string
}

const route = useRoute()

const loading = ref(false)
const pet = ref<AdoptionPet | null>(null)
const application = ref<AdoptionApplication | null>(null)
const applicationLoading = ref(false)
const applicationDialogVisible = ref(false)
const applicationForm = ref({
  reason: '',
  experience: '',
  familySupport: true,
  address: '',
  phone: ''
})

const canApply = computed(() => {
  return pet.value?.status === 'available' && !application.value
})

const fetchPet = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效宠物 ID')
    return
  }

  loading.value = true
  try {
    const data = await getAdoptionPetDetail(id)
    pet.value = data || null
    checkApplicationStatus(id)
  } catch {
    ElMessage.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

const checkApplicationStatus = async (petId: number) => {
  try {
    const data = await getMyAdoptionApplication(petId)
    application.value = data || null
  } catch {
    application.value = null
  }
}

const handleSubmitApplication = async () => {
  if (!pet.value) return

  if (!applicationForm.value.reason.trim()) {
    ElMessage.warning('请填写领养原因')
    return
  }

  if (!applicationForm.value.phone.trim()) {
    ElMessage.warning('请填写联系电话')
    return
  }

  applicationLoading.value = true
  try {
    await submitAdoptionApplication({
      petId: pet.value.id,
      petName: pet.value.name,
      petType: pet.value.type,
      petBreed: pet.value.breed,
      petAge: String(pet.value.age),
      adoptionReason: applicationForm.value.reason,
      petExperience: applicationForm.value.experience,
      housingType: 'apartment',
      hasChildren: applicationForm.value.familySupport,
      userAddress: applicationForm.value.address,
      userPhone: applicationForm.value.phone,
      carePlan: applicationForm.value.address
    })
    ElMessage.success('申请提交成功，请等待审核')
    applicationDialogVisible.value = false
    checkApplicationStatus(pet.value.id)
  } catch {
    ElMessage.error('提交申请失败')
  } finally {
    applicationLoading.value = false
  }
}

const handleContact = () => {
  if (!pet.value?.contactPhone) {
    ElMessage.warning('暂无联系方式')
    return
  }
  window.location.href = `tel:${pet.value.contactPhone}`
}

const getTypeLabel = () => {
  if (!pet.value) return ''
  const labels: Record<string, string> = {
    cat: '猫',
    dog: '狗',
    other: '其他'
  }
  return labels[pet.value.type] || pet.value.type
}

const getGenderLabel = () => {
  if (!pet.value) return ''
  return pet.value.gender === 'male' ? '公' : '母'
}

const getStatusType = () => {
  if (!pet.value) return 'info'
  const types: Record<string, string> = {
    available: 'success',
    pending: 'warning',
    adopted: 'info',
    offline: 'info'
  }
  return types[pet.value.status] || 'info'
}

const getStatusLabel = () => {
  if (!pet.value) return ''
  const labels: Record<string, string> = {
    available: '可领养',
    pending: '审核中',
    adopted: '已领养',
    offline: '已下架'
  }
  return labels[pet.value.status] || pet.value.status
}

onMounted(() => {
  fetchPet()
})

    return { __jsx: () => (
<div className={"vs-ng933v adoption-detail-page"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/user/adoptions' }}>宠物领养</ElBreadcrumbItem>
<ElBreadcrumbItem >领养详情</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"pet-card"} loading={loading.value}>{pet.value ? (<div className={"pet-content"}><ElRow gutter={40}><ElCol xs={24} sm={24} md={12}><ElImage className={"pet-image"} src={pet.value?.image || 'https://placeholder.com/400x400'} fit={"cover"} previewSrcList={[pet.value?.image || 'https://placeholder.com/400x400']} /></ElCol>
<ElCol xs={24} sm={24} md={12}><div className={"pet-info"}><h2 className={"pet-name"}>{pet.value?.name}
 
<ElTag type={getStatusType()} size={"large"}>{getStatusLabel()}</ElTag></h2>
<div className={"basic-info"}><div className={"info-item"}><span className={"info-label"}>类型</span>
<span className={"info-value"}>{getTypeLabel()}</span></div>
<div className={"info-item"}><span className={"info-label"}>品种</span>
<span className={"info-value"}>{pet.value?.breed}</span></div>
<div className={"info-item"}><span className={"info-label"}>年龄</span>
<span className={"info-value"}>{pet.value?.age}
岁</span></div>
<div className={"info-item"}><span className={"info-label"}>性别</span>
<span className={"info-value"}>{getGenderLabel()}</span></div>
<div className={"info-item"}><span className={"info-label"}>位置</span>
<span className={"info-value"}>{pet.value?.location}</span></div></div>
<div className={"health-tags"}><ElTag type={pet.value?.sterilized ? 'success' : 'info'} size={"large"}>{pet.value?.sterilized ? '已绝育' : '未绝育'}</ElTag>
<ElTag type={"success"} size={"large"}><ElIcon ><FileCheck  /></ElIcon>
 已疫苗 </ElTag>
<ElTag type={"primary"} size={"large"}> 健康 </ElTag></div>
<div className={"action-buttons"}>{canApply.value ? (<ElButton type={"primary"} size={"large"} onClick={(e) => { applicationDialogVisible.value = true }}> 申请领养 </ElButton>) : ((application.value ? (<ElButton type={"info"} size={"large"} disabled={true}> 已申请 
<ElTag type={application.value?.status === 'approved' ? 'success' : 'warning'} size={"small"}>{application.value?.status === 'approved' ? '已通过' : application.value?.status === 'rejected' ? '已拒绝' : '审核中'}</ElTag></ElButton>) : (<ElButton type={"info"} size={"large"} disabled={true}> 不可申请 </ElButton>)))}
{application.value ? (<ElButton type={"info"} size={"large"} disabled={true}> 已申请 
<ElTag type={application.value?.status === 'approved' ? 'success' : 'warning'} size={"small"}>{application.value?.status === 'approved' ? '已通过' : application.value?.status === 'rejected' ? '已拒绝' : '审核中'}</ElTag></ElButton>) : (<ElButton type={"info"} size={"large"} disabled={true}> 不可申请 </ElButton>)}
null
<ElButton icon={Phone} size={"large"} onClick={handleContact}> 联系送养人 </ElButton></div></div></ElCol></ElRow></div>) : (<ElEmpty description={"宠物不存在"} />)}
null</ElCard>
<ElCard className={"detail-tabs"}><ElTabs ><ElTabPane label={"宠物介绍"}><div className={"detail-section"}><h3 >宠物故事</h3>
<p >{pet.value?.story || pet.value?.description || '暂无介绍'}</p></div>
<div className={"detail-section"}><h3 >性格特点</h3>
<p >{pet.value?.personality || '暂无描述'}</p></div>
{pet.value?.specialNeeds ? (<div className={"detail-section"}><h3 >特殊需求</h3>
<p >{pet.value?.specialNeeds}</p></div>) : null}
<div className={"detail-section"}><h3 >健康状况</h3>
<div className={"health-info"}><div className={"health-item"}><span className={"health-label"}>健康状态：</span>
<span className={"health-value"}>{pet.value?.healthStatus || '健康'}</span></div>
<div className={"health-item"}><span className={"health-label"}>疫苗情况：</span>
<span className={"health-value"}>{pet.value?.vaccinationStatus || '已完成基础疫苗接种'}</span></div>
<div className={"health-item"}><span className={"health-label"}>绝育情况：</span>
<span className={"health-value"}>{pet.value?.sterilized ? '已绝育' : '未绝育'}</span></div></div></div></ElTabPane>
<ElTabPane label={"领养要求"}><div className={"requirements-section"}><ElAlert title={"领养须知"} description={"领养宠物需要满足以下条件，请仔细阅读并确保能够做到"} type={"info"} closable={false} show-icon={true} />
<div className={"requirements-content"}><p >{pet.value?.adoptionRequirements || '暂无特殊要求'}</p></div>
<div className={"requirement-list"}><h4 >基本要求：</h4>
<ul ><li >有稳定的住所和收入来源</li>
<li >家人同意并支持领养</li>
<li >愿意为宠物提供良好的生活环境</li>
<li >定期接种疫苗和体检</li>
<li >科学喂养，不离不弃</li></ul></div></div></ElTabPane>
<ElTabPane label={"我的申请"}>{application.value ? (<div className={"application-status"}><ElResult icon={application.value?.status === 'approved' ? 'success' : application.value?.status === 'rejected' ? 'error' : 'info'} title={application.value?.status === 'approved' ? '申请已通过' : application.value?.status === 'rejected' ? '申请未通过' : '审核中'} subTitle={application.value?.status === 'approved' ? '请尽快联系送养人办理领养手续' : application.value?.status === 'rejected' ? '很遗憾，请继续关注其他宠物' : '我们会尽快审核您的申请'} vSlotExtra={() => (<><ElDescriptions title={"申请信息"} column={2} border={true}><ElDescriptionsItem label={"申请时间"}>{application.value?.createdAt ? new Date(application.value?.createdAt).toLocaleString() : '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"审核状态"}><ElTag type={application.value?.status === 'approved' ? 'success' : application.value?.status === 'rejected' ? 'danger' : 'warning'}>{application.value?.status === 'approved' ? '已通过' : application.value?.status === 'rejected' ? '已拒绝' : '审核中'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"领养原因"} span={2}>{application.value?.adoptionReason}</ElDescriptionsItem>
<ElDescriptionsItem label={"养宠经验"} span={2}>{application.value?.petExperience || '无'}</ElDescriptionsItem></ElDescriptions></>)} /></div>) : (<ElEmpty description={"您还没有提交申请"} />)}
null</ElTabPane></ElTabs></ElCard>
<ElDialog modelValue={applicationDialogVisible.value} onUpdate={(v) => { applicationDialogVisible.value = v }} title={"申请领养"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { applicationDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} loading={applicationLoading.value} onClick={handleSubmitApplication}> 提交申请 </ElButton></>)}><ElForm model={applicationForm.value} label-width={"100px"} label-position={"top"}><ElFormItem label={"领养原因"} required={true}><ElInput modelValue={applicationForm.value?.reason} onUpdate={(v) => { applicationForm.value.reason = v }} type={"textarea"} rows={4} placeholder={"请详细说明您为什么想领养这只宠物，以及您将如何照顾它"} maxLength={"500"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"养宠经验"} required={true}><ElInput modelValue={applicationForm.value?.experience} onUpdate={(v) => { applicationForm.value.experience = v }} type={"textarea"} rows={3} placeholder={"请描述您的养宠经验（如有）"} maxLength={"500"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"联系电话"} required={true}><ElInput modelValue={applicationForm.value?.phone} onUpdate={(v) => { applicationForm.value.phone = v }} placeholder={"请输入您的联系电话"} maxLength={"20"} /></ElFormItem>
<ElFormItem label={"居住地址"} required={true}><ElInput modelValue={applicationForm.value?.address} onUpdate={(v) => { applicationForm.value.address = v }} type={"textarea"} rows={2} placeholder={"请输入您的详细居住地址"} maxLength={"255"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"家人支持"} required={true}><ElCheckbox modelValue={applicationForm.value?.familySupport} onUpdate={(v) => { applicationForm.value.familySupport = v }}> 我已获得家人的同意和支持 </ElCheckbox></ElFormItem>
<ElAlert title={"温馨提示"} description={"提交申请后，送养人会查看您的申请信息并与您联系。请确保信息真实有效。"} type={"info"} closable={false} show-icon={true} /></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
