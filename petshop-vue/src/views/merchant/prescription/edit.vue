<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Plus, Trash2 } from 'lucide-vue-next'
import { searchPets, type Pet } from '@/api/pet'
import { getPrescription, createPrescription, updatePrescription, type PrescriptionRequest, type PrescriptionItem } from '@/api/prescription'
import { getDoctors } from '@/api/staff'
import { searchMedicines } from '@/api/medicine'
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
const medicines = ref<{ id: number; name: string; unit: string; price: number }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)
const medicineSearchKeyword = ref('')
const showMedicineSearch = ref(false)

const form = ref<PrescriptionRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  diagnosis: '',
  doctorId: 0,
  notes: '',
  items: []
})

const totalAmount = computed(() => {
  return form.value.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
})

const addMedicine = () => {
  form.value.items.push({
    medicineId: 0,
    medicineName: '',
    specification: '',
    quantity: 1,
    unit: '',
    price: 0,
    dosage: '',
    frequency: '',
    duration: '',
    notes: ''
  })
}

const removeMedicine = (index: number) => {
  form.value.items.splice(index, 1)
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

const searchMedicinesList = async () => {
  if (!medicineSearchKeyword.value) {
    medicines.value = []
    return
  }
  
  try {
    medicines.value = await searchMedicines(medicineSearchKeyword.value)
  } catch (error) {
    console.error('搜索药品失败:', error)
  }
}

const selectMedicine = (medicine: { id: number; name: string; unit: string; price: number }, index: number) => {
  form.value.items[index].medicineId = medicine.id
  form.value.items[index].medicineName = medicine.name
  form.value.items[index].unit = medicine.unit
  form.value.items[index].price = medicine.price
  showMedicineSearch.value = false
}

const loadDoctors = async () => {
  try {
    doctors.value = await getDoctors()
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadPrescription = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const presc = await getPrescription(parseInt(id))
    form.value = {
      petId: presc.petId,
      ownerName: presc.ownerName,
      ownerPhone: presc.ownerPhone,
      diagnosis: presc.diagnosis,
      doctorId: presc.doctorId,
      notes: presc.notes || '',
      items: presc.items || []
    }
    selectedPet.value = {
      id: presc.petId,
      name: presc.petName,
      species: presc.petType,
      breed: '',
      gender: 'male',
      age: 0,
      ownerName: presc.ownerName,
      ownerPhone: presc.ownerPhone
    } as Pet
  } catch (error) {
    toast.error('加载处方详情失败')
    console.error('加载处方详情失败:', error)
  } finally {
    loading.value = false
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
  if (!form.value.doctorId) {
    toast.error('请选择开方医生')
    return
  }
  if (form.value.items.length === 0) {
    toast.error('请添加至少一种药品')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updatePrescription(parseInt(route.params.id as string), form.value)
      toast.success('处方更新成功')
    } else {
      await createPrescription(form.value)
      toast.success('处方开具成功')
    }
    router.push('/merchant/prescription')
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
    loadPrescription()
  }
})
</script>

<template>
  <div class="prescription-edit p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">{{ isEdit ? '编辑处方' : '开具处方' }}</h2>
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
          <h3 class="text-base font-semibold mb-4">诊断信息</h3>
          
          <div class="space-y-4">
            <div class="grid gap-2">
              <Label for="diagnosis">诊断结果</Label>
              <textarea
                id="diagnosis"
                v-model="form.diagnosis"
                placeholder="请输入诊断结果"
                rows="2"
                class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>

            <div class="grid gap-2">
              <Label>开方医生</Label>
              <Select v-model="form.doctorId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择开方医生" />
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
            <h3 class="text-base font-semibold">药品清单</h3>
            <Button variant="outline" size="sm" @click="addMedicine">
              <Plus class="w-4 h-4 mr-1" />
              添加药品
            </Button>
          </div>

          <div v-if="form.items.length === 0" class="text-center py-8 text-muted-foreground">
            暂无药品，请点击「添加药品」添加
          </div>

          <div v-else class="space-y-4">
            <div v-for="(item, index) in form.items" :key="index" class="p-4 rounded-lg border bg-gray-50/50">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-medium">药品 {{ index + 1 }}</span>
                <Button variant="ghost" size="sm" @click="removeMedicine(index)">
                  <Trash2 class="w-4 h-4 text-destructive" />
                </Button>
              </div>
              <div class="grid gap-3">
                <div class="grid gap-2">
                  <Label>药品名称</Label>
                  <div class="relative">
                    <Input
                      v-model="item.medicineName"
                      placeholder="输入药品名称搜索"
                      @focus="showMedicineSearch = true"
                      @input="medicineSearchKeyword = item.medicineName; searchMedicinesList()"
                    />
                    <div v-if="showMedicineSearch && medicines.length > 0" class="absolute z-10 w-full mt-1 border rounded-lg bg-white shadow-lg">
                      <div
                        v-for="med in medicines"
                        :key="med.id"
                        class="p-2 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                        @click="selectMedicine(med, index)"
                      >
                        <div class="font-medium">{{ med.name }}</div>
                        <div class="text-xs text-muted-foreground">{{ med.unit }} · ¥{{ med.price }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-3">
                  <div class="grid gap-2">
                    <Label>规格</Label>
                    <Input v-model="item.specification" placeholder="规格" />
                  </div>
                  <div class="grid gap-2">
                    <Label>数量</Label>
                    <Input v-model.number="item.quantity" type="number" min="1" placeholder="数量" />
                  </div>
                  <div class="grid gap-2">
                    <Label>单位</Label>
                    <Input v-model="item.unit" placeholder="单位" />
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-3">
                  <div class="grid gap-2">
                    <Label>用法</Label>
                    <Input v-model="item.dosage" placeholder="如: 每次1片" />
                  </div>
                  <div class="grid gap-2">
                    <Label>频次</Label>
                    <Input v-model="item.frequency" placeholder="如: 每日3次" />
                  </div>
                  <div class="grid gap-2">
                    <Label>天数</Label>
                    <Input v-model="item.duration" placeholder="如: 7天" />
                  </div>
                </div>
                <div class="grid gap-2">
                  <Label>备注</Label>
                  <Input v-model="item.notes" placeholder="备注信息" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">备注</h3>
          <textarea
            v-model="form.notes"
            placeholder="请输入备注信息"
            rows="2"
            class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          ></textarea>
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
          <h3 class="text-base font-semibold mb-4">费用统计</h3>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">药品数量</span>
              <span class="font-medium">{{ form.items.length }}种</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">合计金额</span>
              <span class="font-semibold text-lg text-primary">¥{{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">处方须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请确保诊断结果准确
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              药品用法用量需填写清楚
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              处方开具后需等待取药
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.prescription-edit {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
