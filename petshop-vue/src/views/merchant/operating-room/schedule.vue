<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Calendar, Clock, Scissors } from 'lucide-vue-next'
import { searchPets, type Pet } from '@/api/pet'
import { scheduleSurgery, type SurgeryScheduleRequest } from '@/api/surgery'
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

const loading = ref(false)
const submitting = ref(false)
const pets = ref<Pet[]>([])
const doctors = ref<{ id: number; name: string }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<SurgeryScheduleRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  surgeryName: '',
  surgeryType: '',
  scheduledDate: '',
  scheduledTime: '',
  roomId: 0,
  surgeonId: 0,
  assistantIds: [],
  anesthesiaType: 'local',
  estimatedDuration: 60,
  preoperativeNotes: '',
  notes: ''
})

const roomOptions = [
  { id: 1, name: '手术室1' },
  { id: 2, name: '手术室2' },
  { id: 3, name: '手术室3' }
]

const surgeryTypes = [
  { value: 'sterilization', label: '绝育手术' },
  { value: 'orthopedic', label: '骨科手术' },
  { value: 'soft_tissue', label: '软组织手术' },
  { value: 'dental', label: '口腔手术' },
  { value: 'ophthalmic', label: '眼科手术' },
  { value: 'tumor_removal', label: '肿瘤切除' },
  { value: 'emergency', label: '急诊手术' },
  { value: 'other', label: '其他' }
]

const anesthesiaTypes = [
  { value: 'local', label: '局部麻醉' },
  { value: 'general', label: '全身麻醉' },
  { value: 'sedation', label: '镇静' },
  { value: 'epidural', label: '硬膜外麻醉' }
]

const timeSlots = computed(() => {
  const slots = []
  for (let h = 8; h <= 18; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour = h.toString().padStart(2, '0')
      const minute = m.toString().padStart(2, '0')
      slots.push(`${hour}:${minute}`)
    }
  }
  return slots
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
  if (!form.value.surgeryName) {
    toast.error('请输入手术名称')
    return
  }
  if (!form.value.scheduledDate) {
    toast.error('请选择手术日期')
    return
  }
  if (!form.value.scheduledTime) {
    toast.error('请选择手术时间')
    return
  }
  if (!form.value.roomId) {
    toast.error('请选择手术室')
    return
  }
  if (!form.value.surgeonId) {
    toast.error('请选择主刀医生')
    return
  }

  submitting.value = true
  try {
    await scheduleSurgery(form.value)
    toast.success('手术排期成功')
    router.push('/merchant/operating-room')
  } catch (error: any) {
    toast.error(error.message || '排期失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
})
</script>

<template>
  <div class="surgery-schedule p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">手术排期</h2>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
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
                  <span class="text-muted-foreground text-sm">{{ pet.species }}</span>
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
                  <div class="text-sm text-muted-foreground">{{ selectedPet.species }} - {{ selectedPet.breed }}</div>
                </div>
              </div>
              <Button variant="outline" size="sm" @click="selectedPet = null; form.petId = 0">
                更换
              </Button>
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
          <h3 class="text-base font-semibold mb-4">手术信息</h3>
          
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label for="surgeryName">手术名称</Label>
                <Input id="surgeryName" v-model="form.surgeryName" placeholder="请输入手术名称" />
              </div>
              <div class="grid gap-2">
                <Label>手术类型</Label>
                <Select v-model="form.surgeryType">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择手术类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="type in surgeryTypes" :key="type.value" :value="type.value">
                      {{ type.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4">
              <div class="grid gap-2">
                <Label for="scheduledDate">手术日期</Label>
                <Input id="scheduledDate" v-model="form.scheduledDate" type="date" />
              </div>
              <div class="grid gap-2">
                <Label>手术时间</Label>
                <Select v-model="form.scheduledTime">
                  <SelectTrigger>
                    <SelectValue placeholder="选择时间" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="slot in timeSlots" :key="slot" :value="slot">
                      {{ slot }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-2">
                <Label>手术室</Label>
                <Select v-model="form.roomId">
                  <SelectTrigger>
                    <SelectValue placeholder="选择手术室" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="room in roomOptions" :key="room.id" :value="room.id">
                      {{ room.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label>主刀医生</Label>
                <Select v-model="form.surgeonId">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择主刀医生" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="doctor in doctors" :key="doctor.id" :value="doctor.id">
                      {{ doctor.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-2">
                <Label>麻醉方式</Label>
                <Select v-model="form.anesthesiaType">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择麻醉方式" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="type in anesthesiaTypes" :key="type.value" :value="type.value">
                      {{ type.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid gap-2">
              <Label for="estimatedDuration">预计时长（分钟）</Label>
              <Input id="estimatedDuration" v-model.number="form.estimatedDuration" type="number" min="15" step="15" />
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">备注信息</h3>
          
          <div class="space-y-4">
            <div class="grid gap-2">
              <Label for="preoperativeNotes">术前准备</Label>
              <textarea
                id="preoperativeNotes"
                v-model="form.preoperativeNotes"
                placeholder="请输入术前准备事项"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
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
        </div>

        <div class="flex gap-3">
          <Button variant="outline" @click="goBack">取消</Button>
          <Button :loading="submitting" @click="handleSubmit">
            <Save class="w-4 h-4 mr-1" />
            提交排期
          </Button>
        </div>
      </div>

      <div class="space-y-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">排期须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请确保手术时间不与其他手术冲突
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              手术室需提前清洁消毒
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              术前准备事项需提前告知主人
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              急诊手术优先安排
            </li>
          </ul>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">手术室状态</h3>
          <div class="space-y-3">
            <div v-for="room in roomOptions" :key="room.id" class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <Scissors class="w-4 h-4 text-muted-foreground" />
                <span>{{ room.name }}</span>
              </div>
              <Badge variant="success">空闲</Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.surgery-schedule {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
