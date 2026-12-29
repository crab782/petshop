// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-pets/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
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

const router = getRouter()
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
<CardContent className={"space-y-6"}><div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card>
<Dialog ><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >确认删除</DialogTitle>
<DialogDescription > 确定要删除宠物 "
{deletingPet.value?.name}
" 吗？删除后无法恢复，相关的病历记录也会被删除。 </DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { deleteDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} loading={deleteLoading.value} onClick={handleDeleteConfirm}>确认删除</Button></DialogFooter></DialogContent></Dialog></div></div>
    ) }
  })
  return __vm.__jsx()
}
