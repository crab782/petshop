<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, User, PawPrint, Calendar, FileText, ClipboardList, Package, BedDouble, Scissors } from 'lucide-vue-next'
import { getMedicalRecordDetail, type MedicalRecordDetail } from '@/api/medical-record'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const record = ref<MedicalRecordDetail | null>(null)

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadRecord = async () => {
  const recordId = route.params.id as string
  if (!recordId) {
    toast.error('病历ID不存在')
    router.back()
    return
  }

  loading.value = true
  try {
    record.value = await getMedicalRecordDetail(parseInt(recordId))
  } catch (error) {
    toast.error('加载病历详情失败')
    console.error('加载病历详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadRecord()
})
</script>

<template>
  <div class="medical-record-detail p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">病历详情</h2>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="record" class="space-y-6">
      <div class="p-6 rounded-lg border bg-card">
        <div class="flex items-center gap-4 mb-6">
          <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <PawPrint class="w-8 h-8 text-primary" />
          </div>
          <div>
            <h3 class="text-xl font-semibold">{{ record.petName }}</h3>
            <p class="text-muted-foreground">{{ record.petType }} · {{ record.petBreed }}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div class="p-3 rounded-lg bg-gray-50/50">
            <div class="text-muted-foreground mb-1">性别</div>
            <div class="font-medium">{{ record.petGender === 'male' ? '公' : '母' }}</div>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50">
            <div class="text-muted-foreground mb-1">年龄</div>
            <div class="font-medium">{{ record.petAge }}岁</div>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50">
            <div class="text-muted-foreground mb-1">体重</div>
            <div class="font-medium">{{ record.petWeight }}kg</div>
          </div>
          <div class="p-3 rounded-lg bg-gray-50/50">
            <div class="text-muted-foreground mb-1">主人</div>
            <div class="flex items-center gap-1">
              <User class="w-3 h-3" />
              {{ record.ownerName }}
            </div>
          </div>
        </div>
      </div>

      <div class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
          <FileText class="w-5 h-5" />
          就诊信息
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div class="space-y-3">
            <div>
              <span class="text-muted-foreground">就诊日期：</span>
              <span class="font-medium">{{ formatDate(record.visitDate) }}</span>
            </div>
            <div>
              <span class="text-muted-foreground">接诊医生：</span>
              <span class="font-medium">{{ record.doctorName }}</span>
            </div>
            <div>
              <span class="text-muted-foreground">就诊类型：</span>
              <Badge variant="outline">{{ record.visitType }}</Badge>
            </div>
          </div>
          <div class="space-y-3">
            <div>
              <span class="text-muted-foreground">主诉：</span>
              <span>{{ record.chiefComplaint }}</span>
            </div>
            <div>
              <span class="text-muted-foreground">诊断：</span>
              <span class="font-medium">{{ record.diagnosis }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="record.examinations && record.examinations.length > 0" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
          <ClipboardList class="w-5 h-5" />
          检查记录
        </h3>
        <div class="space-y-4">
          <div v-for="exam in record.examinations" :key="exam.id" class="p-4 rounded-lg bg-gray-50/50">
            <div class="flex items-center justify-between mb-2">
              <span class="font-medium">{{ exam.examName }}</span>
              <span class="text-xs text-muted-foreground">{{ formatDateTime(exam.examDate) }}</span>
            </div>
            <div class="text-sm text-muted-foreground">{{ exam.result }}</div>
          </div>
        </div>
      </div>

      <div v-if="record.prescriptions && record.prescriptions.length > 0" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
          <Package class="w-5 h-5" />
          处方记录
        </h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b bg-gray-50/50">
                <th class="h-10 px-4 text-left font-medium text-gray-500">药品名称</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">规格</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">数量</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">用法</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in record.prescriptions" :key="item.id" class="border-b">
                <td class="px-4 py-3">{{ item.medicineName }}</td>
                <td class="px-4 py-3">{{ item.specification }}</td>
                <td class="px-4 py-3">{{ item.quantity }}{{ item.unit }}</td>
                <td class="px-4 py-3">{{ item.dosage }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="record.hospitalizations && record.hospitalizations.length > 0" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
          <BedDouble class="w-5 h-5" />
          住院记录
        </h3>
        <div class="space-y-4">
          <div v-for="hosp in record.hospitalizations" :key="hosp.id" class="p-4 rounded-lg bg-gray-50/50">
            <div class="flex items-center justify-between mb-2">
              <span class="font-medium">笼位: {{ hosp.cageNumber }}</span>
              <Badge :variant="hosp.status === 'hospitalized' ? 'info' : 'success'">
                {{ hosp.status === 'hospitalized' ? '住院中' : '已出院' }}
              </Badge>
            </div>
            <div class="text-sm space-y-1">
              <div><span class="text-muted-foreground">入院日期：</span>{{ formatDate(hosp.admissionDate) }}</div>
              <div v-if="hosp.dischargeDate"><span class="text-muted-foreground">出院日期：</span>{{ formatDate(hosp.dischargeDate) }}</div>
              <div><span class="text-muted-foreground">诊断：</span>{{ hosp.diagnosis }}</div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="record.surgeries && record.surgeries.length > 0" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
          <Scissors class="w-5 h-5" />
          手术记录
        </h3>
        <div class="space-y-4">
          <div v-for="surgery in record.surgeries" :key="surgery.id" class="p-4 rounded-lg bg-gray-50/50">
            <div class="flex items-center justify-between mb-2">
              <span class="font-medium">{{ surgery.surgeryName }}</span>
              <Badge :variant="surgery.status === 'completed' ? 'success' : 'warning'">
                {{ surgery.status === 'completed' ? '已完成' : '进行中' }}
              </Badge>
            </div>
            <div class="text-sm space-y-1">
              <div><span class="text-muted-foreground">手术日期：</span>{{ formatDateTime(surgery.surgeryDate) }}</div>
              <div><span class="text-muted-foreground">主刀医生：</span>{{ surgery.surgeonName }}</div>
              <div><span class="text-muted-foreground">手术室：</span>{{ surgery.roomName }}</div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="record.notes" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4">备注</h3>
        <p class="text-sm text-muted-foreground whitespace-pre-wrap">{{ record.notes }}</p>
      </div>
    </div>

    <div v-else class="text-center py-12 text-muted-foreground">
      未找到病历信息
    </div>
  </div>
</template>

<style scoped>
.medical-record-detail {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
