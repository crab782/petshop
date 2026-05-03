<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Calendar, Clock } from 'lucide-vue-next'
import { searchPets, type Pet } from '@/api/pet'
import { getAppointment, createAppointment, updateAppointment, type AppointmentRequest } from '@/api/appointment'
import { getDoctors } from '@/api/staff'
import { getServices } from '@/api/service'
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
const services = ref<{ id: number; name: string; price: number }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<AppointmentRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  serviceId: 0,
  doctorId: 0,
  appointmentDate: '',
  appointmentTime: '',
  notes: ''
})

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

const loadServices = async () => {
  try {
    services.value = await getServices()
  } catch (error) {
    console.error('加载服务列表失败:', error)
  }
}

const loadAppointment = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const appointment = await getAppointment(parseInt(id))
    form.value = {
      petId: appointment.petId,
      ownerName: appointment.ownerName,
      ownerPhone: appointment.ownerPhone,
      serviceId: appointment.serviceId,
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,
      notes: appointment.notes || ''
    }
    selectedPet.value = {
      id: appointment.petId,
      name: appointment.petName,
      species: appointment.petType,
      breed: '',
      gender: 'male',
      age: 0,
      ownerName: appointment.ownerName,
      ownerPhone: appointment.ownerPhone
    } as Pet
  } catch (error) {
    toast.error('加载预约信息失败')
    console.error('加载预约信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.error('请选择宠物')
    return
  }
  if (!form.value.serviceId) {
    toast.error('请选择服务项目')
    return
  }
  if (!form.value.appointmentDate) {
    toast.error('请选择预约日期')
    return
  }
  if (!form.value.appointmentTime) {
    toast.error('请选择预约时间')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateAppointment(parseInt(route.params.id as string), form.value)
      toast.success('预约更新成功')
    } else {
      await createAppointment(form.value)
      toast.success('预约创建成功')
    }
    router.push('/merchant/appointments')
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
  loadServices()
  if (isEdit.value) {
    loadAppointment()
  }
})
</script>

<template>
  <div class="appointment-edit p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">{{ isEdit ? '编辑预约' : '新建预约' }}</h2>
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
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <PawPrint class="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div class="font-semibold">{{ selectedPet.name }}</div>
                  <div class="text-sm text-muted-foreground">{{ selectedPet.species }}</div>
                </div>
              </div>
              <Button v-if="!isEdit" variant="outline" size="sm" @click="selectedPet = null; form.petId = 0">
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
          <h3 class="text-base font-semibold mb-4">预约信息</h3>
          
          <div class="space-y-4">
            <div class="grid gap-2">
              <Label>服务项目</Label>
              <Select v-model="form.serviceId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择服务项目" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="service in services" :key="service.id" :value="service.id">
                    {{ service.name }} - ¥{{ service.price }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="grid gap-2">
              <Label>预约医生</Label>
              <Select v-model="form.doctorId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择医生（可选）" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem :value="0">不指定</SelectItem>
                  <SelectItem v-for="doctor in doctors" :key="doctor.id" :value="doctor.id">
                    {{ doctor.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label for="appointmentDate">预约日期</Label>
                <Input id="appointmentDate" v-model="form.appointmentDate" type="date" />
              </div>
              <div class="grid gap-2">
                <Label>预约时间</Label>
                <Select v-model="form.appointmentTime">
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
            </div>

            <div class="grid gap-2">
              <Label for="notes">备注</Label>
              <textarea
                id="notes"
                v-model="form.notes"
                placeholder="请输入备注信息"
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
          <h3 class="text-base font-semibold mb-4">预约须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请提前确认预约时间
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              如需取消请提前通知
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请准时到达，过时可能需要重新排队
            </li>
          </ul>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">预约时间</h3>
          <div class="space-y-2 text-sm">
            <div class="flex items-center gap-2">
              <Calendar class="w-4 h-4 text-muted-foreground" />
              <span>{{ form.appointmentDate || '未选择日期' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Clock class="w-4 h-4 text-muted-foreground" />
              <span>{{ form.appointmentTime || '未选择时间' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.appointment-edit {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
