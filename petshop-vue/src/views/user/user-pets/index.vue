<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Dog } from 'lucide-vue-next'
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
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div class="max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle class="text-2xl">我的宠物</CardTitle>
            <Button @click="handleAddPet">
              <Plus class="w-4 h-4 mr-2" />
              添加宠物
            </Button>
          </div>
        </CardHeader>
        <CardContent class="space-y-6">
          <div v-if="loading" class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <Table v-else-if="pets.length > 0">
            <TableHeader>
              <TableRow>
                <TableHead class="w-16 text-center">宠物ID</TableHead>
                <TableHead class="text-center">头像</TableHead>
                <TableHead>宠物名称</TableHead>
                <TableHead>宠物类型</TableHead>
                <TableHead>品种</TableHead>
                <TableHead class="w-20 text-center">年龄</TableHead>
                <TableHead class="w-24 text-center">体重(kg)</TableHead>
                <TableHead class="w-40 text-center">生日</TableHead>
                <TableHead class="w-20 text-center">病历数</TableHead>
                <TableHead class="w-64 text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedPets" :key="row.id">
                <TableCell class="text-center">{{ row.id }}</TableCell>
                <TableCell class="text-center">
                  <img
                    v-if="row.avatar"
                    :src="row.avatar"
                    class="w-12 h-12 rounded-full mx-auto object-cover"
                    alt="宠物头像"
                  />
                  <div v-else class="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mx-auto">
                    <Dog class="w-6 h-6 text-gray-400" />
                  </div>
                </TableCell>
                <TableCell class="font-medium">{{ row.name }}</TableCell>
                <TableCell>{{ getPetTypeLabel(row.type) }}</TableCell>
                <TableCell>{{ row.breed || '未知' }}</TableCell>
                <TableCell class="text-center">{{ row.age }}</TableCell>
                <TableCell class="text-center">{{ row.weight }}</TableCell>
                <TableCell class="text-center text-sm text-gray-500">{{ row.birthday || '未设置' }}</TableCell>
                <TableCell class="text-center">
                  <span class="cursor-pointer" @click="handleViewMedicalRecords(row)">
                    <Badge :variant="row.medicalRecordsCount > 0 ? 'default' : 'secondary'">
                      {{ row.medicalRecordsCount || 0 }}
                    </Badge>
                  </span>
                </TableCell>
                <TableCell class="text-center">
                  <div class="flex justify-center gap-2">
                    <Button variant="outline" size="sm" @click="handleViewMedicalRecords(row)">
                      查看病历
                    </Button>
                    <Button variant="outline" size="sm" @click="handleEditPet(row)">
                      <Edit class="w-4 h-4 mr-1" />编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDeletePet(row)">
                      <Trash2 class="w-4 h-4 mr-1" />删除
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <div v-else class="flex flex-col items-center justify-center py-20">
            <Dog class="w-16 h-16 text-gray-300 mb-4" />
            <p class="text-gray-500 mb-4">暂无宠物信息</p>
            <Button @click="handleAddPet">
              <Plus class="w-4 h-4 mr-2" />
              添加宠物
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog v-model:open="deleteDialogVisible">
        <DialogContent class="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除宠物 "{{ deletingPet?.name }}" 吗？删除后无法恢复，相关的病历记录也会被删除。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" @click="deleteDialogVisible = false">取消</Button>
            <Button variant="destructive" :loading="deleteLoading" @click="handleDeleteConfirm">确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  </div>
</template>
