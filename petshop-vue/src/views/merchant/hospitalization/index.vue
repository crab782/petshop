<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, RefreshCw, Calendar, User, PawPrint, BedDouble, LogOut } from 'lucide-vue-next'
import { getHospitalizations, dischargePatient, type HospitalizationRecord } from '@/api/hospitalization'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

const router = useRouter()

const loading = ref(false)
const records = ref<HospitalizationRecord[]>([])
const searchKeyword = ref('')
const statusFilter = ref<string>('all')
const dischargeDialogVisible = ref(false)
const selectedRecord = ref<HospitalizationRecord | null>(null)
const dischargeNotes = ref('')

const filteredRecords = computed(() => {
  let result = records.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(record =>
      record.petName.toLowerCase().includes(keyword) ||
      record.ownerName.toLowerCase().includes(keyword) ||
      record.cageNumber.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value !== 'all') {
    result = result.filter(record => record.status === statusFilter.value)
  }
  return result
})

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'hospitalized', label: '住院中' },
  { value: 'discharged', label: '已出院' }
]

const getStatusConfig = (status: string) => {
  const configs: Record<string, { text: string; variant: 'info' | 'success' | 'outline' }> = {
    hospitalized: { text: '住院中', variant: 'info' },
    discharged: { text: '已出院', variant: 'success' }
  }
  return configs[status] || { text: status, variant: 'outline' }
}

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

const loadRecords = async () => {
  loading.value = true
  try {
    records.value = await getHospitalizations()
  } catch (error) {
    toast.error('加载住院记录失败')
    console.error('加载住院记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // Search is handled by computed property
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = 'all'
}

const goToAdmit = () => {
  router.push('/merchant/hospitalization/admit')
}

const viewDetail = (record: HospitalizationRecord) => {
  router.push(`/merchant/hospitalization/${record.id}`)
}

const openDischargeDialog = (record: HospitalizationRecord) => {
  selectedRecord.value = record
  dischargeNotes.value = ''
  dischargeDialogVisible.value = true
}

const handleDischarge = async () => {
  if (!selectedRecord.value) return

  try {
    await dischargePatient(selectedRecord.value.id, dischargeNotes.value)
    toast.success('出院办理成功')
    dischargeDialogVisible.value = false
    loadRecords()
  } catch (error: any) {
    toast.error(error.message || '出院办理失败')
  }
}

onMounted(() => {
  loadRecords()
})
</script>

<template>
  <div class="hospitalization p-6">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">住院管理</h1>
          <p class="text-muted-foreground mt-1">管理宠物住院记录</p>
        </div>
        <Button @click="goToAdmit">
          <Plus class="w-4 h-4 mr-1" />
          住院登记
        </Button>
      </div>
    </div>

    <div class="p-4 rounded-lg border bg-card mb-6">
      <div class="flex flex-wrap gap-4 items-end">
        <div class="flex-1 min-w-[200px]">
          <label class="text-sm font-medium mb-2 block">搜索</label>
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              v-model="searchKeyword"
              placeholder="搜索宠物名、主人名、笼位号"
              class="pl-9"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>
        <div class="w-[160px]">
          <label class="text-sm font-medium mb-2 block">状态筛选</label>
          <Select v-model="statusFilter">
            <SelectTrigger>
              <SelectValue placeholder="选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" @click="handleReset">
          <RefreshCw class="w-4 h-4 mr-1" />
          重置
        </Button>
      </div>
    </div>

    <div class="p-4 rounded-lg border bg-card">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>

      <div v-else-if="filteredRecords.length === 0" class="text-center py-12 text-muted-foreground">
        暂无住院记录
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-gray-50/50">
              <th class="h-10 px-4 text-left font-medium text-gray-500">宠物信息</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主人</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">笼位</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">诊断</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">主治医生</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">入院日期</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              <th class="h-10 px-4 text-left font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in filteredRecords" :key="record.id" class="border-b transition-colors hover:bg-gray-50/30">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <PawPrint class="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div class="font-medium">{{ record.petName }}</div>
                    <div class="text-xs text-muted-foreground">{{ record.petType }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <User class="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div>{{ record.ownerName }}</div>
                    <div class="text-xs text-muted-foreground">{{ record.ownerPhone }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <BedDouble class="w-4 h-4 text-muted-foreground" />
                  {{ record.cageNumber }}
                </div>
              </td>
              <td class="px-4 py-3 max-w-[200px] truncate">{{ record.diagnosis }}</td>
              <td class="px-4 py-3">{{ record.doctorName }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-1 text-muted-foreground">
                  <Calendar class="w-4 h-4" />
                  {{ formatDate(record.admissionDate) }}
                </div>
              </td>
              <td class="px-4 py-3">
                <Badge :variant="getStatusConfig(record.status).variant">
                  {{ getStatusConfig(record.status).text }}
                </Badge>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <Button variant="ghost" size="sm" @click="viewDetail(record)">
                    <Eye class="w-4 h-4 mr-1" />
                    查看
                  </Button>
                  <Button
                    v-if="record.status === 'hospitalized'"
                    variant="ghost"
                    size="sm"
                    @click="openDischargeDialog(record)"
                  >
                    <LogOut class="w-4 h-4 mr-1" />
                    出院
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <Dialog v-model:open="dischargeDialogVisible">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>办理出院</DialogTitle>
          <DialogDescription>
            确认为 {{ selectedRecord?.petName }} 办理出院手续
          </DialogDescription>
        </DialogHeader>

        <div class="grid gap-4 py-4">
          <div class="grid gap-2">
            <Label for="dischargeNotes">出院备注</Label>
            <textarea
              id="dischargeNotes"
              v-model="dischargeNotes"
              placeholder="请输入出院备注（可选）"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dischargeDialogVisible = false">取消</Button>
          <Button @click="handleDischarge">确认出院</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.hospitalization {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
