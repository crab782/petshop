<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Camera, User as UserIcon, Calendar, Phone, Mail, ChevronLeft } from 'lucide-vue-next'
import { getUserInfo as getUserInfoApi, updateUserInfo } from '@/api/auth'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import { cn } from '@/lib/utils'

interface UserProfile {
  id: number
  username: string
  nickname: string
  gender: number
  phone: string
  email: string
  avatar: string
  birthday: string
}

const router = useRouter()
const loading = ref(false)
const imageUrl = ref('')
const formErrors = ref<Record<string, string>>({})

const profileForm = reactive<UserProfile>({
  id: 0,
  username: '',
  nickname: '',
  gender: 0,
  phone: '',
  email: '',
  avatar: '',
  birthday: ''
})

const genderOptions = [
  { value: 0, label: '保密' },
  { value: 1, label: '男' },
  { value: 2, label: '女' }
]

const validateField = (field: string, value: unknown) => {
  delete formErrors.value[field]
  if (field === 'nickname' && (!value || (value as string).length < 2 || (value as string).length > 20)) {
    formErrors.value.nickname = '昵称长度为2-20个字符'
  } else if (field === 'email') {
    if (!value) {
      formErrors.value.email = '请输入邮箱'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value as string)) {
      formErrors.value.email = '请输入正确的邮箱格式'
    }
  } else if (field === 'phone') {
    if (!value) {
      formErrors.value.phone = '请输入手机号'
    } else if (!/^1[3-9]\d{9}$/.test(value as string)) {
      formErrors.value.phone = '请输入正确的手机号'
    }
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  validateField('nickname', profileForm.nickname)
  validateField('email', profileForm.email)
  validateField('phone', profileForm.phone)
  return Object.keys(formErrors.value).length === 0
}

const fetchUserInfo = async () => {
  try {
    loading.value = true
    const res = await getUserInfoApi()
    if (res) {
      profileForm.id = res.id
      profileForm.username = res.username || ''
      profileForm.nickname = (res as any).nickname || res.username || ''
      profileForm.gender = (res as any).gender || 0
      profileForm.phone = res.phone || ''
      profileForm.email = res.email || ''
      profileForm.avatar = res.avatar || ''
      profileForm.birthday = (res as any).birthday || ''
      imageUrl.value = res.avatar || ''
    }
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '获取用户信息失败')
  } finally {
    loading.value = false
  }
}

const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const url = URL.createObjectURL(file)
  imageUrl.value = url
  profileForm.avatar = url
}

const handleSave = async () => {
  if (!validateForm()) {
    toast.warning('请完善表单信息')
    return
  }

  try {
    loading.value = true
    await updateUserInfo({
      username: profileForm.nickname,
      email: profileForm.email,
      phone: profileForm.phone,
      avatar: profileForm.avatar
    })
    const updateData: Record<string, unknown> = {
      nickname: profileForm.nickname,
      gender: profileForm.gender,
      phone: profileForm.phone,
      email: profileForm.email,
      avatar: profileForm.avatar
    }
    if (profileForm.birthday) {
      updateData.birthday = profileForm.birthday
    }
    await fetch('/api/auth/userinfo', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    })
    toast.success('保存成功')
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '保存失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/user/profile')
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<template>
  <div class="profile-edit max-w-[600px] mx-auto">
    <h1 class="page-title text-2xl font-bold text-gray-800 mb-6">编辑资料</h1>

    <Card class="mb-6">
      <CardHeader>
        <span class="font-semibold">头像上传</span>
      </CardHeader>
      <CardContent>
        <div class="avatar-content flex flex-col items-center gap-5 py-5">
          <img
            v-if="imageUrl"
            :src="imageUrl"
            class="w-[120px] h-[120px] rounded-full object-cover border-2 border-gray-200"
            alt="头像"
          />
          <div v-else class="w-[120px] h-[120px] rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
            <UserIcon class="h-12 w-12 text-gray-400" />
          </div>

          <label for="avatar-upload" class="cursor-pointer">
            <Button variant="outline" class="flex items-center gap-2">
              <Camera class="h-4 w-4" />
              选择图片
            </Button>
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handleAvatarChange"
          />
          <p class="avatar-tip text-xs text-gray-400 m-0">支持 jpg、png 格式，建议尺寸 200x200 像素</p>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <span class="font-semibold">个人资料</span>
      </CardHeader>
      <CardContent>
        <div class="profile-form max-w-[400px] space-y-5">
          <div class="form-item">
            <Label class="mb-2">昵称 <span class="text-red-500">*</span></Label>
            <Input
              v-model="profileForm.nickname"
              placeholder="请输入昵称"
              maxlength="20"
              :class="{ 'border-red-500': formErrors.nickname }"
              @blur="validateField('nickname', profileForm.nickname)"
            />
            <p v-if="formErrors.nickname" class="text-xs text-red-500 mt-1">{{ formErrors.nickname }}</p>
          </div>

          <div class="form-item">
            <Label class="mb-2">性别</Label>
            <div class="flex gap-4">
              <button
                v-for="item in genderOptions"
                :key="item.value"
                type="button"
                :class="[
                  'px-4 py-2 text-sm rounded-full border transition-all',
                  profileForm.gender === item.value
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                ]"
                @click="profileForm.gender = item.value"
              >
                {{ item.label }}
              </button>
            </div>
          </div>

          <div class="form-item">
            <Label class="mb-2">生日</Label>
            <div class="relative">
              <Calendar class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="profileForm.birthday"
                type="date"
                class="pl-9"
              />
            </div>
          </div>

          <div class="form-item">
            <Label class="mb-2">手机号 <span class="text-red-500">*</span></Label>
            <div class="relative">
              <Phone class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="profileForm.phone"
                placeholder="请输入手机号"
                maxlength="11"
                class="pl-9"
                :class="{ 'border-red-500': formErrors.phone }"
                @blur="validateField('phone', profileForm.phone)"
              />
            </div>
            <p v-if="formErrors.phone" class="text-xs text-red-500 mt-1">{{ formErrors.phone }}</p>
          </div>

          <div class="form-item">
            <Label class="mb-2">邮箱 <span class="text-red-500">*</span></Label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="profileForm.email"
                placeholder="请输入邮箱"
                maxlength="100"
                class="pl-9"
                :class="{ 'border-red-500': formErrors.email }"
                @blur="validateField('email', profileForm.email)"
              />
            </div>
            <p v-if="formErrors.email" class="text-xs text-red-500 mt-1">{{ formErrors.email }}</p>
          </div>

          <div class="flex gap-3 pt-4">
            <Button :loading="loading" @click="handleSave">保存</Button>
            <Button variant="outline" @click="handleCancel">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.profile-edit {
  max-width: 600px;
  margin: 0 auto;
}

.avatar-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 20px 0;
}

.avatar-tip {
  font-size: 12px;
  color: #909399;
  margin: 0;
}

.profile-form {
  max-width: 400px;
}
</style>
