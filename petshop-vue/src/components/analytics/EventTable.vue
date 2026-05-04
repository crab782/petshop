<template>
  <el-table :data="events" v-loading="loading" style="width: 100%">
    <el-table-column prop="eventName" label="事件名称" width="180" />
    <el-table-column prop="eventCategory" label="事件类别" width="120" />
    <el-table-column prop="userId" label="用户ID" width="100" />
    <el-table-column prop="sessionId" label="会话ID" width="180" show-overflow-tooltip />
    <el-table-column prop="deviceType" label="设备类型" width="100" />
    <el-table-column prop="pageUrl" label="页面URL" show-overflow-tooltip />
    <el-table-column prop="timestamp" label="时间" width="180">
      <template #default="{ row }">
        {{ formatDate(row.timestamp) }}
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
defineProps<{
  events: any[]
  loading: boolean
}>()

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}
</script>
