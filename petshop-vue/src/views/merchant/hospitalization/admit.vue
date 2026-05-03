<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint } from 'lucide-vue-next'
import { searchPets, type Pet } from '@/api/pet'
import { admitPatient, type AdmissionRequest } from '@/api/hospitalization'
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
const pets = ref<Pet[]>([])
const doctors = ref<{ id: number; name: string }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<AdmissionRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  diagnosis: '',
  treatmentPlan: '',
  attendingDoctorId: 0,
  cageNumber: '',
  notes: '',
  estimatedDays: 7
})

const cageOptions = computed(() => {
  const cages = []
  for (let i = 1; i <= 20; i++) {
    cages.push(`A-${i.toString().padStart(2, '0')}`)
  }
  for (let i = 1; i <= 20; i++) {
    cages.push(`B-${i.toString().padStart(2, '0')}`)
  }
  return cages
})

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

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.error('请选择宠物')
    return
  }
  if (!form.value.diagnosis) {
    toast.error('请输入诊断结果')
    return
  }
  if (!form.value.attendingDoctorId) {
    toast.error('请选择主治医生')
    return
  }
  if (!form.value.cageNumber) {
    toast.error('请选择笼位号')
    return
  }

  submitting.value = true
  try {
    await admitPatient(form.value)
    toast.success('住院登记成功')
    router.push('/merchant/hospitalization')
  } catch (error: any) {
    toast.error(error.message || '住院登记失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
  if (route.query.petId) {
    form.value.petId = parseInt(route.query.petId as string)
  }
})
</script>

<template>
  <div class="hospitalization-admit p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">住院登记</h2>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">宠物信息</h3>
          
          <div v-if="!selectedPet" class="mb-6">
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
                  <span class="text-muted-foreground text-sm">{{ pet.species }} - {{ pet.breed }}</span>
                </div>
                <div class="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <User class="w-3 h-3" />
                  主人: {{ pet.ownerName }} ({{ pet.ownerPhone }})
                </div>
              </div>
            </div>
          </div>

          <div v-else class="mb-6 p-4 rounded-lg bg-gray-50/50">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <PawPrint class="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div class="font-semibold">{{ selectedPet.name }}</div>
                  <div class="text-sm text-muted-foreground">
                    {{ selectedPet.species }} - {{ selectedPet.breed }} · {{ selectedPet.gender === 'male' ? '公' : '母' }} · {{ selectedPet.age }}岁
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" @click="selectedPet = null; form.petId = 0">
                更换
              </Button>
            </div>
          </div>

          <div class="space-y-4">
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
              <Label for="treatmentPlan">治疗方案</Label>
              <textarea
                id="treatmentPlan"
                v-model="form.treatmentPlan"
                placeholder="请输入治疗方案"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label>主治医生</Label>
                <Select v-model="form.attendingDoctorId">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择主治医生" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="doctor in doctors" :key="doctor.id" :value="doctor.id">
                      {{ doctor.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-2">
                <Label>笼位号</Label>
                <Select v-model="form.cageNumber">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择笼位号" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="cage in cageOptions" :key="cage" :value="cage">
                      {{ cage }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label for="estimatedDays">预计住院天数</Label>
                <Input
                  id="estimatedDays"
                  v-model.number="form.estimatedDays"
                  type="number"
                  min="1"
                  placeholder="请输入预计住院天数"
                />
              </div>
            </div>

            <div class="grid gap-2">
              <Label for="notes">备注</Label>
              <textarea
                id="notes"
                v-model="form.notes"
                placeholder="请输入备注信息"
                rows="2"
                class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>
          </div>

          <div class="flex gap-3 mt-6 pt-4 border-t">
            <Button variant="outline" @click="goBack">取消</Button>
            <Button :loading="submitting" @click="handleSubmit">
              <Save class="w-4 h-4 mr-1" />
              保存
            </Button>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">住院须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请确保填写完整的宠物和主人信息
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              诊断结果和治疗方案为必填项
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              选择笼位时请确认该笼位未被占用
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              住院期间请定期记录宠物状态
            </li>
          </ul>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">笼位说明</h3>
          <div class="space-y-2 text-sm">
            <div class="flex items-center gap-2">
              <Badge variant="outline">A区</Badge>
              <span class="text-muted-foreground">大型犬笼位</span>
            </div>
            <div class="flex items-center gap-2">
              <Badge variant="outline">B区</Badge>
              <span class="text-muted-foreground">小型犬/猫笼位</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hospitalization-admit {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
