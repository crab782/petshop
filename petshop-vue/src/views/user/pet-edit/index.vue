<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Upload } from 'lucide-vue-next'
import { getPetDetail, updatePet, createPet } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface PetForm {
  name: string
  type: string
  breed: string
  age: number | null
  weight: number | null
  birthday: string
  avatar: string
  description: string
}

interface Pet {
  id: number
  userId: number
  name: string
  type: string
  breed: string
  age: number
  weight: number
  birthday: string
  avatar: string
  description?: string
}

const route = useRoute()
const router = useRouter()
const petId = route.params.id as string
const isEdit = petId !== 'add'

const loading = ref(false)
const submitting = ref(false)
const avatarLoading = ref(false)
const pet = ref<Pet | null>(null)
const form = ref<PetForm>({
  name: '',
  type: '',
  breed: '',
  age: null,
  weight: null,
  birthday: '',
  avatar: '',
  description: ''
})

const isFormValid = computed(() => {
  return form.value.name && form.value.type
})

const petTypes = [
  { label: '猫', value: 'cat' },
  { label: '狗', value: 'dog' },
  { label: '鸟', value: 'bird' },
  { label: '鱼', value: 'fish' },
  { label: '仓鼠', value: 'hamster' },
  { label: '其他', value: 'other' }
]

const handleBack = () => {
  router.push('/user/pets')
}

const handleAvatarUpload = () => {
  avatarLoading.value = true
  setTimeout(() => {
    form.value.avatar = 'https://placeholder.com/200x200'
    avatarLoading.value = false
    toast.success('头像上传成功')
  }, 1000)
}

const fetchPetDetail = async () => {
  if (!isEdit) return

  loading.value = true
  try {
    const res = await getPetDetail(Number(petId))
    pet.value = res || null
    if (pet.value) {
      form.value = {
        name: pet.value.name || '',
        type: pet.value.type || '',
        breed: pet.value.breed || '',
        age: pet.value.age || null,
        weight: pet.value.weight || null,
        birthday: pet.value.birthday || '',
        avatar: pet.value.avatar || '',
        description: pet.value.description || ''
      }
    }
  } catch {
    toast.error('获取宠物信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!isFormValid.value) {
    toast.warning('请填写必填项')
    return
  }

  submitting.value = true
  try {
    if (isEdit) {
      await updatePet(Number(petId), form.value)
      toast.success('更新成功')
    } else {
      await createPet(form.value)
      toast.success('添加成功')
    }
    router.push('/user/pets')
  } catch {
    toast.error(isEdit ? '更新失败' : '添加失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (isEdit) {
    fetchPetDetail()
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div class="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <div class="flex items-center gap-4">
            <Button variant="outline" size="icon" @click="handleBack">
              <ArrowLeft class="w-5 h-5" />
            </Button>
            <CardTitle>{{ isEdit ? '编辑宠物' : '添加宠物' }}</CardTitle>
          </div>
        </CardHeader>
        <CardContent class="space-y-8">
          <div v-if="loading" class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <template v-else>
            <div class="flex flex-col items-center gap-4">
              <div class="relative">
                <img
                  v-if="form.avatar"
                  :src="form.avatar"
                  class="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                  alt="宠物头像"
                />
                <div v-else class="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-300">
                  <span class="text-6xl">{{ form.type === 'cat' ? '🐱' : form.type === 'dog' ? '🐶' : '🐾' }}</span>
                </div>
                <button
                  class="absolute bottom-0 right-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-600 transition-colors"
                  @click="handleAvatarUpload"
                  :disabled="avatarLoading"
                >
                  <Upload class="w-5 h-5" />
                </button>
              </div>
              <p class="text-sm text-gray-500">点击上传头像</p>
            </div>

            <div class="space-y-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="name">宠物名称 <span class="text-red-500">*</span></Label>
                  <Input id="name" v-model="form.name" placeholder="请输入宠物名称" maxlength="50" />
                </div>
                <div class="space-y-2">
                  <Label for="type">宠物类型 <span class="text-red-500">*</span></Label>
                  <Select v-model="form.type">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择宠物类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="type in petTypes" :key="type.value" :value="type.value">
                        {{ type.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div class="space-y-2">
                  <Label for="breed">品种</Label>
                  <Input id="breed" v-model="form.breed" placeholder="请输入品种" maxlength="50" />
                </div>
                <div class="space-y-2">
                  <Label for="age">年龄</Label>
                  <Input id="age" type="number" v-model="form.age" placeholder="请输入年龄" min="0" />
                </div>
                <div class="space-y-2">
                  <Label for="weight">体重 (kg)</Label>
                  <Input id="weight" type="number" v-model="form.weight" placeholder="请输入体重" step="0.1" min="0" />
                </div>
                <div class="space-y-2">
                  <Label for="birthday">生日</Label>
                  <Input id="birthday" type="date" v-model="form.birthday" />
                </div>
              </div>

              <div class="space-y-2">
                <Label for="description">描述</Label>
                <Input id="description" v-model="form.description" type="textarea" class="min-h-24" placeholder="请输入宠物描述" maxlength="500" />
              </div>

              <div class="flex justify-end gap-3 pt-4">
                <Button variant="outline" @click="handleBack">取消</Button>
                <Button :loading="submitting" @click="handleSubmit">
                  {{ isEdit ? '保存' : '添加' }}
                </Button>
              </div>
            </div>
          </template>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
