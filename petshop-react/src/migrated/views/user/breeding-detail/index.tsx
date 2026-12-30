// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/breeding-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAlert, ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCol, ElCompat, ElDatePicker, ElDescriptions, ElDescriptionsItem, ElDialog, ElDivider, ElEmpty, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElResult, ElRow, ElStep, ElSteps, ElTabPane, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { User, Phone, MapPin, FileCheck, Trophy, Calendar } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface BreedingPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  bloodline: string
  bloodlineCertificate: boolean
  studFee: number
  location: string
  contactPhone: string
  merchantId: number
  merchantName: string
  description: string
  achievements?: string
  offspringCount?: number
  healthChecks: string[]
  status: 'available' | 'unavailable'
  personality?: string
  pedigree?: string
  serviceDescription?: string
  createdAt: string
}

interface BreedingAppointment {
  id: number
  petId: number
  userId: number
  userName: string
  userPhone: string
  contactAddress: string
  preferredDate: string
  notes: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  createdAt: string
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const pet = ref<BreedingPet | null>(null)
const appointmentForm = ref({
  userPhone: '',
  contactAddress: '',
  preferredDate: '',
  notes: ''
})
const appointmentLoading = ref(false)
const appointmentDialogVisible = ref(false)
const existingAppointment = ref<BreedingAppointment | null>(null)

const canBook = computed(() => {
  return pet.value?.status === 'available' && !existingAppointment.value
})

const fetchPet = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效宠物 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/breeding/pets/${id}`)
    const data = await res.json()
    pet.value = data.data || data
    checkExistingAppointment(id)
  } catch {
    ElMessage.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

const checkExistingAppointment = async (petId: number) => {
  try {
    const res = await fetch(`/api/breeding/appointments/pet/${petId}`)
    const data = await res.json()
    if (data.data) {
      existingAppointment.value = data.data
    }
  } catch {
    existingAppointment.value = null
  }
}

const handleSubmitAppointment = async () => {
  if (!pet.value) return

  if (!appointmentForm.value.userPhone.trim()) {
    ElMessage.warning('请填写联系电话')
    return
  }

  if (!appointmentForm.value.preferredDate) {
    ElMessage.warning('请选择预约日期')
    return
  }

  appointmentLoading.value = true
  try {
    await fetch(`/api/breeding/pets/${pet.value.id}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentForm.value)
    })
    ElMessage.success('预约提交成功，我们会尽快与您联系')
    appointmentDialogVisible.value = false
    checkExistingAppointment(pet.value.id)
  } catch {
    ElMessage.error('提交预约失败')
  } finally {
    appointmentLoading.value = false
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
  return pet.value.gender === 'male' ? '种公' : '种母'
}

const getStatusType = () => {
  if (!pet.value) return 'info'
  return pet.value.status === 'available' ? 'success' : 'info'
}

const getStatusLabel = () => {
  if (!pet.value) return ''
  return pet.value.status === 'available' ? '可预约' : '不可预约'
}

const getMinDate = () => {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

onMounted(() => {
  fetchPet()
})

    return { __jsx: () => (
<div className={"vs-mzm8fj breeding-detail-page"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/user/breeding' }}>宠物配对</ElBreadcrumbItem>
<ElBreadcrumbItem >配对详情</ElBreadcrumbItem></ElBreadcrumb>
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
{pet.value?.bloodline ? (<div className={"bloodline-info"}><h3 >血统信息</h3>
<p >{pet.value?.bloodline}</p>
{pet.value?.bloodlineCertificate ? (<ElTag type={"success"}><ElIcon ><ElCompat __tag="FileChecked"></ElCompat></ElIcon>
 血统证书 </ElTag>) : null}</div>) : null}
<div className={"service-info"}><div className={"service-item"}><span className={"service-label"}>配种费用</span>
<span className={"service-price"}>¥
{pet.value?.studFee}</span></div>
<div className={"service-item"}><span className={"service-label"}>后代数量</span>
<span className={"service-value"}>{pet.value?.offspringCount || 0}
只</span></div></div>
<div className={"action-buttons"}>{canBook.value ? (<ElButton type={"primary"} size={"large"} onClick={(e) => { appointmentDialogVisible.value = true }}> 预约配对 </ElButton>) : ((existingAppointment.value ? (<ElButton type={"info"} size={"large"} disabled={true}> 已预约 
<ElTag type={existingAppointment.value?.status === 'confirmed' ? 'success' : 'warning'} size={"small"}>{existingAppointment.value?.status === 'confirmed' ? '已确认' : '审核中'}</ElTag></ElButton>) : (<ElButton type={"info"} size={"large"} disabled={true}> 不可预约 </ElButton>)))}
{existingAppointment.value ? (<ElButton type={"info"} size={"large"} disabled={true}> 已预约 
<ElTag type={existingAppointment.value?.status === 'confirmed' ? 'success' : 'warning'} size={"small"}>{existingAppointment.value?.status === 'confirmed' ? '已确认' : '审核中'}</ElTag></ElButton>) : (<ElButton type={"info"} size={"large"} disabled={true}> 不可预约 </ElButton>)}
null
<ElButton icon={Phone} size={"large"} onClick={handleContact}> 联系商家 </ElButton></div></div></ElCol></ElRow></div>) : (<ElEmpty description={"宠物不存在"} />)}
null</ElCard>
<ElCard className={"detail-tabs"}><ElTabs ><ElTabPane label={"宠物详情"}><div className={"detail-section"}><h3 >基本介绍</h3>
<p >{pet.value?.description || '暂无介绍'}</p></div>
{pet.value?.personality ? (<div className={"detail-section"}><h3 >性格特点</h3>
<p >{pet.value?.personality}</p></div>) : null}
{pet.value?.pedigree ? (<div className={"detail-section"}><h3 >血统详情</h3>
<p >{pet.value?.pedigree}</p></div>) : null}
<div className={"detail-section"}><h3 >健康检查</h3>
<div className={"health-checks"}>{(pet.value?.healthChecks)?.map((check, index) => (<ElTag key={index} type={"success"}>{check}</ElTag>))}
{!pet.value?.healthChecks || pet.value?.healthChecks.length === 0 ? (<ElEmpty description={"暂无健康检查记录"} imageSize={80} />) : null}</div></div></ElTabPane>
<ElTabPane label={"服务说明"}><div className={"service-description-section"}><h3 >配种服务说明</h3>
<p >{pet.value?.serviceDescription || '暂无服务说明'}</p>
<ElDivider  />
<h4 >服务流程</h4>
<ElSteps direction={"vertical"} active={3}><ElStep title={"预约配对"} description={"在线填写预约信息"} />
<ElStep title={"确认安排"} description={"商家联系确认具体时间"} />
<ElStep title={"进行配对"} description={"按约定时间地点进行配对"} />
<ElStep title={"后续跟进"} description={"孕期咨询和后续服务"} /></ElSteps>
<ElDivider  />
<h4 >注意事项</h4>
<ul className={"notice-list"}><li >请确保您的宠物已完成基础疫苗接种</li>
<li >配对前建议进行健康检查</li>
<li >具体时间和地点可与商家协商</li>
<li >配对后请注意观察宠物状态</li></ul></div></ElTabPane>
<ElTabPane label={"我的预约"}>{existingAppointment.value ? (<div className={"appointment-status"}><ElResult icon={existingAppointment.value?.status === 'confirmed' ? 'success' : 'info'} title={existingAppointment.value?.status === 'confirmed' ? '预约已确认' : '审核中'} subTitle={existingAppointment.value?.status === 'confirmed' ? '请按约定时间前往' : '我们会尽快确认您的预约'} vSlotExtra={() => (<><ElDescriptions title={"预约信息"} column={2} border={true}><ElDescriptionsItem label={"预约时间"}>{new Date(existingAppointment.value?.preferredDate).toLocaleDateString()}</ElDescriptionsItem>
<ElDescriptionsItem label={"联系电话"}>{existingAppointment.value?.userPhone}</ElDescriptionsItem>
<ElDescriptionsItem label={"联系地址"} span={2}>{existingAppointment.value?.contactAddress}</ElDescriptionsItem>
<ElDescriptionsItem label={"备注"} span={2}>{existingAppointment.value?.notes || '无'}</ElDescriptionsItem></ElDescriptions></>)} /></div>) : (<ElEmpty description={"您还没有提交预约"} />)}
null</ElTabPane></ElTabs></ElCard>
<ElDialog modelValue={appointmentDialogVisible.value} onUpdate={(v) => { appointmentDialogVisible.value = v }} title={"预约配对"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { appointmentDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} loading={appointmentLoading.value} onClick={handleSubmitAppointment}> 提交预约 </ElButton></>)}><ElForm model={appointmentForm.value} label-width={"100px"} label-position={"top"}><ElFormItem label={"联系电话"} required={true}><ElInput modelValue={appointmentForm.value?.userPhone} onUpdate={(v) => { appointmentForm.value.userPhone = v }} placeholder={"请输入您的联系电话"} maxLength={"20"} /></ElFormItem>
<ElFormItem label={"联系地址"} required={true}><ElInput modelValue={appointmentForm.value?.contactAddress} onUpdate={(v) => { appointmentForm.value.contactAddress = v }} type={"textarea"} rows={2} placeholder={"请输入您的详细地址，方便商家安排"} maxLength={"255"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"期望日期"} required={true}><ElDatePicker modelValue={appointmentForm.value?.preferredDate} onUpdate={(v) => { appointmentForm.value.preferredDate = v }} type={"date"} placeholder={"选择期望日期"} disabledDate={(time: Date) => time.getTime() < Date.now() - 86400000} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"备注说明"}><ElInput modelValue={appointmentForm.value?.notes} onUpdate={(v) => { appointmentForm.value.notes = v }} type={"textarea"} rows={3} placeholder={"请填写您的特殊要求或其他说明"} maxLength={"500"} show-word-limit={true} /></ElFormItem>
<ElAlert title={"温馨提示"} description={"提交预约后，商家会与您联系确认具体时间和地点。请保持电话畅通。"} type={"info"} closable={false} show-icon={true} /></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
