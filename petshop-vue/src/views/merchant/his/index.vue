<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Notebook,
  FirstAidKit,
  DocumentChecked,
  OfficeBuilding,
  Goods,
  Bed,
  DataAnalysis,
  TrendCharts,
  Calendar,
  Timer
} from '@element-plus/icons-vue'
import { useAsync } from '@/composables'
import { getHISDashboard, type HISDashboardData } from '@/api/his'

const router = useRouter()

// 统计数据
const {
  data: dashboardData,
  loading: statsLoading,
  error: statsError,
  execute: fetchDashboard
} = useAsync<HISDashboardData>(getHISDashboard)

// 功能卡片配置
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
    icon: FirstAidKit,
    color: 'green',
    path: '/merchant/his/treatment',
    count: dashboardData.value?.treatmentCount || 0,
    label: '总诊疗数'
  },
  {
    title: '检查检验',
    description: '检查检验报告管理',
    icon: DocumentChecked,
    color: 'orange',
    path: '/merchant/his/examination',
    count: dashboardData.value?.examinationCount || 0,
    label: '总检查数'
  },
  {
    title: '手术室管理',
    description: '手术室预约与排班',
    icon: OfficeBuilding,
    color: 'purple',
    path: '/merchant/his/operating-room',
    count: dashboardData.value?.operatingRoomCount || 0,
    label: '手术室数'
  },
  {
    title: '药品管理',
    description: '药品库存与处方',
    icon: Goods,
    color: 'cyan',
    path: '/merchant/his/medicine',
    count: dashboardData.value?.medicineCount || 0,
    label: '药品种类'
  },
  {
    title: '住院管理',
    description: '住院登记与管理',
    icon: Bed,
    color: 'pink',
    path: '/merchant/his/hospitalization',
    count: dashboardData.value?.hospitalizationCount || 0,
    label: '在院宠物数'
  }
])

// 最近病历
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

// 状态映射
const statusMap: Record<string, { text: string; class: string }> = {
  treatment: { text: '治疗中', class: 'bg-blue-100 text-blue-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  discharged: { text: '已出院', class: 'bg-gray-100 text-gray-800' }
}

// 获取状态显示
const getStatus = (status: string) => {
  return statusMap[status] || { text: status, class: 'bg-gray-100 text-gray-800' }
}

// 快捷操作
const quickActions = [
  {
    title: '新建病历',
    icon: Notebook,
    color: 'primary',
    action: () => router.push('/merchant/his/medical-record/edit')
  },
  {
    title: '新建诊疗',
    icon: FirstAidKit,
    color: 'success',
    action: () => router.push('/merchant/his/treatment/edit')
  },
  {
    title: '新建检查',
    icon: DocumentChecked,
    color: 'warning',
    action: () => router.push('/merchant/his/examination/edit')
  },
  {
    title: '手术排班',
    icon: Calendar,
    color: 'danger',
    action: () => router.push('/merchant/his/operating-room/schedule')
  }
]

// 加载数据
const loadData = async () => {
  await fetchDashboard()
}

// 重试加载
const retryLoad = () => {
  fetchDashboard()
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="his-dashboard">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">HIS 系统首页</h2>
    
    <!-- 功能卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <template v-if="statsLoading">
        <div v-for="i in 6" :key="i" class="bg-white rounded-lg shadow-md p-6">
          <el-skeleton :rows="3" animated />
        </div>
      </template>
      
      <div v-else-if="statsError" class="col-span-full bg-white rounded-lg shadow-md p-6">
        <div class="text-center text-gray-500">
          <i class="fa fa-exclamation-circle text-4xl mb-2"></i>
          <p class="mb-2">加载统计数据失败</p>
          <el-button type="primary" size="small" @click="retryLoad">重试</el-button>
        </div>
      </div>
      
      <el-card
        v-else
        v-for="card in functionCards"
        :key="card.title"
        class="function-card cursor-pointer hover:shadow-lg transition-shadow"
        @click="router.push(card.path)"
      >
        <div class="flex items-center justify-between mb-4">
          <div :class="`icon-box bg-${card.color}-100`">
            <el-icon :size="32" :class="`text-${card.color}-500`">
              <component :is="card.icon" />
            </el-icon>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold text-gray-800">{{ card.count }}</div>
            <div class="text-sm text-gray-500">{{ card.label }}</div>
          </div>
        </div>
        <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ card.title }}</h3>
        <p class="text-sm text-gray-500">{{ card.description }}</p>
      </el-card>
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 最近病历 -->
      <el-card class="recent-records">
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-700">最近病历</h3>
            <el-button type="primary" size="small" @click="router.push('/merchant/his/medical-record')">
              查看全部
            </el-button>
          </div>
        </template>
        
        <el-table :data="recentMedicalRecords" style="width: 100%">
          <el-table-column prop="petName" label="宠物名称" width="100" />
          <el-table-column prop="petType" label="类型" width="80" />
          <el-table-column prop="ownerName" label="主人" width="100" />
          <el-table-column prop="diagnosis" label="诊断" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <span :class="`px-2 py-1 rounded text-xs font-medium ${getStatus(row.status).class}`">
                {{ getStatus(row.status).text }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="时间" width="160" />
        </el-table>
      </el-card>
      
      <!-- 快捷操作 -->
      <el-card class="quick-actions">
        <template #header>
          <h3 class="text-lg font-semibold text-gray-700">快捷操作</h3>
        </template>
        
        <div class="grid grid-cols-2 gap-4">
          <el-button
            v-for="action in quickActions"
            :key="action.title"
            :type="action.color"
            size="large"
            class="h-24 flex flex-col items-center justify-center gap-2"
            @click="action.action"
          >
            <el-icon :size="28">
              <component :is="action.icon" />
            </el-icon>
            <span>{{ action.title }}</span>
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.his-dashboard {
  font-family: Arial, sans-serif;
}

.grid {
  display: grid;
  gap: 1.5rem;
}

.grid-cols-1 {
  grid-template-columns: repeat(1, minmax(0, 1fr));
}

@media (min-width: 768px) {
  .md\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .lg\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  
  .lg\:grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.gap-6 {
  gap: 1.5rem;
}

.mb-8 {
  margin-bottom: 2rem;
}

.text-2xl {
  font-size: 1.5rem;
  line-height: 2rem;
}

.font-bold {
  font-weight: 700;
}

.text-gray-800 {
  color: #1f2937;
}

.function-card {
  border: none;
  transition: all 0.3s ease;
}

.function-card:hover {
  transform: translateY(-4px);
}

.icon-box {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.text-right {
  text-align: right;
}

.text-lg {
  font-size: 1.125rem;
  line-height: 1.75rem;
}

.font-semibold {
  font-weight: 600;
}

.text-gray-700 {
  color: #374151;
}

.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.text-gray-500 {
  color: #6b7280;
}

.recent-records,
.quick-actions {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

:deep(.el-card__header) {
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  padding: 16px 20px;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table th) {
  background: #f9fafb;
  color: #374151;
  font-weight: 600;
}

:deep(.el-button.large) {
  height: auto;
  padding: 16px;
}

.text-center {
  text-align: center;
}

.text-gray-400 {
  color: #9ca3af;
}

.text-4xl {
  font-size: 2.25rem;
  line-height: 2.5rem;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.col-span-full {
  grid-column: 1 / -1;
}

.px-2 {
  padding-left: 0.5rem;
  padding-right: 0.5rem;
}

.py-1 {
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.rounded {
  border-radius: 0.25rem;
}

.text-xs {
  font-size: 0.75rem;
  line-height: 1rem;
}

.bg-blue-100 {
  background-color: #dbeafe;
}

.text-blue-800 {
  color: #1e40af;
}

.bg-green-100 {
  background-color: #d1fae5;
}

.text-green-800 {
  color: #065f46;
}

.bg-gray-100 {
  background-color: #f3f4f6;
}

.text-gray-800 {
  color: #1f2937;
}

.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.justify-between {
  justify-content: space-between;
}

.cursor-pointer {
  cursor: pointer;
}

.hover\:shadow-lg:hover {
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.transition-shadow {
  transition: box-shadow 0.3s ease;
}

.w-full {
  width: 100%;
}

.h-24 {
  height: 6rem;
}

.flex-col {
  flex-direction: column;
}

.gap-2 {
  gap: 0.5rem;
}

.gap-4 {
  gap: 1rem;
}
</style>
