// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/qualification/upload.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElDatePicker, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElOption, ElSelect, ElUpload } from '@/migration/compat/element'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import type { FormInstance, FormRules } from '@/migration/compat/element'
import { uploadQualification, submitQualification, ocrRecognition, getQualification } from '@/api/merchant/merchant-qualification'
import './upload.migrated.css'

export default function UploadPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const { Back, Upload, Aim } = ElementPlusIcons


const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()

const isEdit = computed(() => !!route.query.id)
const submitLoading = ref(false)
const submittingOCR = ref(false)

const formData = reactive({
  merchantId: 1,
  qualificationType: '',
  qualificationName: '',
  fileUrl: '',
  issueDate: '',
  expiryDate: '',
  ocrData: ''
})

const formRules: FormRules = {
  qualificationType: [{ required: true, message: '请选择资质类型', trigger: 'change' }],
  qualificationName: [{ required: true, message: '请输入资质名称', trigger: 'blur' }],
  fileUrl: [{ required: true, message: '请上传资质文件', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择有效期至', trigger: 'change' }]
}

const handleTypeChange = (value: string) => {
  const typeMap: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_quarantine: '动物检疫合格证',
    veterinary_license: '兽药经营许可证',
    pet_service: '宠物服务经营许可证'
  }
  formData.qualificationName = typeMap[value] || ''
}

const beforeUpload = (file: File) => {
  const isValidType = ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    ElMessage.error('只能上传 JPG、PNG 或 PDF 格式!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}

const handleUploadSuccess = (response: any) => {
  if (response.code === 200) {
    formData.fileUrl = response.data.url
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

const handleUploadError = () => {
  ElMessage.error('上传失败')
}

const handleOCR = async () => {
  if (!formData.fileUrl) {
    ElMessage.warning('请先上传资质文件')
    return
  }

  submittingOCR.value = true
  try {
    const res = await ocrRecognition(Number(route.query.id) || 0)
    if (res.data.code === 200) {
      formData.ocrData = res.data.data
      ElMessage.success('OCR识别成功')
    }
  } catch (error) {
    ElMessage.error('OCR识别失败')
  } finally {
    submittingOCR.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (isEdit.value) {
          // 更新逻辑
        } else {
          const res = await submitQualification(formData)
          if (res.data.code === 200) {
            ElMessage.success('提交成功')
            router.push('/merchant/qualification')
          }
        }
      } catch (error) {
        ElMessage.error('提交失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

const loadQualification = async () => {
  const id = Number(route.query.id)
  if (!id) return

  try {
    const res = await getQualification(id)
    if (res.data.code === 200) {
      Object.assign(formData, res.data.data)
    }
  } catch (error) {
    ElMessage.error('获取资质信息失败')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadQualification()
  }
})

    return { __jsx: () => (
<div className={"vs-b6ma3s qualification-upload-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >{isEdit.value ? '编辑资质' : '上传资质'}</span>
<ElButton onClick={(e) => { $router.back() }}><ElIcon ><Back  /></ElIcon>
 返回 </ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={formData} rules={formRules} label-width={"120px"} loading={submitLoading.value} style={["max-width: 800px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"资质类型"} prop={"qualificationType"}><ElSelect modelValue={formData.qualificationType} onUpdate={(v) => { formData.qualificationType = v }} placeholder={"请选择资质类型"} onChange={handleTypeChange}><ElOption label={"营业执照"} value={"business_license"} />
<ElOption label={"食品经营许可证"} value={"food_license"} />
<ElOption label={"动物检疫合格证"} value={"animal_quarantine"} />
<ElOption label={"兽药经营许可证"} value={"veterinary_license"} />
<ElOption label={"宠物服务经营许可证"} value={"pet_service"} /></ElSelect></ElFormItem>
<ElFormItem label={"资质名称"} prop={"qualificationName"}><ElInput modelValue={formData.qualificationName} onUpdate={(v) => { formData.qualificationName = v }} placeholder={"请输入资质名称"} /></ElFormItem>
<ElFormItem label={"资质文件"} prop={"fileUrl"}><ElUpload className={"upload-demo"} action={"/api/upload"} onSuccess={handleUploadSuccess} onError={handleUploadError} beforeUpload={beforeUpload} vSlotTip={() => (<><div className={"el-upload__tip"}> 支持 jpg、png、pdf 格式，文件大小不超过 10MB </div></>)}><ElButton type={"primary"}><ElIcon ><Upload  /></ElIcon>
 点击上传 </ElButton></ElUpload>
{formData.fileUrl ? (<div className={"file-preview"}><ElImage src={formData.fileUrl} fit={"contain"} style={["width: 200px; height: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>) : null}</ElFormItem>
<ElFormItem label={"发证日期"} prop={"issueDate"}><ElDatePicker modelValue={formData.issueDate} onUpdate={(v) => { formData.issueDate = v }} type={"date"} placeholder={"请选择发证日期"} format={"YYYY-MM-DD"} value-format={"YYYY-MM-DD"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"有效期至"} prop={"expiryDate"}><ElDatePicker modelValue={formData.expiryDate} onUpdate={(v) => { formData.expiryDate = v }} type={"date"} placeholder={"请选择有效期至"} format={"YYYY-MM-DD"} value-format={"YYYY-MM-DD"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"OCR识别"}><ElButton type={"info"} onClick={handleOCR} disabled={!formData.fileUrl || submittingOCR.value}><ElIcon ><Aim  /></ElIcon>
 
{submittingOCR.value ? '识别中...' : 'OCR识别'}</ElButton>
{formData.ocrData ? (<ElAlert className={"mt-2"} title={"OCR识别成功"} type={"success"} show-icon={true} />) : null}</ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitLoading.value}>{isEdit.value ? '更新' : '提交'}</ElButton>
<ElButton onClick={(e) => { $router.back() }}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
