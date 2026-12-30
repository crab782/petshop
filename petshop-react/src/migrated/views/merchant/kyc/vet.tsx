// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/kyc/vet.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDivider, ElForm, ElFormItem, ElIcon, ElInput, ElPageHeader, ElRow, ElUpload } from '@/migration/compat/element'
import { ref, reactive } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { idCardOCR, faceRecognition, submitKYC } from '@/api/merchant/merchant-kyc'
import './vet.migrated.css'

export const Vet = VetPage
export default function VetPage() {
  const __vm = useCompatSetup(() => {
const { Plus, Camera, Document } = ElementPlusIcons

const router = useRouter()
const formRef = ref()
const submitting = ref(false)
const vetCertificate = ref('')
const certificateUrl = ref('')

const form = reactive({
  merchantId: 1,
  kycType: 'vet',
  legalName: '',
  idCardNumber: '',
  idCardFront: '',
  idCardBack: '',
  facePhoto: '',
  bankName: '',
  bankAccount: '',
  bankAccountName: ''
})

const rules = {
  legalName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  idCardNumber: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { pattern: /^\d{17}[\dXx]$/, message: '身份证号格式不正确', trigger: 'blur' }
  ],
  idCardFront: [{ required: true, message: '请上传身份证正面照片', trigger: 'change' }],
  idCardBack: [{ required: true, message: '请上传身份证反面照片', trigger: 'change' }],
  facePhoto: [{ required: true, message: '请上传人脸照片', trigger: 'change' }],
  bankName: [{ required: true, message: '请输入银行名称', trigger: 'blur' }],
  bankAccount: [{ required: true, message: '请输入银行账号', trigger: 'blur' }],
  bankAccountName: [{ required: true, message: '请输入银行账户名称', trigger: 'blur' }]
}

const goBack = () => {
  router.back()
}

const handleFrontChange = (file: any) => {
  form.idCardFront = URL.createObjectURL(file.raw)
}

const handleBackChange = (file: any) => {
  form.idCardBack = URL.createObjectURL(file.raw)
}

const handleFaceChange = (file: any) => {
  form.facePhoto = URL.createObjectURL(file.raw)
}

const handleCertificateChange = (file: any) => {
  certificateUrl.value = URL.createObjectURL(file.raw)
}

const handleOCR = async () => {
  if (!form.idCardFront || !form.idCardBack) {
    ElMessage.warning('请先上传身份证正反面照片')
    return
  }

  try {
    const res = await idCardOCR({
      idCardFront: form.idCardFront,
      idCardBack: form.idCardBack
    })
    if (res.data.code === 200) {
      const ocrData = res.data.data
      form.legalName = ocrData.name || ''
      form.idCardNumber = ocrData.idNumber || ''
      ElMessage.success('OCR 识别成功')
    }
  } catch (error) {
    ElMessage.error('OCR 识别失败')
  }
}

const handleFaceRecognition = async () => {
  if (!form.facePhoto || !form.idCardFront) {
    ElMessage.warning('请先上传人脸照片和身份证照片')
    return
  }

  try {
    const res = await faceRecognition({
      facePhoto: form.facePhoto,
      idCardPhoto: form.idCardFront
    })
    if (res.data.code === 200) {
      const result = res.data.data
      if (result.passed) {
        ElMessage.success(`人脸比对成功，相似度：${result.similarity}%`)
      } else {
        ElMessage.error('人脸比对失败，请重新上传照片')
      }
    }
  } catch (error) {
    ElMessage.error('人脸比对失败')
  }
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  submitting.value = true

  try {
    const res = await submitKYC(form)
    if (res.data.code === 200) {
      ElMessage.success('认证申请已提交，请等待审核')
      router.push('/merchant/kyc')
    }
  } catch (error) {
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}

    return { __jsx: () => (
<div className={"vs-eaumsk kyc-vet-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><ElPageHeader onBack={goBack} title={"返回"} content={"兽医认证"} /></div></>)}><ElForm model={form} rules={rules} ref={__bindRef(formRef)} label-width={"120px"} style={["max-width: 800px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElDivider content-position={"left"}>身份证信息</ElDivider>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"身份证正面"}><ElUpload className={"idcard-uploader"} action={"#"} autoUpload={false} onChange={handleFrontChange} showFileList={false}>{form.idCardFront ? (<img className={"idcard-image"} src={form.idCardFront} />) : (<ElIcon className={"idcard-uploader-icon"}><Plus  /></ElIcon>)}
null</ElUpload></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"身份证反面"}><ElUpload className={"idcard-uploader"} action={"#"} autoUpload={false} onChange={handleBackChange} showFileList={false}>{form.idCardBack ? (<img className={"idcard-image"} src={form.idCardBack} />) : (<ElIcon className={"idcard-uploader-icon"}><Plus  /></ElIcon>)}
null</ElUpload></ElFormItem></ElCol></ElRow>
<ElFormItem label={"OCR 识别"}><ElButton type={"primary"} onClick={handleOCR}>自动识别</ElButton></ElFormItem>
<ElDivider content-position={"left"}>基本信息</ElDivider>
<ElFormItem label={"姓名"} prop={"legalName"}><ElInput modelValue={form.legalName} onUpdate={(v) => { form.legalName = v }} placeholder={"请输入姓名"} /></ElFormItem>
<ElFormItem label={"身份证号"} prop={"idCardNumber"}><ElInput modelValue={form.idCardNumber} onUpdate={(v) => { form.idCardNumber = v }} placeholder={"请输入身份证号码"} maxLength={"18"} /></ElFormItem>
<ElDivider content-position={"left"}>人脸识别</ElDivider>
<ElFormItem label={"人脸照片"} prop={"facePhoto"}><ElUpload className={"face-uploader"} action={"#"} autoUpload={false} onChange={handleFaceChange} showFileList={false}>{form.facePhoto ? (<img className={"face-image"} src={form.facePhoto} />) : (<ElIcon className={"face-uploader-icon"}><Camera  /></ElIcon>)}
null</ElUpload>
<ElButton type={"primary"} onClick={handleFaceRecognition}>人脸比对</ElButton></ElFormItem>
<ElDivider content-position={"left"}>银行账户信息</ElDivider>
<ElFormItem label={"银行名称"} prop={"bankName"}><ElInput modelValue={form.bankName} onUpdate={(v) => { form.bankName = v }} placeholder={"请输入开户银行名称"} /></ElFormItem>
<ElFormItem label={"银行账号"} prop={"bankAccount"}><ElInput modelValue={form.bankAccount} onUpdate={(v) => { form.bankAccount = v }} placeholder={"请输入银行账号"} /></ElFormItem>
<ElFormItem label={"账户名称"} prop={"bankAccountName"}><ElInput modelValue={form.bankAccountName} onUpdate={(v) => { form.bankAccountName = v }} placeholder={"请输入银行账户名称"} /></ElFormItem>
<ElDivider content-position={"left"}>执业资格信息</ElDivider>
<ElFormItem label={"执业证书编号"}><ElInput modelValue={vetCertificate.value} onUpdate={(v) => { vetCertificate.value = v }} placeholder={"请输入执业兽医资格证书编号"} /></ElFormItem>
<ElFormItem label={"资格证书"}><ElUpload className={"certificate-uploader"} action={"#"} autoUpload={false} onChange={handleCertificateChange} showFileList={false}>{certificateUrl.value ? (<img className={"certificate-image"} src={certificateUrl.value} />) : (<ElIcon className={"certificate-uploader-icon"}><Document  /></ElIcon>)}
null</ElUpload></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}>提交认证</ElButton>
<ElButton onClick={goBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
