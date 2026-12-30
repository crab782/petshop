/* 由 petshop-vue 自动迁移生成：views/merchant/medical-record/edit.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef, __compatRefs } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, reactive, watch } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
<<<<<<< HEAD
import { useAsync, useForm } from '@/migration/compat/composables'
=======
import { useAsync, useForm } from '@/migration/compat/hooks'
>>>>>>> origin/main
import {
  createMerchantMedicalRecord,
  updateMerchantMedicalRecord,
  getMerchantMedicalRecordById as getMerchantMedicalRecordDetail,
  type MedicalRecord,
  type MedicalRecordAttachment
} from '@/api/merchant-medical'
import { getMedicalRecordTemplateList } from '@/api/medical-record'
import {
  uploadMedicalRecordAttachment,
  deleteMedicalRecordAttachment,
  getDepartments as getDepartmentList,
  type Department
} from '@/api/medical'
import { Upload, Download, Trash2, Plus, Loader2 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const fileInput = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */
const $refs = __compatRefs({ get fileInput() { return fileInput } })










interface MedicalRecordTemplate {
  id: number
  name: string
  content: string
  departmentName?: string
}

const route = useRoute()
const router = useRouter()

const recordId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!recordId.value)
const pageTitle = computed(() => isEdit.value ? '编辑病历' : '新建病历')

const formErrors = ref<Record<string, string>>({})

const initialFormData = {
  petId: 0,
  departmentId: 0,
  chiefComplaint: '',
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  diagnosis: '',
  symptoms: '',
  treatment: '',
  doctorName: '',
  visitDate: new Date().toISOString().split('T')[0],
  followUpDate: undefined as string | undefined,
  status: 'pending' as 'pending' | 'completed' | 'cancelled'
}

const { formData, isSubmitting, reset: resetForm } = useForm(initialFormData)

const departments = ref<Department[]>([])
const loadingDepartments = ref(false)

const templates = ref<MedicalRecordTemplate[]>([])
const loadingTemplates = ref(false)
const templateDialogVisible = ref(false)
const selectedTemplate = ref<MedicalRecordTemplate | null>(null)

const fileList = ref<{ name: string, url: string }[]>([])
const uploading = ref(false)

const fetchDepartments = async () => {
  loadingDepartments.value = true
  try {
<<<<<<< HEAD
    const res = await getDepartmentList()
    departments.value = res || []
=======
    const res = await getDepartmentList({ status: 'enabled' })
    departments.value = Array.isArray(res) ? res : []
>>>>>>> c271976efdbb8bfc83f0dccf586b60607afae6a0
  } catch (error) {
    console.error('获取科室列表失败:', error)
    departments.value = []
  } finally {
    loadingDepartments.value = false
  }
}

const fetchTemplates = async () => {
  loadingTemplates.value = true
  try {
    const res = await getMedicalRecordTemplateList({ status: 'enabled' })
    templates.value = res || []
  } catch (error) {
    console.error('获取病历模板列表失败:', error)
  } finally {
    loadingTemplates.value = false
  }
}

const fetchMedicalRecord = async () => {
  if (!recordId.value) return

  try {
    const result = await getMerchantMedicalRecordDetail(recordId.value)
    if (result) {
      resetForm({
        petId: (result as any).petId,
        departmentId: (result as any).departmentId,
        chiefComplaint: (result as any).symptoms || '',
        subjective: (result as any).symptoms || '',
        objective: (result as any).treatment || '',
        assessment: (result as any).diagnosis || '',
        plan: (result as any).treatment || '',
        diagnosis: (result as any).diagnosis || '',
        symptoms: (result as any).symptoms || '',
        treatment: (result as any).treatment || '',
        doctorName: (result as any).doctorName || '',
        visitDate: (result as any).visitDate.split('T')[0],
        followUpDate: (result as any).followUpDate ? (result as any).followUpDate.split('T')[0] : undefined,
        status: (result as any).status
      })

      if ((result as any).attachments && (result as any).attachments.length > 0) {
        fileList.value = (result as any).attachments.map(att => ({
          name: att.fileName,
          url: att.fileUrl
        }))
      }
    } else {
      toast.error('获取病历信息失败')
      router.push('/merchant/medical-record')
    }
  } catch (error) {
    console.error('获取病历信息失败:', error)
    toast.error('获取病历信息失败')
    router.push('/merchant/medical-record')
  }
}

const handleSelectTemplate = (template: MedicalRecordTemplate) => {
  selectedTemplate.value = template
  try {
    const content = JSON.parse(template.content)
    resetForm({
      ...formData,
      chiefComplaint: content.chiefComplaint || '',
      subjective: content.subjective || '',
      objective: content.objective || '',
      assessment: content.assessment || '',
      plan: content.plan || ''
    })
    toast.success('模板加载成功')
    templateDialogVisible.value = false
  } catch (error) {
    toast.error('模板内容解析失败')
    console.error('模板内容解析失败:', error)
  }
}

const handleFileChange = async (event: Event) => {
  if (!recordId.value) {
    toast.warning('请先保存病历后再上传附件')
    return
  }

  const target = event.target as HTMLInputElement
  if (!target.files || target.files.length === 0) return

  uploading.value = true
  try {
    for (const file of target.files) {
      const fd = new FormData()
      fd.append('file', file)

      const result = await uploadMedicalRecordAttachment(recordId.value, file)
      if (result) {
        toast.success('上传成功')
      }
    }
    fetchMedicalRecord()
  } catch (error) {
    toast.error('上传失败')
    console.error('上传失败:', error)
  } finally {
    uploading.value = false
    target.value = ''
  }
}

const handleRemoveFile = async (index: number) => {
  if (!recordId.value) return

  try {
    const attachmentId = Number(fileList.value[index].url.split('/').pop())
    await deleteMedicalRecordAttachment(recordId.value, attachmentId)
    toast.success('删除成功')
    fetchMedicalRecord()
  } catch (error) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!formData.petId) {
    formErrors.value.petId = '请选择宠物'
  }
  if (!formData.departmentId) {
    formErrors.value.departmentId = '请选择科室'
  }
  if (!formData.chiefComplaint) {
    formErrors.value.chiefComplaint = '请输入主诉'
  }
  if (!formData.assessment) {
    formErrors.value.assessment = '请输入评估诊断'
  }
  if (!formData.visitDate) {
    formErrors.value.visitDate = '请选择就诊日期'
  }

  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async (complete: boolean = false) => {
  if (!validateForm()) return

  const data: any = {
    petId: formData.petId,
    departmentId: formData.departmentId,
    diagnosis: formData.assessment,
    symptoms: formData.subjective,
    treatment: formData.plan,
    doctorName: formData.doctorName,
    visitDate: formData.visitDate,
    followUpDate: formData.followUpDate,
    status: complete ? 'completed' : formData.status
  }

  try {
    if (isEdit.value && recordId.value) {
      await updateMerchantMedicalRecord(recordId.value, data)
      toast.success(complete ? '标记完成成功' : '保存成功')
    } else {
      const result = await createMerchantMedicalRecord(data)
      if (result) {
        toast.success('创建成功')
        router.push(`/merchant/medical-record/edit?id=${result.id}`)
        return
      }
    }
    router.push('/merchant/medical-record')
  } catch (error) {
    toast.error('保存失败')
    console.error('保存失败:', error)
  }
}

const handleSaveDraft = () => {
  handleSubmit(false)
}

const handleComplete = () => {
  handleSubmit(true)
}

const handleCancel = () => {
  router.push('/merchant/medical-record')
}

const handleOpenTemplateDialog = () => {
  fetchTemplates()
  templateDialogVisible.value = true
}

watch(recordId, (newId) => {
  if (newId) {
    fetchMedicalRecord()
  } else {
    resetForm()
  }
}, { immediate: true })

onMounted(() => {
  fetchDepartments()
  if (isEdit.value) {
    fetchMedicalRecord()
  }
})

    return { __jsx: () => (
<div className={"vs-1g7f6j p-6"}><div className={"bg-white rounded-lg shadow-md p-6"}><h1 className={"text-2xl font-bold mb-6"}>{pageTitle.value}</h1>
<form className={"max-w-[900px]"} onSubmit={(e) => { e.preventDefault();  }}><div className={"border-b pb-4 mb-6"}><h2 className={"text-lg font-semibold"}>基本信息</h2></div>
<div className={"grid grid-cols-2 gap-4 mb-4"}><div ><label className={"block text-sm font-medium mb-1"}>选择宠物 
<span className={"text-red-500"}>*</span></label>
<select value={formData.petId ?? ''} onChange={(e) => { formData.petId = Number(e.target.value) }} disabled={isSubmitting.value} className={cn("w-[300px] px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.petId })}><option value={"0"} disabled={true}>请选择宠物</option>
<option value={1}>宠物 1</option>
<option value={2}>宠物 2</option></select>
{formErrors.value?.petId ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.petId}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>选择科室 
<span className={"text-red-500"}>*</span></label>
<select value={formData.departmentId ?? ''} onChange={(e) => { formData.departmentId = Number(e.target.value) }} disabled={isSubmitting.value} className={cn("w-[300px] px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.departmentId })}><option value={"0"} disabled={true}>请选择科室</option>
{(departments.value)?.map((dept) => (<option key={dept.id} value={dept.id}>{dept.name}</option>))}</select>
{formErrors.value?.departmentId ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.departmentId}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>就诊日期 
<span className={"text-red-500"}>*</span></label>
<<<<<<< HEAD
<input type={"date"} disabled={isSubmitting.value} className={cn("w-[300px] px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.visitDate })} />
=======
<input value={formData.visitDate ?? ''} onChange={(e) => { formData.visitDate = e.target.value }} type={"date"} disabled={isSubmitting.value} className={cn("w-[300px] px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.visitDate })} />
>>>>>>> origin/main
{formErrors.value?.visitDate ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.visitDate}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>复诊日期</label>
<input className={"w-[300px] px-3 py-2 border rounded-md"} value={formData.followUpDate ?? ''} onChange={(e) => { formData.followUpDate = e.target.value }} type={"date"} disabled={isSubmitting.value} /></div>
<div ><label className={"block text-sm font-medium mb-1"}>医生姓名</label>
<input className={"w-[300px] px-3 py-2 border rounded-md"} value={formData.doctorName ?? ''} onChange={(e) => { formData.doctorName = e.target.value }} type={"text"} placeholder={"请输入医生姓名"} disabled={isSubmitting.value} /></div></div>
<div className={"border-b pb-4 mb-6 flex items-center justify-between"}><h2 className={"text-lg font-semibold"}>SOAP 病历</h2>
<Button variant={"link"} size={"sm"} onClick={handleOpenTemplateDialog}><Plus className={"w-4 h-4 mr-1"} />
 选择模板 </Button></div>
<div className={"space-y-4 mb-6"}><div ><label className={"block text-sm font-medium mb-1"}>主诉 (Chief Complaint) 
<span className={"text-red-500"}>*</span></label>
<<<<<<< HEAD
<textarea rows={"3"} placeholder={"宠物主人的主要诉求"} disabled={isSubmitting.value} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.chiefComplaint })} />
=======
<textarea value={formData.chiefComplaint ?? ''} onChange={(e) => { formData.chiefComplaint = e.target.value }} rows={3} placeholder={"宠物主人的主要诉求"} disabled={isSubmitting.value} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.chiefComplaint })} />
>>>>>>> origin/main
{formErrors.value?.chiefComplaint ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.chiefComplaint}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>主观症状 (Subjective)</label>
<textarea className={"w-full px-3 py-2 border rounded-md"} value={formData.subjective ?? ''} onChange={(e) => { formData.subjective = e.target.value }} rows={4} placeholder={"病史、症状描述、行为变化等"} disabled={isSubmitting.value} /></div>
<div ><label className={"block text-sm font-medium mb-1"}>客观检查 (Objective)</label>
<textarea className={"w-full px-3 py-2 border rounded-md"} value={formData.objective ?? ''} onChange={(e) => { formData.objective = e.target.value }} rows={4} placeholder={"体格检查、实验室检查结果等"} disabled={isSubmitting.value} /></div>
<div ><label className={"block text-sm font-medium mb-1"}>评估诊断 (Assessment) 
<span className={"text-red-500"}>*</span></label>
<<<<<<< HEAD
<textarea rows={"4"} placeholder={"诊断结果、鉴别诊断等"} disabled={isSubmitting.value} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.assessment })} />
=======
<textarea value={formData.assessment ?? ''} onChange={(e) => { formData.assessment = e.target.value }} rows={4} placeholder={"诊断结果、鉴别诊断等"} disabled={isSubmitting.value} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.assessment })} />
>>>>>>> origin/main
{formErrors.value?.assessment ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.assessment}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>治疗计划 (Plan)</label>
<textarea className={"w-full px-3 py-2 border rounded-md"} value={formData.plan ?? ''} onChange={(e) => { formData.plan = e.target.value }} rows={4} placeholder={"治疗方案、用药指导、随访计划等"} disabled={isSubmitting.value} /></div></div>
<div className={"border-b pb-4 mb-6"}><h2 className={"text-lg font-semibold"}>附件</h2></div>
<div className={"mb-6"}><label className={"block text-sm font-medium mb-1"}>检查报告</label>
<div onClick={(e) => { !isSubmitting.value && recordId.value && $refs.fileInput?.click() }} className={cn("border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors", { 'opacity-50 cursor-not-allowed': isSubmitting.value || !recordId.value })}><Upload className={"w-16 h-16 mx-auto text-gray-400 mb-4"} />
<p className={"text-gray-600"}> 将文件拖到此处，或
<em className={"text-blue-500 font-semibold"}>点击上传</em></p>
<p className={"text-gray-400 text-sm mt-2"}> 支持 jpg/png/pdf 等格式文件，文件大小不超过 10MB </p>
<<<<<<< HEAD
<input className={"hidden"} ref={__bindRef(fileInput)} type={"file"} multiple={true} accept={".jpg,.jpeg,.png,.pdf"} onChange={handleFileChange} disabled={isSubmitting.value || !recordId.value} /></div>
=======
<input className={"hidden"} ref={__bindRef(fileInput)} type={"file"} multiple={true} accept={".jpg,.jpeg,.png,.pdf"} onChange={handleFileChange as any} disabled={isSubmitting.value || !recordId.value} /></div>
>>>>>>> origin/main
{fileList.value?.length > 0 ? (<div className={"mt-4 space-y-2"}>{(fileList.value)?.map((file, index) => (<div className={"flex items-center justify-between p-2 bg-gray-50 rounded"} key={index}><span className={"text-sm"}>{file.name}</span>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveFile(index) }}><Trash2 className={"w-4 h-4"} /></Button></div>))}</div>) : null}</div>
<div className={"flex justify-end gap-3 mt-8"}><Button variant={"outline"} onClick={handleCancel} disabled={isSubmitting.value}> 取消 </Button>
<Button onClick={handleSaveDraft} disabled={isSubmitting.value}>{isSubmitting.value ? (<Loader2 className={"w-4 h-4 mr-2 animate-spin"} />) : null}
 保存草稿 </Button>
<Button variant={"default"} onClick={handleComplete} disabled={isSubmitting.value}>{isSubmitting.value ? (<Loader2 className={"w-4 h-4 mr-2 animate-spin"} />) : null}
 完成病历 </Button></div></form></div>
<<<<<<< HEAD
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >选择病历模板</DialogTitle></DialogHeader>
=======
<Dialog open={templateDialogVisible.value} onOpenChange={(v) => { templateDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >选择病历模板</DialogTitle></DialogHeader>
>>>>>>> origin/main
{loadingTemplates.value ? (<div className={"flex justify-center p-8"}><Loader2 className={"w-8 h-8 animate-spin"} /></div>) : (<div className={"space-y-2"}>{(templates.value)?.map((template) => (<div className={"p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"} key={template.id} onClick={(e) => { handleSelectTemplate(template) }}><div className={"font-medium"}>{template.name}</div>
{template.departmentName ? (<div className={"text-sm text-gray-500"}>{template.departmentName}</div>) : null}</div>))}
{templates.value?.length === 0 ? (<p className={"text-center text-gray-500 py-4"}>暂无模板</p>) : null}</div>)}
null</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
