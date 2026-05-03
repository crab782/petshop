<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus } from 'lucide-vue-next'
import { getMedicalRecords, type MedicalRecord } from '@/api/medical'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'

const route = useRoute()
const router = useRouter()
const petId = Number(route.params.id)

const loading = ref(false)
const records = ref<MedicalRecord[]>([])
const activeTab = ref('all')
const filterStatus = ref('')
const filterType = ref('')

const paginatedRecords = computed(() => {
  return records.value
})

const recordCount = computed(() => ({
  all: records.value.length,
  prescription: records.value.filter(r => r.type === 'prescription').length,
  vaccine: records.value.filter(r => r.type === 'vaccine').length,
  checkup: records.value.filter(r => r.type === 'checkup').length
}))

const handleBack = () => {
  router.push('/user/pets')
}

const handleAdd = () => {
  router.push(`/user/pets/${petId}/medical-records/add`)
}

const handleView = (row: MedicalRecord) => {
  router.push(`/user/pets/${petId}/medical-records/${row.id}`)
}

const handleEdit = (row: MedicalRecord) => {
  router.push(`/user/pets/${petId}/medical-records/${row.id}/edit`)
}

const handleFilter = () => {
  fetchRecords()
}

const handleReset = () => {
  filterStatus.value = ''
  filterType.value = ''
  fetchRecords()
}

const statusTagType = (status: string): 'success' | 'warning' | 'secondary' => {
  const map: Record<string, 'success' | 'warning' | 'secondary'> = {
    'completed': 'success',
    'pending': 'warning',
    'cancelled': 'secondary'
  }
  return map[status] || 'secondary'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    'completed': '已完成',
    'pending': '进行中',
    'cancelled': '已取消'
  }
  return map[status] || status
}

const typeLabel = (type: string) => {
  const map: Record<string, string> = {
    'prescription': '处方',
    'vaccine': '疫苗',
    'checkup': '体检'
  }
  return map[type] || type
}

const fetchRecords = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (filterType.value) {
      params.type = filterType.value
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const res = await getMedicalRecords(petId, params)
    records.value = res || []
  } catch {
    toast.error('获取病历记录失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div class="max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <div class="flex items-center gap-4">
              <Button variant="outline" size="icon" @click="handleBack">
                <ArrowLeft class="w-5 h-5" />
              </Button>
              <CardTitle>病历记录</CardTitle>
            </div>
            <Button @click="handleAdd">
              <Plus class="w-4 h-4 mr-2" />
              添加记录
            </Button>
          </div>
        </CardHeader>
        <CardContent class="space-y-6">
          <Tabs v-model="activeTab">
            <div class="bg-white rounded-lg p-2 inline-flex">
              <TabsList>
                <TabsTrigger value="all">全部 ({{ recordCount.all }})</TabsTrigger>
                <TabsTrigger value="prescription">处方 ({{ recordCount.prescription }})</TabsTrigger>
                <TabsTrigger value="vaccine">疫苗 ({{ recordCount.vaccine }})</TabsTrigger>
                <TabsTrigger value="checkup">体检 ({{ recordCount.checkup }})</TabsTrigger>
              </TabsList>
            </div>

            <div class="flex flex-col sm:flex-row gap-4 mt-6">
              <div class="flex-1">
                <Select v-model="filterType">
                  <SelectTrigger>
                    <SelectValue placeholder="记录类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">全部类型</SelectItem>
                    <SelectItem value="prescription">处方</SelectItem>
                    <SelectItem value="vaccine">疫苗</SelectItem>
                    <SelectItem value="checkup">体检</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex-1">
                <Select v-model="filterStatus">
                  <SelectTrigger>
                    <SelectValue placeholder="状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">全部状态</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                    <SelectItem value="pending">进行中</SelectItem>
                    <SelectItem value="cancelled">已取消</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex gap-2">
                <Button @click="handleFilter">筛选</Button>
                <Button variant="outline" @click="handleReset">重置</Button>
              </div>
            </div>

            <TabsContent value="all">
              <div v-if="loading" class="flex justify-center py-12">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>

              <Table v-else-if="paginatedRecords.length > 0">
                <TableHeader>
                  <TableRow>
                    <TableHead class="w-16 text-center">记录ID</TableHead>
                    <TableHead>记录标题</TableHead>
                    <TableHead class="w-32 text-center">记录类型</TableHead>
                    <TableHead class="w-40 text-center">就诊日期</TableHead>
                    <TableHead class="w-32 text-center">状态</TableHead>
                    <TableHead class="w-40 text-center">主治兽医</TableHead>
                    <TableHead class="w-40 text-center">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="row in paginatedRecords" :key="row.id">
                    <TableCell class="text-center">{{ row.id }}</TableCell>
                    <TableCell>{{ row.title }}</TableCell>
                    <TableCell class="text-center">{{ typeLabel(row.type) }}</TableCell>
                    <TableCell class="text-center text-sm text-gray-500">{{ row.visitDate }}</TableCell>
                    <TableCell class="text-center">
                      <Badge :variant="statusTagType(row.status)">
                        {{ statusLabel(row.status) }}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-center text-sm text-gray-500">{{ row.vetName }}</TableCell>
                    <TableCell class="text-center">
                      <div class="flex justify-center gap-2">
                        <Button variant="outline" size="sm" @click="handleView(row)">查看</Button>
                        <Button variant="outline" size="sm" @click="handleEdit(row)">编辑</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <div v-else class="flex flex-col items-center justify-center py-20">
                <p class="text-gray-500">暂无病历记录</p>
              </div>
            </TabsContent>

            <TabsContent v-for="type in ['prescription', 'vaccine', 'checkup']" :key="type" :value="type">
              <div v-if="loading" class="flex justify-center py-12">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>

              <Table v-else-if="paginatedRecords.length > 0">
                <TableHeader>
                  <TableRow>
                    <TableHead class="w-16 text-center">记录ID</TableHead>
                    <TableHead>记录标题</TableHead>
                    <TableHead class="w-32 text-center">记录类型</TableHead>
                    <TableHead class="w-40 text-center">就诊日期</TableHead>
                    <TableHead class="w-32 text-center">状态</TableHead>
                    <TableHead class="w-40 text-center">主治兽医</TableHead>
                    <TableHead class="w-40 text-center">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="row in paginatedRecords" :key="row.id">
                    <TableCell class="text-center">{{ row.id }}</TableCell>
                    <TableCell>{{ row.title }}</TableCell>
                    <TableCell class="text-center">{{ typeLabel(row.type) }}</TableCell>
                    <TableCell class="text-center text-sm text-gray-500">{{ row.visitDate }}</TableCell>
                    <TableCell class="text-center">
                      <Badge :variant="statusTagType(row.status)">
                        {{ statusLabel(row.status) }}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-center text-sm text-gray-500">{{ row.vetName }}</TableCell>
                    <TableCell class="text-center">
                      <div class="flex justify-center gap-2">
                        <Button variant="outline" size="sm" @click="handleView(row)">查看</Button>
                        <Button variant="outline" size="sm" @click="handleEdit(row)">编辑</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <div v-else class="flex flex-col items-center justify-center py-20">
                <p class="text-gray-500">暂无{{ typeLabel(type) }}记录</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
