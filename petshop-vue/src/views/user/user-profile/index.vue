<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Upload, Edit, Box, Ticket, Star, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-vue-next'
import { getUserInfo as getUserInfoApi, updateUserInfo } from '@/api/auth'
import { useUserStore } from '@/stores/user'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'

interface UserProfile {
  id: number
  username: string
  email: string
  phone: string
  avatar: string
  createdAt: string
}

const router = useRouter()
const userStore = useUserStore()

const isEditing = ref(false)
const loading = ref(false)
const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const profileForm = reactive<UserProfile>({
  id: 0,
  username: '',
  email: '',
  phone: '',
  avatar: '',
  createdAt: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileErrors = reactive({
  username: '',
  email: '',
  phone: ''
})

const passwordErrors = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const quickActions = [
  { title: '编辑个人资料', icon: Edit, route: '/user/profile/edit' },
  { title: '管理宠物', icon: Box, route: '/user/pets' },
  { title: '查看订单', icon: Ticket, route: '/user/orders' },
  { title: '查看评价', icon: Star, route: '/user/reviews' }
]

const securitySettings = [
  { title: '修改密码', description: '定期修改密码，保障账户安全' },
  { title: '绑定手机号', description: '绑定手机号，增强账户安全性' },
  { title: '绑定邮箱', description: '绑定邮箱，用于找回密码' }
]

const validateProfile = () => {
  let isValid = true
  profileErrors.username = ''
  profileErrors.email = ''
  profileErrors.phone = ''

  if (!profileForm.username.trim()) {
    profileErrors.username = '请输入用户名'
    isValid = false
  } else if (profileForm.username.length < 2 || profileForm.username.length > 20) {
    profileErrors.username = '用户名长度为2-20个字符'
    isValid = false
  }

  if (!profileForm.email.trim()) {
    profileErrors.email = '请输入邮箱'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
    profileErrors.email = '请输入正确的邮箱格式'
    isValid = false
  }

  if (profileForm.phone && !/^1[3-9]\d{9}$/.test(profileForm.phone)) {
    profileErrors.phone = '请输入正确的手机号'
    isValid = false
  }

  return isValid
}

const validatePassword = () => {
  let isValid = true
  passwordErrors.oldPassword = ''
  passwordErrors.newPassword = ''
  passwordErrors.confirmPassword = ''

  if (!passwordForm.oldPassword) {
    passwordErrors.oldPassword = '请输入原密码'
    isValid = false
  } else if (passwordForm.oldPassword.length < 6) {
    passwordErrors.oldPassword = '密码长度至少6位'
    isValid = false
  }

  if (!passwordForm.newPassword) {
    passwordErrors.newPassword = '请输入新密码'
    isValid = false
  } else if (passwordForm.newPassword.length < 6) {
    passwordErrors.newPassword = '密码长度至少6位'
    isValid = false
  }

  if (!passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = '请确认新密码'
    isValid = false
  } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
    passwordErrors.confirmPassword = '两次输入的密码不一致'
    isValid = false
  }

  return isValid
}

const fetchUserInfo = async () => {
  try {
    loading.value = true
    const userData = await getUserInfoApi()
    if (userData) {
      profileForm.id = userData.id
      profileForm.username = userData.username || ''
      profileForm.email = userData.email || ''
      profileForm.phone = userData.phone || ''
      profileForm.avatar = userData.avatar || ''
      profileForm.createdAt = (userData as any).created_at || ''
      userStore.setUserInfo(userData)
    }
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '获取用户信息失败')
  } finally {
    loading.value = false
  }
}

const handleEdit = () => {
  isEditing.value = true
}

const handleSave = async () => {
  if (!validateProfile()) return

  try {
    loading.value = true
    await updateUserInfo({
      username: profileForm.username,
      email: profileForm.email,
      phone: profileForm.phone,
      avatar: profileForm.avatar
    })
    toast.success('保存成功')
    isEditing.value = false
    fetchUserInfo()
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '保存失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  isEditing.value = false
  fetchUserInfo()
}

const handlePasswordSubmit = async () => {
  if (!validatePassword()) return

  try {
    loading.value = true
    toast.success('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '密码修改失败')
  } finally {
    loading.value = false
  }
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const url = URL.createObjectURL(file)
    profileForm.avatar = url
  }
}

const goToAction = (route: string) => {
  router.push(route)
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<template>
  <div class="user-profile min-h-screen p-5">
    <div class="page-header text-center mb-10 pt-5">
      <h1 class="text-3xl font-bold text-gray-800 mb-3">个人中心</h1>
      <p class="text-base text-gray-600">管理您的个人信息和设置</p>
    </div>

    <div class="container max-w-[1200px] mx-auto">
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div class="flex flex-col gap-6">
          <Card class="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <CardHeader class="border-b bg-gray-50 px-5 py-4">
              <div class="flex justify-between items-center">
                <CardTitle class="text-lg font-bold text-gray-800">个人资料</CardTitle>
                <Button
                  v-if="!isEditing"
                  @click="handleEdit"
                  :class="'rounded-full'"
                >
                  编辑
                </Button>
                <div v-else class="flex gap-3">
                  <Button variant="outline" size="sm" class="rounded-full" @click="handleCancel">取消</Button>
                  <Button size="sm" class="rounded-full" @click="handleSave">保存</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent class="p-6">
              <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">用户名 <span class="text-red-500">*</span></label>
                  <Input
                    v-model="profileForm.username"
                    placeholder="请输入用户名"
                    :disabled="!isEditing"
                    :class="'rounded-lg' + (profileErrors.username ? ' border-red-500' : '')"
                  />
                  <span v-if="profileErrors.username" class="text-xs text-red-500">{{ profileErrors.username }}</span>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">邮箱 <span class="text-red-500">*</span></label>
                  <Input
                    v-model="profileForm.email"
                    placeholder="请输入邮箱"
                    :disabled="!isEditing"
                    :class="'rounded-lg' + (profileErrors.email ? ' border-red-500' : '')"
                  />
                  <span v-if="profileErrors.email" class="text-xs text-red-500">{{ profileErrors.email }}</span>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">手机号</label>
                  <Input
                    v-model="profileForm.phone"
                    placeholder="请输入手机号"
                    :disabled="!isEditing"
                    :class="'rounded-lg' + (profileErrors.phone ? ' border-red-500' : '')"
                  />
                  <span v-if="profileErrors.phone" class="text-xs text-red-500">{{ profileErrors.phone }}</span>
                </div>

                <div v-if="!isEditing" class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">注册时间</label>
                  <Input
                    v-model="profileForm.createdAt"
                    disabled
                    class="rounded-lg bg-gray-50"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <CardHeader class="border-b bg-gray-50 px-5 py-4">
              <CardTitle class="text-lg font-bold text-gray-800">快捷操作</CardTitle>
            </CardHeader>
            <CardContent class="p-6">
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div
                  v-for="action in quickActions"
                  :key="action.title"
                  class="flex flex-col items-center gap-3 p-5 bg-gray-50 rounded-lg cursor-pointer hover:bg-blue-50 hover:-translate-y-1 transition-all"
                  @click="goToAction(action.route)"
                >
                  <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white">
                    <component :is="action.icon" class="h-6 w-6" />
                  </div>
                  <div class="text-sm font-medium text-gray-800 text-center">{{ action.title }}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <CardHeader class="border-b bg-gray-50 px-5 py-4">
              <CardTitle class="text-lg font-bold text-gray-800">安全设置</CardTitle>
            </CardHeader>
            <CardContent class="p-6">
              <div class="flex flex-col">
                <div
                  v-for="(setting, index) in securitySettings"
                  :key="setting.title"
                  :class="['flex justify-between items-center py-4', index < securitySettings.length - 1 ? 'border-b border-gray-100' : '']"
                >
                  <div class="flex-1">
                    <h4 class="text-base font-medium text-gray-800 mb-1">{{ setting.title }}</h4>
                    <p class="text-sm text-gray-600">{{ setting.description }}</p>
                  </div>
                  <Button variant="outline" size="sm" class="rounded-full">
                    前往设置
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <CardHeader class="border-b bg-gray-50 px-5 py-4">
              <CardTitle class="text-lg font-bold text-gray-800">修改密码</CardTitle>
            </CardHeader>
            <CardContent class="p-6">
              <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">原密码 <span class="text-red-500">*</span></label>
                  <div class="relative">
                    <Input
                      v-model="passwordForm.oldPassword"
                      :type="showOldPassword ? 'text' : 'password'"
                      placeholder="请输入原密码"
                      :class="'rounded-lg pr-10' + (passwordErrors.oldPassword ? ' border-red-500' : '')"
                    />
                    <button
                      type="button"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      @click="showOldPassword = !showOldPassword"
                    >
                      <Eye v-if="!showOldPassword" class="h-4 w-4" />
                      <EyeOff v-else class="h-4 w-4" />
                    </button>
                  </div>
                  <span v-if="passwordErrors.oldPassword" class="text-xs text-red-500">{{ passwordErrors.oldPassword }}</span>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">新密码 <span class="text-red-500">*</span></label>
                  <div class="relative">
                    <Input
                      v-model="passwordForm.newPassword"
                      :type="showNewPassword ? 'text' : 'password'"
                      placeholder="请输入新密码"
                      :class="'rounded-lg pr-10' + (passwordErrors.newPassword ? ' border-red-500' : '')"
                    />
                    <button
                      type="button"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      @click="showNewPassword = !showNewPassword"
                    >
                      <Eye v-if="!showNewPassword" class="h-4 w-4" />
                      <EyeOff v-else class="h-4 w-4" />
                    </button>
                  </div>
                  <span v-if="passwordErrors.newPassword" class="text-xs text-red-500">{{ passwordErrors.newPassword }}</span>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-gray-700">确认密码 <span class="text-red-500">*</span></label>
                  <div class="relative">
                    <Input
                      v-model="passwordForm.confirmPassword"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      placeholder="请再次输入新密码"
                      :class="'rounded-lg pr-10' + (passwordErrors.confirmPassword ? ' border-red-500' : '')"
                    />
                    <button
                      type="button"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      @click="showConfirmPassword = !showConfirmPassword"
                    >
                      <Eye v-if="!showConfirmPassword" class="h-4 w-4" />
                      <EyeOff v-else class="h-4 w-4" />
                    </button>
                  </div>
                  <span v-if="passwordErrors.confirmPassword" class="text-xs text-red-500">{{ passwordErrors.confirmPassword }}</span>
                </div>

                <div class="pt-2">
                  <Button class="rounded-full" @click="handlePasswordSubmit">
                    确认修改
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div class="flex flex-col gap-6">
          <Card class="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <CardHeader class="border-b bg-gray-50 px-5 py-4">
              <CardTitle class="text-lg font-bold text-gray-800">头像设置</CardTitle>
            </CardHeader>
            <CardContent class="p-6">
              <div class="flex flex-col items-center gap-6 py-4">
                <div class="relative group">
                  <Avatar
                    :src="profileForm.avatar"
                    class="w-[140px] h-[140px] text-4xl shadow-lg group-hover:shadow-xl transition-all group-hover:scale-105"
                  >
                    <User class="h-16 w-16 text-gray-400" />
                  </Avatar>
                </div>

                <label class="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleAvatarChange"
                  />
                  <Button class="rounded-full">
                    <Upload class="h-4 w-4 mr-2" />
                    上传头像
                  </Button>
                </label>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <CardContent class="p-6">
              <Button
                variant="destructive"
                size="lg"
                class="w-full rounded-full"
                @click="handleLogout"
              >
                退出登录
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
</template>
