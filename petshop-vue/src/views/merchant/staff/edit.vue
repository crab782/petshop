<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { useAsync, useForm } from '@/composables'
import { getStaffById, addStaff, updateStaff, type Staff, type StaffFormData } from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Label from '@/components/ui/label/Label.vue'

const route = useRoute()
const router = useRouter()

const staffId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!staffId.value)

const initialFormData: StaffFormData = {
  name: '',
  phone: '',
  position: '',
  skills: [],
  status: 'active',
  experience: '',
  description: ''
}

const skillOptions = ['dog_grooming', 'cat_grooming', 'medical_care', 'nail_trim', 'ear_clean', 'teeth_clean']
const skillLabels: Record<string, string> = {
  dog_grooming: '狗狗美容',
  cat_grooming: '猫咪美容',
  medical_care: '医疗护理',
  nail_trim: '修剪指甲',
  ear_clean: '清洁耳朵',
  teeth_clean: '清洁牙齿'
}

const formErrors = ref<Record<string, string>>({})

const validate = (data: StaffFormData) => {
  const errors: Record<string, string> = {}
  if (!data.name || !data.name.trim()) errors.name = '请输入员工姓名'
  if (!data.phone || !data.phone.trim()) {
    errors.phone = '请输入手机号'
  } else if (!/^1[3-9]\d{9}$/.test(data.phone)) {
    errors.phone = '请输入正确的手机号格式'
  }
  if (!data.position || !data.position.trim()) errors.position = '请输入职位'
  if (!data.skills || data.skills.length === 0) errors.skills = '请至少选择一个技能'
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const { formData, reset: resetForm } = useForm<StaffFormData>(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = useAsync<Staff | null>(async () => {
  if (!staffId.value) return null
  try {
    return await getStaffById(staffId.value)
  } catch {
    toast.error('获取员工信息失败')
    return null
  }
})

const {
  loading: submitLoading,
  error: submitError,
  execute: executeSubmit
} = useAsync<Staff>(async (data: Partial<Staff>) => {
  if (isEdit.value && staffId.value) {
    return await updateStaff(staffId.value, data)
  }
  return await addStaff(data as StaffFormData)
})

const loading = computed(() => fetchLoading.value || submitLoading.value)

const skillText = ref('')

const addSkill = () => {
  const skill = skillText.value.trim()
  if (skill && !formData.skills.includes(skill)) {
    formData.skills.push(skill)
    skillText.value = ''
    formErrors.value.skills = ''
  }
}

const removeSkill = (index: number) => {
  formData.skills.splice(index, 1)
}

const fetchStaffData = async () => {
  if (!staffId.value) return
  const result = await executeFetch()
  if (result) {
    resetForm({
      name: result.name || '',
      phone: result.phone || '',
      position: result.position || '',
      skills: result.skills || [],
      status: result.status || 'active',
      experience: result.experience || '',
      description: result.description || ''
    })
  } else if (fetchError.value) {
    router.push('/merchant/staff')
  }
}

const handleSubmit = async () => {
  if (!validate(formData)) {
    toast.error('请检查表单填写是否正确')
    return
  }

  const data: Partial<Staff> = {
    name: formData.name,
    phone: formData.phone,
    position: formData.position,
    skills: formData.skills,
    status: formData.status,
    experience: formData.experience,
    description: formData.description
  }

  const result = await executeSubmit(data)
  if (result) {
    toast.success(isEdit.value ? '更新成功' : '添加成功')
    router.push('/merchant/staff')
  } else if (submitError.value) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleBack = () => {
  router.push('/merchant/staff')
}

onMounted(() => {
  if (isEdit.value) {
    fetchStaffData()
  }
})
</script>

<template>
  <div class="staff-edit">
    <h1 class="page-title">{{ isEdit ? '编辑员工' : '添加员工' }}</h1>

    <Card>
      <CardContent>
        <div v-if="fetchLoading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <form v-else @submit.prevent="handleSubmit" class="space-y-6 max-w-[600px]">
          <div class="space-y-2">
            <Label for="name">员工姓名 <span class="text-red-500">*</span></Label>
            <Input
              id="name"
              v-model="formData.name"
              placeholder="请输入员工姓名"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</p>
          </div>

          <div class="space-y-2">
            <Label for="phone">手机号 <span class="text-red-500">*</span></Label>
            <Input
              id="phone"
              v-model="formData.phone"
              placeholder="请输入手机号"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.phone }"
            />
            <p v-if="formErrors.phone" class="text-sm text-red-500">{{ formErrors.phone }}</p>
          </div>

          <div class="space-y-2">
            <Label for="position">职位 <span class="text-red-500">*</span></Label>
            <Input
              id="position"
              v-model="formData.position"
              placeholder="请输入职位"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.position }"
            />
            <p v-if="formErrors.position" class="text-sm text-red-500">{{ formErrors.position }}</p>
          </div>

          <div class="space-y-2">
            <Label>技能 <span class="text-red-500">*</span></Label>
            <div class="flex flex-wrap gap-2 mb-3">
              <button
                v-for="skill in skillOptions"
                :key="skill"
                type="button"
                class="px-3 py-1.5 rounded-md text-xs border transition-colors"
                :class="formData.skills.includes(skill) ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300'"
                @click="formData.skills.includes(skill) ? removeSkill(formData.skills.indexOf(skill)) : formData.skills.push(skill)"
              >
                {{ skillLabels[skill] }}
              </button>
            </div>
            <div class="flex gap-2">
              <Input
                v-model="skillText"
                placeholder="输入自定义技能并按回车添加"
                @keyup.enter.prevent="addSkill"
              />
              <Button type="button" variant="outline" @click="addSkill">添加</Button>
            </div>
            <p v-if="formErrors.skills" class="text-sm text-red-500">{{ formErrors.skills }}</p>
          </div>

          <div class="space-y-2">
            <Label for="experience">工作经验</Label>
            <textarea
              id="experience"
              v-model="formData.experience"
              placeholder="请输入工作经验"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="loading"
            />
          </div>

          <div class="space-y-2">
            <Label for="description">描述</Label>
            <textarea
              id="description"
              v-model="formData.description"
              placeholder="请输入员工描述"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="loading"
            />
          </div>

          <div class="flex gap-2 pt-4">
            <Button type="button" variant="outline" :disabled="loading" @click="handleBack">
              取消
            </Button>
            <Button type="submit" variant="default" :loading="submitLoading" :disabled="loading">
              {{ isEdit ? '更新' : '保存' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.staff-edit {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 24px 0;
}
</style>
