<template>
  <div class="p-6">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>{{ isEdit ? '编辑技师' : '添加技师' }}</CardTitle>
          <Button variant="outline" @click="handleBack">返回</Button>
        </div>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <Label class="mb-2 block">技师类型 <span class="text-red-500">*</span></Label>
            <div class="flex gap-2">
              <Button
                type="button"
                :variant="form.technicianType === 'technician' ? 'default' : 'outline'"
                @click="form.technicianType = 'technician'"
              >
                技师
              </Button>
              <Button
                type="button"
                :variant="form.technicianType === 'veterinarian' ? 'default' : 'outline'"
                @click="form.technicianType = 'veterinarian'"
              >
                兽医
              </Button>
              <Button
                type="button"
                :variant="form.technicianType === 'nurse' ? 'default' : 'outline'"
                @click="form.technicianType = 'nurse'"
              >
                护士
              </Button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="employeeNo" class="mb-2 block">工号 <span class="text-red-500">*</span></Label>
              <Input
                id="employeeNo"
                v-model="form.employeeNo"
                placeholder="请输入工号"
                :class="{ 'border-red-500': errors.employeeNo }"
              />
              <p v-if="errors.employeeNo" class="text-red-500 text-sm mt-1">{{ errors.employeeNo }}</p>
            </div>
            <div>
              <Label for="name" class="mb-2 block">姓名 <span class="text-red-500">*</span></Label>
              <Input
                id="name"
                v-model="form.name"
                placeholder="请输入姓名"
                :class="{ 'border-red-500': errors.name }"
              />
              <p v-if="errors.name" class="text-red-500 text-sm mt-1">{{ errors.name }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label class="mb-2 block">性别 <span class="text-red-500">*</span></Label>
              <div class="flex gap-4">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="radio" v-model="form.gender" value="male" class="w-4 h-4" />
                  <span>男</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="radio" v-model="form.gender" value="female" class="w-4 h-4" />
                  <span>女</span>
                </label>
              </div>
            </div>
            <div>
              <Label for="phone" class="mb-2 block">联系电话 <span class="text-red-500">*</span></Label>
              <Input
                id="phone"
                v-model="form.phone"
                placeholder="请输入联系电话"
                :class="{ 'border-red-500': errors.phone }"
              />
              <p v-if="errors.phone" class="text-red-500 text-sm mt-1">{{ errors.phone }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="email" class="mb-2 block">邮箱 <span class="text-red-500">*</span></Label>
              <Input
                id="email"
                v-model="form.email"
                placeholder="请输入邮箱"
                :class="{ 'border-red-500': errors.email }"
              />
              <p v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email }}</p>
            </div>
            <div>
              <Label for="hireDate" class="mb-2 block">入职日期 <span class="text-red-500">*</span></Label>
              <Input
                id="hireDate"
                v-model="form.hireDate"
                type="date"
                :class="{ 'border-red-500': errors.hireDate }"
              />
              <p v-if="errors.hireDate" class="text-red-500 text-sm mt-1">{{ errors.hireDate }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="level" class="mb-2 block">技能等级 <span class="text-red-500">*</span></Label>
              <Select v-model="form.level">
                <SelectTrigger>
                  <SelectValue placeholder="请选择技能等级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">初级</SelectItem>
                  <SelectItem value="intermediate">中级</SelectItem>
                  <SelectItem value="senior">高级</SelectItem>
                  <SelectItem value="expert">专家</SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errors.level" class="text-red-500 text-sm mt-1">{{ errors.level }}</p>
            </div>
            <div>
              <Label for="commissionRate" class="mb-2 block">佣金比例 (%) <span class="text-red-500">*</span></Label>
              <Input
                id="commissionRate"
                v-model.number="form.commissionRate"
                type="number"
                min="0"
                max="100"
                step="1"
                :class="{ 'border-red-500': errors.commissionRate }"
              />
              <p v-if="errors.commissionRate" class="text-red-500 text-sm mt-1">{{ errors.commissionRate }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label for="baseSalary" class="mb-2 block">基本工资 <span class="text-red-500">*</span></Label>
              <Input
                id="baseSalary"
                v-model.number="form.baseSalary"
                type="number"
                min="0"
                step="100"
                :class="{ 'border-red-500': errors.baseSalary }"
              />
              <p v-if="errors.baseSalary" class="text-red-500 text-sm mt-1">{{ errors.baseSalary }}</p>
            </div>
            <div>
              <Label for="workStatus" class="mb-2 block">状态 <span class="text-red-500">*</span></Label>
              <Select v-model="form.workStatus">
                <SelectTrigger>
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">在职</SelectItem>
                  <SelectItem value="on_leave">休假</SelectItem>
                  <SelectItem value="resigned">离职</SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errors.workStatus" class="text-red-500 text-sm mt-1">{{ errors.workStatus }}</p>
            </div>
          </div>

          <div>
            <Label class="mb-2 block">擅长领域</Label>
            <div class="flex flex-wrap gap-2">
              <label
                v-for="option in specializationOptions"
                :key="option.value"
                class="flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50"
                :class="{ 'border-blue-500 bg-blue-50': form.specialization.includes(option.value) }"
              >
                <input
                  type="checkbox"
                  :checked="form.specialization.includes(option.value)"
                  @change="toggleSpecialization(option.value)"
                  class="w-4 h-4"
                />
                <span>{{ option.label }}</span>
              </label>
            </div>
          </div>

          <div>
            <Label class="mb-2 block">资质证书</Label>
            <div class="flex flex-wrap gap-2">
              <label
                v-for="option in certificateOptions"
                :key="option.value"
                class="flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50"
                :class="{ 'border-blue-500 bg-blue-50': form.certificates.includes(option.value) }"
              >
                <input
                  type="checkbox"
                  :checked="form.certificates.includes(option.value)"
                  @change="toggleCertificate(option.value)"
                  class="w-4 h-4"
                />
                <span>{{ option.label }}</span>
              </label>
            </div>
          </div>

          <div>
            <Label for="bio" class="mb-2 block">个人简介</Label>
            <textarea
              id="bio"
              v-model="form.bio"
              rows="4"
              class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入个人简介"
            ></textarea>
          </div>

          <div>
            <Label class="mb-2 block">头像</Label>
            <div class="flex items-center gap-4">
              <div
                class="w-40 h-40 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
                @click="triggerAvatarUpload"
              >
                <img v-if="avatarUrl" :src="avatarUrl" class="w-full h-full object-cover rounded-lg" />
                <Plus v-else class="w-8 h-8 text-gray-400" />
              </div>
              <input
                ref="avatarInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleAvatarChange"
              />
            </div>
            <p class="text-sm text-gray-500 mt-2">支持 JPG/PNG 格式，大小不超过 2MB</p>
          </div>

          <div>
            <Label class="mb-2 block">作品展示</Label>
            <div class="grid grid-cols-3 md:grid-cols-6 gap-4">
              <div
                v-for="(file, index) in portfolioFiles"
                :key="index"
                class="relative group w-24 h-24 border rounded-lg overflow-hidden"
              >
                <img :src="file.preview" class="w-full h-full object-cover" />
                <button
                  type="button"
                  class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                  @click="removePortfolio(index)"
                >
                  <X class="w-5 h-5" />
                </button>
              </div>
              <div
                v-if="portfolioFiles.length < 9"
                class="w-24 h-24 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
                @click="triggerPortfolioUpload"
              >
                <Plus class="w-6 h-6 text-gray-400" />
              </div>
              <input
                ref="portfolioInput"
                type="file"
                accept="image/*"
                multiple
                class="hidden"
                @change="handlePortfolioChange"
              />
            </div>
            <p class="text-sm text-gray-500 mt-2">支持 JPG/PNG 格式，最多上传 9 张</p>
          </div>

          <div class="flex gap-4">
            <Button type="submit" :disabled="submitting">
              {{ submitting ? '保存中...' : '保存' }}
            </Button>
            <Button type="button" variant="outline" @click="handleBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, X } from 'lucide-vue-next'
import { toast } from 'sonner'
import {
  getTechnicianDetail,
  createTechnician,
  updateTechnician
} from '@/api/pms/technician'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const route = useRoute()
const router = useRouter()
const submitting = ref(false)
const avatarUrl = ref('')
const portfolioFiles = ref<{ file: File; preview: string }[]>([])
const avatarInput = ref<HTMLInputElement>()
const portfolioInput = ref<HTMLInputElement>()

const errors = reactive<Record<string, string>>({})

const isEdit = computed(() => !!route.query.id)

const form = reactive({
  employeeNo: '',
  name: '',
  gender: 'male',
  technicianType: 'technician',
  phone: '',
  email: '',
  hireDate: '',
  level: 'junior',
  commissionRate: 10,
  baseSalary: 3000,
  workStatus: 'active',
  specialization: [] as string[],
  certificates: [] as string[],
  bio: '',
  avatar: ''
})

const specializationOptions = [
  { value: 'grooming', label: '宠物美容' },
  { value: 'medical', label: '宠物医疗' },
  { value: 'care', label: '宠物护理' },
  { value: 'training', label: '宠物训练' },
  { value: 'nutrition', label: '宠物营养' },
  { value: 'surgery', label: '外科手术' },
  { value: 'tcm', label: '中兽医' },
  { value: 'dermatology', label: '皮肤病' }
]

const certificateOptions = [
  { value: 'groomer_cert', label: '宠物美容师资格证' },
  { value: 'vet_license', label: '执业兽医资格证' },
  { value: 'care_cert', label: '宠物护理师证' },
  { value: 'trainer_cert', label: '宠物训练师证' },
  { value: 'nutritionist_cert', label: '动物营养师证' }
]

const toggleSpecialization = (value: string) => {
  const index = form.specialization.indexOf(value)
  if (index > -1) {
    form.specialization.splice(index, 1)
  } else {
    form.specialization.push(value)
  }
}

const toggleCertificate = (value: string) => {
  const index = form.certificates.indexOf(value)
  if (index > -1) {
    form.certificates.splice(index, 1)
  } else {
    form.certificates.push(value)
  }
}

const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const triggerPortfolioUpload = () => {
  portfolioInput.value?.click()
}

const handleAvatarChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  if (file.size > 2 * 1024 * 1024) {
    toast.error('图片大小不能超过 2MB')
    return
  }
  
  const reader = new FileReader()
  reader.onload = (event) => {
    avatarUrl.value = event.target?.result as string
    form.avatar = event.target?.result as string
  }
  reader.readAsDataURL(file)
}

const handlePortfolioChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files) return
  
  const remaining = 9 - portfolioFiles.value.length
  const filesToAdd = Array.from(files).slice(0, remaining)
  
  filesToAdd.forEach(file => {
    const reader = new FileReader()
    reader.onload = (event) => {
      portfolioFiles.value.push({
        file,
        preview: event.target?.result as string
      })
    }
    reader.readAsDataURL(file)
  })
  
  if (target) {
    target.value = ''
  }
}

const removePortfolio = (index: number) => {
  portfolioFiles.value.splice(index, 1)
}

const validate = (): boolean => {
  const newErrors: Record<string, string> = {}
  
  if (!form.employeeNo || form.employeeNo.length < 3 || form.employeeNo.length > 20) {
    newErrors.employeeNo = '长度在 3 到 20 个字符'
  }
  if (!form.name || form.name.length < 2 || form.name.length > 50) {
    newErrors.name = '长度在 2 到 50 个字符'
  }
  if (!form.phone || !/^1[3-9]\d{9}$/.test(form.phone)) {
    newErrors.phone = '请输入正确的手机号'
  }
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    newErrors.email = '请输入正确的邮箱格式'
  }
  if (!form.hireDate) {
    newErrors.hireDate = '请选择入职日期'
  }
  if (!form.level) {
    newErrors.level = '请选择技能等级'
  }
  if (form.commissionRate === null || form.commissionRate === undefined) {
    newErrors.commissionRate = '请输入佣金比例'
  }
  if (form.baseSalary === null || form.baseSalary === undefined) {
    newErrors.baseSalary = '请输入基本工资'
  }
  if (!form.workStatus) {
    newErrors.workStatus = '请选择状态'
  }
  
  Object.keys(errors).forEach(key => delete errors[key])
  Object.assign(errors, newErrors)
  
  return Object.keys(newErrors).length === 0
}

const handleSubmit = async () => {
  if (!validate()) return

  submitting.value = true
  try {
    const data = {
      ...form,
      specialization: form.specialization.join(','),
      certificates: form.certificates.join(',')
    }

    if (isEdit.value && route.query.id) {
      await updateTechnician(Number(route.query.id), data)
      toast.success('更新成功')
    } else {
      await createTechnician(data)
      toast.success('创建成功')
    }

    router.push('/merchant/pms/technicians')
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.back()
}

const loadTechnicianDetail = async () => {
  if (!route.query.id) return

  try {
    const res = await getTechnicianDetail(Number(route.query.id))
    const data = res.data

    Object.assign(form, {
      employeeNo: data.employeeNo,
      name: data.name,
      gender: data.gender || 'male',
      technicianType: data.technicianType,
      phone: data.phone,
      email: data.email,
      hireDate: data.hireDate,
      level: data.level,
      commissionRate: data.commissionRate || 10,
      baseSalary: data.baseSalary || 3000,
      workStatus: data.workStatus,
      specialization: data.specialization ? data.specialization.split(',') : [],
      certificates: data.certificates ? data.certificates.split(',') : [],
      bio: data.bio || '',
      avatar: data.avatar || ''
    })

    if (data.avatar) {
      avatarUrl.value = data.avatar
    }
  } catch (error) {
    toast.error('获取技师详情失败')
  }
}

onMounted(() => {
  loadTechnicianDetail()
})
</script>
