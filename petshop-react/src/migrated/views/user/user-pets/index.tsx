// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-pets/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Dog } from '@/migration/compat/icons'
import { getPets, deletePet } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
  medicalRecordsCount: number
}

const router = useRouter()
const loading = ref(false)
const pets = ref<Pet[]>([])
const deleteDialogVisible = ref(false)
const deletingPet = ref<Pet | null>(null)
const deleteLoading = ref(false)

const paginatedPets = computed(() => {
  return pets.value
})

const handleAddPet = () => {
  router.push('/user/pets/add')
}

const handleEditPet = (row: Pet) => {
  router.push(`/user/pets/${row.id}`)
}

const handleDeletePet = (row: Pet) => {
  deletingPet.value = row
  deleteDialogVisible.value = true
}

const handleDeleteConfirm = async () => {
  if (!deletingPet.value) return

  deleteLoading.value = true
  try {
    await deletePet(deletingPet.value.id)
    toast.success('删除成功')
    deleteDialogVisible.value = false
    deletingPet.value = null
    fetchPets()
  } catch {
    toast.error('删除失败')
  } finally {
    deleteLoading.value = false
  }
}

const handleViewMedicalRecords = (row: Pet) => {
  router.push(`/user/pets/${row.id}/medical-records`)
}

const getPetTypeLabel = (type: string) => {
  return type || '未知'
}

const fetchPets = async () => {
  loading.value = true
  try {
    const res = await getPets()
    pets.value = res || []
  } catch {
    toast.error('获取宠物列表失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPets()
})

    return { __jsx: () => (
<div className={"vs-rpi06j min-h-screen bg-gray-50 px-4 py-8"}><div className={"max-w-7xl mx-auto"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"text-2xl"}>我的宠物</CardTitle>
<Button onClick={handleAddPet}><Plus className={"w-4 h-4 mr-2"} />
 添加宠物 </Button></div></CardHeader>
<CardContent className={"space-y-6"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((pets.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-16 text-center"}>宠物ID</TableHead>
<TableHead className={"text-center"}>头像</TableHead>
<TableHead >宠物名称</TableHead>
<TableHead >宠物类型</TableHead>
<TableHead >品种</TableHead>
<TableHead className={"w-20 text-center"}>年龄</TableHead>
<TableHead className={"w-24 text-center"}>体重(kg)</TableHead>
<TableHead className={"w-40 text-center"}>生日</TableHead>
<TableHead className={"w-20 text-center"}>病历数</TableHead>
<TableHead className={"w-64 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedPets.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell className={"text-center"}>{row.avatar ? (<img className={"w-12 h-12 rounded-full mx-auto object-cover"} src={row.avatar} alt={"宠物头像"} />) : (<div className={"w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mx-auto"}><Dog className={"w-6 h-6 text-gray-400"} /></div>)}
null</TableCell>
<TableCell className={"font-medium"}>{row.name}</TableCell>
<TableCell >{getPetTypeLabel(row.type)}</TableCell>
<TableCell >{row.breed || '未知'}</TableCell>
<TableCell className={"text-center"}>{row.age}</TableCell>
<TableCell className={"text-center"}>{row.weight}</TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.birthday || '未设置'}</TableCell>
<TableCell className={"text-center"}><span className={"cursor-pointer"} onClick={(e) => { handleViewMedicalRecords(row) }}><Badge variant={row.medicalRecordsCount > 0 ? 'default' : 'secondary'}>{row.medicalRecordsCount || 0}</Badge></span></TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewMedicalRecords(row) }}> 查看病历 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEditPet(row) }}><Edit className={"w-4 h-4 mr-1"} />
编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDeletePet(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
删除 </Button></div></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"flex flex-col items-center justify-center py-20"}><Dog className={"w-16 h-16 text-gray-300 mb-4"} />
<p className={"text-gray-500 mb-4"}>暂无宠物信息</p>
<Button onClick={handleAddPet}><Plus className={"w-4 h-4 mr-2"} />
 添加宠物 </Button></div>)))}
{pets.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-16 text-center"}>宠物ID</TableHead>
<TableHead className={"text-center"}>头像</TableHead>
<TableHead >宠物名称</TableHead>
<TableHead >宠物类型</TableHead>
<TableHead >品种</TableHead>
<TableHead className={"w-20 text-center"}>年龄</TableHead>
<TableHead className={"w-24 text-center"}>体重(kg)</TableHead>
<TableHead className={"w-40 text-center"}>生日</TableHead>
<TableHead className={"w-20 text-center"}>病历数</TableHead>
<TableHead className={"w-64 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedPets.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell className={"text-center"}>{row.avatar ? (<img className={"w-12 h-12 rounded-full mx-auto object-cover"} src={row.avatar} alt={"宠物头像"} />) : (<div className={"w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mx-auto"}><Dog className={"w-6 h-6 text-gray-400"} /></div>)}
null</TableCell>
<TableCell className={"font-medium"}>{row.name}</TableCell>
<TableCell >{getPetTypeLabel(row.type)}</TableCell>
<TableCell >{row.breed || '未知'}</TableCell>
<TableCell className={"text-center"}>{row.age}</TableCell>
<TableCell className={"text-center"}>{row.weight}</TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.birthday || '未设置'}</TableCell>
<TableCell className={"text-center"}><span className={"cursor-pointer"} onClick={(e) => { handleViewMedicalRecords(row) }}><Badge variant={row.medicalRecordsCount > 0 ? 'default' : 'secondary'}>{row.medicalRecordsCount || 0}</Badge></span></TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewMedicalRecords(row) }}> 查看病历 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEditPet(row) }}><Edit className={"w-4 h-4 mr-1"} />
编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDeletePet(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
删除 </Button></div></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"flex flex-col items-center justify-center py-20"}><Dog className={"w-16 h-16 text-gray-300 mb-4"} />
<p className={"text-gray-500 mb-4"}>暂无宠物信息</p>
<Button onClick={handleAddPet}><Plus className={"w-4 h-4 mr-2"} />
 添加宠物 </Button></div>)}
null</CardContent></Card>
<Dialog open={deleteDialogVisible.value} onOpenChange={(v) => { deleteDialogVisible.value = v }}><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >确认删除</DialogTitle>
<DialogDescription > 确定要删除宠物 "
{deletingPet.value?.name}
" 吗？删除后无法恢复，相关的病历记录也会被删除。 </DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { deleteDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} loading={deleteLoading.value} onClick={handleDeleteConfirm}>确认删除</Button></DialogFooter></DialogContent></Dialog></div></div>
    ) }
  })
  return __vm.__jsx()
}
