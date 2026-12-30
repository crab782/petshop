// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/hospitalization/admit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElDatePicker, ElForm, ElFormItem, ElInput, ElOption, ElSelect } from '@/migration/compat/element'
import './admit.migrated.css'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'


export const Admit = AdmitPage
export default function AdmitPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const formData = ref({
  petName: '',
  ownerName: '',
  ownerPhone: '',
  roomNumber: '',
  bedNumber: '',
  admissionDate: '',
  notes: ''
})

const handleSubmit = () => {
  console.log('办理住院', formData.value)
}

    return { __jsx: () => (
<div className={"vs-wilj04 hospitalization-admit"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>住院登记</h2>
<ElCard ><ElForm model={formData.value} label-width={"120px"}><ElFormItem label={"宠物名称"}><ElInput modelValue={formData.value?.petName} onUpdate={(v) => { formData.value.petName = v }} /></ElFormItem>
<ElFormItem label={"主人姓名"}><ElInput modelValue={formData.value?.ownerName} onUpdate={(v) => { formData.value.ownerName = v }} /></ElFormItem>
<ElFormItem label={"联系电话"}><ElInput modelValue={formData.value?.ownerPhone} onUpdate={(v) => { formData.value.ownerPhone = v }} /></ElFormItem>
<ElFormItem label={"房间号"}><ElSelect modelValue={formData.value?.roomNumber} onUpdate={(v) => { formData.value.roomNumber = v }} placeholder={"请选择房间"}><ElOption label={"A101"} value={"A101"} />
<ElOption label={"A102"} value={"A102"} /></ElSelect></ElFormItem>
<ElFormItem label={"床位号"}><ElSelect modelValue={formData.value?.bedNumber} onUpdate={(v) => { formData.value.bedNumber = v }} placeholder={"请选择床位"}><ElOption label={"01"} value={"01"} />
<ElOption label={"02"} value={"02"} /></ElSelect></ElFormItem>
<ElFormItem label={"入院日期"}><ElDatePicker modelValue={formData.value?.admissionDate} onUpdate={(v) => { formData.value.admissionDate = v }} type={"date"} placeholder={"选择日期"} /></ElFormItem>
<ElFormItem label={"备注"}><ElInput modelValue={formData.value?.notes} onUpdate={(v) => { formData.value.notes = v }} type={"textarea"} rows={"3"} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit}>办理住院</ElButton>
<ElButton onClick={(e) => { $router.back() }}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
