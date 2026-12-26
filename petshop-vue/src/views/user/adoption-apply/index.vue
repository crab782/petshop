<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Upload } from 'lucide-vue-next'
import { submitAdoptionApplication } from '@/api/adoption'
import { getUserPets } from '@/api/user'
import { uploadFile } from '@/api/upload'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

interface Pet {
  id: number
  userId: number
  name: string
  type: string
  breed: string
  age: number
  weight: number
  avatar: string
}

interface ApplicationForm {
  type: 'adopt' | 'foster'
  petId: number | null
  petName: string
  petAge: string
  petType: string
  petBreed: string
  health: string
  reason: string
  experience: string
  hasOtherPets: boolean
  hasChildren: boolean
  homeType: 'apartment' | 'house'
  hasYard: boolean
  familyAgreement: boolean
  agreeToVisit: boolean
  images: string[]
}

const router = useRouter()
const loading = ref(false)
const uploading = ref(false)
const showGuide = ref(true)
const activeTab = ref('form')

const pets = ref<Pet[]>([])
const form = ref<ApplicationForm>({
  type: 'adopt',
  petId: null,
  petName: '',
  petAge: '',
  petType: '',
  petBreed: '',
  health: '',
  reason: '',
  experience: '',
  hasOtherPets: false,
  hasChildren: false,
  homeType: 'apartment',
  hasYard: false,
  familyAgreement: false,
  agreeToVisit: false,
  images: []
})

const step = computed(() => {
  if (showGuide.value) return 0
  return 1
})

const guideContent = ref({
  title: '领养须知',
  requirements: [
    '年满18周岁，有稳定的收入',
    '家庭成员都同意领养宠物',
    '有固定的住所，最好是独门独户',
    '愿意为宠物提供良好的生活环境',
    '定期带宠物做体检和疫苗接种',
    '接受定期回访',
    '不随意弃养宠物'
  ],
  process: [
    '提交领养申请',
    '平台审核申请材料',
    '安排线下见面',
    '家访（部分情况）',
    '签订领养协议',
    '正式领养',
    '定期回访'
  ]
})

const selectedPet = ref<Pet | null>(null)

const handleReadGuide = () => {
  showGuide.value = false
}

const handleSelectPet = (pet: Pet) => {
  selectedPet.value = pet
  form.value.petId = pet.id
  form.value.petName = pet.name
  form.value.petAge = pet.age.toString()
  form.value.petType = pet.type
  form.value.petBreed = pet.breed
}

const loadPets = async () => {
  try {
    const list = await getUserPets()
    if (Array.isArray(list)) {
      pets.value = list.map((pet: any) => ({
        id: pet.id,
        userId: pet.userId,
        name: pet.name,
        type: pet.type || pet.petType || '',
        breed: pet.breed || '',
        age: pet.age ?? 0,
        weight: pet.weight ?? 0,
        avatar: pet.avatar || ''
      }))
    }
  } catch {
    toast.error('获取宠物列表失败')
  }
}

const handleImageUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    toast.warning('请选择图片文件')
    input.value = ''
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.warning('单张图片不能超过 5MB')
    input.value = ''
    return
  }

  uploading.value = true
  try {
    const result = await uploadFile(file, 'adoption')
    if (result?.url) {
      form.value.images.push(result.url)
      toast.success('图片上传成功')
    } else {
      toast.error('图片上传失败')
    }
  } catch {
    toast.error('图片上传失败')
  } finally {
    uploading.value = false
    input.value = ''
  }
}

onMounted(loadPets)

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.warning('请先选择宠物')
    return
  }
  if (!form.value.petName || !form.value.petAge) {
    toast.warning('请填写宠物信息')
    return
  }
  if (!form.value.reason) {
    toast.warning('请填写领养原因')
    return
  }
  if (!form.value.experience) {
    toast.warning('请填写饲养经验')
    return
  }
  if (!form.value.familyAgreement) {
    toast.warning('请确认家人同意')
    return
  }
  if (!form.value.agreeToVisit) {
    toast.warning('请同意接受回访')
    return
  }

  loading.value = true
  try {
    await submitAdoptionApplication({
      petId: form.value.petId,
      petName: form.value.petName,
      petType: form.value.petType,
      petBreed: form.value.petBreed,
      petAge: form.value.petAge,
      adoptionReason: form.value.reason,
      petExperience: form.value.experience,
      housingType: form.value.homeType,
      hasOtherPets: form.value.hasOtherPets,
      hasChildren: form.value.hasChildren,
      hasYard: form.value.hasYard,
      carePlan: form.value.health,
      images: form.value.images
    })
    toast.success('申请提交成功！我们会尽快审核')
    router.push('/user/adoptions')
  } catch {
    toast.error('申请提交失败')
  } finally {
    loading.value = false
  }
}

const applicationTypes = [
  { label: '正式领养', value: 'adopt' },
  { label: '临时寄养', value: 'foster' }
]

const homeTypes = [
  { label: '公寓', value: 'apartment' },
  { label: '别墅/平房', value: 'house' }
]
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div class="max-w-5xl mx-auto">
      <Tabs v-model="activeTab">
        <div class="flex items-center gap-4 mb-6">
          <CardTitle class="text-2xl flex-shrink-0">领养申请</CardTitle>
          <TabsList>
            <TabsTrigger value="guide">领养须知</TabsTrigger>
            <TabsTrigger value="form">填写申请</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="guide">
          <Card>
            <CardContent class="p-8 space-y-6">
              <div>
                <h3 class="text-xl font-bold text-gray-900 mb-4">领养条件</h3>
                <ul class="space-y-3">
                  <li v-for="(item, index) in guideContent.requirements" :key="index" class="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <div class="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                      {{ index + 1 }}
                    </div>
                    <span class="text-gray-700">{{ item }}</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 class="text-xl font-bold text-gray-900 mb-4">领养流程</h3>
                <ol class="space-y-3">
                  <li v-for="(item, index) in guideContent.process" :key="index" class="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <div class="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                      {{ index + 1 }}
                    </div>
                    <span class="text-gray-700">{{ item }}</span>
                  </li>
                </ol>
              </div>

              <div class="flex justify-end pt-4">
                <Button size="lg" @click="activeTab = 'form'">我已了解，开始申请</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="form">
          <Card>
            <CardContent class="p-6 space-y-8">
              <div class="border-t pt-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">申请类型</h3>
                <div class="flex gap-4">
                  <Button
                    v-for="type in applicationTypes"
                    :key="type.value"
                    :variant="form.type === type.value ? 'default' : 'outline'"
                    @click="form.type = type.value as 'adopt' | 'foster'"
                  >
                    {{ type.label }}
                  </Button>
                </div>
              </div>

              <div class="border-t pt-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">选择宠物</h3>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  <Card
                    v-for="pet in pets"
                    :key="pet.id"
                    class="cursor-pointer transition-all hover:shadow-lg"
                    :class="{ 'ring-2 ring-green-500': selectedPet?.id === pet.id }"
                    @click="handleSelectPet(pet)"
                  >
                    <CardContent class="p-4 text-center">
                      <img
                        v-if="pet.avatar"
                        :src="pet.avatar"
                        class="w-20 h-20 rounded-full mx-auto mb-3 object-cover"
                        alt="宠物头像"
                      />
                      <div v-else class="w-20 h-20 rounded-full mx-auto mb-3 bg-gray-200 flex items-center justify-center">
                        <span class="text-3xl">{{ pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾' }}</span>
                      </div>
                      <p class="font-medium text-gray-900">{{ pet.name }}</p>
                      <p class="text-sm text-gray-500">{{ pet.breed }}</p>
                    </CardContent>
                  </Card>
                  <Card class="cursor-pointer border-dashed hover:border-green-500 transition-colors">
                    <CardContent class="p-4 flex flex-col items-center justify-center h-full min-h-32">
                      <Upload class="w-8 h-8 text-gray-400 mb-2" />
                      <p class="text-sm text-gray-500">选择其他宠物</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div class="border-t pt-6 space-y-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">宠物信息</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label for="petName">宠物名称</Label>
                    <Input id="petName" v-model="form.petName" placeholder="请输入宠物名称" maxlength="50" />
                  </div>
                  <div class="space-y-2">
                    <Label for="petAge">宠物年龄</Label>
                    <Input id="petAge" v-model="form.petAge" placeholder="请输入宠物年龄" maxlength="10" />
                  </div>
                  <div class="space-y-2">
                    <Label for="petType">宠物类型</Label>
                    <Input id="petType" v-model="form.petType" placeholder="请输入宠物类型" maxlength="20" />
                  </div>
                  <div class="space-y-2">
                    <Label for="petBreed">宠物品种</Label>
                    <Input id="petBreed" v-model="form.petBreed" placeholder="请输入宠物品种" maxlength="50" />
                  </div>
                </div>
                <div class="space-y-2">
                  <Label for="health">健康状况</Label>
                  <Input id="health" v-model="form.health" type="textarea" class="min-h-24" placeholder="请描述宠物的健康状况" maxlength="500" />
                </div>
              </div>

              <div class="border-t pt-6 space-y-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">个人情况</h3>
                <div class="space-y-4">
                  <div class="space-y-2">
                    <Label for="reason">领养原因</Label>
                    <Input id="reason" v-model="form.reason" type="textarea" class="min-h-24" placeholder="请说明您想领养的原因" maxlength="1000" />
                  </div>
                  <div class="space-y-2">
                    <Label for="experience">饲养经验</Label>
                    <Input id="experience" v-model="form.experience" type="textarea" class="min-h-24" placeholder="请描述您的饲养经验" maxlength="1000" />
                  </div>
                </div>
              </div>

              <div class="border-t pt-6 space-y-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">居住环境</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label>是否有其他宠物</Label>
                    <div class="flex gap-4">
                      <Button :variant="form.hasOtherPets ? 'default' : 'outline'" @click="form.hasOtherPets = true">是</Button>
                      <Button :variant="!form.hasOtherPets ? 'outline' : 'ghost'" @click="form.hasOtherPets = false">否</Button>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <Label>是否有小孩</Label>
                    <div class="flex gap-4">
                      <Button :variant="form.hasChildren ? 'default' : 'outline'" @click="form.hasChildren = true">是</Button>
                      <Button :variant="!form.hasChildren ? 'outline' : 'ghost'" @click="form.hasChildren = false">否</Button>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <Label for="homeType">住房类型</Label>
                    <Select v-model="form.homeType">
                      <SelectTrigger>
                        <SelectValue placeholder="请选择" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem v-for="type in homeTypes" :key="type.value" :value="type.value">{{ type.label }}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div class="space-y-2">
                    <Label>是否有院子</Label>
                    <div class="flex gap-4">
                      <Button :variant="form.hasYard ? 'default' : 'outline'" @click="form.hasYard = true">是</Button>
                      <Button :variant="!form.hasYard ? 'outline' : 'ghost'" @click="form.hasYard = false">否</Button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="border-t pt-6 space-y-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">上传照片</h3>
                <div class="flex items-center justify-center w-full">
                  <label class="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div class="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload class="w-10 h-10 mb-3 text-gray-400" />
                      <p class="mb-2 text-sm text-gray-500"><span class="font-semibold">{{ uploading ? '上传中...' : '点击上传' }}</span> 或拖拽文件到此处</p>
                      <p class="text-xs text-gray-500">支持 JPG、PNG 格式，单张不超过 5MB</p>
                    </div>
                    <input type="file" class="hidden" :disabled="uploading" @change="handleImageUpload" accept="image/*" />
                  </label>
                </div>
                <div v-if="form.images.length > 0" class="grid grid-cols-4 gap-4">
                  <div v-for="(img, index) in form.images" :key="index" class="relative">
                    <img :src="img" class="w-full h-24 object-cover rounded" />
                    <button class="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center" @click="form.images.splice(index, 1)">
                      ×
                    </button>
                  </div>
                </div>
              </div>

              <div class="border-t pt-6 space-y-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">同意条款</h3>
                <div class="flex items-center gap-2">
                  <input type="checkbox" v-model="form.familyAgreement" class="w-4 h-4" />
                  <span class="text-gray-700">我已获得所有家庭成员的同意</span>
                </div>
                <div class="flex items-center gap-2">
                  <input type="checkbox" v-model="form.agreeToVisit" class="w-4 h-4" />
                  <span class="text-gray-700">我同意接受定期回访</span>
                </div>
              </div>

              <div class="flex justify-end gap-3 pt-4">
                <Button variant="outline" @click="$router.back()">取消</Button>
                <Button :loading="loading" @click="handleSubmit">提交申请</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>
