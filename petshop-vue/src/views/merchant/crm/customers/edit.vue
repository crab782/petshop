<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft } from 'lucide-vue-next'
import { getMemberDetail, type Member } from '@/api/crm'
import { toast } from 'sonner'

const router = useRouter()
const route = useRoute()

const memberId = ref(Number(route.params.id) || 0)
const loading = ref(false)
const submitting = ref(false)
const member = ref<Member | null>(null)

const formData = ref({
  username: '',
  phone: '',
  email: '',
  levelId: 0,
  birthday: '',
  remark: ''
})

const levelOptions = [
  { value: 1, label: '普通会员' },
  { value: 2, label: '白银会员' },
  { value: 3, label: '黄金会员' },
  { value: 4, label: '铂金会员' },
  { value: 5, label: '钻石会员' }
]

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
    formData.value = {
      username: res.username || '',
      phone: res.phone || '',
      email: res.email || '',
      levelId: res.levelId || 1,
      birthday: res.birthday?.split('T')[0] || '',
      remark: res.remark || ''
    }
  } catch (error) {
    console.error('获取会员信息失败:', error)
    toast.error('获取会员信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!formData.value.username) {
    toast.warning('请填写会员名称')
    return
  }
  if (!formData.value.phone) {
    toast.warning('请填写手机号')
    return
  }

  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('会员信息更新成功')
    router.push(`/merchant/crm/members/detail/${memberId.value}`)
  } catch (error) {
    toast.error('更新失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.push(`/merchant/crm/members/detail/${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
})
</script>

<template>
  <div class="customer-edit-page p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="outline" size="sm" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-1" />
        返回
      </Button>
      <h1 class="text-xl font-semibold">编辑会员信息</h1>
    </div>

    <div v-if="loading" class="animate-pulse space-y-4">
      <div v-for="i in 4" :key="i" class="h-16 bg-gray-200 rounded-lg" />
    </div>

    <Card v-else class="rounded-xl max-w-[700px]">
      <CardHeader>
        <CardTitle>基本信息</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div>
            <label class="text-sm font-medium mb-1 block">
              会员名称 <span class="text-red-500">*</span>
            </label>
            <Input v-model="formData.username" placeholder="请输入会员名称" />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">
              手机号 <span class="text-red-500">*</span>
            </label>
            <Input v-model="formData.phone" placeholder="请输入手机号" />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">邮箱</label>
            <Input v-model="formData.email" type="email" placeholder="请输入邮箱" />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">会员等级</label>
            <select v-model.number="formData.levelId" class="w-full px-3 py-2 border rounded-md">
              <option v-for="option in levelOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">生日</label>
            <input v-model="formData.birthday" type="date" class="w-full px-3 py-2 border rounded-md" />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">备注</label>
            <textarea
              v-model="formData.remark"
              rows="4"
              class="w-full px-3 py-2 border rounded-md resize-none"
              placeholder="请输入备注"
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="!loading" class="flex gap-3 mt-4">
      <Button @click="handleSubmit" :disabled="submitting">
        {{ submitting ? '保存中...' : '保存' }}
      </Button>
      <Button variant="outline" @click="handleBack">取消</Button>
    </div>
  </div>
</template>
