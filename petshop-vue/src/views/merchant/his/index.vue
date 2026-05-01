<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  Notebook,
  Stethoscope,
  ClipboardCheck,
  Building2,
  Package,
  BedDouble,
  Calendar,
  Loader2
} from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import { useAsync } from '@/composables'
import { getHISDashboard, type HISDashboardData } from '@/api/his'

const router = useRouter()

const {
  data: dashboardData,
  loading: statsLoading,
  error: statsError,
  execute: fetchDashboard
} = useAsync<HISDashboardData>(getHISDashboard)

const functionCards = computed(() => [
  {
    title: '病历管理',
    description: '管理宠物电子病历',
    icon: Notebook,
    color: 'blue',
    path: '/merchant/his/medical-record',
    count: dashboardData.value?.medicalRecordCount || 0,
    label: '总病历数'
  },
  {
    title: '诊疗管理',
    description: '诊疗记录与处方',
    icon: Stethoscope,
    color: 'green',
    path: '/merchant/his/treatment',
    count: dashboardData.value?.treatmentCount || 0,
    label: '总诊疗数'
  },
  {
    title: '检查检验',
    description: '检查检验报告管理',
    icon: ClipboardCheck,
    color: 'orange',
    path: '/merchant/his/examination',
    count: dashboardData.value?.examinationCount || 0,
    label: '总检查数'
  },
  {
    title: '手术室管理',
    description: '手术室预约与排班',
    icon: Building2,
    color: 'purple',
    path: '/merchant/his/operating-room',
    count: dashboardData.value?.operatingRoomCount || 0,
    label: '手术室数'
  },
  {
    title: '药品管理',
    description: '药品库存与处方',
    icon: Package,
    color: 'cyan',
    path: '/merchant/his/medicine',
    count: dashboardData.value?.medicineCount || 0,
    label: '药品种类'
  },
  {
    title: '住院管理',
    description: '住院登记与管理',
    icon: BedDouble,
    color: 'pink',
    path: '/merchant/his/hospitalization',
    count: dashboardData.value?.hospitalizationCount || 0,
    label: '在院宠物数'
  }
])

const recentMedicalRecords = ref([
  {
    id: 1,
    petName: '小白',
    petType: '猫',
    ownerName: '张先生',
    diagnosis: '上呼吸道感染',
    createTime: '2024-01-15 10:30',
    status: 'treatment'
  },
  {
    id: 2,
    petName: '大黄',
    petType: '狗',
    ownerName: '李女士',
    diagnosis: '皮肤过敏',
    createTime: '2024-01-15 09:15',
    status: 'completed'
  },
  {
    id: 3,
    petName: '咪咪',
    petType: '猫',
    ownerName: '王先生',
    diagnosis: '肠胃炎',
    createTime: '2024-01-14 16:20',
    status: 'treatment'
  }
])

const statusMap: Record<string, { text: string; class: string }> = {
  treatment: { text: '治疗中', class: 'bg-blue-100 text-blue-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  discharged: { text: '已出院', class: 'bg-gray-100 text-gray-800' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, class: 'bg-gray-100 text-gray-800' }
}

const quickActions = [
  {
    title: '新建病历',
    icon: Notebook,
    color: 'default',
    action: () => router.push('/merchant/his/medical-record/edit')
  },
  {
    title: '新建诊疗',
    icon: Stethoscope,
    color: 'default',
    action: () => router.push('/merchant/his/treatment/edit')
  },
  {
    title: '新建检查',
    icon: ClipboardCheck,
    color: 'default',
    action: () => router.push('/merchant/his/examination/edit')
  },
  {
    title: '手术排班',
    icon: Calendar,
    color: 'default',
    action: () => router.push('/merchant/his/operating-room/schedule')
  }
]

const loadData = async () => {
  await fetchDashboard()
}

const retryLoad = () => {
  fetchDashboard()
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="p-6">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">HIS 系统首页</h2>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <template v-if="statsLoading">
        <div v-for="i in 6" :key="i" class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center gap-3">
            <Loader2 class="h-5 w-5 animate-spin text-gray-400" />
            <span class="text-gray-400">加载中...</span>
          </div>
        </div>
      </template>
      
      <div v-else-if="statsError" class="col-span-full bg-white rounded-lg shadow-md p-6">
        <div class="text-center text-gray-500">
          <i class="fa fa-exclamation-circle text-4xl mb-2"></i>
          <p class="mb-2">加载统计数据失败</p>
          <Button size="sm" @click="retryLoad">重试</Button>
        </div>
      </div>
      
      <Card
        v-else
        v-for="card in functionCards"
        :key="card.title"
        class="cursor-pointer hover:shadow-lg transition-shadow"
        @click="router.push(card.path)"
      >
        <CardContent class="p-6">
          <div class="flex items-center justify-between mb-4">
            <div :class="`p-3 rounded-lg bg-${card.color}-100`">
              <component :is="card.icon" :size="32" :class="`text-${card.color}-500`" />
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-gray-800">{{ card.count }}</div>
              <div class="text-sm text-gray-500">{{ card.label }}</div>
            </div>
          </div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ card.title }}</h3>
          <p class="text-sm text-gray-500">{{ card.description }}</p>
        </CardContent>
      </Card>
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <div class="flex items-center justify-between">
            <CardTitle>最近病历</CardTitle>
            <Button size="sm" @click="router.push('/merchant/his/medical-record')">
              查看全部
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <table class="w-full">
            <thead>
              <tr class="border-b bg-gray-50">
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">宠物名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">主人</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">诊断</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in recentMedicalRecords" :key="record.id" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">{{ record.petName }}</td>
                <td class="px-4 py-3 text-sm">{{ record.petType }}</td>
                <td class="px-4 py-3 text-sm">{{ record.ownerName }}</td>
                <td class="px-4 py-3 text-sm">{{ record.diagnosis }}</td>
                <td class="px-4 py-3 text-sm">
                  <span :class="`px-2 py-1 rounded text-xs font-medium ${getStatus(record.status).class}`">
                    {{ getStatus(record.status).text }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">{{ record.createTime }}</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>快捷操作</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 gap-4">
            <Button
              v-for="action in quickActions"
              :key="action.title"
              variant="outline"
              class="h-24 flex flex-col items-center justify-center gap-2"
              @click="action.action"
            >
              <component :is="action.icon" :size="28" />
              <span>{{ action.title }}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
