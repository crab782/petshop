// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/appointments/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDatePicker, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElSelect } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { useRoute } from '@/migration/compat/router'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './edit.migrated.css'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const { Clock, User, Document, Money } = ElementPlusIcons

const route = useRoute()
const appointmentId = route.params.id

const form = ref({
  userName: '',
  petName: '',
  serviceName: '',
  appointmentTime: '',
  totalPrice: 0,
  notes: ''
})

const loading = ref(false)

const handleSave = () => {
  console.log('保存预约:', form.value)
}

const handleBack = () => {
  window.history.back()
}

onMounted(() => {
  if (appointmentId) {
    // 加载预约详情
    console.log('加载预约 ID:', appointmentId)
  }
})

    return { __jsx: () => (
<div className={"vs-ff8vrv pms-appointments-edit"}><ElCard shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><span className={"title"}>{appointmentId ? '编辑预约' : '新增预约'}</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElForm model={form.value} label-width={"100px"} style={["max-width: 600px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"用户名称"}><ElInput modelValue={form.value?.userName} onUpdate={(v) => { form.value.userName = v }} placeholder={"请输入用户名称"} vSlotPrefix={() => (<><ElIcon ><User  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"宠物名称"}><ElInput modelValue={form.value?.petName} onUpdate={(v) => { form.value.petName = v }} placeholder={"请输入宠物名称"} vSlotPrefix={() => (<><ElIcon ><User  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"服务项目"}><ElSelect modelValue={form.value?.serviceName} onUpdate={(v) => { form.value.serviceName = v }} placeholder={"请选择服务项目"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"宠物洗澡"} value={"bath"} />
<ElOption label={"宠物美容"} value={"beauty"} />
<ElOption label={"宠物医疗"} value={"medical"} /></ElSelect></ElFormItem>
<ElFormItem label={"预约时间"}><ElDatePicker modelValue={form.value?.appointmentTime} onUpdate={(v) => { form.value.appointmentTime = v }} type={"datetime"} placeholder={"选择预约时间"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Clock  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"预约金额"}><ElInputNumber modelValue={form.value?.totalPrice} onUpdate={(v) => { form.value.totalPrice = v }} min={0} precision={2} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotPrefix={() => (<><ElIcon ><Money  /></ElIcon></>)} /></ElFormItem>
<ElFormItem label={"备注"}><ElInput modelValue={form.value?.notes} onUpdate={(v) => { form.value.notes = v }} type={"textarea"} rows={4} placeholder={"请输入备注信息"} vSlotPrefix={() => (<><ElIcon ><Document  /></ElIcon></>)} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSave}>保存</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
