<script setup lang="ts">
import { ref } from 'vue'

interface QueueItem {
  id: number
  queueNo: string
  userName: string
  petName: string
  serviceName: string
  waitTime: number
  status: 'waiting' | 'calling' | 'completed'
}

const queueList = ref<QueueItem[]>([
  {
    id: 1,
    queueNo: 'Q001',
    userName: '张三',
    petName: '小白',
    serviceName: '宠物洗澡',
    waitTime: 15,
    status: 'calling'
  },
  {
    id: 2,
    queueNo: 'Q002',
    userName: '李四',
    petName: '小黑',
    serviceName: '宠物美容',
    waitTime: 30,
    status: 'waiting'
  }
])

const statusMap: Record<string, { label: string, type: string }> = {
  waiting: { label: '等待中', type: 'info' },
  calling: { label: '叫号中', type: 'warning' },
  completed: { label: '已完成', type: 'success' }
}

const handleCallNext = () => {
  console.log('叫下一个')
}

const handleRepeatCall = () => {
  console.log('重复叫号')
}
</script>

<template>
  <div class="pms-appointments-queue">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">预约排队</span>
          <el-button type="primary" @click="handleCallNext">叫下一个</el-button>
        </div>
      </template>

      <el-table :data="queueList" border stripe>
        <el-table-column prop="queueNo" label="排队号" width="100" />
        <el-table-column label="用户信息" width="200">
          <template #default="{ row }">
            {{ row.userName }} ({{ row.petName }})
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务项目" width="150" />
        <el-table-column prop="waitTime" label="等待时间" width="100">
          <template #default="{ row }">
            {{ row.waitTime }}分钟
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'waiting'"
              link
              type="primary"
              @click="handleRepeatCall"
            >
              叫号
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.pms-appointments-queue {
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
</style>
