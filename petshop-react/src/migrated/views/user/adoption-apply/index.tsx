// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/adoption-apply/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Upload } from '@/migration/compat/icons'
import { submitAdoptionApplication } from '@/api/adoption'
import { getUserPets } from '@/api/user'
import { uploadFile } from '@/api/upload'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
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

    return { __jsx: () => (
<div className={"vs-vtmsq8 min-h-screen bg-gray-50 px-4 py-8"}><div className={"max-w-5xl mx-auto"}><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><div className={"flex items-center gap-4 mb-6"}><CardTitle className={"text-2xl flex-shrink-0"}>领养申请</CardTitle>
<TabsList ><TabsTrigger value={"guide"}>领养须知</TabsTrigger>
<TabsTrigger value={"form"}>填写申请</TabsTrigger></TabsList></div>
<TabsContent value={"guide"}><Card ><CardContent className={"p-8 space-y-6"}><div ><h3 className={"text-xl font-bold text-gray-900 mb-4"}>领养条件</h3>
<ul className={"space-y-3"}>{(guideContent.value?.requirements)?.map((item, index) => (<li className={"flex items-start gap-3 p-3 bg-green-50 rounded-lg"} key={index}><div className={"w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold"}>{index + 1}</div>
<span className={"text-gray-700"}>{item}</span></li>))}</ul></div>
<div ><h3 className={"text-xl font-bold text-gray-900 mb-4"}>领养流程</h3>
<ol className={"space-y-3"}>{(guideContent.value?.process)?.map((item, index) => (<li className={"flex items-start gap-3 p-3 bg-blue-50 rounded-lg"} key={index}><div className={"w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold"}>{index + 1}</div>
<span className={"text-gray-700"}>{item}</span></li>))}</ol></div>
<div className={"flex justify-end pt-4"}><Button size={"lg"} onClick={(e) => { activeTab.value = 'form' }}>我已了解，开始申请</Button></div></CardContent></Card></TabsContent>
<TabsContent value={"form"}><Card ><CardContent className={"p-6 space-y-8"}><div className={"border-t pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>申请类型</h3>
<div className={"flex gap-4"}>{(applicationTypes)?.map((type) => (<Button key={type.value} variant={form.value?.type === type.value ? 'default' : 'outline'} onClick={(e) => { form.value.type = type.value as 'adopt' | 'foster' }}>{type.label}</Button>))}</div></div>
<div className={"border-t pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>选择宠物</h3>
<div className={"grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"}>{(pets.value)?.map((pet) => (<Card key={pet.id} onClick={(e) => { handleSelectPet(pet) }} className={cn("cursor-pointer transition-all hover:shadow-lg", { 'ring-2 ring-green-500': selectedPet.value?.id === pet.id })}><CardContent className={"p-4 text-center"}>{pet.avatar ? (<img className={"w-20 h-20 rounded-full mx-auto mb-3 object-cover"} src={pet.avatar} alt={"宠物头像"} />) : (<div className={"w-20 h-20 rounded-full mx-auto mb-3 bg-gray-200 flex items-center justify-center"}><span className={"text-3xl"}>{pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾'}</span></div>)}
null
<p className={"font-medium text-gray-900"}>{pet.name}</p>
<p className={"text-sm text-gray-500"}>{pet.breed}</p></CardContent></Card>))}
<Card className={"cursor-pointer border-dashed hover:border-green-500 transition-colors"}><CardContent className={"p-4 flex flex-col items-center justify-center h-full min-h-32"}><Upload className={"w-8 h-8 text-gray-400 mb-2"} />
<p className={"text-sm text-gray-500"}>选择其他宠物</p></CardContent></Card></div></div>
<div className={"border-t pt-6 space-y-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>宠物信息</h3>
<div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"petName"}>宠物名称</Label>
<Input id={"petName"} value={form.value?.petName ?? ''} onChange={(e) => { form.value.petName = e.target?.value ?? e }} placeholder={"请输入宠物名称"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label htmlFor={"petAge"}>宠物年龄</Label>
<Input id={"petAge"} value={form.value?.petAge ?? ''} onChange={(e) => { form.value.petAge = e.target?.value ?? e }} placeholder={"请输入宠物年龄"} maxLength={"10"} /></div>
<div className={"space-y-2"}><Label htmlFor={"petType"}>宠物类型</Label>
<Input id={"petType"} value={form.value?.petType ?? ''} onChange={(e) => { form.value.petType = e.target?.value ?? e }} placeholder={"请输入宠物类型"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label htmlFor={"petBreed"}>宠物品种</Label>
<Input id={"petBreed"} value={form.value?.petBreed ?? ''} onChange={(e) => { form.value.petBreed = e.target?.value ?? e }} placeholder={"请输入宠物品种"} maxLength={"50"} /></div></div>
<div className={"space-y-2"}><Label htmlFor={"health"}>健康状况</Label>
<Input className={"min-h-24"} id={"health"} value={form.value?.health ?? ''} onChange={(e) => { form.value.health = e.target?.value ?? e }} type={"textarea"} placeholder={"请描述宠物的健康状况"} maxLength={"500"} /></div></div>
<div className={"border-t pt-6 space-y-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>个人情况</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"reason"}>领养原因</Label>
<Input className={"min-h-24"} id={"reason"} value={form.value?.reason ?? ''} onChange={(e) => { form.value.reason = e.target?.value ?? e }} type={"textarea"} placeholder={"请说明您想领养的原因"} maxLength={"1000"} /></div>
<div className={"space-y-2"}><Label htmlFor={"experience"}>饲养经验</Label>
<Input className={"min-h-24"} id={"experience"} value={form.value?.experience ?? ''} onChange={(e) => { form.value.experience = e.target?.value ?? e }} type={"textarea"} placeholder={"请描述您的饲养经验"} maxLength={"1000"} /></div></div></div>
<div className={"border-t pt-6 space-y-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>居住环境</h3>
<div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >是否有其他宠物</Label>
<div className={"flex gap-4"}><Button variant={form.value?.hasOtherPets ? 'default' : 'outline'} onClick={(e) => { form.value.hasOtherPets = true }}>是</Button>
<Button variant={!form.value.hasOtherPets ? 'outline' : 'ghost'} onClick={(e) => { form.value.hasOtherPets = false }}>否</Button></div></div>
<div className={"space-y-2"}><Label >是否有小孩</Label>
<div className={"flex gap-4"}><Button variant={form.value?.hasChildren ? 'default' : 'outline'} onClick={(e) => { form.value.hasChildren = true }}>是</Button>
<Button variant={!form.value.hasChildren ? 'outline' : 'ghost'} onClick={(e) => { form.value.hasChildren = false }}>否</Button></div></div>
<div className={"space-y-2"}><Label htmlFor={"homeType"}>住房类型</Label>
<Select value={form.value?.homeType} onValueChange={(v) => { form.value.homeType = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(homeTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >是否有院子</Label>
<div className={"flex gap-4"}><Button variant={form.value?.hasYard ? 'default' : 'outline'} onClick={(e) => { form.value.hasYard = true }}>是</Button>
<Button variant={!form.value.hasYard ? 'outline' : 'ghost'} onClick={(e) => { form.value.hasYard = false }}>否</Button></div></div></div></div>
<div className={"border-t pt-6 space-y-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>上传照片</h3>
<div className={"flex items-center justify-center w-full"}><label className={"flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"}><div className={"flex flex-col items-center justify-center pt-5 pb-6"}><Upload className={"w-10 h-10 mb-3 text-gray-400"} />
<p className={"mb-2 text-sm text-gray-500"}><span className={"font-semibold"}>{uploading.value ? '上传中...' : '点击上传'}</span>
 或拖拽文件到此处</p>
<p className={"text-xs text-gray-500"}>支持 JPG、PNG 格式，单张不超过 5MB</p></div>
<input className={"hidden"} type={"file"} disabled={uploading.value} onChange={handleImageUpload} accept={"image/*"} /></label></div>
{form.value?.images.length > 0 ? (<div className={"grid grid-cols-4 gap-4"}>{(form.value?.images)?.map((img, index) => (<div className={"relative"} key={index}><img className={"w-full h-24 object-cover rounded"} src={img} />
<button className={"absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"} onClick={(e) => { form.value?.images.splice(index, 1) }}> × </button></div>))}</div>) : null}</div>
<div className={"border-t pt-6 space-y-4"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>同意条款</h3>
<div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"checkbox"} value={form.value?.familyAgreement ?? ''} onChange={(e) => { form.value.familyAgreement = e.target.checked }} />
<span className={"text-gray-700"}>我已获得所有家庭成员的同意</span></div>
<div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"checkbox"} value={form.value?.agreeToVisit ?? ''} onChange={(e) => { form.value.agreeToVisit = e.target.checked }} />
<span className={"text-gray-700"}>我同意接受定期回访</span></div></div>
<div className={"flex justify-end gap-3 pt-4"}><Button variant={"outline"} onClick={(e) => { $router.back() }}>取消</Button>
<Button loading={loading.value} onClick={handleSubmit}>提交申请</Button></div></CardContent></Card></TabsContent></Tabs></div></div>
    ) }
  })
  return __vm.__jsx()
}
