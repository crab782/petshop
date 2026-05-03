<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calendar } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: Date | null
  placeholder?: string
  disabled?: boolean
  id?: string
  class?: string
  format?: string
  showTime?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  placeholder: 'Select date',
  disabled: false,
  format: 'YYYY-MM-DD',
  showTime: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: Date | null): void
}>()

const isOpen = ref(false)
const tempDate = ref<Date | null>(props.modelValue)

const formatDate = (date: Date | null): string => {
  if (!date) return ''
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  
  if (props.showTime) {
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  }
  
  return `${year}-${month}-${day}`
}

const displayValue = computed(() => formatDate(props.modelValue) || props.placeholder)

const handleDateSelect = (date: Date) => {
  tempDate.value = date
  emit('update:modelValue', date)
  isOpen.value = false
}

const clearDate = () => {
  emit('update:modelValue', null)
  tempDate.value = null
  isOpen.value = false
}

const toggleOpen = () => {
  if (!props.disabled) {
    isOpen.value = !isOpen.value
    if (isOpen.value) {
      tempDate.value = props.modelValue || new Date()
    }
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    isOpen.value = false
  }
}

const years = ref(Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - 50 + i))
const months = ref([
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
])

const currentDate = ref(tempDate.value || new Date())
const viewDate = ref(new Date(currentDate.value))

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

const monthDays = computed(() => {
  const year = viewDate.value.getFullYear()
  const month = viewDate.value.getMonth()
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDay = firstDay.getDay()
  
  const days = []
  
  for (let i = 0; i < startingDay; i++) {
    days.push(null)
  }
  
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i))
  }
  
  return days
})

const isToday = (date: Date) => {
  const today = new Date()
  return date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
}

const isSelected = (date: Date) => {
  if (!props.modelValue) return false
  return date.getDate() === props.modelValue.getDate() &&
    date.getMonth() === props.modelValue.getMonth() &&
    date.getFullYear() === props.modelValue.getFullYear()
}

const navigateMonth = (direction: number) => {
  viewDate.value = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth() + direction, 1)
}

const selectDay = (day: Date | null) => {
  if (!day) return
  
  const newDate = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth(), day.getDate())
  
  if (props.showTime && props.modelValue) {
    newDate.setHours(props.modelValue.getHours())
    newDate.setMinutes(props.modelValue.getMinutes())
  }
  
  handleDateSelect(newDate)
}

const currentMonthLabel = computed(() => {
  return `${months.value[viewDate.value.getMonth()]} ${viewDate.value.getFullYear()}`
})

const triggerClass = computed(() =>
  cn(
    'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    props.class
  )
)
</script>

<template>
  <div class="relative" @keydown="handleKeydown">
    <button
      type="button"
      :id="id"
      :disabled="disabled"
      :class="triggerClass"
      @click="toggleOpen"
    >
      <span :class="cn('text-muted-foreground', { 'text-foreground': modelValue })">
        {{ displayValue }}
      </span>
      <Calendar class="h-4 w-4 opacity-50" />
    </button>

    <div
      v-if="isOpen"
      class="absolute z-50 mt-2 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none"
      style="min-width: 280px"
    >
      <div class="flex items-center justify-between mb-4">
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-md p-1 hover:bg-accent hover:text-accent-foreground"
          @click="navigateMonth(-1)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span class="text-sm font-medium">{{ currentMonthLabel }}</span>
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-md p-1 hover:bg-accent hover:text-accent-foreground"
          @click="navigateMonth(1)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div class="grid grid-cols-7 gap-1 mb-2">
        <div
          v-for="day in weekDays"
          :key="day"
          class="h-8 w-8 text-center text-xs font-medium text-muted-foreground"
        >
          {{ day }}
        </div>
      </div>

      <div class="grid grid-cols-7 gap-1">
        <template v-for="(day, index) in monthDays" :key="index">
          <button
            v-if="day"
            type="button"
            :class="cn(
              'h-8 w-8 text-center text-sm rounded-md hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              {
                'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground': isSelected(day),
                'text-muted-foreground': !isSelected(day) && !isToday(day),
                'bg-accent text-accent-foreground': isToday(day) && !isSelected(day),
              }
            )"
            @click="selectDay(day)"
          >
            {{ day.getDate() }}
          </button>
          <div v-else class="h-8 w-8" />
        </template>
      </div>

      <div v-if="showTime" class="mt-4 pt-4 border-t">
        <div class="flex items-center gap-2">
          <input
            type="time"
            :value="modelValue ? `${String(modelValue.getHours()).padStart(2, '0')}:${String(modelValue.getMinutes()).padStart(2, '0')}` : ''"
            class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            @change="(e) => {
              const [hours, minutes] = (e.target as HTMLInputElement).value.split(':').map(Number)
              const newDate = modelValue || new Date()
              newDate.setHours(hours)
              newDate.setMinutes(minutes)
              emit('update:modelValue', newDate)
            }"
          />
        </div>
      </div>

      <div class="mt-4 pt-4 border-t flex justify-between">
        <button
          type="button"
          class="text-xs text-muted-foreground hover:text-foreground"
          @click="handleDateSelect(new Date())"
        >
          Today
        </button>
        <button
          v-if="modelValue"
          type="button"
          class="text-xs text-muted-foreground hover:text-destructive"
          @click="clearDate"
        >
          Clear
        </button>
      </div>
    </div>

    <div
      v-if="isOpen"
      class="fixed inset-0 z-40"
      @click="isOpen = false"
    />
  </div>
</template>
