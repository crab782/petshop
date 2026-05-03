<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Calendar, Clock, User } from 'lucide-vue-next'
import { getSchedule, createSchedule, updateSchedule, type ScheduleRequest } from '@/api/schedule'
import { getDoctors } from '@/api/staff'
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
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const isEdit = computed(() => !!route.params.id)
const doctors = ref<{ id: number; name: string }[]>([])

const form = ref<ScheduleRequest>({
  doctorId: 0,
  scheduleDate: '',
  startTime: '08:00',
  endTime: '18:00',
  maxAppointments: 20,
  status: 1,
  notes: ''
})

const timeSlots = computed(() => {
  const slots = []
  for (let h = 6; h <= 22; h++) {
    const hour = h.toString().padStart(2, '0')
    slots.push(`${hour}:00`)
  }
  return slots
})

const loadDoctors = async () => {
  try {
    doctors.value = await getDoctors()
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadSchedule = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const schedule = await getSchedule(parseInt(id))
    form.value = {
      doctorId: schedule.doctorId,
      scheduleDate: schedule.scheduleDate,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      maxAppointments: schedule.maxAppointments,
      status: schedule.status,
      notes: schedule.notes || ''
    }
  } catch (error) {
    toast.error('加载排班信息失败')
    console.error('加载排班信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.doctorId) {
    toast.error('请选择医生')
    return
  }
  if (!form.value.scheduleDate) {
    toast.error('请选择排班日期')
    return
  }
  if (!form.value.startTime || !form.value.endTime) {
    toast.error('请选择工作时间')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateSchedule(parseInt(route.params.id as string), form.value)
      toast.success('排班更新成功')
    } else {
      await createSchedule(form.value)
      toast.success('排班创建成功')
    }
    router.push('/merchant/schedule')
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
  if (isEdit.value) {
    loadSchedule()
  }
})
</script>

<template>
  <div class="schedule-edit p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">{{ isEdit ? '编辑排班' : '新建排班' }}</h2>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">排班信息</h3>
          
          <div class="space-y-4">
            <div class="grid gap-2">
              <Label>选择医生</Label>
              <Select v-model="form.doctorId">
                <SelectTrigger>
                  <SelectValue placeholder="请选择医生" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="doctor in doctors" :key="doctor.id" :value="doctor.id">
                    <div class="flex items-center gap-2">
                      <User class="w-4 h-4" />
                      {{ doctor.name }}
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="grid gap-2">
              <Label for="scheduleDate">排班日期</Label>
              <Input id="scheduleDate" v-model="form.scheduleDate" type="date" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="grid gap-2">
                <Label>开始时间</Label>
                <Select v-model="form.startTime">
                  <SelectTrigger>
                    <SelectValue placeholder="选择开始时间" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="slot in timeSlots" :key="slot" :value="slot">
                      {{ slot }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-2">
                <Label>结束时间</Label>
                <Select v-model="form.endTime">
                  <SelectTrigger>
                    <SelectValue placeholder="选择结束时间" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="slot in timeSlots" :key="slot" :value="slot">
                      {{ slot }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid gap-2">
              <Label for="maxAppointments">最大预约数</Label>
              <Input
                id="maxAppointments"
                v-model.number="form.maxAppointments"
                type="number"
                min="1"
                max="100"
              />
            </div>

            <div class="flex items-center justify-between">
              <Label>启用状态</Label>
              <div class="flex items-center gap-2">
                <Switch
                  :checked="form.status === 1"
                  @update:checked="form.status = $event ? 1 : 0"
                />
                <span class="text-sm text-muted-foreground">
                  {{ form.status === 1 ? '启用' : '禁用' }}
                </span>
              </div>
            </div>

            <div class="grid gap-2">
              <Label for="notes">备注</Label>
              <textarea
                id="notes"
                v-model="form.notes"
                placeholder="请输入备注信息"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              ></textarea>
            </div>
          </div>

          <div class="flex gap-3 mt-6 pt-4 border-t">
            <Button variant="outline" @click="goBack">取消</Button>
            <Button :loading="submitting" @click="handleSubmit">
              <Save class="w-4 h-4 mr-1" />
              保存
            </Button>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">排班须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请确保排班时间不冲突
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              最大预约数建议根据实际情况设置
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              禁用状态将不接受新的预约
            </li>
          </ul>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">工作时间</h3>
          <div class="space-y-2 text-sm">
            <div class="flex items-center gap-2">
              <Clock class="w-4 h-4 text-muted-foreground" />
              <span>{{ form.startTime || '08:00' }} - {{ form.endTime || '18:00' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Calendar class="w-4 h-4 text-muted-foreground" />
              <span>{{ form.scheduleDate || '未选择日期' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.schedule-edit {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
