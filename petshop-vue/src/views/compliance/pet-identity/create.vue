<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, ImagePlus } from 'lucide-vue-next'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  createPetIdentity,
  updatePetIdentity,
  getPetIdentityDetail
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 提交加载状态
const submitLoading = ref(false)

// 是否为编辑模式
const isEdit = computed(() => !!route.query.id)

// 上传地址（实际项目中应替换为真实上传接口）
const uploadUrl = ref('/api/upload')

// 表单数据
const formData = reactive({
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: 'male' as 'male' | 'female',
  color: '',
  weight: 0,
  healthStatus: 'healthy' as 'healthy' | 'sick' | 'recovering',
  neutered: false,
  description: '',
  avatar: '',
  chipCode: '',
  chipBrand: ''
})

// 表单错误
const formErrors = reactive<Record<string, string>>({})

// 表单验证规则
const validate = (): boolean => {
  formErrors.name = ''
  formErrors.type = ''
  formErrors.breed = ''
  formErrors.age = ''
  formErrors.gender = ''
  formErrors.color = ''
  formErrors.weight = ''
  formErrors.healthStatus = ''
  formErrors.chipCode = ''

  let isValid = true

  if (!formData.name || formData.name.length < 1 || formData.name.length > 50) {
    formErrors.name = '请输入宠物名称（1-50个字符）'
    isValid = false
  }
  if (!formData.type) {
    formErrors.type = '请选择宠物类型'
    isValid = false
  }
  if (!formData.breed) {
    formErrors.breed = '请输入宠物品种'
    isValid = false
  }
  if (!formData.breed || formData.breed.length > 50) {
    formErrors.breed = '品种长度不能超过50个字符'
    isValid = false
  }
  if (!formData.age && formData.age !== 0) {
    formErrors.age = '请输入宠物年龄'
    isValid = false
  }
  if (!formData.gender) {
    formErrors.gender = '请选择宠物性别'
    isValid = false
  }
  if (!formData.color) {
    formErrors.color = '请输入宠物颜色'
    isValid = false
  }
  if (formData.color && formData.color.length > 50) {
    formErrors.color = '颜色长度不能超过50个字符'
    isValid = false
  }
  if (!formData.weight && formData.weight !== 0) {
    formErrors.weight = '请输入宠物体重'
    isValid = false
  }
  if (!formData.healthStatus) {
    formErrors.healthStatus = '请选择健康状态'
    isValid = false
  }
  if (formData.chipCode && !/^\d{15}$/.test(formData.chipCode)) {
    formErrors.chipCode = '芯片编码必须为15位数字'
    isValid = false
  }

  return isValid
}

/**
 * 头像上传处理
 */
const handleAvatarChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    toast.error('只能上传图片文件')
    return
  }
  if (!isLt2M) {
    toast.error('图片大小不能超过2MB')
    return
  }

  // 实际项目中应调用上传接口
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.avatar = e.target?.result as string
    toast.success('头像上传成功')
  }
  reader.readAsDataURL(file)
}

/**
 * 加载宠物详情（编辑模式）
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      const pet = res.data
      Object.assign(formData, {
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        color: pet.color,
        weight: pet.weight,
        healthStatus: pet.healthStatus,
        neutered: pet.neutered,
        description: pet.description,
        avatar: pet.avatar,
        chipCode: pet.chipCode,
        chipBrand: pet.chipBrand
      })
    } else {
      toast.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    toast.error('获取宠物详情失败')
  }
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!validate()) return

  submitLoading.value = true
  try {
    const data = {
      ...formData,
      age: Number(formData.age),
      weight: Number(formData.weight)
    }

    let res
    if (isEdit.value) {
      res = await updatePetIdentity(route.query.id, data)
    } else {
      res = await createPetIdentity(data)
    }

    if (res.code === 0) {
      toast.success(isEdit.value ? '修改成功' : '创建成功')
      handleBack()
    } else {
      toast.error(res.message || (isEdit.value ? '修改失败' : '创建失败'))
    }
  } catch (error) {
    console.error('提交失败:', error)
    toast.error(isEdit.value ? '修改失败' : '创建失败')
  } finally {
    submitLoading.value = false
  }
}

/**
 * 返回上一页
 */
const handleBack = () => {
  router.back()
}

// 组件挂载时加载数据
onMounted(() => {
  if (isEdit.value) {
    loadPetDetail()
  }
})
</script>

<template>
  <div class="p-6">
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold text-foreground">{{ isEdit ? '编辑宠物身份' : '录入宠物身份' }}</h2>
      <Button variant="outline" @click="handleBack">
        <ArrowLeft class="w-4 h-4 mr-2" />
        返回列表
      </Button>
    </div>

    <!-- 宠物信息表单 -->
    <Card>
      <CardHeader>
        <h3 class="text-lg font-semibold">基本信息</h3>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- 宠物名称 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物名称 <span class="text-red-500">*</span></Label>
            <Input
              v-model="formData.name"
              placeholder="请输入宠物名称"
              maxlength="50"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <span v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</span>
          </div>

          <!-- 宠物类型 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物类型 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.type">
              <SelectTrigger :class="{ 'border-red-500': formErrors.type }">
                <SelectValue placeholder="请选择宠物类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="猫">猫</SelectItem>
                <SelectItem value="狗">狗</SelectItem>
                <SelectItem value="其他">其他</SelectItem>
              </SelectContent>
            </Select>
            <span v-if="formErrors.type" class="text-sm text-red-500">{{ formErrors.type }}</span>
          </div>

          <!-- 宠物品种 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物品种 <span class="text-red-500">*</span></Label>
            <Input
              v-model="formData.breed"
              placeholder="请输入宠物品种"
              maxlength="50"
              :class="{ 'border-red-500': formErrors.breed }"
            />
            <span v-if="formErrors.breed" class="text-sm text-red-500">{{ formErrors.breed }}</span>
          </div>

          <!-- 宠物年龄 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物年龄 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <Input
                type="number"
                v-model="formData.age"
                placeholder="请输入年龄"
                min="0"
                max="50"
                :class="{ 'border-red-500': formErrors.age }"
              />
              <span class="text-sm text-muted-foreground">岁</span>
            </div>
            <span v-if="formErrors.age" class="text-sm text-red-500">{{ formErrors.age }}</span>
          </div>

          <!-- 宠物性别 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物性别 <span class="text-red-500">*</span></Label>
            <div class="flex gap-4 pt-2">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  v-model="formData.gender"
                  class="w-4 h-4"
                />
                <span>雄性</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  v-model="formData.gender"
                  class="w-4 h-4"
                />
                <span>雌性</span>
              </label>
            </div>
            <span v-if="formErrors.gender" class="text-sm text-red-500">{{ formErrors.gender }}</span>
          </div>

          <!-- 宠物颜色 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物颜色 <span class="text-red-500">*</span></Label>
            <Input
              v-model="formData.color"
              placeholder="请输入宠物颜色"
              maxlength="50"
              :class="{ 'border-red-500': formErrors.color }"
            />
            <span v-if="formErrors.color" class="text-sm text-red-500">{{ formErrors.color }}</span>
          </div>

          <!-- 宠物体重 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物体重 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <Input
                type="number"
                v-model="formData.weight"
                placeholder="请输入体重"
                min="0"
                max="200"
                step="0.1"
                :class="{ 'border-red-500': formErrors.weight }"
              />
              <span class="text-sm text-muted-foreground">kg</span>
            </div>
            <span v-if="formErrors.weight" class="text-sm text-red-500">{{ formErrors.weight }}</span>
          </div>

          <!-- 健康状态 -->
          <div class="flex flex-col gap-1.5">
            <Label>健康状态 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.healthStatus">
              <SelectTrigger :class="{ 'border-red-500': formErrors.healthStatus }">
                <SelectValue placeholder="请选择健康状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="healthy">健康</SelectItem>
                <SelectItem value="sick">患病</SelectItem>
                <SelectItem value="recovering">康复中</SelectItem>
              </SelectContent>
            </Select>
            <span v-if="formErrors.healthStatus" class="text-sm text-red-500">{{ formErrors.healthStatus }}</span>
          </div>

          <!-- 是否绝育 -->
          <div class="flex flex-col gap-1.5">
            <Label>是否绝育</Label>
            <div class="flex gap-4 pt-2">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="neutered"
                  :value="true"
                  v-model="formData.neutered"
                  class="w-4 h-4"
                />
                <span>是</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="neutered"
                  :value="false"
                  v-model="formData.neutered"
                  class="w-4 h-4"
                />
                <span>否</span>
              </label>
            </div>
          </div>

          <!-- 宠物头像 -->
          <div class="flex flex-col gap-1.5">
            <Label>宠物头像</Label>
            <div class="relative">
              <label
                class="w-[178px] h-[178px] border-2 border-dashed rounded-lg cursor-pointer flex items-center justify-center overflow-hidden hover:border-primary transition-colors"
              >
                <img
                  v-if="formData.avatar"
                  :src="formData.avatar"
                  class="w-full h-full object-cover"
                />
                <ImagePlus v-else class="w-7 h-7 text-muted-foreground" />
              </label>
              <input
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleAvatarChange"
              />
            </div>
          </div>

          <!-- 宠物描述 -->
          <div class="col-span-2 flex flex-col gap-1.5">
            <Label>宠物描述</Label>
            <textarea
              v-model="formData.description"
              placeholder="请输入宠物描述（可选）"
              maxlength="500"
              rows="4"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            />
            <span class="text-sm text-muted-foreground">{{ formData.description.length }}/500</span>
          </div>
        </div>

        <!-- 芯片信息 -->
        <div class="mt-8 pt-6 border-t">
          <h3 class="text-lg font-semibold mb-6">芯片信息（可选）</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- 芯片编码 -->
            <div class="flex flex-col gap-1.5">
              <Label>芯片编码</Label>
              <Input
                v-model="formData.chipCode"
                placeholder="请输入15位芯片编码"
                maxlength="15"
                :class="{ 'border-red-500': formErrors.chipCode }"
              />
              <span v-if="formErrors.chipCode" class="text-sm text-red-500">{{ formErrors.chipCode }}</span>
            </div>

            <!-- 芯片品牌 -->
            <div class="flex flex-col gap-1.5">
              <Label>芯片品牌</Label>
              <Input
                v-model="formData.chipBrand"
                placeholder="请输入芯片品牌"
                maxlength="50"
              />
            </div>
          </div>
        </div>

        <!-- 表单操作按钮 -->
        <div class="flex gap-4 mt-8 pt-6 border-t">
          <Button :loading="submitLoading" @click="handleSubmit">
            {{ isEdit ? '保存修改' : '立即创建' }}
          </Button>
          <Button variant="outline" @click="handleBack">取消</Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
