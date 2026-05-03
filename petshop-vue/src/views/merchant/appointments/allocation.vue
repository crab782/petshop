<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, User } from 'lucide-vue-next'
import { getTechnicianList, allocateTechnician } from '@/api/merchant/pms/appointment'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import dayjs from 'dayjs'

interface Technician {
  id: number
  name: string
  skill: string
  currentLoad: number
  maxLoad: number
  status: 'available' | 'busy' | 'resting'
  avatar: string
  rating: number
}

interface Appointment {
  appointmentId: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianId?: number
}

const technicianList = ref<Technician[]>([])
const appointmentList = ref<Appointment[]>([])
const loading = ref(false)
const selectedTechnician = ref<number | null>(null)
const selectedAppointment = ref<number | null>(null)
const filterStatus = ref('pending')
const searchQuery = ref('')

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  available: { label: '空闲', color: 'text-green-700', bg: 'bg-green-100' },
  busy: { label: '忙碌', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  resting: { label: '休息', color: 'text-gray-700', bg: 'bg-gray-100' }
}

const filteredTechnicians = ref<Technician[]>([])

const fetchTechnicians = async () => {
  loading.value = true
  try {
    const res = await getTechnicianList()
    technicianList.value = res || []
    filteredTechnicians.value = technicianList.value
  } catch (error) {
    console.error('获取技师列表失败:', error)
    toast.error('获取技师列表失败')
    technicianList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (!searchQuery.value) {
    filteredTechnicians.value = technicianList.value
    return
  }
  filteredTechnicians.value = technicianList.value.filter(t =>
    t.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    t.skill.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
}

const handleAllocate = async (technicianId: number) => {
  if (!selectedAppointment.value) {
    toast.warning('请先选择需要分配的预约')
    return
  }
  try {
    await allocateTechnician({
      appointmentId: selectedAppointment.value,
      technicianId
    })
    toast.success('分配成功')
    fetchTechnicians()
  } catch (error) {
    console.error('分配失败:', error)
    toast.error('分配失败')
  }
}

const handleSelectAppointment = (appointmentId: number) => {
  selectedAppointment.value = appointmentId
}

const getStatusLabel = (status: string) => {
  return statusMap[status]?.label || status
}

const getStatusStyle = (status: string) => {
  const style = statusMap[status]
  return { color: style?.color, bg: style?.bg }
}

onMounted(() => {
  fetchTechnicians()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardContent class="pt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">技师分配</h3>
        <div class="flex gap-4 mb-4">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              v-model="searchQuery"
              placeholder="搜索技师姓名或技能..."
              class="pl-10"
              @keyup.enter="handleSearch"
            />
          </div>
          <Button variant="default" @click="handleSearch">搜索</Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-16">选择</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-32">技师名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">技能</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-32">当前负载</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">评分</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredTechnicians.length === 0 && !loading">
                <td colspan="7" class="px-4 py-8 text-center text-gray-500">暂无技师数据</td>
              </tr>
              <tr v-for="tech in filteredTechnicians" :key="tech.id" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3">
                  <input
                    type="radio"
                    :checked="selectedTechnician === tech.id"
                    @change="selectedTechnician = tech.id"
                    class="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div class="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <User class="h-5 w-5 text-blue-500" />
                    </div>
                    <span class="font-medium text-sm">{{ tech.name }}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm">{{ tech.skill }}</td>
                <td class="px-4 py-3">
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div
                      class="h-2 rounded-full"
                      :class="tech.currentLoad / tech.maxLoad > 0.8 ? 'bg-red-500' : 'bg-green-500'"
                      :style="{ width: `${(tech.currentLoad / tech.maxLoad) * 100}%` }"
                    ></div>
                  </div>
                  <span class="text-xs text-gray-500 mt-1">{{ tech.currentLoad }}/{{ tech.maxLoad }}</span>
                </td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="[getStatusStyle(tech.status).bg, getStatusStyle(tech.status).color]"
                  >
                    {{ getStatusLabel(tech.status) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm">{{ tech.rating.toFixed(1) }}</td>
                <td class="px-4 py-3">
                  <Button
                    variant="default"
                    size="sm"
                    class="bg-blue-500 hover:bg-blue-600"
                    @click="handleAllocate(tech.id)"
                  >
                    分配
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">待分配预约</h3>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-16">选择</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">用户</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">宠物</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">服务项目</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-44">预约时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="appointmentList.length === 0">
                <td colspan="6" class="px-4 py-8 text-center text-gray-500">暂无待分配预约</td>
              </tr>
              <tr v-for="apt in appointmentList" :key="apt.appointmentId" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3">
                  <input
                    type="radio"
                    :checked="selectedAppointment === apt.appointmentId"
                    @change="selectedAppointment = apt.appointmentId"
                    class="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                </td>
                <td class="px-4 py-3 text-sm">{{ apt.userName }}</td>
                <td class="px-4 py-3 text-sm">{{ apt.petName }}</td>
                <td class="px-4 py-3 text-sm">{{ apt.serviceItemName }}</td>
                <td class="px-4 py-3 text-sm">{{ dayjs(apt.appointmentTime).format('YYYY-MM-DD HH:mm') }}</td>
                <td class="px-4 py-3">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    待分配
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
