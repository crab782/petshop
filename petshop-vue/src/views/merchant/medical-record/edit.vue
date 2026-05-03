<script setup lang="ts">
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { useAsync, useForm } from '@/composables'
import {
  createMerchantMedicalRecord,
  updateMerchantMedicalRecord,
  getMerchantMedicalRecordById as getMerchantMedicalRecordDetail,
  type MedicalRecord,
  type MedicalRecordAttachment
} from '@/api/merchant-medical'
import {
  uploadMedicalRecordAttachment,
  deleteMedicalRecordAttachment,
  getDepartments as getDepartmentList,
  type Department
} from '@/api/medical'
import { Upload, Download, Trash2, Plus, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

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
    const res = await getDepartmentList({ status: 'enabled' })
    departments.value = res || []
  } catch (error) {
    console.error('获取科室列表失败:', error)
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
        petId: result.petId,
        departmentId: result.departmentId,
        chiefComplaint: result.symptoms || '',
        subjective: result.symptoms || '',
        objective: result.treatment || '',
        assessment: result.diagnosis || '',
        plan: result.treatment || '',
        diagnosis: result.diagnosis || '',
        symptoms: result.symptoms || '',
        treatment: result.treatment || '',
        doctorName: result.doctorName || '',
        visitDate: result.visitDate.split('T')[0],
        followUpDate: result.followUpDate ? result.followUpDate.split('T')[0] : undefined,
        status: result.status
      })

      if (result.attachments && result.attachments.length > 0) {
        fileList.value = result.attachments.map(att => ({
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

      const result = await uploadMedicalRecordAttachment(recordId.value, fd)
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
</script>

<template>
  <div class="p-6">
    <div class="bg-white rounded-lg shadow-md p-6">
      <h1 class="text-2xl font-bold mb-6">{{ pageTitle }}</h1>

      <form class="max-w-[900px]" @submit.prevent>
        <div class="border-b pb-4 mb-6">
          <h2 class="text-lg font-semibold">基本信息</h2>
        </div>

        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium mb-1">选择宠物 <span class="text-red-500">*</span></label>
            <select
              v-model="formData.petId"
              class="w-[300px] px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
              :class="{ 'border-red-500': formErrors.petId }"
            >
              <option value="0" disabled>请选择宠物</option>
              <option :value="1">宠物 1</option>
              <option :value="2">宠物 2</option>
            </select>
            <p v-if="formErrors.petId" class="text-red-500 text-sm mt-1">{{ formErrors.petId }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">选择科室 <span class="text-red-500">*</span></label>
            <select
              v-model="formData.departmentId"
              class="w-[300px] px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
              :class="{ 'border-red-500': formErrors.departmentId }"
            >
              <option value="0" disabled>请选择科室</option>
              <option
                v-for="dept in departments"
                :key="dept.id"
                :value="dept.id"
              >
                {{ dept.name }}
              </option>
            </select>
            <p v-if="formErrors.departmentId" class="text-red-500 text-sm mt-1">{{ formErrors.departmentId }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">就诊日期 <span class="text-red-500">*</span></label>
            <input
              v-model="formData.visitDate"
              type="date"
              class="w-[300px] px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
              :class="{ 'border-red-500': formErrors.visitDate }"
            />
            <p v-if="formErrors.visitDate" class="text-red-500 text-sm mt-1">{{ formErrors.visitDate }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">复诊日期</label>
            <input
              v-model="formData.followUpDate"
              type="date"
              class="w-[300px] px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">医生姓名</label>
            <input
              v-model="formData.doctorName"
              type="text"
              placeholder="请输入医生姓名"
              class="w-[300px] px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
            />
          </div>
        </div>

        <div class="border-b pb-4 mb-6 flex items-center justify-between">
          <h2 class="text-lg font-semibold">SOAP 病历</h2>
          <Button variant="link" size="sm" @click="handleOpenTemplateDialog">
            <Plus class="w-4 h-4 mr-1" />
            选择模板
          </Button>
        </div>

        <div class="space-y-4 mb-6">
          <div>
            <label class="block text-sm font-medium mb-1">主诉 (Chief Complaint) <span class="text-red-500">*</span></label>
            <textarea
              v-model="formData.chiefComplaint"
              rows="3"
              placeholder="宠物主人的主要诉求"
              class="w-full px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
              :class="{ 'border-red-500': formErrors.chiefComplaint }"
            />
            <p v-if="formErrors.chiefComplaint" class="text-red-500 text-sm mt-1">{{ formErrors.chiefComplaint }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">主观症状 (Subjective)</label>
            <textarea
              v-model="formData.subjective"
              rows="4"
              placeholder="病史、症状描述、行为变化等"
              class="w-full px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">客观检查 (Objective)</label>
            <textarea
              v-model="formData.objective"
              rows="4"
              placeholder="体格检查、实验室检查结果等"
              class="w-full px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">评估诊断 (Assessment) <span class="text-red-500">*</span></label>
            <textarea
              v-model="formData.assessment"
              rows="4"
              placeholder="诊断结果、鉴别诊断等"
              class="w-full px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
              :class="{ 'border-red-500': formErrors.assessment }"
            />
            <p v-if="formErrors.assessment" class="text-red-500 text-sm mt-1">{{ formErrors.assessment }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">治疗计划 (Plan)</label>
            <textarea
              v-model="formData.plan"
              rows="4"
              placeholder="治疗方案、用药指导、随访计划等"
              class="w-full px-3 py-2 border rounded-md"
              :disabled="isSubmitting"
            />
          </div>
        </div>

        <div class="border-b pb-4 mb-6">
          <h2 class="text-lg font-semibold">附件</h2>
        </div>

        <div class="mb-6">
          <label class="block text-sm font-medium mb-1">检查报告</label>
          <div 
            class="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
            :class="{ 'opacity-50 cursor-not-allowed': isSubmitting || !recordId }"
            @click="!isSubmitting && recordId && $refs.fileInput?.click()"
          >
            <Upload class="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p class="text-gray-600">
              将文件拖到此处，或<em class="text-blue-500 font-semibold">点击上传</em>
            </p>
            <p class="text-gray-400 text-sm mt-2">
              支持 jpg/png/pdf 等格式文件，文件大小不超过 10MB
            </p>
            <input 
              ref="fileInput"
              type="file" 
              multiple 
              accept=".jpg,.jpeg,.png,.pdf"
              class="hidden"
              @change="handleFileChange"
              :disabled="isSubmitting || !recordId"
            />
          </div>

          <div v-if="fileList.length > 0" class="mt-4 space-y-2">
            <div v-for="(file, index) in fileList" :key="index" class="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span class="text-sm">{{ file.name }}</span>
              <Button variant="ghost" size="sm" @click="handleRemoveFile(index)">
                <Trash2 class="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-8">
          <Button variant="outline" @click="handleCancel" :disabled="isSubmitting">
            取消
          </Button>
          <Button
            @click="handleSaveDraft"
            :disabled="isSubmitting"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 mr-2 animate-spin" />
            保存草稿
          </Button>
          <Button
            variant="default"
            @click="handleComplete"
            :disabled="isSubmitting"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 mr-2 animate-spin" />
            完成病历
          </Button>
        </div>
      </form>
    </div>

    <Dialog v-model:open="templateDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>选择病历模板</DialogTitle>
        </DialogHeader>
        <div v-if="loadingTemplates" class="flex justify-center p-8">
          <Loader2 class="w-8 h-8 animate-spin" />
        </div>
        <div v-else class="space-y-2">
          <div 
            v-for="template in templates" 
            :key="template.id"
            class="p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
            @click="handleSelectTemplate(template)"
          >
            <div class="font-medium">{{ template.name }}</div>
            <div v-if="template.departmentName" class="text-sm text-gray-500">{{ template.departmentName }}</div>
          </div>
          <p v-if="templates.length === 0" class="text-center text-gray-500 py-4">暂无模板</p>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
