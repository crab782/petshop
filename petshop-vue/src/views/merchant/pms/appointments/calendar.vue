<script setup lang="ts">
import { ref } from 'vue'
import { Calendar } from '@element-plus/icons-vue'

const currentDate = ref(new Date())

const events = ref([
  {
    id: 1,
    title: '宠物洗澡 - 小白',
    start: '2024-01-15 10:00',
    end: '2024-01-15 11:00',
    color: '#409EFF'
  },
  {
    id: 2,
    title: '宠物美容 - 小黑',
    start: '2024-01-15 14:00',
    end: '2024-01-15 15:30',
    color: '#67C23A'
  }
])

const handleDateChange = (date: Date) => {
  currentDate.value = date
}

const handleEventClick = (event: any) => {
  console.log('点击事件:', event)
}
</script>

<template>
  <div class="pms-appointments-calendar">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">预约日历</span>
          <el-button type="primary" size="small">
            <el-icon><Calendar /></el-icon>
            今天
          </el-button>
        </div>
      </template>

      <el-calendar v-model="currentDate">
        <template #date-cell="{ data }">
          <div class="calendar-cell" :class="{ 'is-today': data.isSelected }">
            <div class="date-number">{{ data.day.split('-').pop() }}</div>
            <div class="events-container" v-if="data.events && data.events.length > 0">
              <div
                v-for="(event, index) in data.events.slice(0, 2)"
                :key="index"
                class="event-item"
                :style="{ backgroundColor: event.color }"
              >
                {{ event.title }}
              </div>
              <div v-if="data.events.length > 2" class="more-events">
                +{{ data.events.length - 2 }} 更多
              </div>
            </div>
          </div>
        </template>
      </el-calendar>
    </el-card>
  </div>
</template>

<style scoped>
.pms-appointments-calendar {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.calendar-cell {
  padding: 8px;
  min-height: 80px;
}

.date-number {
  font-weight: 500;
  margin-bottom: 4px;
}

.events-container {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.event-item {
  padding: 2px 4px;
  border-radius: 2px;
  font-size: 12px;
  color: white;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.more-events {
  font-size: 11px;
  color: #909399;
  text-align: center;
}
</style>
