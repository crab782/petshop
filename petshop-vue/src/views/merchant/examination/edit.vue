<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Plus, Trash2 } from 'lucide-vue-next'
import { searchPets, type Pet } from '@/api/pet'
import { getExamination, createExamination, updateExamination, type ExaminationRequest, type ExamItem } from '@/api/examination'
import { getDoctors } from '@/api/staff'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const isEdit = computed(() => !!route.params.id)
const pets = ref<Pet[]>([])
const doctors = ref<{ id: number; name: string }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<ExaminationRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  chiefComplaint: '',
  presentIllness: '',
  diagnosis: '',
  treatmentAdvice: '',
  doctorId: 0,
  examItems: []
})

const examItemOptions = [
  { value: 'blood_routine', label: '血常规' },
  { value: 'blood_biochemistry', label: '血液生化' },
  { value: 'urine', label: '尿常规' },
  { value: 'feces', label: '粪便检查' },
  { value: 'xray', label: 'X光检查' },
  { value: 'ultrasound', label: 'B超检查' },
  { value: 'ecg', label: '心电图' },
  { value: 'skin_scraping', label: '皮肤刮片' },
  { value: 'ear_swab', label: '耳道分泌物检查' },
  { value: 'other', label: '其他' }
]

const addExamItem = () => {
  form.value.examItems.push({
    itemName: '',
    result: '',
    reference: '',
    notes: ''
  })
}

const removeExamItem = (index: number) => {
  form.value.examItems.splice(index, 1)
}

const searchPetsList = async () => {
  if (!petSearchKeyword.value) {
    pets.value = []
    return
  }
  
  try {
    pets.value = await searchPets(petSearchKeyword.value)
  } catch (error) {
    console.error('搜索宠物失败:', error)
  }
}

const selectPet = (pet: Pet) => {
  selectedPet.value = pet
  form.value.petId = pet.id
  form.value.ownerName = pet.ownerName
  form.value.ownerPhone = pet.ownerPhone
  showPetSearch.value = false
}

const loadDoctors = async () => {
  try {
    doctors.value = await getDoctors()
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadExamination = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const exam = await getExamination(parseInt(id))
    form.value = {
      petId: exam.petId,
      ownerName: exam.ownerName,
      ownerPhone: exam.ownerPhone,
      chiefComplaint: exam.chiefComplaint || '',
      presentIllness: exam.presentIllness || '',
      diagnosis: exam.diagnosis || '',
      treatmentAdvice: exam.treatmentAdvice || '',
      doctorId: exam.doctorId,
      examItems: exam.examItems || []
    }
    selectedPet.value = {
      id: exam.petId,
      name: exam.petName,
      species: exam.petType,
      breed: '',
      gender: 'male',
      age: 0,
      ownerName: exam.ownerName,
      ownerPhone: exam.ownerPhone
    } as Pet
  } catch (error) {
    toast.error('加载检查记录失败')
    console.error('加载检查记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.error('请选择宠物')
    return
  }
  if (!form.value.doctorId) {
    toast.error('请选择检查医生')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateExamination(parseInt(route.params.id as string), form.value)
      toast.success('检查记录更新成功')
    } else {
      await createExamination(form.value)
      toast.success('检查记录创建成功')
    }
    router.push('/merchant/examination')
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
  if (isEdit.value) {
    loadExamination()
  }
})
</script>

<template>
  <div class="examination-edit p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">{{ isEdit ? '编辑检查' : '新建检查' }}</h2>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">宠物信息</h3>
          
          <div v-if="!selectedPet && !isEdit" class="mb-6">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                v-model="petSearchKeyword"
                placeholder="搜索宠物名称或主人姓名"
                class="pl-9"
                @focus="showPetSearch = true"
                @input="searchPetsList"
              />
            </div>
            
            <div v-if="showPetSearch && pets.length > 0" class="mt-2 border rounded-lg overflow-hidden">
              <div
                v-for="pet in pets"
                :key="pet.id"
                class="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                @click="selectPet(pet)"
              >
                <div class="flex items-center gap-2">
                  <PawPrint class="w-4 h-4 text-muted-foreground" />
                  <span class="font-medium">{{ pet.name }}</span>
                  <span class="text-muted-foreground text-sm">{{ pet.species }}</span>
                </div>
                <div class="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <User class="w-3 h-3" />
                  主人: {{ pet.ownerName }} ({{ pet.ownerPhone }})
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="selectedPet" class="mb-6 p-4 rounded-lg bg-gray-50/50">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <PawPrint class="w-6 h-6 text-primary" />
              </div>
              <div>
                <div class="font-semibold">{{ selectedPet.name }}</div>
                <div class="text-sm text-muted-foreground">{{ selectedPet.species }}</div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label for="ownerName">主人姓名</Label>
              <Input id="ownerName" v-model="form.ownerName" placeholder="请输入主人姓名" />
            </div>
            <div class="grid gap-2">
              <Label for="ownerPhone">联系电话</Label>
              <Input id="ownerPhone" v-model="form.ownerPhone" placeholder="请输入联系电话" />
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">问诊信息</h3>
          
          <div class="space-y-4">
            <div class="grid gap-2">
              <Label for="chiefComplaint">主诉</Label>
              <textarea
                id="chiefComplaint"
                v-model="form.chiefComplaint"
                placeholder="请输入主诉内容"
                rows="2"
                class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>

            <div class="grid gap-2">
              <Label for="presentIllness">现病史</Label>
              <textarea
                id="presentIllness"
                v-model="form.presentIllness"
                placeholder="请输入现病史"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>

            <div class="grid gap-2">
              <Label>检查医生</Label>
              <Select v-model="form.doctorId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择检查医生" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="doctor in doctors" :key="doctor.id" :value="doctor.id">
                    {{ doctor.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-semibold">检查项目</h3>
            <Button variant="outline" size="sm" @click="addExamItem">
              <Plus class="w-4 h-4 mr-1" />
              添加项目
            </Button>
          </div>

          <div v-if="form.examItems.length === 0" class="text-center py-8 text-muted-foreground">
            暂无检查项目，请点击「添加项目」添加
          </div>

          <div v-else class="space-y-4">
            <div v-for="(item, index) in form.examItems" :key="index" class="p-4 rounded-lg border bg-gray-50/50">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-medium">项目 {{ index + 1 }}</span>
                <Button variant="ghost" size="sm" @click="removeExamItem(index)">
                  <Trash2 class="w-4 h-4 text-destructive" />
                </Button>
              </div>
              <div class="grid gap-3">
                <div class="grid gap-2">
                  <Label>检查项目</Label>
                  <Select v-model="item.itemName">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择检查项目" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="option in examItemOptions" :key="option.value" :value="option.value">
                        {{ option.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="grid gap-2">
                  <Label>检查结果</Label>
                  <Input v-model="item.result" placeholder="请输入检查结果" />
                </div>
                <div class="grid gap-2">
                  <Label>参考范围</Label>
                  <Input v-model="item.reference" placeholder="请输入参考范围" />
                </div>
                <div class="grid gap-2">
                  <Label>备注</Label>
                  <Input v-model="item.notes" placeholder="请输入备注" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">诊断与建议</h3>
          
          <div class="space-y-4">
            <div class="grid gap-2">
              <Label for="diagnosis">诊断结果</Label>
              <textarea
                id="diagnosis"
                v-model="form.diagnosis"
                placeholder="请输入诊断结果"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>

            <div class="grid gap-2">
              <Label for="treatmentAdvice">治疗建议</Label>
              <textarea
                id="treatmentAdvice"
                v-model="form.treatmentAdvice"
                placeholder="请输入治疗建议"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <Button variant="outline" @click="goBack">取消</Button>
          <Button :loading="submitting" @click="handleSubmit">
            <Save class="w-4 h-4 mr-1" />
            保存
          </Button>
        </div>
      </div>

      <div class="space-y-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">检查须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请填写完整的主诉和现病史信息
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              检查项目可根据实际情况添加多个
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              诊断结果和治疗建议为必填项
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.examination-edit {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
